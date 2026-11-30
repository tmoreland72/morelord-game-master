# Trigger visibility regression

November 30, 2026: automatic trigger outputs are public. Existing historical chat is unchanged. Manual roll request privacy controls remain available.

In verified Dev1 as GM, import `runInGameTests` from `/modules/morelord-core/scripts/testing/in-game.js`, `huntersMarkVisibilityCheck` from `/modules/morelord-game-master/scripts/testing/hunters-mark.mjs`, `criticalTriggersCheck` from `/modules/morelord-game-master/scripts/testing/critical-triggers.mjs`, and `luckyFindChecks` from `/modules/morelord-game-master/scripts/testing/lucky-finds.mjs`. Run `runInGameTests({checks:[huntersMarkVisibilityCheck,criticalTriggersCheck,...luckyFindChecks]})`.

Hunter's Mark creates disposable native actors, a non-active scene, concentration/mark effects, and bonus-damage messages, then deletes those fixtures. It requires no campaign attack and applies no damage. It checks public, whispered, and blind source damage. Critical tests create and clean up a disposable actor and messages, exercising all six critical tables and duplicate protection. Lucky Finds creates and cleans up its fixture combat/table when needed and restores the previous board.

The existing macro trigger check in `scripts/testing/macro-triggers.mjs` now verifies both surge checks and tables are public. Include that check in the shared runner as well. End a combat with consumed ammunition and verify the recovery summary is public. Check from a player client as well.

Live November 30: verified Dev1 on Foundry 14.371 / D&D5e 6.1.2 as Chuck. Nine unique shared-runner checks passed: Core readiness/users/routing/window, native Hunter's Mark public damage, native character triggers including Sneak Attack, all six critical tables, Lucky Finds, and independent Wild Magic/Volatile Magic checks and tables. The installed compendiums supply surge fixtures. A duplicate local variable in the existing in-game test module was corrected so the native-character check can import.

This caught a native DamageRoll builder failure on 6.1.2: even `create:false` requires `data:{}` for application options. Both bonus damage paths now supply it. The unit fixture asserts that argument. Ammunition Recovery's live check remains blocked because the coordinating GM is Gamemaster, while the test client is Chuck; its offline public-summary test passes. No separate player-client verification was performed. Current evidence: `tests/in-game-reports/2026-11-30-trigger-visibility-final.json`; the focused follow-up supersedes the initial mark fixture failure. Website source is updated locally; deployment/live-page verification remains outstanding.

Offline: 165 of 167 module tests passed. The two failures are existing release-note/changelog sync failures. Core design-system check passed for six feature modules. Core user/recipient routing, shared chat cards, and the shared in-game runner are reused; no Core production API changed.
