# Developing Too Many Outlaws

The game you play is `index.html`. It is **built** from the source in `src/`; never edit `index.html` by hand.

| Folder | What it holds |
| --- | --- |
| `src/shell.html` | The page around the game: head, styles, canvas, and the marker where the game code goes |
| `src/legacy/` | The game code, one file per section, loaded in file-name order (000 first) |
| `build/build.mjs` | Joins `src/` into `index.html` and stamps the version into `index.html` and `sw.js` |
| `tests/run_tests.py` | Automated tests: every stage, every mode, key mechanics, touch, and screenshot comparisons |
| `tests/baseline/` | The screenshots the tests compare against |

## Everyday commands

```
node build/build.mjs            # build index.html + sw.js with a new version stamp
node build/build.mjs --check    # confirm src/ rebuilds the current index.html exactly
python3 tests/run_tests.py      # run all tests (needs Python, Playwright and Chrome)
python3 tests/run_tests.py --update   # accept new screenshots as the baseline after an intended visual change
python3 tests/run_tests.py smoke      # run only tests whose name contains "smoke"
```

The tests run the game with a fixed clock and seeded random numbers, so the same build draws the same frames.

## Where this is going

`src/legacy/` is stage 1 of the engine rebuild (see the architecture plan). Later stages move code out of it into
`engine/`, `shooter/` and `game/`, with each stage checked against these tests and screenshots.
