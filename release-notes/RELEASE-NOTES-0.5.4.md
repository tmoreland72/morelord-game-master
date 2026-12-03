# Morelord Game Master 0.5.4

## What Changed

### Fixed

- Automatic trigger rolls and results now appear publicly in chat, including Hunter's Mark, Sneak Attack, Wild Magic Surge, Volatile Magic, critical tables, Item Use tables, Lucky Finds, and Ammunition Recovery. Manual roll requests retain their Blind roll option.
- Fixed Hunter's Mark and Sneak Attack damage failing to build with D&D5e 6.1.2.
- Hunter's Mark uses the 2024 spell's native Force damage for qualifying attacks.

### Compatibility

- Verified on Foundry VTT 14.371 with D&D5e 6.1.2. Existing support bounds and the Morelord Core dependency are unchanged.
- Refresh connected clients after updating. Existing chat messages keep their original visibility.

## Verification

- Dev1 shared-runner checks passed native Hunter's Mark public damage from public, whispered, and blind sources; native Sneak Attack; both surge workflows; all six critical tables; and Lucky Finds.
- Ammunition Recovery public-summary behavior passed offline; its live coordinator check could not run as Chuck because Gamemaster was the active coordinator. A separate player-client check was not performed.
- Regression evidence is in tests/in-game-reports/2026-11-30-trigger-visibility-final.json.
