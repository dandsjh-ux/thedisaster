// Builds ../index.html: embeds every voice clip (base64) and caption into template.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const AUD = path.join(DIR, '..', 'audio');
const script = JSON.parse(fs.readFileSync(path.join(DIR, 'script.json'), 'utf8'));
const audio = {}, lines = {};
for (const l of script) {
  const f = path.join(AUD, l.id + '.mp3');
  if (!fs.existsSync(f)) throw new Error('missing audio ' + l.id);
  audio[l.id] = fs.readFileSync(f).toString('base64');
  // captions never show the bracketed acting directions
  lines[l.id] = { who: l.who, text: l.text.replace(/\[[^\]]*\]\s*/g, '').replace(/\s+/g, ' ').trim() };
  if (l.choices) lines[l.id].choices = l.choices;
}
let html = fs.readFileSync(path.join(DIR, 'template.html'), 'utf8');
html = html.replace('/*AUDIO*/{}', () => JSON.stringify(audio)).replace('/*LINES*/{}', () => JSON.stringify(lines));
fs.writeFileSync(path.join(DIR, '..', 'index.html'), html);
console.log('built index.html', Math.round(html.length / 1024) + ' KB');
