# Brass & Blossom — a garden duel of suns and tides

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ker692975/makefun-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ker692975/makefun-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A bright, polished card duel for two players (you vs. an AI rival) set on a garden table. 36 cards, 4 suits, open hands, energy management, suit rock-paper-scissors, and chain combos.

## How to Play

### Suits & Cycle
- **Sun** (coral, ☀) beats Leaf — heals 2 life on winning a trick
- **Leaf** (green, ♣) beats Tide — grants a shield (blocks next damage)
- **Tide** (teal, ∼) beats Moon — draws 1 extra card
- **Moon** (plum, ☾) beats Sun — forces opponent to discard their highest card

Same suit or no cycle edge: higher value wins. Equal value with no cycle edge: draw (both take 1 damage).

### Energy
- 3 energy per round
- Card cost: 1 (values 1–3), 2 (4–6), 3 (7–9)
- Unspent energy banks +1 next round (cap 5)

### Chain Combos
- Win 2 tricks in a row with the same suit: **+2 damage** (Blossom chain x2)
- Win 3 in a row: **+4 damage** (x3)

### Open Hands
Both hands are face-up. Hover rival's cards to see values. The intent badge shows the rival's plan — readable and counterable.

### Controls
- **Click** a card to select, **click Play Card** (or double-click / Enter) to confirm
- **Arrow keys** / **1–5** to pick, **Enter** to confirm
- **M** to mute
- **Enter** on title/win/loss to restart

## Run Locally

```bash
node serve.ts
# open http://localhost:8080
```

Optional: `node serve.ts --port=3000`

## Deliverables
- `game/index.html` — page shell, CSS, stage
- `game/src/cards.js` — suits, deck, RNG, shuffle
- `game/src/state.js` — match logic, trick resolution, abilities, chain
- `game/src/ai.js` — opponent intent + card choice
- `game/src/render.js` — DOM rendering, cards, HUD, overlays, animations
- `game/src/input.js` — mouse/keyboard, play flow
- `game/src/sound.js` — WebAudio oscillators (snap, chime, thud, flourish, fall)
- `game/src/shots.js` — `?shot=title|table|win|loss` staging
- `game/src/main.js` — boot, wiring
- `main.ts` — builds dossier.json for make.fun
- `serve.ts` — static server for game/
- `README.md` — this file
- `LICENSE` — MIT
- `.makefun/owner.json` — bounty ownership