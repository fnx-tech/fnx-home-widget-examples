// Checks dist/widget.js against a fresh build, and runs the built widget against a stub page.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';
import { buildText } from '../build.mjs';

const dist = await readFile(new URL('../dist/widget.js', import.meta.url), 'utf8');
const words = JSON.parse(/^\/\*! fnx-widget (.*) \*\/\n/.exec(dist)[1].replace(/\*\\\//g, '*/')).words;

class Stub {
  constructor(log) {
    this.log = log;
    this.dataset = {};
    this.style = { setProperty() {} };
    this.classList = { toggle() {} };
  }
  set textContent(value) {
    this.log.push(String(value));
  }
  append() {}
  appendChild(node) {
    return node;
  }
  replaceChildren() {}
  addEventListener() {}
  setAttribute() {}
}

// Runs the built widget with `answer` as the reply of fetch; returns what it saved and every text it drew.
async function run(answer, language = 'en') {
  const log = [];
  const saved = [];
  let listener;
  const parent = { postMessage: (message) => saved.push(message) };
  const body = new Stub(log);
  body.appendChild = (node) => node;
  const context = {
    window: { parent, addEventListener: (_type, fn) => (listener = fn) },
    document: { getElementById: () => new Stub(log), body, head: new Stub(log), createElement: () => new Stub(log) },
    fetch: async () => ({ ok: true, json: async () => answer }),
    TextEncoder,
    Intl,
    URL,
    JSON,
    Date,
    String,
    Number,
    Object,
    Array,
    Error,
    Promise,
    Boolean,
  };
  vm.runInNewContext(dist, context);
  listener({ source: parent, data: { type: 'fnx:language', code: language, direction: language === 'ar' ? 'rtl' : 'ltr' } });
  listener({ source: parent, data: { type: 'fnx:settings', settings: { dataAddress: 'https://example.com/list', appId: 'a', restKey: 'b', readKey: 'c' } } });
  await new Promise((resolve) => setImmediate(resolve));
  return { saved, log };
}

// How this example's service wraps the list in its reply.
const wrap = (rows) => ({ results: rows });

const exam = { course: 'Course 1', date: '2030-01-15', time: '09:00', hall: 'Hall 1' };

test('dist/widget.js equals a fresh build from src, words and widget.json', async () => {
  assert.equal(dist, await buildText());
});

test('the words files have the same keys', () => {
  assert.deepEqual(Object.keys(words.en).sort(), Object.keys(words.ar).sort());
});

test('a list is saved with its rows', async () => {
  const { saved } = await run(wrap([exam]));
  const save = saved.find((message) => message.type === 'fnx:save');
  assert.equal(save.settings.cache.rows[0].course, 'Course 1');
});

test('a date shown as M/D/YYYY is read as a date', async () => {
  const { saved } = await run(wrap([{ ...exam, date: '1/15/2030' }]));
  const save = saved.find((message) => message.type === 'fnx:save');
  assert.equal(save.settings.cache.rows[0].date, '2030-01-15');
});

test('a month above 12 stays as written', async () => {
  const { saved } = await run(wrap([{ ...exam, date: '15/1/2030' }]));
  const save = saved.find((message) => message.type === 'fnx:save');
  assert.equal(save.settings.cache.rows[0].date, '15/1/2030');
});

test('a save stays under 64 KB in bytes with long Arabic names', async () => {
  const long = 'م'.repeat(200);
  const rows = Array.from({ length: 200 }, (_, index) => ({ ...exam, course: `${long}${index}` }));
  const { saved } = await run(wrap(rows), 'ar');
  const save = saved.find((message) => message.type === 'fnx:save');
  assert.ok(new TextEncoder().encode(JSON.stringify(save.settings)).length <= 60000);
  assert.ok(save.settings.cache.rows.length > 0);
});

test('an answer that is not a list says so', async () => {
  const { saved, log } = await run({ message: 'not what you wanted' });
  assert.equal(saved.some((message) => message.type === 'fnx:save'), false);
  assert.ok(log.includes(words.en.notAList));
});
