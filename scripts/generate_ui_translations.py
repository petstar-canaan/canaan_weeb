import json
import urllib.parse
import urllib.request
from pathlib import Path

TARGET_LANGS = ["es", "it", "de", "pt", "ja", "zh-CN", "zh-TW", "tl"]

TERMS = {
    "navFusion": "Fusion Tables",
    "siteTitle": "Canaan Fusion Atlas",
    "heroTitle": "Master Every Pet Fusion",
    "heroSubtitle": "Browse official growth values from Genius to Ultimate and plan your perfect companion.",
    "fusionHeading": "Fusion Planner",
    "fusionDescription": "Select a pet to inspect every fusion stage with clean, game-accurate stats.",
    "noResults": "No pet matches your search.",
    "expandHint": "Click to reveal detailed fusion values.",
    "searchPlaceholder": "Search for a pet...",
}


def translate(text: str, target: str) -> str:
    url = (
        "https://translate.googleapis.com/translate_a/single"
        "?client=gtx&sl=en&tl=" + target + "&dt=t&q=" + urllib.parse.quote(text)
    )
    with urllib.request.urlopen(url) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return "".join(fragment[0] for fragment in data[0]).strip()


translations = {}
for lang in TARGET_LANGS:
    translations[lang] = {key: translate(value, lang) for key, value in TERMS.items()}

output_path = Path("data/ui-translations.json")
output_path.write_text(json.dumps(translations, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Wrote translations to {output_path}")
