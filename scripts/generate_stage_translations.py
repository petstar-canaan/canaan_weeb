import json
import urllib.parse
import urllib.request
from pathlib import Path

TARGET_LANGS = ["es", "it", "de", "pt", "ja", "zh-CN", "zh-TW", "tl"]
STAGE_NAMES = [
    "Genius 1",
    "Genius 2",
    "Genius 3",
    "Supreme 1",
    "Supreme 2",
    "Supreme 3",
    "Ultimate",
]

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
    translations[lang] = {stage: translate(stage, lang) for stage in STAGE_NAMES}

Path("data/stage-translations.json").write_text(
    json.dumps(translations, ensure_ascii=False, indent=2),
    encoding="utf-8",
)
print("Saved stage translations.")
