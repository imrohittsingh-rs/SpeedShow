# Typing passages

The sentence data in `easy.js`, `medium.js`, and `hard.js` was selected from
Tatoeba's CC0 sentence export (`sentences_CC0.csv`, downloaded 2026-12-04).
The export is available at <https://downloads.tatoeba.org/exports/sentences_CC0.csv>.
Tatoeba identifies this subset as released under CC0 1.0 Universal; see
<https://tatoeba.org/en/downloads>.

Each entry keeps its Tatoeba sentence ID. Selection was automated and based on
sentence length, common-word frequency, punctuation, and a technical vocabulary
list. The labels describe typing difficulty and are not editorial quality ratings.

- Easy: 500 short sentences using frequent words.
- Medium: 500 longer sentences with internal punctuation.
- Hard: 500 longer sentences containing technical terms and a clause or punctuation cue.

To reproduce the selection, put the downloaded export at the project root as
`tatoeba-cc0.csv` and run `python scripts/prepare_passages.py`.
