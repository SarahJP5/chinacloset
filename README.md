# Sarah's China Closet

A small website that shows my antique glass collection. Visitors can search, filter by glass type, and sort by CPM or age.

It is plain HTML, CSS and JavaScript. There is nothing to install.

## What you need

[Node.js](https://nodejs.org) version 22 or newer, and Python 3 (already on a Mac) to preview the site.

## The three commands

| Command | What it does |
| --- | --- |
| `npm run build` | Reads `data/collection.csv` and rewrites `docs/items.json` |
| `npm start` | Previews the site at <http://127.0.0.1:8000> (press Ctrl+C to stop) |
| `npm test` | Runs all the tests |

## Adding a new piece

1. Open `data/collection.csv` in Sheets or Excel and add a row at the bottom.
2. Save or export it as CSV over the same file, keeping the same column headings.
3. Run `npm run build`. It prints how many pieces it found.
4. Run `npm start` and look at the site.

Columns:

| Column | Notes |
| --- | --- |
| Item Name | **Required** |
| Type | **Required.** Uranium, Custard, Vaseline, Jadeite, Carnival, or a new type. A new type appears in the filter automatically |
| Production Company | Optional |
| Pattern Name | Optional |
| Production Dates | Optional, like `1930-1939`. Sorting by age uses the first year |
| Avg Sale Price | Optional, a number like `25` or `$25.00` |
| CPM ( no alpha ) | Optional, a number. `n/a` or blank is fine |
| Image | Optional, the file name of a photo, like `goblet.jpg` |

Blank cells are simply left off the card. If a row has no Item Name or Type, the build stops and tells you which row.

## Adding photos

1. Create a folder called `images` inside `docs` (it does not exist yet).
2. Put the photo there, for example `docs/images/goblet.jpg`.
3. Type `goblet.jpg` in that piece's Image column, then run `npm run build`.

Cards without a photo show "No photo yet".

## Publishing updates

The site is hosted free on GitHub Pages at <https://sarahjp5.github.io/chinacloset/>, served from the `docs` folder of the `main` branch.

After adding pieces or photos:

1. Run `npm run build` and `npm test`.
2. Commit: `git add -A` then `git commit -m "Add new pieces"`.
3. Run `git push`. The site updates in a minute or two.

This repo uses my personal GitHub account (remote `git@github-personal:SarahJP5/chinacloset.git`), so it will not touch the work account.

## Ideas and to-dos

Features I want to add to the site are listed in [TODO.md](TODO.md).

## How it is organized

```
data/collection.csv     The one file you edit
scripts/build-data.js   Turns the CSV into docs/items.json
docs/                   The website (this is everything a web host needs)
  index.html, style.css, app.js
  lib.js                Search, filter, sort and summary logic
  items.json            Generated. Do not edit by hand
tests/                  Automated tests
```

`docs/items.json` is rebuilt from the CSV every time, so always change the CSV, not the JSON.
