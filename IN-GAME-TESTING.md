# Game Master in-game regression tests

Follow Morelord Core's IN-GAME-TESTING.md. Run only as GM in verified Dev1; never switch worlds for testing.


## Situation list refresh

Use the shared runner:

```js
const {runInGameTests} = await import('/modules/morelord-core/scripts/testing/in-game.js');
const {situationRefreshCheck} = await import('/modules/morelord-game-master/scripts/testing/situation-refresh.mjs');
await runInGameTests({checks: [situationRefreshCheck]});
```

The first phase creates a disposable world setting with the actual Situation setting registration, exercising Foundry's first-write creation lifecycle without deleting or replacing existing Situations. It verifies that the visible list is rebuilt. The remaining phases use the actual Situation form's Save Changes button to create and edit a disposable Situation, then confirm Delete and verify immediate card removal. All fixture records are cleaned up; existing Situations and rewards remain intact.

The old updateSetting-only implementation fails the first phase. The corrected implementation uses the native setting onChange callback for both creation and updates. The original failure report is `tests/in-game-reports/2026-12-08-situation-refresh-before.json`.


December 9, 2026 release exception: Troy explicitly approved bypassing the Dev1-only verification requirement and releasing 0.6.1. The before-fix regression reproduced the first-write refresh failure, and all 178 automated tests passed after the code change. The interrupted post-fix report was unreadable; no post-fix live pass is claimed. The repeatable save/edit/delete regression above remains outstanding. Previously verified Foundry 14.371 metadata and supported bounds are retained.
