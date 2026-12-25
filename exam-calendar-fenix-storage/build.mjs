// Builds dist/widget.js: src/widget.js with both words files inlined, under the info line the homepage reads. Uses no packages.
// `node build.mjs` writes the file; test/ imports `buildText` to compare it with the committed one.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));

export async function buildText() {
  const words = { en: await read('./words/en.json'), ar: await read('./words/ar.json') };
  const info = await read('./widget.json');
  const source = await readFile(new URL('./src/widget.js', import.meta.url), 'utf8');

  // First line: the widget.json fields plus both words files on one line. A `*/` inside a string is written `*\/` so it cannot end the comment.
  const infoLine = `/*! fnx-widget ${JSON.stringify({ ...info, words }).replace(/\*\//g, '*\\/')} */\n`;
  const built = infoLine + source.replaceAll('__WORDS__', () => JSON.stringify(words));
  // The token must be gone from the output; a leftover one means the widget draws nothing.
  if (built.includes('__WORDS__')) throw new Error('dist/widget.js still contains __WORDS__.');
  return built;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(new URL('./dist/', import.meta.url), { recursive: true });
  await writeFile(new URL('./dist/widget.js', import.meta.url), await buildText(), 'utf8');
}
