# Window patch regression

December 12, 2026: `node tools/verify-window-patches.mjs` in Morelord Core verifies server and client world IDs are `dev1` before testing. It requires Monk’s Little Details and libWrapper enabled. The test uses Core’s shared runner, restores Monk’s client monitor preference, and closes its disposable windows. `--baseline` installs the old Game Master patch in the isolated browser only and must reproduce its warning.

The full check covers Core’s global render guard; Game Master’s ApplicationV2 bringToFront, setPosition, render, renderChild; and legacy Application bringToTop/setPosition. It exercises Monk’s none/left/right monitor placement, move/resize, explicit focus versus background refresh, child and native dialogs, and tray stacking at normal/narrow widths. Startup registration and console/conflict records are retained in Core’s `test/in-game-reports/2026-12-12-window-patches*.json`.

Audit: Character Export, Compendium, Craftworks, Downtime, Encounters, and Journeys add no other global Application window patches. Marketplace intentionally redirects individual generated shop Actor sheets; it does not replace the shared Application render method. Its Token double-click handler is a canvas interaction, outside the window patch surface. Campaign Manager is inactive and excluded. All nine Morelord modules were active in the live check.

Foundry 14.371 is the latest official stable release checked on December 12. Foundry 13 is still supported by Core but was not separately tested in this hotfix.

