/*! fnx-widget {"id":"exam-calendar-google-sheets","name":{"en":"Exam calendar (Google Sheets)","ar":"جدول الامتحانات (جداول بيانات Google)"},"author":"fnx-tech","sizes":[{"w":2,"h":2},{"w":4,"h":2},{"w":4,"h":4}],"outside":[{"address":"https://script.google.com","reason":{"en":"Starts the request for the exam rows to the author's Google Apps Script web app.","ar":"يبدأ طلب صفوف الامتحانات من تطبيق ويب Google Apps Script الخاص بصاحب البطاقة."},"when":"When the widget opens and when the data address is saved."},{"address":"https://script.googleusercontent.com","reason":{"en":"Google passes the web app's reply on from this address, so the rows are read from here.","ar":"تمرّر Google رد تطبيق الويب من هذا العنوان، ولذلك تُقرأ الصفوف منه."},"when":"When the widget opens and when the data address is saved."}],"storage":"own","version":"1.0.0","entry":"dist/widget.js","words":{"en":{"title":"Exam calendar","settings":"Settings","dataAddress":"Data address","save":"Save","course":"Course","date":"Date","time":"Time","hall":"Hall","loading":"Loading…","needAddress":"Open Settings and enter the data address to show the exams.","loadFailed":"The exams could not be loaded. Check the data address in Settings.","notAList":"The address answered, but not with an exam list. Check that the data address is the exams address in Settings.","lastCopy":"Showing the last saved copy; it may be out of date.","noExams":"No upcoming exams."},"ar":{"title":"جدول الامتحانات","settings":"الإعدادات","dataAddress":"عنوان البيانات","save":"حفظ","course":"المقرر","date":"التاريخ","time":"الوقت","hall":"القاعة","loading":"جارٍ التحميل…","needAddress":"افتح الإعدادات وأدخل عنوان البيانات لعرض الامتحانات.","loadFailed":"تعذّر تحميل الامتحانات. تحقق من عنوان البيانات في الإعدادات.","notAList":"ردّ العنوان، لكن ليس بقائمة امتحانات. تحقق من أن عنوان البيانات في الإعدادات هو عنوان قائمة الامتحانات.","lastCopy":"تُعرض آخر نسخة محفوظة، وقد لا تكون محدّثة.","noExams":"لا توجد امتحانات قادمة."}}} */
// Exam calendar widget. Runs in the sealed frame: no storage of its own,
// every outside request carries Origin: null, and the only request to the frame is "save".
const WORDS = {"en":{"title":"Exam calendar","settings":"Settings","dataAddress":"Data address","save":"Save","course":"Course","date":"Date","time":"Time","hall":"Hall","loading":"Loading…","needAddress":"Open Settings and enter the data address to show the exams.","loadFailed":"The exams could not be loaded. Check the data address in Settings.","notAList":"The address answered, but not with an exam list. Check that the data address is the exams address in Settings.","lastCopy":"Showing the last saved copy; it may be out of date.","noExams":"No upcoming exams."},"ar":{"title":"جدول الامتحانات","settings":"الإعدادات","dataAddress":"عنوان البيانات","save":"حفظ","course":"المقرر","date":"التاريخ","time":"الوقت","hall":"القاعة","loading":"جارٍ التحميل…","needAddress":"افتح الإعدادات وأدخل عنوان البيانات لعرض الامتحانات.","loadFailed":"تعذّر تحميل الامتحانات. تحقق من عنوان البيانات في الإعدادات.","notAList":"ردّ العنوان، لكن ليس بقائمة امتحانات. تحقق من أن عنوان البيانات في الإعدادات هو عنوان قائمة الامتحانات.","lastCopy":"تُعرض آخر نسخة محفوظة، وقد لا تكون محدّثة.","noExams":"لا توجد امتحانات قادمة."}};
const MAX_ROWS = 200;
// Bytes of the settings as JSON text; the frame refuses a save over 64 KB (65536 bytes).
const MAX_SAVE_BYTES = 60000;

const state = {
  settings: {},
  lang: 'en',
  dir: 'ltr',
  rows: [],
  loadedAt: null,
  status: 'idle',
  failKey: 'loadFailed',
  editing: false,
  gotSettings: false,
};

const root = document.getElementById('root') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));

function t(key) {
  return (WORDS[state.lang] && WORDS[state.lang][key]) || WORDS.en[key] || key;
}

function send(message) {
  window.parent.postMessage(message, '*');
}

// A wrong address often answers other JSON; the widget then says the answer is not a list, not just "could not be loaded".
function notAList() {
  return Object.assign(new Error('not a list'), { wordKey: 'notAList' });
}

function fieldNames() {
  return ['dataAddress'];
}

// A plain GET with no custom headers, so the browser sends no preflight; Google answers through a redirect to script.googleusercontent.com.
// The answer is a JSON list of objects with the keys course, date, time, hall.
async function fetchRows(settings) {
  const response = await fetch(settings.dataAddress);
  if (!response.ok) throw new Error(String(response.status));
  const rows = await response.json();
  if (!Array.isArray(rows)) throw notAList();
  return rows.filter((row) => row && typeof row === 'object');
}

function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// A sheet that turned the date into a real date shows it as M/D/YYYY ("1/15/2030"). Read month first; a month above 12 stays as written and is listed last.
function isoDate(value) {
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (!match) return value;
  const [month, day] = [Number(match[1]), Number(match[2])];
  if (month < 1 || month > 12 || day < 1 || day > 31) return value;
  return `${match[3]}-${match[1].padStart(2, '0')}-${match[2].padStart(2, '0')}`;
}

function cleanRow(raw) {
  const text = (value) => (value === undefined || value === null ? '' : String(value).trim());
  const date = text(raw.date);
  return {
    course: text(raw.course),
    date: isoDate(date),
    time: text(raw.time),
    hall: text(raw.hall),
  };
}

// Rows with a date that is not YYYY-MM-DD are kept and listed last: they are never hidden quietly.
function upcoming(rows) {
  const today = todayKey();
  const isDated = (row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date);
  const dated = rows.filter((row) => isDated(row) && row.date >= today);
  const undated = rows.filter((row) => !isDated(row));
  dated.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return dated.concat(undated);
}

function formatDate(value, short = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const [year, month, day] = value.split('-').map(Number);
  const locale = state.lang === 'ar' ? 'ar-u-nu-latn' : 'en';
  return new Intl.DateTimeFormat(locale, short ? { month: 'short', day: 'numeric', timeZone: 'UTC' } : { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function settingsForm() {
  // A form's submit event never fires in the homepage's frame (it allows scripts only), so the settings are saved from the button's click and from Enter in a field.
  const form = el('div', 'settings');
  const inputs = {};
  const save = () => {
    const next = { ...state.settings };
    for (const name of fieldNames()) next[name] = inputs[name].value.trim();
    state.editing = false;
    applySettings(next, true);
  };
  for (const name of fieldNames()) {
    const label = el('label', 'field');
    label.append(el('span', 'field-name', t(name)));
    const input = el('input');
    input.placeholder = t(name);
    input.setAttribute('aria-label', t(name));
    input.type = name === 'dataAddress' ? 'url' : 'text';
    input.value = state.settings[name] || '';
    input.dir = 'ltr';
    input.autocomplete = 'off';
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') save();
    });
    label.append(input);
    form.append(label);
    inputs[name] = input;
  }
  const button = el('button', 'button', t('save'));
  button.type = 'button';
  button.addEventListener('click', save);
  form.append(button);
  return form;
}

function table(rows) {
  const wrap = el('div', 'rows');
  const head = el('div', 'row head');
  for (const key of ['course', 'date', 'time', 'hall']) head.append(el('span', `cell ${key}`, t(key)));
  wrap.append(head);
  for (const row of rows) {
    const line = el('div', 'row');
    line.append(el('span', 'cell course', row.course));
    line.append(el('span', 'cell date', formatDate(row.date)));
    line.append(el('span', 'cell time', row.time));
    line.append(el('span', 'cell hall', row.hall));
    wrap.append(line);
  }
  return wrap;
}

// The 2x2 box is 108 px square: only the title and the next exam show there, with Settings below them.
function nextExam(row) {
  const box = el('div', 'next');
  box.append(el('div', 'next-course', row.course));
  box.append(el('div', 'next-when', [formatDate(row.date, true), row.time].filter(Boolean).join(' · ')));
  return box;
}

function render() {
  const compact = root.dataset.size === '2x2';
  root.dir = state.dir;
  root.classList.toggle('editing', state.editing);
  root.lang = state.lang;
  root.replaceChildren();
  const header = el('div', 'header');
  header.append(el('h1', 'title', t('title')));
  const toggle = el('button', 'link', t('settings'));
  toggle.type = 'button';
  toggle.addEventListener('click', () => {
    state.editing = !state.editing;
    render();
  });
  header.append(toggle);
  root.append(header);

  if (state.editing) root.append(settingsForm());

  const configured = Boolean(state.settings.dataAddress);
  if (!configured) {
    root.append(el('p', 'note', t('needAddress')));
    return;
  }
  if (state.status === 'loading' && state.rows.length === 0) root.append(el('p', 'note', t('loading')));
  if (state.status === 'failed') root.append(el('p', 'note warn', t(state.failKey)));
  if (state.status === 'failed' && state.rows.length > 0 && !compact) root.append(el('p', 'note', t('lastCopy')));

  const shown = upcoming(state.rows);
  if (compact && state.status === 'failed') return;
  if (shown.length > 0) root.append(compact ? nextExam(shown[0]) : table(shown));
  else if (state.status !== 'loading' && !(state.status === 'failed' && state.rows.length === 0)) root.append(el('p', 'note', t('noExams')));
}

function saveSettings() {
  let rows = state.rows.slice(0, MAX_ROWS);
  const build = () => ({ ...state.settings, cache: { rows, at: state.loadedAt } });
  while (rows.length > 0 && new TextEncoder().encode(JSON.stringify(build())).length > MAX_SAVE_BYTES) rows = rows.slice(0, Math.floor(rows.length / 2));
  send({ type: 'fnx:save', settings: build() });
}

async function load() {
  if (!state.settings.dataAddress) {
    state.status = 'idle';
    render();
    return;
  }
  state.status = 'loading';
  render();
  try {
    const rows = (await fetchRows(state.settings)).filter((row) => row && typeof row === 'object').map(cleanRow).filter((row) => row.course || row.date);
    state.rows = rows;
    state.loadedAt = new Date().toISOString();
    state.status = 'ready';
    saveSettings();
  } catch (error) {
    state.failKey = error && error.wordKey ? error.wordKey : 'loadFailed';
    state.status = 'failed';
  }
  render();
}

function sourceKey(settings) {
  return fieldNames()
    .map((name) => settings[name] || '')
    .join('\n');
}

function applySettings(next, fromForm) {
  const changed = sourceKey(next) !== sourceKey(state.settings);
  const first = !state.gotSettings;
  state.settings = next;
  state.gotSettings = true;
  if (first && next.cache && Array.isArray(next.cache.rows)) {
    state.rows = next.cache.rows;
    state.loadedAt = next.cache.at || null;
  } else if (changed) {
    state.rows = [];
    state.loadedAt = null;
  }
  if (fromForm) saveSettings();
  if (first || changed) load();
  else render();
}

window.addEventListener('message', (event) => {
  if (event.source !== window.parent) return;
  const message = event.data;
  if (!message || typeof message.type !== 'string') return;
  if (message.type === 'fnx:settings') {
    applySettings(message.settings && typeof message.settings === 'object' ? message.settings : {}, false);
  } else if (message.type === 'fnx:language') {
    state.lang = message.code === 'ar' ? 'ar' : 'en';
    state.dir = message.direction === 'rtl' ? 'rtl' : 'ltr';
    render();
  } else if (message.type === 'fnx:theme') {
    const variables = message.variables && typeof message.variables === 'object' ? message.variables : {};
    for (const [name, value] of Object.entries(variables)) root.style.setProperty(name, String(value));
  } else if (message.type === 'fnx:size') {
    root.dataset.size = String(message.size || '');
    render();
  }
});

const style = document.createElement('style');
style.textContent = `
  :root { color-scheme: light dark; }
  body { margin: 0; }
  #root { box-sizing: border-box; min-height: 100vh; padding: 12px; background: var(--fnx-color-background, #fff); color: var(--fnx-color-text, #1a1a1a); font-family: var(--fnx-font-family, system-ui, sans-serif); font-size: 14px; }
  .header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-block-end: 8px; }
  .title { margin: 0; font-size: 16px; }
  .link { background: none; border: 0; padding: 0; color: var(--fnx-color-accent, #1a73e8); font: inherit; cursor: pointer; }
  .note { margin: 8px 0; color: var(--fnx-color-muted, #5f6368); }
  .warn { color: var(--fnx-color-text, #1a1a1a); }
  .settings { display: grid; gap: 8px; margin-block-end: 12px; }
  .field { display: grid; gap: 4px; }
  .field-name { color: var(--fnx-color-muted, #5f6368); }
  input { box-sizing: border-box; width: 100%; min-width: 0; padding: 6px 8px; border: 1px solid var(--fnx-color-border, #dadce0); border-radius: var(--fnx-radius, 8px); background: transparent; color: inherit; font: inherit; }
  .button { justify-self: start; padding: 6px 14px; border: 0; border-radius: var(--fnx-radius, 8px); background: var(--fnx-color-accent, #1a73e8); color: var(--fnx-color-background, #fff); font: inherit; cursor: pointer; }
  .rows { display: grid; }
  .row { display: grid; grid-template-columns: 2fr 1.4fr minmax(40px, 1fr) 1fr; gap: 8px; padding-block: 6px; border-block-end: 1px solid var(--fnx-color-border, #dadce0); }
  .head { color: var(--fnx-color-muted, #5f6368); font-size: 12px; }
  .cell { overflow-wrap: anywhere; }
  .time { white-space: nowrap; }
  #root[data-size="2x2"] { display: flex; flex-direction: column; height: 100vh; min-height: 0; padding: 8px; overflow: hidden; font-size: 12px; }
  #root[data-size="2x2"] .header { display: contents; }
  #root[data-size="2x2"] > *, #root[data-size="2x2"] .title, #root[data-size="2x2"] .link { flex: none; }
  #root[data-size="2x2"] .title { font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #root[data-size="2x2"] .link { order: 2; align-self: start; margin-block-start: auto; font-size: 12px; }
  #root[data-size="2x2"] .note { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; margin: 4px 0; font-size: 12px; }
  #root[data-size="2x2"] .next { margin-block-start: 4px; overflow: hidden; }
  #root[data-size="2x2"] .next-course { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-weight: 600; font-size: 13px; overflow-wrap: anywhere; }
  #root[data-size="2x2"] .next-when { margin-block-start: 2px; color: var(--fnx-color-muted, #5f6368); overflow-wrap: anywhere; }
  #root[data-size="2x2"] .settings { gap: 4px; margin-block: 4px; }
  #root[data-size="2x2"].editing { flex-flow: row wrap; align-content: flex-start; align-items: center; gap: 3px; padding: 6px; }
  #root[data-size="2x2"].editing .title, #root[data-size="2x2"].editing .note, #root[data-size="2x2"].editing .next { display: none; }
  #root[data-size="2x2"].editing .settings, #root[data-size="2x2"].editing .field { display: contents; }
  #root[data-size="2x2"].editing input { flex: 1 1 100%; height: 18px; padding: 0 4px; line-height: 1; }
  #root[data-size="2x2"].editing .button { order: 1; padding: 0 8px; line-height: 1.5; }
  #root[data-size="2x2"].editing .link { order: 2; margin: 0 4px; }
  #root[data-size="2x2"] .field-name { display: none; }
  #root[data-size="2x2"] input { box-sizing: border-box; width: 100%; min-width: 0; padding: 2px 6px; font-size: 12px; }
  #root[data-size="2x2"] .button { padding: 2px 10px; font-size: 12px; }
`;
document.head.append(style);

render();
send({ type: 'fnx:ready' });
