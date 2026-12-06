# The Clockmaker's Last Key

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-7c5cff)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node 22](https://img.shields.io/badge/Node-22-brightgreen)](https://nodejs.org/)

A complete, original point-and-click game, built for the
[best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
on make.fun. Referral code: `4g7knchf`.

## The game

Dusk in a clockmaker's workshop. The town's great clock has stopped, and
dawn is coming. You are Mira, the apprentice clockmaker. Find the winding
key, repair the clock, and wind it before the town wakes.

- **One painted scene** — a workshop at dusk, drawn entirely on canvas:
  the great clock, the workbench, the nightingale cage, the arched window,
  and Pip the cat asleep on the sill.
- **Five hotspots** — click to walk over and use them. Hover shows what
  each one answers to.
- **Chained puzzles, solved from the story** — oil the stuck drawer to find
  the key, open the clock face, replace its broken gear, then wind it.
  Each step gates the next; wrong combinations get a story answer, never
  a dead end.
- **An NPC who remembers** — Pip's dialogue changes with everything you
  have done: the drawer you oiled, the key you found, the gear you fixed.
- **Inventory strip** — two objects at the start (oil can, brass gear);
  the winding key joins when you find it.
- **Keyboard and mouse** — click to walk and use, Tab cycles hotspots,
  Enter uses, Space advances dialogue.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files and
`game/index.html` opens in any desktop browser.

## Screenshots

`screenshots/` holds four real renders of the game's own code: the cover
(the workshop at its best, dialogue open, inventory full), Pip remembering
what you did, the key opening the clock, and dawn breaking on the win.

## Handing it in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
