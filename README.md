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

## Piece artwork

The 12 board images in `docs/pieces/` are adapted from artwork by Colin M. L. Burnett from the [Wikimedia Commons standard transparent chess set](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard_transparent), shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). For the website, the outlines are thinner and the black knight’s white accent has been redrawn with a finer stroke. In the source filenames, `l` denotes a white piece and `d` a black piece. The supplied printout served only as a visual reference and is not included in this repository.
