# The Disaster

A five-minute, three.js first-person game on rails for Year 6/7 readers.

You wake in an empty hospital with no memory and a strange glowing glove on your hand. A robot wheelchair carries you out into a ruined city. Was it a disease? A war? An earthquake? Collect clues, answer the narrator's questions, and stop the drones that keep scanning you, until the truth catches up with you.

**Play:** https://dandsjh-ux.github.io/thedisaster/

## How to play
- Move the mouse to aim. Click drones to fire, and click **?** markers to examine clues.
- Answer the narrator's questions when they appear. There are no wrong answers; the end screen shows your guesses next to the clues.
- **P** pauses the game.
- Headphones are recommended. The game shows captions for every line.

## For teachers
The end screen lists the red herrings (disease, war, natural disaster), the real clues, six discussion questions and a short glossary (quarantine, Patient Zero, barricade, crater, evacuate, and others).

## Files
- `index.html` – the whole game in one file, with all voice clips embedded.
- `src/template.html` – game source (three.js r160 from jsDelivr).
- `src/script.json` – every spoken line and question.
- `src/gen-narration.mjs` – narrator, PA and radio voices (HeyGen Turbo voices via OpenRouter; needs `OPENROUTER_API_KEY`).
- `audio/` – processed voice clips. Character voices are Fish Audio Drama 3.
- `src/build.mjs` – `node src/build.mjs` rebuilds `index.html` from the template, script and clips.

## Debug options
- `?speed=4` runs game time four times faster, with voices muted.
- `?skip=corridor|outside|street|centre|finale` jumps straight to a section.
