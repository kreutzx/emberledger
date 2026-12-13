[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kreutzx/emberledger/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kreutzx/emberledger/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Emberledger — 72 cards, 24 relics, 20 foes, 15-floor branching map, boss phases, EMBERCHAIN

![Combat: elite Vault Minotaur, intents, EMBERCHAIN about to ignite](screenshots/1-combat.jpg)
![The full 15-floor branching map, boss at the top](screenshots/2-map.jpg)
![The Merchant of Ashes: sale card, relic, potions, card removal](screenshots/3-shop.jpg)
![The Final Auditor, phase 2](screenshots/4-boss.jpg)

A complete roguelike deckbuilder that runs offline in desktop Chrome from
static files — no build step, no network request, no external assets. All
art is inline SVG drawn in code (fighters, arena, merchant); all sound is synthesized with WebAudio.

You are the Ledger-Keeper, climbing a vault of debt and fire. Draft from
**72 cards** (starter/common/uncommon/rare, every card upgradable, with
Combo / Shatter / Retain / Chain synergy keywords), hoard
**24 relics**, carry **10 kinds of potions**, fight **20 foes** (5 elites), and route through a
**branching 15-floor map** of combat, elites, rests, shops, events and
treasure to **The Final Auditor** — a boss with a phase change at half HP.

**EMBERCHAIN (the named mechanic):** every 3rd card you play in a turn
ignites — 6 damage and 2 Ember to ALL enemies. Cheap 0-cost cards become
chain fuel, multi-hit attacks scale with Strength, and Ember burns at end
of turn. The Crown of Ash relic makes the chain trigger every 2nd card.

**Combat** shows everything a deckbuilder must: hand, Energy orbs,
draw/discard/exhaust piles, enemy **intents** (attack/block/buff/debuff
with exact numbers), Block, Vulnerable, Weak, Ember, Strength, Dexterity,
Thorns and Regen — with damage floaters and a combat log.

**Between fights:** card rewards (draft 1 of 3, or skip to stay lean),
elite relics, shop card removal, rest heal-or-upgrade, 12 choice events, a codex, run history,
gold economy, 3 difficulties, seeded reproducible runs, a tutorial,
lifetime meta stats in localStorage, keyboard play (1–9, E, D, M),
ARIA labels and reduced-motion support.

**Play:** serve this folder and open `game/index.html`, or
`node serve.ts` then http://localhost:8080. Screenshot presets:
`game/index.html?shot=combat|map|shop|boss&seed=ember-7`.

**Source layout (one job per file):** `game/src/card-pool.js` (72 cards),
`relic-pool.js` (24 relics, 10 potions), `enemy-roster.js` (20 foes with
intent patterns), `event-deck.js` (12 events), `art.js` (SVG fighters,
arena, merchant), `main.js` (run loop, map generation, combat engine,
rendering, input), `rng.js` (seeded RNG), `audio.js` (WebAudio synth),
`storage.js` (meta progression), `style.css`.
`main.ts` hands the game in via `vendor/makefun-game.ts` `buildDossier`.

MIT licensed.
