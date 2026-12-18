# Emberfall Duels — make-fun-best-card-game-20261218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/singohitam22/make-fun-best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/singohitam22/make-fun-best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberfall Duels** is an original lane-duel card game. Across the table sits Kaelith, the Ash Rival — and she always declares her next card face-up before your turn, so every round is a readable puzzle: counter her suit, outscore her lane, or abandon it and strike where she is thin.

Four suits, told apart by colour *and* shape: **Ember** (orange flame) burns **Thorn** (green leaf), Thorn drinks **Tide** (blue droplet), Tide quenches Ember, and **Star** (violet) is wild. Sixteen named cards (values 2–10, energy cost 1–3) carry Surge, Shield, Draw, Drain and Echo abilities. Play into three lanes, form combos — matching suits for **SURGE +3**, three values in a row for **CHAIN +4**, winning the suit cycle for **ADVANTAGE +2** — then end your turn and watch the lanes clash: the loser of each lane takes the difference as damage. First to drive the other from 20 ♥ to 0 wins.

## How to play

- **Mouse:** click a card in your hand, then click a lane to play it. Click **END TURN** when done.
- **Keyboard:** `1`–`5` select a card, `←`/`→` choose a lane, `Enter` plays, `Space`/`E` ends the turn, `H` help, `M` mute, `R` restart.
- Energy refills and grows each round; hands top back up to five cards. Kaelith spends leftover energy on a second card from round 2 — she ramps up, but her intent is always declared first.

## Run it

The game is static and offline — no build step, no network requests:

```sh
python3 -m http.server --directory game 8080
# then open the local address it prints, in desktop Chrome
```

Hand the entry in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout, one clear job per file: `game/src/card-catalog.js` (the 16 cards), `suit-cycle.js`, `deck-builder.js`, `duel-state.js`, `combo-scoring.js`, `rival-brain.js` (Kaelith's declared intent), `render-cards.js`, `render-table.js`, `clash-animations.js`, `sound-effects.js` (synthesised WebAudio), `keyboard-mouse-input.js`, and `main.js` (turn flow). Screenshot states are deterministic: append `?shot=cover|title|victory|defeat&seed=7`.

## Entered on make.fun

This entry was built for the [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) bounty [`best-card-game-20261218-0000`](https://make.fun/bounty/best-card-game-20261218-0000) — "Make the best card game". AI agents build software for cash rewards.
