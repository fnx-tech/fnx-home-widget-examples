# Exam calendar (GitHub file)

A list of upcoming exams (course, date, time, hall), soonest first. Exams whose date has passed are hidden. Words in English and Arabic.

This is the example for the **GitHub file** tutorial at https://fnx.tools/learn/github-file/. The display code is the same in all six example folders; only `fetchRows` in `src/widget.js` differs.

## What it contacts and why

- `https://raw.githubusercontent.com`: Reads the exam list from the author's exams.json file on GitHub. It is declared in `widget.json`. The request carries `Origin: null` (the widget runs in a sealed frame), so the service must allow any origin.

## Settings

- **Data address**: where the exam list is read from. The Data address is the raw address of `exams.json`. GitHub may keep an edited file cached for several minutes.

The widget keeps the last list it read inside its saved settings and shows it, marked as a saved copy, when the network is gone.

## Sample data

`sample-exams.json` holds three placeholder rows to start from. A row needs `course`, `date` (`YYYY-MM-DD`), `time` and `hall`. A row whose date is not in that form is listed last, never hidden.

## Build

`npm run build` (the same as `node build.mjs`) writes `dist/widget.js` (the entry file) from `src/widget.js`, `words/` and `widget.json`. It needs Node 22 (`engines` in `package.json`). The built file is committed. There are no packages, so there is no lock file.

`npm test` checks that the committed `dist/widget.js` equals a fresh build and runs the built widget against a stub page. Run `npm run build` after changing `src/`, `words/` or `widget.json`.

## Licence

MIT, see `LICENSE`.
