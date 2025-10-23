import json
import unicodedata
from pathlib import Path

DATA_PATH = Path("data/pets.json")
ENGLISH_MAP_PATH = Path("data/pet-name-map.json")
OUTPUT_JSON = Path("data/pets.enriched.json")
OUTPUT_JS = Path("data/pets.enriched.js")
OVERRIDES_PATH = Path("data/pet-name-overrides.json")


def normalize_key(value: str) -> str:
    return unicodedata.normalize("NFKC", value)


def main() -> None:
    pets = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    english_map = {}
    if ENGLISH_MAP_PATH.exists():
        english_map = json.loads(ENGLISH_MAP_PATH.read_text(encoding="utf-8"))
    overrides = {}
    if OVERRIDES_PATH.exists():
        overrides = json.loads(OVERRIDES_PATH.read_text(encoding="utf-8"))

    enriched = {}
    for raw_name, payload in pets.items():
        key = normalize_key(raw_name)
        display_name = (
            overrides.get(raw_name)
            or overrides.get(key)
            or english_map.get(raw_name)
            or english_map.get(key)
            or key
        )
        enriched[key] = {
            "displayName": display_name,
            "stats": payload.get("stats", {}),
            "total": payload.get("total", {}),
        }

    OUTPUT_JSON.write_text(
        json.dumps(enriched, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    OUTPUT_JS.write_text(
        "window.PET_DATA = "
        + json.dumps(enriched, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )
    print(
        f"Wrote enriched dataset for {len(enriched)} pets to {OUTPUT_JSON} and {OUTPUT_JS}"
    )


if __name__ == "__main__":
    main()
