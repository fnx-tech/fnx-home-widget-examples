# Exam calendar (Fenix storage)

A list of upcoming exams (course, date, time, hall), soonest first. Exams whose date has passed are hidden. Words in English and Arabic.

This is the example for the **Fenix storage** tutorial at https://fnx.tools/learn/fenix-storage/. The display code is the same in all six example folders; only `fetchRows` in `src/widget.js` differs.

## What it contacts and why

- `https://data.fnx.tools`: Reads the exam list from the author's Fenix Space. It is declared in `widget.json`. The request carries `Origin: null` (the widget runs in a sealed frame), so the service must allow any origin.

## Settings

- **Data address**: the Space's list address, in the form `https://data.fnx.tools/:<space>/api/content/items/exams`, where `<space>` is your Space's name and `exams` the list's name. Fenix gives you the address in its answer to your storage request.
- **Read key**: the Space's public read key, which Fenix sends you privately. The widget sends it in the `api-key` header of every read. Everything stored in a Space is public.

The widget accepts a JSON list, or an object with the list under `items`. The Space must answer with `Access-Control-Allow-Origin: *`, because the `api-key` header makes the browser send a preflight from the widget's sealed frame.

The widget keeps the last list it read inside its saved settings and shows it, marked as a saved copy, when the network is gone.

## Sample data

`sample-exams.json` holds three placeholder rows to start from. A row needs `course`, `date` (`YYYY-MM-DD`), `time` and `hall`. A row whose date is not in that form is listed last, never hidden.

## Build

`npm run build` (the same as `node build.mjs`) writes `dist/widget.js` (the entry file) from `src/widget.js`, `words/` and `widget.json`. It needs Node 22 (`engines` in `package.json`). The built file is committed. There are no packages, so there is no lock file.

`npm test` checks that the committed `dist/widget.js` equals a fresh build and runs the built widget against a stub page. Run `npm run build` after changing `src/`, `words/` or `widget.json`.

## Licence

MIT, see `LICENSE`.
