// Runs the committed dist/widget.js in a page that behaves like the homepage's frame (see frame-dom.mjs).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { buttons, inputs, openWidget } from './frame-dom.mjs';

const dist = await readFile(new URL('../dist/widget.js', import.meta.url), 'utf8');
const words = JSON.parse(/^\/\*! fnx-widget (.*) \*\/\n/.exec(dist)[1].replace(/\*\\\//g, '*/')).words;

async function opened() {
  const page = openWidget(dist, []);
  page.send({ type: 'fnx:language', code: 'en', direction: 'ltr' });
  page.send({ type: 'fnx:settings', settings: {} });
  await page.settle();
  return page;
}

test('the built file leaves no __WORDS__ token', () => {
  assert.equal(dist.includes('__WORDS__'), false);
});

test('it draws its first text', async () => {
  const page = await opened();
  assert.ok(page.text().includes(words.en.title));
  assert.ok(page.text().includes(words.en.needAddress));
});

function openSettings(page) {
  buttons(page.root).find((button) => button.textContent === words.en.settings).click();
  return inputs(page.root);
}

test('Save sends fnx:save with what was typed', async () => {
  const page = await opened();
  const fields = openSettings(page);
  fields.forEach((field, index) => {
    field.value = `https://example.com/${index}`;
  });
  buttons(page.root).find((button) => button.textContent === words.en.save).click();
  const save = page.sent.find((message) => message.type === 'fnx:save');
  assert.ok(Object.values(save.settings).includes('https://example.com/0'));
});

test('Enter in a field sends fnx:save too', async () => {
  const page = await opened();
  const fields = openSettings(page);
  fields.forEach((field, index) => {
    field.value = `https://example.com/${index}`;
  });
  fields[0].fire('keydown', { key: 'Enter' });
  assert.ok(page.sent.some((message) => message.type === 'fnx:save'));
});
