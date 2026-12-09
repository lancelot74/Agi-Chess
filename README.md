# Agi-Chess · Шатрын танхим

An interactive Mongolian-language chess workbook. The endgame collection contains 139 chapters with recorded moves, alternative lines, and original written commentary where included in the PGN. On the board, choose a chapter and step through its moves. Green dots indicate notes.

The original PGN and its attribution are preserved in `study.pgn`. The video catalog is a placeholder; purchasing and payments are not enabled.

## Run locally

Open `docs/index.html` in a browser, or run `python -m http.server --directory docs`.

## Rebuild the study

```sh
python -m pip install -r requirements.txt
python build_study.py study.pgn docs/study.js
```

Deploy `docs/` as static files. No server, environment variables, analytics, or accounts are required.
