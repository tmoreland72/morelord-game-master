# 0.6.3

## What Changed

### Fixes

- All six tray window patches now use Core's libWrapper-aware registration, fixing non-libWrapper conflict warnings with Monk's Little Details. Requires Morelord Core 0.10.3 or newer.
- libWrapper remains optional; worlds without it retain the existing window behavior.

## Verification

- Verified in Dev1 on Foundry 14.371 / D&D5e 6.1.2 with Monk's Little Details 14.01 and libWrapper 1.13.5.1.
- Reproduced the old warning; corrected startup and normal/narrow window interactions reported no Morelord conflicts.
