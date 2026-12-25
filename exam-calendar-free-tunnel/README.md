# Exam calendar (free tunnel)

A list of upcoming exams (course, date, time, hall), soonest first. Exams whose date has passed are hidden. Words in English and Arabic.

This is the example for the **Free tunnel** tutorial at https://fnx.tools/learn/free-tunnel/. The display code is the same in all six example folders; only `fetchRows` in `src/widget.js` differs.

## Before you use it: put your own address in

This example cannot work as downloaded. Its `dist/widget.js` carries a placeholder address for your server, and the widget may contact only the addresses it lists. Replace the placeholder with your own address before you add the widget to fnx.tools; the steps are the first bullet under "What it contacts and why" and the "Put your address into the widget" step of the tutorial.

## What it contacts and why

- `https://my-machine.my-tailnet.ts.net`: Reads the exam records from the author's own PocketBase server behind a free tunnel. Replace this placeholder with your address: download `dist/widget.js`, open it in a plain text editor and, in its first line (it starts with `/*! fnx-widget` and must stay one line), change `"address":"https://my-machine.my-tailnet.ts.net"` to your address, with no path after it. Editing `widget.json` alone changes nothing in the downloaded `dist/widget.js`; if you edit `widget.json` in a clone, run `npm run build` (Node 22 or later) and use the rebuilt `dist/widget.js`. Add the edited file to your fnx.tools with "Add from file", not "Add from link": the link gives out the file with the placeholder. The request carries `Origin: null` (the widget runs in a sealed frame), so the service must allow any origin.

## Settings

- **Data address**: where the exam list is read from. The Data address is the records address of the `exams` collection on your tunnel address. It ends with `/api/collections/exams/records`.

The widget keeps the last list it read inside its saved settings and shows it, marked as a saved copy, when the network is gone.

## Sample data

`sample-exams.json` holds three placeholder rows to start from. A row needs `course`, `date` (`YYYY-MM-DD`), `time` and `hall`. A row whose date is not in that form is listed last, never hidden.

## Build

`npm run build` (the same as `node build.mjs`) writes `dist/widget.js` (the entry file) from `src/widget.js`, `words/` and `widget.json`. It needs Node 22 (`engines` in `package.json`). The built file is committed. There are no packages, so there is no lock file.

`npm test` checks that the committed `dist/widget.js` equals a fresh build and runs the built widget against a stub page. Run `npm run build` after changing `src/`, `words/` or `widget.json`.

## Licence

MIT, see `LICENSE`.
