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


## Situation template packaging correction

December 9, 2026: the actual published 0.6.1 ZIP contains no templates directory, reproducing the reported missing Situation template without testing a campaign world. The release configuration now requires templates, and an automated regression discovers runtime Handlebars references and checks that their source files exist and are covered by required release paths. After publishing 0.6.2, inspect the actual ZIP for templates/situations.hbs and verify its bytes against the tracked source. No runtime code is changed by 0.6.2; the earlier explicitly waived live save/edit/delete regression remains outstanding.


December 10, 2026 publication verification: the downloaded GitHub v0.6.2 archive passes CRC checks and contains templates/situations.hbs, byte-identical to the tracked source (2,705 bytes). The archive also includes the 0.6.1 setting onChange refresh correction. All 179 automated tests passed. Evidence: tests/in-game-reports/2026-12-10-package-0.6.2.json. The previously waived live Situation save/edit/delete check remains outstanding.


## Scenes, Favorites, and shared search management — December 14, 2026

Run `node tools/verify-scenes-favorites.mjs` in verified Dev1. Core's shared runner executes the owning `scenesFavoritesCheck`. It creates disposable Actors, Scene/tokens, Journal, macros, saved encounter and Playlist; verifies the new editor, shared tab visibility, named Bulk Action save, Favorites categories, concurrent Play protection, all pre-placed combatants, selective automatic macros, journal opening, and selected/loaded Mass Combat. Replaying must create a fresh combat/schedule while preserving the previous native combat. Initiative and round one remain pending for the GM. Actual audio playback is isolated; existing stop/play unit tests cover dispatch and sound cleanup. The test restores the original scene/settings and removes its documents. Favoriting is exercised through the serialized handler on the isolated GM so a separately connected GM need not reload during testing; simultaneous multi-GM browser interaction is not claimed.

`tests/in-game-reports/2026-12-14-scenes-favorites.json` passed on Dev1 / Foundry 14.371 / dnd5e 6.1.2 with no browser errors. Adjacent captures show the editor, compact Favorites and loaded Mass Combat. Core's acquisition regression in Craftworks also verifies that Game Master's Delerium request uses the same shared progress page and closes its character window on cancellation. New shared Core assets are the progress-row styling, search manager/cancellation watcher and scene-readiness helper. No new tray/window patch was introduced. Documentation is prepared locally, not deployed.

December 14 card regression: `node tools/verify-scenes-favorites.mjs` passed in Dev1 (Foundry 14.371, dnd5e 6.1.2), with zero browser errors. Checks include assigned encounters in collapsed Scene summaries, icon-only Play/Edit/Delete/Heart ordering, article-based Macro/Sound cards with separate top-right hearts, context menus, Favorites actions, and existing Scene playback. Screenshots are in `tests/in-game-reports/2026-12-14-scenes-*.png`.

## Card, Scene reward, and detached-scroll regression

Run `node tools/verify-scenes-favorites.mjs` only after the server and browser world IDs are verified as Dev1. The owning checks cover compact Favorites, full-card clicks and separate flat hearts, Scene card ordering and expansion, text footer actions, quantity-aware reward carts, item delivery to a character, Party coin delivery, and native detached-window mouse-wheel scrolling. The launcher runs the Scenes check and browser-popout check through Core's shared runner and restores fixture data. Verified in Dev1 on Foundry 14.371 / dnd5e 6.1.2: both owning checks pass with zero browser errors. Evidence: `tests/in-game-reports/2026-12-15-scenes-favorites.json` and matching screenshots. Quantity changes preserve individually selected recipients, including GM-managed characters. The standalone Core scroll regression reproduces the previous failure and verifies nested scroll and footer ownership.

## Simplified Scene encounters, award targets, and responsive Sound

The current owning checks verify No Generated Encounter, Saved Encounter, and Random Encounter flows through the normal generated roster, NPC-only initiative for pre-existing tokens with Auto Start Combat, and manual round-one start. Random generation is tested against temporary default source selections, restored afterward. Editor sections use cards and compact fields. Award-time recipient rows, chosen catalog quantity controls, Inspiration scope behavior, responsive Sound cards, and docked/detached item preview focus are included. The December 15 Dev1 report passes both checks with zero browser errors on Foundry 14.371 / dnd5e 6.1.2. Mass Combat is excluded from this Scene workflow. Core controls reused/extended are content-width fields, reward rows, quantity controls, and item previews. Documentation sources remain local.

The December 15 Scene/Sound layout regression also checks Auto Start Combat placement and helper text, shared encounter difficulty choices, reward-card preview clicks, percentage slider readouts, denomination control bounds at docked and wide popout widths, and separate Target/Action rows for Inspiration, Token Vision, and Token Disposition. Both owning checks passed in Dev1 on Foundry 14.371 / dnd5e 6.1.2 with zero browser errors; final reward-card alignment was reviewed in the saved screenshot.

The Scene reward preview regression simulates a cold compendium lookup returning index metadata and verifies that clicking the name area loads the full Item without editing or saving the Scene.
