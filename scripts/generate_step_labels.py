import json
import urllib.parse
import urllib.request
from pathlib import Path

TARGET_LANGS = ["es", "it", "de", "pt", "ja", "zh-CN", "zh-TW", "tl"]

def translate(text: str, target: str) -> str:
    url = (
        "https://translate.googleapis.com/translate_a/single"
        "?client=gtx&sl=en&tl=" + target + "&dt=t&q=" + urllib.parse.quote(text)
    )
    with urllib.request.urlopen(url) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return "".join(fragment[0] for fragment in data[0]).strip()

result = {lang: translate("Step", lang) for lang in TARGET_LANGS}
Path("data/step-translations.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8"
)
print("Saved step translations.")
