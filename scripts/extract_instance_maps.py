import json
import sys
from pathlib import Path
from zipfile import ZipFile


def derive_label_from_name(name: str) -> str:
    base = Path(name).stem
    # heuristique simple
    base = base.replace("_", " ").replace("-", " ")
    base = base.strip()
    if not base:
        return "Map"
    return base.title()


def extract_images_from_xlsx(xlsx_path: Path, out_dir: Path) -> list[dict]:
    out_dir.mkdir(parents=True, exist_ok=True)
    items: list[dict] = []
    with ZipFile(xlsx_path) as zf:
        media_files = [m for m in zf.namelist() if m.startswith("xl/media/")]
        idx = 1
        for m in media_files:
            suffix = Path(m).suffix.lower()
            if suffix not in {".png", ".jpg", ".jpeg", ".webp"}:
                continue
            target_name = f"map_{idx:03d}{suffix}"
            target_path = out_dir / target_name
            with zf.open(m) as src, target_path.open("wb") as dst:
                dst.write(src.read())
            items.append(
                {
                    "name": derive_label_from_name(Path(m).name),
                    "image": str(target_path.as_posix()).split("canaan_site/")[-1],
                }
            )
            idx += 1
    return items


def main(xlsx: str, out_img_dir: str, out_json: str) -> int:
    xlsx_path = Path(xlsx)
    if not xlsx_path.exists():
        print(f"ERROR: not found: {xlsx_path}")
        return 1
    out_dir = Path(out_img_dir)
    items = extract_images_from_xlsx(xlsx_path, out_dir)
    data = {"maps": items}
    out_json_path = Path(out_json)
    out_json_path.parent.mkdir(parents=True, exist_ok=True)
    out_json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Exported {len(items)} images -> {out_dir}")
    print(f"Wrote {out_json_path}")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(
            "Usage: python scripts/extract_instance_maps.py <BM.xlsx> <assets/images/maps> <assets/data/instance-maps.json>"
        )
        sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2], sys.argv[3]))

