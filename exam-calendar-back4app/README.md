# Exam calendar (Back4App)

A list of upcoming exams (course, date, time, hall), soonest first. Exams whose date has passed are hidden. Words in English and Arabic.

This is the example for the **Back4App** tutorial at https://fnx.tools/learn/back4app/. The display code is the same in all six example folders; only `fetchRows` in `src/widget.js` differs.

## What it contacts and why

- `https://parseapi.back4app.com`: Reads the exam rows from the author's Back4App class. It is declared in `widget.json`. The request carries `Origin: null` (the widget runs in a sealed frame), so the service must allow any origin.

## Settings

- **Data address**: where the exam list is read from. The Data address is the class address, for example `https://parseapi.back4app.com/classes/Exam`. The application ID and the REST key sit in the widget's settings, so anyone who opens them can read them. That is only safe because the class allows the public nothing but Find and Get (no Create, Update, Delete or Add Field); set that in the class's Security tab before you use the keys. Never put any other key and nothing private there.
- **Application ID**: shown in the widget's Settings.
- **REST API key**: shown in the widget's Settings.

The widget keeps the last list it read inside its saved settings and shows it, marked as a saved copy, when the network is gone.

## Sample data

`sample-exams.json` holds three placeholder rows to start from. A row needs `course`, `date` (`YYYY-MM-DD`), `time` and `hall`. A row whose date is not in that form is listed last, never hidden.

## Build

`npm run build` (the same as `node build.mjs`) writes `dist/widget.js` (the entry file) from `src/widget.js`, `words/` and `widget.json`. It needs Node 22 (`engines` in `package.json`). The built file is committed. There are no packages, so there is no lock file.

`npm test` checks that the committed `dist/widget.js` equals a fresh build and runs the built widget against a stub page. Run `npm run build` after changing `src/`, `words/` or `widget.json`.

## Licence

MIT, see `LICENSE`.
