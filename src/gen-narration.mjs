// Narrator, hospital PA and radio lines via OpenRouter's free HeyGen Turbo voices
// (HeyGen's own free Turbo allowance is used up). Returns raw s16le 44.1 kHz mono; ffmpeg makes mp3.
// Usage: node gen-narration.mjs [onlyId]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, '..', 'audio');
fs.mkdirSync(OUT, { recursive: true });
const key = process.env.OPENROUTER_API_KEY;
if (!key) throw new Error('OPENROUTER_API_KEY not set');
const only = process.argv[2];

// voice + ffmpeg filter per speaker
const CAST = {
  narrator: { voice: 'gareth', filter: 'atempo=0.9' },
  pa: { voice: 'meredith', filter: 'atempo=0.95,highpass=f=350,lowpass=f=3400,aecho=0.8:0.6:70|140:0.35|0.18,volume=1.3' },
  radio: { voice: 'weston', filter: 'highpass=f=500,lowpass=f=2600,acrusher=bits=10:mix=0.25,volume=1.6' },
};
const lines = JSON.parse(fs.readFileSync(path.join(DIR, 'script.json'), 'utf8'))
  .filter(l => CAST[l.who] && (!only || l.id === only));

async function one(l) {
  const c = CAST[l.who];
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch('https://openrouter.ai/api/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'heygen/heygen-voice-1-turbo:free', input: l.text, voice: c.voice, response_format: 'pcm' })
    });
    if (!r.ok) {
      const t = (await r.text()).slice(0, 200);
      console.log('retry', l.id, r.status, t);
      await new Promise(ok => setTimeout(ok, 4000 * (attempt + 1)));
      continue;
    }
    const raw = path.join(OUT, l.id + '.pcm');
    fs.writeFileSync(raw, Buffer.from(await r.arrayBuffer()));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', raw,
      '-filter:a', c.filter, '-ar', '24000', '-b:a', '64k', path.join(OUT, l.id + '.mp3')]);
    fs.unlinkSync(raw);
    console.log('ok', l.id, c.voice);
    return;
  }
  console.log('FAILED', l.id);
}
const queue = [...lines];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
