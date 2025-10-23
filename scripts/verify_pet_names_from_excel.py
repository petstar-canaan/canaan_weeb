import json
import sys
from pathlib import Path
import openpyxl


def extract_pet_names_from_xlsx(xlsx_path: Path) -> list[str]:
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)
    names: set[str] = set()
    if "PETS" not in wb.sheetnames:
        return []
    ws = wb["PETS"]
    # Heuristique: lignes dont la colonne B est du texte et la ligne contient au moins un des marqueurs G1..S3/PERFECT
    markers = {"G1", "G2", "G3", "S1", "S2", "S3", "PERFECT"}
    for row in ws.iter_rows(values_only=True):
        cells = list(row)
        if not cells:
            continue
        col_b = cells[1] if len(cells) > 1 else None
        if isinstance(col_b, str) and col_b.strip():
            row_texts = {str(c).strip() for c in cells if isinstance(c, (str,))}
            if row_texts & markers:
                names.add(col_b.strip())
    return sorted(names)


def main(xlsx: str, site_json: str) -> int:
    xlsx_p = Path(xlsx)
    site_p = Path(site_json)
    if not xlsx_p.exists():
        print(f"ERROR: not found {xlsx_p}")
        return 2
    site = json.loads(site_p.read_text(encoding="utf-8"))
    site_names = set(site.keys())
    excel_names = extract_pet_names_from_xlsx(xlsx_p)

    # rapport
    missing_in_site = [n for n in excel_names if n not in site_names]
    print("Excel names:", len(excel_names))
    print("Site pets:", len(site_names))
    print("Missing in site:", len(missing_in_site))
    for n in missing_in_site[:50]:
        print(" -", n)
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python scripts/verify_pet_names_from_excel.py <BM.xlsx> data/pets.json")
        sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2]))

