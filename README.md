# BellTime Main Event 1.7

An original offline wrestling-booking and interactive match game designed for keyboard and screen-reader access.

- Open `index.html` locally in a modern browser; the title identifies version 1.7.
- To download, use the file's Download raw file control on GitHub. If upgrading a local copy, keep the same file location and browser profile to preserve game storage.
- See `Manual.txt` for the keyboard, booking, match, and audio controls.

## 1.7 updates

- Consistent Segoe UI/Arial typography and control sizes, responsive layout, clearer focus indicators and concise control labels.
- Match dialog focus management, keyboard navigation, text updates and simplified card descriptions.
- Separate saved music and effects volume, effects mute, and clearer local entrance-file assignment with format validation.
- Existing 25 moves, 165 venues, 50 storylines, roster, stable and event features retained. Existing save keys and original embedded sound effects retained.
- Built-in generated entrance instrumentals remain; no official wrestling theme recordings are bundled. Assign local authorized audio files within the game.

Automated source checks and simulated logic tests do not constitute hands-on JAWS/NVDA verification.

Run the simulated logic checks with Node.js: `node tests/test_logic.cjs`.
