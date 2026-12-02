# Portmanteau Pantry — a word-blending game

A small, complete, original word game: cook up blended words (portmanteaus)
from a tray of ingredients.

## The twist

Every dish on the menu is an invented word — a **portmanteau**, two ordinary
words blended into one. Each round's clue describes the invented thing
("Cutlery for the chronically indecisive"), and the player works out which two
ingredients from the tray blend into it. The pantry takes the **front** of the
first word picked and the **tail** of the second: **SPOON + FORK = SPORK**.
Picked tiles highlight the letters they lend, so the blending rule is visible
in the game itself.

## Rules

- 10 dishes, 20 seconds each.
- Pick exactly two ingredients per dish (click, or keys **1–6**).
- A right dish scores **100 points**, plus up to **50 for speed** and up to
  **50 for a streak** of right dishes in a row. A wrong dish or a timed-out
  round scores nothing and breaks the streak.
- The end screen shows the final score, dishes served, best streak, and a
  chef's rank.

## Controls

- **Click** a tile, or press **1–6**, to pick ingredients.
- **Enter / Space**: start, serve the next dish, play again.
- **H**: how to play (the clock pauses while it is open).
- **M**: mute the beeps.

## How to play locally

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```
cd game && python3 -m http.server 8080
```

No build step, no network requests, no external assets — everything is plain
HTML/CSS/JS under `game/`, with sounds synthesized in code via WebAudio.

Deterministic screenshots: `?shot=start|play|end&seed=1` stages a fixed scene
(title, mid-game, finished game) from a seeded game for reproducible renders.
