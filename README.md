# fnx-home-widget-examples

Six versions of one widget, the exam calendar, each reading its list from a different place. Copy one folder to start your own widget.

| Folder | Where the list is kept | Tutorial |
| --- | --- | --- |
| `exam-calendar-google-sheets/` | Google Sheets | https://fnx.tools/learn/google-sheets/ |
| `exam-calendar-github-file/` | GitHub file | https://fnx.tools/learn/github-file/ |
| `exam-calendar-back4app/` | Back4App | https://fnx.tools/learn/back4app/ |
| `exam-calendar-own-domain/` | Own domain | https://fnx.tools/learn/own-domain/ |
| `exam-calendar-free-tunnel/` | Free tunnel | https://fnx.tools/learn/free-tunnel/ |
| `exam-calendar-fenix-storage/` | Fenix storage | https://fnx.tools/learn/fenix-storage/ |

Each folder is complete on its own: `widget.json`, `src/`, `words/` (English and Arabic), `build.mjs`, `package.json`, `test/`, `dist/widget.js`, `icon.svg`, `README.md`, `LICENSE`. Copy all of it: the store runs `npm run build` from that `package.json`. Plain JavaScript, no packages, no lock file.

The widget rules are in `fnx-tech/fnx-home-widgets` (`rulebook/`).

## Licence

MIT, see `LICENSE`.
