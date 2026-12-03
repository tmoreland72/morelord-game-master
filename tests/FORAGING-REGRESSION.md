# Foraging terrain regression

In Dev1 as GM, keep the Foraging Check card enabled in GM Settings and Journeys active. Reload the client, then run in the browser console:

```js
if (game.world.id !== 'dev1') throw Error('Dev1 required');
const {runInGameTests} = await import('/modules/morelord-core/scripts/testing/in-game.js');
const {foragingOptionsCheck} = await import('/modules/morelord-game-master/scripts/testing/foraging-options.mjs');
await runInGameTests({checks: [foragingOptionsCheck]});
```

Before the fix, Journeys settings registration throws `DAY_ENCOUNTER_DICE is not defined`; Game Master then has no registered foraging configuration and an empty Terrain dropdown. After the fix, all six configured terrain/DC labels appear with a selected terrain. The check restores the tray tab/open state and writes no world data.

December 2, 2026: all five shared-runner checks passed in Dev1 on Foundry 14.371 / D&D5e 6.1.2. Evidence: `in-game-reports/2026-12-02-foraging-options.json`. Journeys’ 162 and Game Master’s 167 automated tests passed. Core’s existing terrain consumer and shared testing runner are reused; no Core API changes are needed. Existing website instructions remain accurate because this restores the documented behavior.
