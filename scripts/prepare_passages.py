"""Curate 500 typing passages per level from Tatoeba's CC0 sentence dump."""

import csv
import json
import random
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tatoeba-cc0.csv"
OUT = ROOT / "src" / "data"
WORD = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)?")
TECH_TERMS = set("""
algorithm algorithmic analytics API application architecture array artificial
intelligence authentication authorization bandwidth binary bit boolean browser
cache capacitor cell cellular chromosome circuit client cloud code compiler
computation computational computer computing concurrency configuration console
 database data dataset debugging decimal decomposition encryption endpoint
 energy entropy enzyme equation evolution experiment firmware function
 gene genetic genome geometry GPU graph hardware hypothesis immune immunity
 index inference infrastructure input interface internet interpreter iteration
 kernel latency layer learning library linear logic machine matrix memory
 metadata method microprocessor migration model module molecule monitor
 nanometer network neuron neuroscience nucleotide object optimization output
 packet parameter peripheral platform plugin polymer processor programming
 protocol protein quantum query queue recursion register repository request
 research resolution resource runtime satellite science scientific sensor
 server signal simulation software solution source statistics storage string
 structure syntax system technology theorem theory thermal transistor variable
 vector version virtual virus voltage web wavelength wireless
""".split())
COMMON_BLOCKLIST = {"fuck", "fucking", "shit", "bitch", "bastard", "damn"}


def words(text):
    return WORD.findall(text.lower())


def usable(text):
    return (
        20 <= len(text) <= 220
        and text[-1:] in ".!?"
        and not any(mark in text for mark in "<>={}[]\\|@#$%^*_~")
        and not any(word in COMMON_BLOCKLIST for word in words(text))
        and not re.search(r"https?://|www\.|\b\w+@\w+", text, re.I)
        and bool(re.fullmatch(r"[\w\s.,!?;:'’\"()\-–—]+", text, re.UNICODE))
    )


def main():
    rows = []
    frequencies = Counter()
    seen = set()
    with SOURCE.open(encoding="utf-8", newline="") as source:
        for row in csv.reader(source, delimiter="\t"):
            if len(row) != 4 or row[1] != "eng":
                continue
            sentence_id, _, text, _ = row
            normalized = " ".join(text.split())
            key = normalized.casefold()
            if key in seen or not usable(normalized):
                continue
            seen.add(key)
            token_list = words(normalized)
            frequencies.update(token_list)
            rows.append({"id": sentence_id, "text": normalized, "words": token_list})

    common = {word for word, _ in frequencies.most_common(2500)}
    hard, medium, easy = [], [], []
    for row in rows:
        text, tokens = row["text"], row["words"]
        count = len(tokens)
        technical = any(token in TECH_TERMS for token in tokens)
        complex_clause = any(token in tokens for token in ("which", "although", "whereas", "therefore", "because", "while", "unless", "whose"))
        punctuated = any(mark in text[:-1] for mark in ",;:—–")
        entry = {"id": row["id"], "text": text}
        if technical and count >= 9 and (complex_clause or punctuated or count >= 15):
            hard.append(entry)
        elif 9 <= count <= 20 and punctuated and count / max(len(set(tokens)), 1) < 1.8:
            medium.append(entry)
        elif 3 <= count <= 9 and all(token in common for token in tokens) and not any(mark in text[:-1] for mark in ",;:—–"):
            easy.append(entry)

    chooser = random.Random(20261204)
    for group in (hard, medium, easy):
        chooser.shuffle(group)

    chosen = {"hard": hard[:500], "medium": [], "easy": easy[:500]}
    used = {entry["id"] for entry in chosen["hard"] + chosen["easy"]}
    chosen["medium"] = [entry for entry in medium if entry["id"] not in used][:500]

    counts = {level: len(entries) for level, entries in chosen.items()}
    print(f"Available: easy={len(easy)}, medium={len(medium)}, hard={len(hard)}")
    print(f"Selected: {counts}")
    if any(count != 500 for count in counts.values()):
        raise SystemExit("Not enough eligible sentences for all difficulty levels.")

    OUT.mkdir(parents=True, exist_ok=True)
    for level, entries in chosen.items():
        variable = f"{level}Passages"
        payload = json.dumps(entries, ensure_ascii=False, indent=2)
        (OUT / f"{level}.js").write_text(f"export const {variable} = {payload};\n", encoding="utf-8")


if __name__ == "__main__":
    main()
