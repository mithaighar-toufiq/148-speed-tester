# #148 Speed Tester — Intermediate

Three speed tests in one page: real typing speed, real reaction time, and a clearly labelled **simulated** download test.

## Features
- Typing test: 5 rotating passages, per-character correct/incorrect highlighting, 15/30/60-second durations, live WPM + accuracy, timer starts on first keystroke, finish-early with validation if you haven't typed
- Reaction test: wait-for-green click box with random delay, false-start detection, last/best/average in milliseconds
- Simulated download test: animated Mbps gauge — labelled in the UI as simulated, with an explicit warning that it does not measure your connection
- History of all results in `localStorage`, a canvas bar chart of typing WPM over time, results table, empty state, and clear-history

## Run
Open `index.html` in any browser (works from `file://`, fully offline, no dependencies).

## Tech
Single self-contained HTML file: inline CSS + vanilla JavaScript, Canvas 2D chart, inline SVG logo, `localStorage` only. No network requests.

## Honest limits
- Typing WPM uses the standard (correct chars / 5) / minutes formula; accuracy counts exact character matches.
- Reaction time includes your device/display/input latency, so it reads higher than pure human reaction.
- The download number is **invented by a random-walk animation** — this page cannot and does not measure real bandwidth. Use a real speed-test service for that.

Built by MITHAIGHAR TOUFIQ
