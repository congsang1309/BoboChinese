# Lesson audio

Clips are made offline with the free Kokoro v1.0 model (sherpa-onnx release `kokoro-multi-lang-v1_0`), male voice `zm_yunxi` (id 50).
Tones come from the textbook pinyin (Taiwan readings, neutral tones, 不/一 changes), plus 3-3 tone sandhi, so they are not guessed from characters.

1. `python3 syl.py` builds the pinyin-to-phoneme table.
2. Export the texts to `texts.json` ([hanzi, pinyin] pairs from lessons.json).
3. `python3 run2.py 50 out` writes `out/NNNN.mp3` and `out/index.json`. Copy into `audio/v2/` with ids prefixed `v2/`.

## v3 clips (Dec 15 2026)
Word examples and the longer dialogues: `node content/build.js` adds pinyin (content/py.js), then texts that are not in `audio/index.json` yet are exported to `texts.json`, recorded with `run2.py 50`, and copied to `audio/v3/NNNN.mp3` with ids `v3/NNNN`.

## v4 clips (Dec 15 2026)
Radicals: the 214 radical names and the 10 words of each A1 radical (content/r1.js, r2.js). Texts not in `audio/index.json` were exported as [hanzi, pinyin] pairs from lessons.json `radicals`, recorded with `run2.py 50`, and copied to `audio/v4/NNNN.mp3` with ids `v4/NNNN`.
