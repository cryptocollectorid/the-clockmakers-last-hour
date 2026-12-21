# The Clockmaker's Last Hour

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/cryptocollectorid/the-clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/cryptocollectorid/the-clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You wake locked in Elias Vane's study an hour before dawn. One lamplit
room, three locks, and a code hidden in plain sight: everything you
need is already on the walls, if you know how to count it.

A complete point-and-click escape room in a single frame — bookshelf,
moonlit window, banker's lamp, a stopped wall clock, a painting of two
bright stars, a nine-frond fern, a keypad drawer, a padlocked chest and
the great iron lock on the door. Every plank, book spine and fern leaf
is drawn procedurally in Canvas 2D; every sound — keypad beeps, the
padlock's clunk, the dawn chime — is synthesized in WebAudio. No image
files, no audio files, no fonts, no network requests.

![The study, brass key in hand, chest highlighted](screenshots/1-cover.jpg)

## How to play

**Mouse:** hover to see what can be examined, click to examine or use.
Click an inventory item to hold it, then click where it belongs.

**Keyboard:** `Tab` / arrow keys cycle the room's objects, `Enter`
examines, digits type into the keypad, `I` cycles the inventory, `H`
asks for a hint, `M` mutes, `R` restarts, `Esc` closes panels.

### The three locks (walkthrough summary)

1. **The keypad drawer.** Take the folded note from the desk: *"Time,
   tomes, leaves, stars — in that order I lock my drawer."* Count the
   room: the clock stopped at **7** o'clock, **3** crimson books stand
   among the muted spines, the fern has **9** fronds, and **2** great
   stars burn in the painting. Enter `7-3-9-2` on the brass keypad
   (click the buttons or type) to win the brass key.
2. **The padlocked chest.** Select the brass key in your inventory,
   then click the chest. Among the gears lies a heavy iron door key.
3. **The door.** Select the iron key, click the door, and walk into
   the dawn. Your time, moves and hints are scored on the way out.

Stuck? The hint system (`H`) walks the same chain one thought at a
time, from the note to the final key.

![The brass keypad, two digits entered](screenshots/2-keypad.jpg)

![The chest open, iron key in hand, door highlighted](screenshots/3-chest.jpg)

![Escaped into the dawn](screenshots/4-escaped.jpg)

## Run it

The game is static files under `game/` with no build step. ES modules
need an HTTP origin, so use the bundled tiny server (Node 22):

```sh
node serve.ts
# open http://localhost:8080
```

Any static file server pointed at `game/` works just as well. To build
the make.fun entry dossier instead:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot poses are deterministic: append `?shot=cover`,
`?shot=keypad`, `?shot=chest` or `?shot=escaped` (see `shots.json`) to
render each stage of the escape.

## Layout

- `game/index.html` — the page; a single canvas, nothing loaded remotely
- `game/src/art.js` — the procedural illustration of the study
- `game/src/main.js` — puzzle state, input, inventory, keypad, hints
- `game/src/audio.js` — synthesized WebAudio sound kit
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`
- `serve.ts` — local static server for playing
- `vendor/makefun-game.ts` — the make.fun dossier library, copied unchanged

## License

MIT — see [LICENSE](LICENSE).

Built for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600):
"Make the best escape room game."
