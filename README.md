# SOUND & SENSE

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) [![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Cm11w/word-game-replay/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) [![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Cm11w/word-game-replay/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Sentence contracts where every word must sound right and mean right.

## The game

You are a sentence signer. Each contract asks for a five-part sentence — **WHO → ACTION → THING → PLACE → TWIST** — built from word tiles, four choices per slot. Every contract carries two laws and a bonus:

- **Sound law** — two slots must start with the same letter (alliteration), or ACTION and TWIST must share an ending echo (*polished / vanished*).
- **Sense law** — two slots must carry the named meanings (for example THING = food, PLACE = water).
- **Spark bonus** — make 4 or more words share the spark mood (cozy, wild or bright) for +50.

The twist: every word must *sound* right and *mean* right at the same time — one tile can fix the sound and break the sense. Tile chips tell the truth (start letter + key word, ending echo, meaning tags, mood), law lights update live, and every submit returns a readable ✓/✗ checklist with reasons. The law pills read OK, BROKEN or NOT YET live as you pick tiles, and the prompt tells you when both laws are satisfied and the contract is ready to submit.

Sign **6 contracts** to win. A failed submit costs 1 of 3 hearts; the run clock is 6:00; hints cost 15 points (3 per run). Scoring: 100 per contract, +25 first try, +50 spark, combo +10 per first-try streak step (max +50), time bonus up to +30. Play the **Daily Challenge** (same contracts for everyone that day) or an **Endless Run**, then copy the share card.

## Controls

- Click or tap a slot, then a tile. Keyboard: **← →** change slot, **↑ ↓** change tile, **1–4** pick a tile.
- **Enter** submits · **H** hint · **R** restart · **M** mute · **?** help.
- Local WebAudio blips (mutable); best score, best streak and daily completion persist in `localStorage`.

## Run locally

```bash
node serve.ts        # serves game/ — open the printed localhost address
```

Hand in the entry (copies `game/` + `screenshots/` to the output directory and writes `dossier.json`):

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot scenes are deterministic: `?shot=start|play|feedback|end&seed=1` (see `shots.json`). Contracts are generated solution-first from a mulberry32 seed, so a seed always yields the same run and every contract is solvable.

## Layout

- `game/index.html`, `game/styles.css` — page shell and styling (DOM rendering, no canvas).
- `game/src/words.js` — slot definitions, 250+ word tiles, law text helpers.
- `game/src/engine.js` — seeded generation, law evaluation, scoring, run state.
- `game/src/render.js` — start / play / feedback / end screens, HUD, checklist.
- `game/src/input.js`, `game/src/audio.js`, `game/src/storage.js`, `game/src/shots.js`, `game/src/main.js` — input, sound, persistence, screenshot scenes, boot.
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in and dossier builder.
- `screenshots/` — 1-start, 2-play, 3-feedback, 4-end (1280×720 renders of the game itself).
