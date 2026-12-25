# Exam calendar (Google Sheets)

A list of upcoming exams (course, date, time, hall), soonest first. Exams whose date has passed are hidden. Words in English and Arabic.

This is the example for the **Google Sheets** tutorial at https://fnx.tools/learn/google-sheets/. The display code is the same in all six example folders; only `fetchRows` in `src/widget.js` differs.

## What it contacts and why

- `https://script.google.com`: Starts the request for the exam rows to the author's Google Apps Script web app.
- `https://script.googleusercontent.com`: Google passes the web app's reply on from this address, so the rows are read from here.

Both are declared in `widget.json`, exactly: a widget cannot declare a wildcard. The request is a plain GET with no custom headers (so no preflight) and carries `Origin: null` (the widget runs in a sealed frame); both Google hosts must answer with `Access-Control-Allow-Origin` for the read to work.

## Settings

- **Sheet columns**: before importing `sample-exams.csv` or typing rows, select columns B (date) and C (time), open Format > Number and choose Plain text. Otherwise the sheet turns the date into a real date and shows it as `1/15/2030`. The widget reads `M/D/YYYY` as month first, so a day-first sheet can be misread; Plain text avoids that.
- **Data address**: the web app's `/exec` address, `https://script.google.com/macros/s/<id>/exec`. The script is deployed with "Execute as: Me" and "Who has access: Anyone", so anyone with the address can read the first sheet's rows. It answers a JSON list of `{course, date, time, hall}` objects.

The widget keeps the last list it read inside its saved settings and shows it, marked as a saved copy, when the network is gone.

## Sample data

`sample-exams.csv` holds three placeholder rows to start from; `sample-address.txt` shows the address form; `apps-script.gs` is the script to paste into the sheet. A row needs `course`, `date` (`YYYY-MM-DD`), `time` and `hall`. A row whose date is not in that form is listed last, never hidden.

## Build

`npm run build` (the same as `node build.mjs`) writes `dist/widget.js` (the entry file) from `src/widget.js`, `words/` and `widget.json`. It needs Node 22 (`engines` in `package.json`). The built file is committed. There are no packages, so there is no lock file.

`npm test` checks that the committed `dist/widget.js` equals a fresh build and runs the built widget against a stub page. Run `npm run build` after changing `src/`, `words/` or `widget.json`.

## Licence

MIT, see `LICENSE`.
