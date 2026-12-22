<img src="brand/logo.svg" alt="Catchwork" width="420">

A new quilt of cats every day.

Catchwork is a daily logic puzzle. Tuck one sleeping cat into every row, column and patch of the quilt, and don't let any two touch. Every quilt has exactly one solution and never needs a guess.

**[Play it](https://xxpacificxx.github.io/catwork-/play/)** or **[visit the website](https://xxpacificxx.github.io/catwork-/)**

## Install it

Catchwork is a web app, so it installs from the browser and then works offline. The website has steps for iPhone, Android, Windows and Mac.

## Run it on your computer

There is nothing to build and there are no dependencies. Start any static file server in this folder, for example:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## What's in here

| Path | What it is |
| --- | --- |
| `index.html`, `site.css`, `site.js` | The website |
| `play/` | The game |
| `puzzle.js` | Makes quilts, solves them and rates their difficulty |
| `quilt.css` | Patch colours and patterns, shared by the website and the game |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installing and offline play |
| `brand/` | Logos and brand sheet |

## How the quilts are made

`puzzle.js` turns the date into a quilt, so everyone gets the same one each day without a server. It places the cats, grows patches around them, then reshapes the patches until only one solution is left. A second solver works through the quilt the way a person would and rates it easy, medium or hard. Quilts that would need a guess are thrown away.

Changing how `puzzle.js` makes quilts also changes every future daily quilt. Games already started keep their own copy.

After adding or renaming a file that must work offline, add it to `FILES` in `sw.js` and raise the number in `CACHE`.
