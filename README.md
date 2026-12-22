[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nusacreativenetwork/kamar-13-losmen-terakhir/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nusacreativenetwork/kamar-13-losmen-terakhir/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# KAMAR 13 — Losmen Terakhir

![KAMAR 13 — Losmen Terakhir: one room, three locks, no way back](screenshots/1-cover.jpg)

**ONE ROOM. THREE LOCKS. NO WAY BACK.** 13 numbers on the clock. One way out before 13:00.

| The room | Door keypad | Rotary-dial safe |
|---|---|---|
| ![First-person 3D room: 13-number clock, mirror writing, chained door](screenshots/2-room.jpg) | ![Door keypad close-up: four digits, a year written backwards](screenshots/3-keypad.jpg) | ![Rotary-dial safe close-up: hour, room, her age](screenshots/4-safe.jpg) |

**The Last Guesthouse** is a **first-person 3D escape room** in **one room**: stand inside a single old Indonesian losmen room, **drag to look around**, tap the furniture, rain hammering the window, a wall clock with **thirteen numbers** ticking toward 13:00 — and a door held shut by **three locks**.

> **At a glance:** 1 room · 3 locks (keypad + padlock & chain + rotary-dial safe) · **10 chained puzzles** · 9 inventory items · **CASE FILE** clue journal · **5 hidden journal pages** · 3-level hints with a guide pulse · **2 endings** · autosave + CONTINUE · generated horror audio · **EN/ID** · no assets, fully offline. A guided first minute (tutorial banner + pulsing first target) gets any player moving; HINT (H) escalates from a nudge to the full answer, so the room is always finishable.

A compact custom **WebGL engine** renders the room in real time with procedural canvas textures (batik, teak, the volcano painting, the 13-number clock face), warm flickering lamplight against cool moonlit rain, lightning flashes with thunder, dust motes and animated painting/drawer/chain/door. UI and close-up panels are Canvas 2D; every sound (rain, thunder, kentongan drum, gamelan bonang, lock clunks) is generated with WebAudio. No assets, no network, fully offline.

## The room

- **3 locks** on one teak door: a combination **keypad**, a **padlock & chain**, and a **rotary-dial safe** (brankas) that holds the brass key.
- **A clue hidden in plain sight**: a rusty key behind the crooked painting.
- **10 chained puzzles**: painting → rusty key → desk drawer → old photo + matchbox → kerosene lamp → burnt note & mirror writing → set the 13-number clock to 7:13 → dial handle → safe code 7·13·21 (hour · room · her age) → brass key → padlock → keypad year 1963 → door.
- **Always-visible inventory** (9 items: rusty key, old photo, matchbox, burnt note, dial handle, brass key, crowbar, keris pusaka, old coin) with icons, names, select-and-use and double-click examine.
- **2 endings**: out the front door (best) or pry the barred window with the crowbar and slip into the rain (faster, lower score).
- **5 hidden journal pages**: Sari's torn journal is scattered through the room (calendar, radio, teapot, bed, rug) — each page is a story card worth +25 score, tracked by the JOURNAL counter in the HUD and the CASE FILE; find all five for her final message.
- **Bonus puzzle**: play the bonang rain-song (5-3-4-1-2) for a 1963 coin; a keris pusaka waits in the safe.
- **Autosave + CONTINUE**: progress (puzzle flags, inventory, locks, hints, timer, language, sound) is saved to `localStorage` on every meaningful change with a "Saved ✓" indicator; the title screen offers **CONTINUE** with a locks/time summary next to **NEW GAME** (overwrite asks first), restart asks before erasing, and escaping clears the save for a fresh room.
- **CASE FILE clue journal**: every clue you find (the photo's 7:13, the burnt note's rain song, the mirror's backwards year, the safe code) is collected in a case-file panel (top-right button or `C`) with found/locked rows and a progress count — your deduction board, always one tap away.
- **Guided start**: a tutorial banner, a pulsing guide marker on the first target (and wherever a level-2+ hint points), a live objective tracker and a LOCKS n/3 counter keep the first minute crystal clear.
- **Horror ambience + kentongan**: a generated WebAudio horror bed under the rain while you play — detuned low drone, distant wind swells, sparse far-off creaks, whisper-noise and gamelan tolls, and a soft heartbeat as the locks come open (quiet on the title, calm at the ending, ducked under thunder and unlock stings, respects the mute toggle). Tap the **kentongan** hanging by the mirror and it booms like hollow bamboo, swinging on its rope; knock three times and something down the corridor knocks back.
- **3-level hint system** (nudge → direction → answer), objective tracker, timer, score screen, restart.
- **Bilingual EN/ID**: full Indonesian translation (UI, narration, items, hints, endings) via the in-game `EN | ID` toggle or `?lang=id`; English is the default.
- **Phone-friendly**: on a portrait phone the scene auto-rotates to fill the screen (rotate the phone for landscape); drag to look around, tap targets stay large and correctly mapped via 3D raycast picking.
- 20+ tappable 3D objects with hover glow and labels: barred rain window, bed, crooked painting, clock, mirror, 1963 calendar, kentongan, desk, lamp, teapot, radio, bonang, safe, chained door.
- **Story cards** at key moments (the old photo, the rain song, 7:13, the keris pusaka) and an ending screen with score breakdown and rank title (Master of Room 13 … Rain Runner).

## How to play

Drag to look around the room; tap anything to examine it. Found items land in the inventory bar at the bottom — click an item, then a hotspot, to use it (or just click the hotspot and the right item is used automatically). Click an item twice to examine it closely. Keys: `H` hint, `C` case file, `M` mute, `Esc` close, digits on the keypad, arrows on the dial and clock.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Screenshot staging for the entry images lives behind `?shot=cover|room|keypad|safe`; `?autotest=1` plays the full solution (both endings) and reports PASS/FAIL in the page title.

By **Nusa Creative Network** — Indonesian indie game studio.
