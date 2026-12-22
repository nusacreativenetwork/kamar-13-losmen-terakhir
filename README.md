[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nusacreativenetwork/kamar-13-losmen-terakhir/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nusacreativenetwork/kamar-13-losmen-terakhir/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# KAMAR 13 — Losmen Terakhir

**The Last Guesthouse.** A point-and-click escape room in **one frame**: a single old Indonesian losmen room, rain on the roof, a wall clock with **thirteen numbers** ticking toward 13:00 — and a door held shut by **three locks**.

Everything is drawn in Canvas 2D and every sound (rain, kentongan drum, gamelan bonang, lock clicks) is generated with WebAudio. No assets, no network, fully offline.

## The room

- **3 locks** on one teak door: a combination **keypad**, a **padlock & chain**, and a **rotary-dial safe** (brankas) that holds the brass key.
- **A clue hidden in plain sight**: a rusty key behind the crooked painting.
- **10 chained puzzles**: painting → rusty key → desk drawer → old photo + matchbox → kerosene lamp → burnt note & mirror writing → set the 13-number clock to 7:13 → dial handle → safe code 7·13·21 (hour · room · her age) → brass key → padlock → keypad year 1963 → door.
- **Always-visible inventory** (9 items: rusty key, old photo, matchbox, burnt note, dial handle, brass key, crowbar, keris pusaka, old coin) with icons, names, select-and-use and double-click examine.
- **2 endings**: out the front door (best) or pry the barred window with the crowbar and slip into the rain (faster, lower score).
- **Bonus puzzle**: play the bonang rain-song (5-3-4-1-2) for a 1963 coin; a keris pusaka waits in the safe.
- **3-level hint system** (nudge → direction → answer), objective tracker, timer, score screen, restart.
- **Bilingual EN/ID**: full Indonesian translation (UI, narration, items, hints, endings) via the in-game `EN | ID` toggle or `?lang=id`; English is the default.
- **Phone-friendly**: on a portrait phone the scene auto-rotates to fill the screen (rotate the phone for landscape); tap targets stay large and correctly mapped.
- 20+ clickable hotspots with hover glow and labels: barred rain window, bed, painting, clock, mirror, 1963 calendar, kentongan, desk, lamp, teapot, radio, bonang, safe, door.

## How to play

Click anything in the room to examine it. Found items land in the inventory bar at the bottom — click an item, then a hotspot, to use it (or just click the hotspot and the right item is used automatically). Click an item twice to examine it closely. Keys: `H` hint, `M` mute, `Esc` close, digits on the keypad, arrows on the dial and clock.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Screenshot staging for the entry images lives behind `?shot=cover|room|keypad|safe`; `?autotest=1` plays the full solution (both endings) and reports PASS/FAIL in the page title.

By **Nusa Creative Network** — Indonesian indie game studio.
