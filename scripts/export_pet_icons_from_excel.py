import json
import re
import shutil
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional, Tuple
from zipfile import ZipFile

import openpyxl
from xml.etree import ElementTree as ET


NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "xdr": "http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}


@dataclass
class ImageAnchor:
    sheet_name: str
    row: int  # 1-based
    col: int  # 1-based
    media_path: str  # e.g., xl/media/image1.png


def _read_xml(zf: ZipFile, path: str) -> Optional[ET.Element]:
    try:
        with zf.open(path) as fp:
            return ET.fromstring(fp.read())
    except KeyError:
        return None


def discover_sheet_drawings(zf: ZipFile) -> Dict[str, str]:
    """Return mapping sheet xml path -> drawing xml path.

    Example: {'xl/worksheets/sheet1.xml': 'xl/drawings/drawing1.xml'}
    """
    result: Dict[str, str] = {}

    wb = _read_xml(zf, "xl/workbook.xml")
    rels = _read_xml(zf, "xl/_rels/workbook.xml.rels")
    if wb is None or rels is None:
        return result

    # Map r:id -> target worksheet path
    id_to_ws: Dict[str, str] = {}
    for rel in rels.findall(".//{*}Relationship"):
        r_id = rel.get("Id")
        target = rel.get("Target")
        if r_id and target and target.startswith("worksheets/"):
            id_to_ws[r_id] = f"xl/{target}"

    # Iterate sheets to collect their paths
    sheets = wb.find("{*}sheets")
    if sheets is None:
        return result
    sheet_name_by_path: Dict[str, str] = {}
    for sh in sheets.findall("{*}sheet"):
        r_id = sh.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
        name = sh.get("name") or "Sheet"
        ws_path = id_to_ws.get(r_id)
        if ws_path:
            sheet_name_by_path[ws_path] = name

    # For each sheet, inspect its rels for a drawing link
    for ws_path, _name in sheet_name_by_path.items():
        ws_rels_path = ws_path.replace("worksheets/", "worksheets/_rels/") + ".rels"
        ws_rels = _read_xml(zf, ws_rels_path)
        if ws_rels is None:
            continue
        for rel in ws_rels.findall(".//{*}Relationship"):
            target = rel.get("Target")
            if target and target.startswith("../drawings/"):
                # Normalize to xl/drawings/drawingN.xml
                drawing_path = "xl/drawings/" + Path(target).name
                result[ws_path] = drawing_path
                break

    return result


def parse_drawing_anchors(zf: ZipFile, drawing_xml: str) -> List[Tuple[str, int, int]]:
    """Return list of (rId, row, col) for each picture anchor in the drawing.
    Rows/cols returned are 1-based.
    """
    anchors: List[Tuple[str, int, int]] = []
    root = _read_xml(zf, drawing_xml)
    if root is None:
        return anchors

    def extract_anchor(anchor_el: ET.Element) -> Optional[Tuple[str, int, int]]:
        from_el = anchor_el.find("xdr:from", NS)
        pic = anchor_el.find("xdr:pic", NS)
        if from_el is None or pic is None:
            return None
        row_el = from_el.find("xdr:row", NS)
        col_el = from_el.find("xdr:col", NS)
        blip = pic.find(".//a:blip", NS)
        if row_el is None or col_el is None or blip is None:
            return None
        r_id = blip.get(f"{{{NS['r']}}}embed")
        if not r_id:
            return None
        try:
            row = int(row_el.text) + 1
            col = int(col_el.text) + 1
        except (TypeError, ValueError):
            return None
        return (r_id, row, col)

    for tag in ("twoCellAnchor", "oneCellAnchor"):
        for el in root.findall(f"xdr:{tag}", NS):
            parsed = extract_anchor(el)
            if parsed:
                anchors.append(parsed)
    return anchors


def map_drawing_rel_to_media(zf: ZipFile, drawing_xml: str) -> Dict[str, str]:
    """Return mapping rId -> media path for a drawing.
    Example: {'rId2': 'xl/media/image5.png'}
    """
    rels_path = drawing_xml.replace("drawings/", "drawings/_rels/") + ".rels"
    rels = _read_xml(zf, rels_path)
    mapping: Dict[str, str] = {}
    if rels is None:
        return mapping
    for rel in rels.findall(".//{*}Relationship"):
        r_id = rel.get("Id")
        target = rel.get("Target")
        if r_id and target and target.startswith("../media/"):
            mapping[r_id] = "xl/media/" + Path(target).name
    return mapping


def discover_image_anchors(zf: ZipFile) -> List[ImageAnchor]:
    results: List[ImageAnchor] = []
    ws_to_drawing = discover_sheet_drawings(zf)
    # Map sheet xml -> sheet name
    wb = _read_xml(zf, "xl/workbook.xml")
    rels = _read_xml(zf, "xl/_rels/workbook.xml.rels")
    id_to_ws: Dict[str, str] = {}
    sheet_name_by_path: Dict[str, str] = {}
    if wb is not None and rels is not None:
        for rel in rels.findall(".//{*}Relationship"):
            r_id = rel.get("Id")
            target = rel.get("Target")
            if r_id and target and target.startswith("worksheets/"):
                id_to_ws[r_id] = f"xl/{target}"
        sheets = wb.find("{*}sheets")
        if sheets is not None:
            for sh in sheets.findall("{*}sheet"):
                r_id = sh.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
                name = sh.get("name") or "Sheet"
                ws_path = id_to_ws.get(r_id)
                if ws_path:
                    sheet_name_by_path[ws_path] = name

    for ws_path, drawing_path in ws_to_drawing.items():
        anchors = parse_drawing_anchors(zf, drawing_path)
        rel_map = map_drawing_rel_to_media(zf, drawing_path)
        sheet_name = sheet_name_by_path.get(ws_path, Path(ws_path).stem)
        for r_id, row, col in anchors:
            media = rel_map.get(r_id)
            if media:
                results.append(ImageAnchor(sheet_name, row, col, media))
    return results


def read_sheet_values(xlsx: Path, sheet_name: str) -> Dict[Tuple[int, int], str]:
    wb = openpyxl.load_workbook(xlsx, data_only=True, read_only=True)
    if sheet_name not in wb.sheetnames:
        return {}
    ws = wb[sheet_name]
    values: Dict[Tuple[int, int], str] = {}
    for row in ws.iter_rows(values_only=True):
        pass  # needed to prime generator in some environments
    ws.reset_dimensions()
    for r in ws.iter_rows(values_only=True):
        # we don't know row index directly here in read_only; iterate with enumerate
        pass
    # Fallback: re-open non-read-only for coordinates
    wb2 = openpyxl.load_workbook(xlsx, data_only=True)
    ws2 = wb2[sheet_name]
    for r in ws2.iter_rows(values_only=False):
        for c in r:
            if isinstance(c.value, str) and c.value.strip():
                values[(c.row, c.column)] = c.value.strip()
    return values


def nearest_name(values: Dict[Tuple[int, int], str], row: int, col: int) -> Optional[str]:
    # Search a neighbourhood around the anchor, favouring column B/C and longer, name-like strings
    best: Tuple[int, str] | None = None
    pattern_bad_cellref = re.compile(r"^[A-Z]{1,3}[0-9]{1,3}$")
    bad_tokens = {
        "G1",
        "G2",
        "G3",
        "S1",
        "S2",
        "S3",
        "PERFECT",
        "TOTAL",
        "PETS GENERAL",
        # Stat labels
        "HP",
        "MANA",
        "MP",
        "STR",
        "CONS",
        "CON",
        "INT",
        "SPRT",
        "ESP",  # Spanish label for SPRT
        "DEX",
    }
    for dr in range(-8, 9):
        rr = row + dr
        for dc in range(-4, 3):  # look slightly further left
            cc = col + dc
            key = (rr, cc)
            text = values.get(key)
            if not text:
                continue
            t = text.strip()
            if len(t) < 3:
                continue
            up = t.upper()
            if up in bad_tokens:
                continue
            if pattern_bad_cellref.match(up):
                continue
            if "!" in t:
                continue
            # must contain letters (not just digits/symbols)
            if not re.search(r"[A-Za-z\u00C0-\u017F]", t):
                continue
            # scoring: longer is better, prefer cols 2-3 (B/C), small penalty as we move away
            base = len(t)
            col_bonus = 8 if cc in (2, 3) else 0
            dist_penalty = abs(dc) + abs(dr)
            score = base + col_bonus - dist_penalty
            if best is None or score > best[0]:
                best = (score, t)
    return best[1] if best else None


def looks_like_pet_region(values: Dict[Tuple[int, int], str], row: int, col: int) -> bool:
    # Search to the right/down for typical stat labels to confirm this anchor is next to a pet table
    labels = {"HP", "MANA", "MP", "STR", "CONS", "CON", "INT", "SPRT", "DEX"}
    found = 0
    for rr in range(row - 5, row + 25):
        for cc in range(col, col + 25):
            t = values.get((rr, cc))
            if not t:
                continue
            if t.strip().upper() in labels:
                found += 1
                if found >= 2:
                    return True
    return False


def slugify(name: str) -> str:
    s = re.sub(r"[^A-Za-z0-9]+", "_", name).strip("_")
    return s or "pet"


def build_english_name_lookup(site_json: Path) -> Dict[str, str]:
    try:
        data = json.loads(site_json.read_text(encoding="utf-8"))
    except Exception:
        return {}
    mapping: Dict[str, str] = {}
    for k, v in data.items():
        disp = v.get("displayName") if isinstance(v, dict) else None
        if isinstance(disp, str) and disp.strip():
            mapping[k.strip()] = disp.strip()
    return mapping


def main(
    xlsx_path: str,
    out_dir: str,
    site_json_path: Optional[str] = None,
    out_map_json: Optional[str] = None,
) -> int:
    xlsx = Path(xlsx_path)
    if not xlsx.exists():
        print("ERROR: not found:", xlsx)
        return 2
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    site_map: Dict[str, str] = {}
    if site_json_path:
        site_map = build_english_name_lookup(Path(site_json_path))

    with ZipFile(xlsx) as zf:
        anchors = discover_image_anchors(zf)
        # Restrict to PETS sheet if available
        if any(a.sheet_name == "PETS" for a in anchors):
            anchors = [a for a in anchors if a.sheet_name == "PETS"]

        values = read_sheet_values(xlsx, anchors[0].sheet_name if anchors else "PETS")

        exported = 0
        mapping_rows: List[str] = []
        icon_map_runtime: Dict[str, str] = {}
        seen_names: set[str] = set()
        for a in anchors:
            if not looks_like_pet_region(values, a.row, a.col):
                continue
            raw_name = nearest_name(values, a.row, a.col)
            if not raw_name:
                continue
            if raw_name.strip().upper() in ("PETS GENERAL",):
                continue
            display = site_map.get(raw_name, None) or raw_name
            base = slugify(display)
            src_name = Path(a.media_path).name
            suffix = Path(src_name).suffix.lower() or ".png"
            # Avoid collisions
            if display in seen_names:
                # skip duplicates (one icon per pet)
                continue
            dest = out / f"{base}{suffix}"
            idx = 2
            while dest.exists():
                dest = out / f"{base}_{idx}{suffix}"
                idx += 1
            # Copy from XLSX zip
            with zf.open(a.media_path) as src, dest.open("wb") as dst:
                shutil.copyfileobj(src, dst)
            mapping_rows.append(f"{dest.name},{raw_name},{display}")
            images_prefix = f"assets/images/{Path(out).name}/"
            icon_map_runtime[display] = images_prefix + dest.name
            exported += 1
            seen_names.add(display)

    # Write mapping CSV next to icons
    (out / "_mapping.csv").write_text(
        "filename,raw_name,display_name\n" + "\n".join(mapping_rows),
        encoding="utf-8",
    )
    if out_map_json:
        # Write the runtime-built mapping (handles commas in fields)
        icon_map = icon_map_runtime
        out_json_path = Path(out_map_json)
        out_json_path.parent.mkdir(parents=True, exist_ok=True)
        out_json_path.write_text(
            json.dumps(icon_map, ensure_ascii=False, indent=2), encoding="utf-8"
        )
    print(f"Exported {exported} icons to {out}")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(
            "Usage: python scripts/export_pet_icons_from_excel.py <BM.xlsx> <out_dir> [site_pets_json] [out_map_json]"
        )
        sys.exit(1)
    sys.exit(
        main(
            sys.argv[1],
            sys.argv[2],
            sys.argv[3] if len(sys.argv) > 3 else None,
            sys.argv[4] if len(sys.argv) > 4 else None,
        )
    )
