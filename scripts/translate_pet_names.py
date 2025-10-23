import json
import re
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

DATA_PATH = Path("data/pets.json")
OUTPUT_PATH = Path("data/pet-name-map.json")

NON_LATIN_PATTERN = re.compile(r"[^\u0000-\u007F]")


def call_translate(query: str, source: str = "auto") -> str:
    url = (
        "https://translate.googleapis.com/translate_a/single"
        "?client=gtx&dt=t&tl=en"
        f"&sl={source}&q={urllib.parse.quote(query)}"
    )
    with urllib.request.urlopen(url) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    fragments = payload[0]
    translated = "".join(segment[0] for segment in fragments if segment and segment[0])
    return translated.strip()


def post_process(text: str) -> str:
    normalized = (
        unicodedata.normalize("NFKD", text)
        .encode("ascii", "ignore")
        .decode("ascii")
    )
    normalized = " ".join(normalized.split())
    # Title-case while keeping common connectors lowercase
    words = normalized.split()
    connectors = {"and", "or", "of", "the", "in", "on", "with"}
    title_words = []
    for idx, word in enumerate(words):
        lower = word.lower()
        if idx > 0 and lower in connectors:
            title_words.append(lower)
        else:
            title_words.append(lower.capitalize())
    return " ".join(title_words).replace("  ", " ").strip()


def translate(name: str) -> str:
    query = name.strip()
    if not query:
        return name
    candidates = []
    try:
        candidates.append(call_translate(query, "auto"))
    except Exception:
        candidates.append("")
    if (not candidates[-1]) or candidates[-1].lower() == query.lower():
        try:
            candidates.append(call_translate(query, "es"))
        except Exception:
            candidates.append("")
    if (
        (not candidates[-1]) or candidates[-1].lower() == query.lower()
    ) and NON_LATIN_PATTERN.search(query):
        try:
            candidates.append(call_translate(query, "zh-CN"))
        except Exception:
            candidates.append("")

    translated = ""
    for candidate in candidates:
        if candidate and candidate.lower() != query.lower():
            translated = candidate
            break
    if not translated:
        translated = query
    return post_process(translated)


def main() -> None:
    dataset = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    names = list(dataset.keys())
    mapping = {}
    for index, name in enumerate(names, start=1):
        try:
            mapping[name] = translate(name)
        except Exception as exc:
            print(f"[WARN] Failed to translate '{name}': {exc}")
            mapping[name] = name
        if index % 10 == 0:
            time.sleep(0.35)
    OUTPUT_PATH.write_text(
        json.dumps(mapping, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Generated {len(mapping)} name translations at {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
