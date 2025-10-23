import json
import os
import re
from pathlib import Path

import openpyxl

WORKBOOK_PATH = Path(r"C:\Users\33666\Downloads\BM.xlsx")
OUTPUT_DIR = Path("assets/images/pets")

slugify_pattern = re.compile(r"[^a-z0-9]+")


def slugify(name: str) -> str:
    lowered = name.lower()
    ascii_name = lowered.encode("ascii", "ignore").decode("ascii")
    slug = slugify_pattern.sub("-", ascii_name).strip("-")
    return slug or "pet"


def main() -> None:
    wb = openpyxl.load_workbook(WORKBOOK_PATH, data_only=True)
    ws = wb["PETS"]

    entries = []
    for cell in ws["B"]:
        value = cell.value
        if not isinstance(value, str):
            continue
        stripped = value.strip()
        if not stripped or stripped.startswith("PETS"):
            continue
        if not any("a" <= ch.lower() <= "z" for ch in stripped):
            continue
        entries.append((cell.row, stripped))
    entries.sort()

    images = sorted(
        ((img.anchor._from.row, img) for img in ws._images), key=lambda item: item[0]
    )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    mapping = {}

    count = 0
    for (name_row, name), (img_row, img) in zip(entries, images):
        filename = slugify(name) or f"pet-{count}"
        ext = (img.format or "png").lower()
        if not ext.startswith("."):
            ext = "." + ext
        output_path = OUTPUT_DIR / f"{filename}{ext}"

        # Handle duplicates by appending index
        suffix = 1
        candidate = output_path
        while candidate.exists():
            candidate = OUTPUT_DIR / f"{filename}-{suffix}{ext}"
            suffix += 1
        output_path = candidate

        with output_path.open("wb") as handle:
            handle.write(img._data())

        relative_path = os.path.relpath(output_path, Path(".")).replace("\\", "/")
        mapping[name] = relative_path
        count += 1
        print(f"Wrote {output_path} (name row {name_row}, img row {img_row})")

    mapping_path = Path("data/pet-icon-map.json")
    mapping_path.parent.mkdir(parents=True, exist_ok=True)
    with mapping_path.open("w", encoding="utf-8") as handle:
        json.dump(mapping, handle, ensure_ascii=False, indent=2)
    print(f"Saved mapping for {len(mapping)} pets to {mapping_path}")

    print(f"Exported {count} pet icons to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
