# SpeedShow

A clean, keyboard-first typing speed and accuracy web app built with React, Vite, Tailwind CSS v4, Motion, and Chart.js.

## Features

- **Direct keyboard typing**: Start typing immediately with no visible input box. Keystrokes highlight characters in place and a yellow caret smoothly glides from character to character using `motion/react` spring physics (with a subtle pulse while idle).
- **Configurable sessions**: Choose from `15s`, `30s`, `60s`, or `120s` timers and `easy`, `medium`, or `hard` passage difficulty levels (500 Tatoeba CC0 sentences per level; see `src/data/README.md`).
- **Results & performance chart**: Displays final `wpm`, `acc`, `raw`, `characters`, `consistency`, and `time` alongside an interactive `Chart.js` graph tracking per-second `wpm`, `raw`, `burst`, and `errors`.
- **Quick actions**: Jump to the next passage, repeat the current passage, copy a text summary, or download the chart as a PNG.

## Tech Stack

- **UI**: React + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom theme tokens in `src/global.css`
- **Animations**: `motion` (`motion/react`)
- **Charts**: `chart.js`
- **Icons**: `@pikaicons/react`, `@pikaicons/core-free`, and custom inline SVGs

## Getting Started

```bash
npm install
npm run dev
```

Build and preview for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
├── assets/
│   ├── favicon.svg         # Vector SS favicon
│   ├── favicon.png         # 64x64 PNG fallback favicon
│   └── logo.png            # Header brand mark
├── index.html              # Fonts (Roboto Mono, Lexend Deca) & favicons
└── src/
    ├── App.jsx             # Session state, timer, and per-second telemetry
    ├── main.jsx            # Entry point importing global.css
    ├── global.css          # Tailwind v4 @theme fonts & colors + base body styles
    ├── components/
    │   ├── Header.jsx      # Brand header, duration (15s/30s/60s/120s), level, timer
    │   ├── Timer.jsx       # Countdown display with custom clock SVG
    │   ├── TypingArea.jsx  # Direct-typing passage, Motion caret, restart button
    │   ├── Results.jsx     # Chart.js graph, detailed stats, action buttons
    │   └── Footer.jsx      # Footer bar
    └── data/
        ├── easy.js         # 500 easy passages
        ├── medium.js       # 500 medium passages
        ├── hard.js         # 500 hard passages
        ├── passages.js     # Random passage selector by difficulty
        └── README.md       # Tatoeba CC0 dataset notes
```

## Theme Tokens (`src/global.css`)

- **Fonts**:
  - `--font-mono`: `"Roboto Mono", monospace` (default body & passage font)
  - `--font-display`: `"Lexend Deca", sans-serif` (brand title)
- **Colors**:
  - `--color-bg`: `#2c2e31`
  - `--color-header`: `#2f3033`
  - `--color-surface`: `#292b2e`
  - `--color-surface-active`: `#37393c`
  - `--color-panel`: `#323437`
  - `--color-text`: `#d1d0c5`
  - `--color-muted`: `#777a7c`
  - `--color-accent`: `#e2b714`
  - `--color-accent-muted`: `#c59a00`
  - `--color-error`: `#ca4754`
  - `--color-error-text`: `#ed6673`

## Metrics & Chart Reference

All stats and chart points are calculated in `src/App.jsx` using the standard 5-characters-per-word convention:

| Metric | Meaning | Calculation |
| :--- | :--- | :--- |
| **`wpm`** | Net words per minute (solid yellow line) | `Math.round((correct / 5) / minutes)` |
| **`raw`** | Raw words per minute including mistakes (dashed gold line) | `Math.round(((correct + incorrect) / 5) / minutes)` |
| **`acc`** | Keystroke accuracy percentage | `Math.round((correctKeystrokes / totalKeystrokes) * 100)` |
| **`burst`** | Speed during a single 1-second window (gray filled line) | `Math.round((charsTypedInSecond / 5) * 60)` |
| **`errors`** | Incorrect keystrokes during a single second (red `X` on right axis) | Count of mismatched keystrokes in that 1-second tick |
| **`characters`** | Final character breakdown | `correct/incorrect` |
| **`consistency`** | Steadiness across all per-second `burst` samples | `Math.round(100 * (1 - stdDev(burst) / mean(burst)))` clamped to `0..100` |
| **`time`** | Total elapsed test duration | `{seconds}s` and `HH:MM:SS session` |

### Worked Example

Suppose you run a **15-second** test (`minutes = 0.25`) on `"hello world typing test today!"` and type **32 characters** (`2` chars/sec, except `4` chars at second 3, and `1` wrong character `'k'` instead of `'l'` at second 4):

- **`characters`**: `31/1` (31 matching characters, 1 mismatched character)
- **`wpm`**: `Math.round((31 / 5) / 0.25) = 25`
- **`raw`**: `Math.round((32 / 5) / 0.25) = 26`
- **`acc`**: `Math.round((31 / 32) * 100) = 97%`
- **`consistency`**: With 14 seconds at `burst = 24` and 1 second at `burst = 48`, `meanBurst = 25.6` and `stdDev = ~5.99`, giving `Math.round(100 * (1 - 5.99 / 25.6)) = 77%`
- **`time`**: `15s` (`00:00:15 session`), plotted across X-axis ticks `1` through `15`
