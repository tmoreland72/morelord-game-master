# Morelord Game Master

[Mass Combat macros](macros/mass-combat/README.md) resolve selected attacker and target groups using average damage, attacks cycling across living targets, casualty previews, and optional HP updates.

Smithy at the Scar has optional [native wave-control macros](macros/smithy-at-the-scar/README.md) for perimeter spawning, ten rounds of reinforcements, and the ratling safe word.

Version 0.10.0.
## Start in Foundry

The module is already in the development installation's `Data/modules/morelord-game-master` directory. Restart Foundry if it was running when these files were created, then enable **Morelord Game Master** in **Manage Modules** for your world.

As a GM, click the **Game Master** handle at the bottom of the screen, or press **Alt+G**. Press Escape or click the handle again to close it. Roll requests, bulk actions, macros, playlists, ambience, Foundry Game Settings, and this module's Configure menu leave the tray open. Change the shortcut in Foundry's keybinding settings. The bottom-centered tray uses 65% of the viewport width and 75% of its height. It stays above the canvas, sidebars, and normal Foundry windows. Roll dialogs, including the dnd5e roll configuration dialog and Foundry's dice RollResolver, chat card popouts, and confirm or prompt dialogs open above the tray, including a roll dialog opened from a sheet. Tooltips and notifications stay above both. Rebuilding the tray keeps in-progress fields. Chat messages do not rebuild it. The tray hides the local hotbar while open and restores its existing visibility when closed. Players receive roll requests in chat; they do not get the GM tray.

Target: Foundry 14 and D&D 5e 6.0.x. Rolls use the installed D&D 5e 6 skill API. Sound and macro controls use native Foundry documents. Morelord Core 0.10.0+ is required (including its Socketlib dependency) for shared currency, roll-request cards, and Treasure Hoard. The tray, dialogs, cards, character selection, and documentation use Core’s shared UI. Delerium Search uses Core’s search areas, rewards, and results window, and the tray card appears only while `drakkenheim-core`, `drakkenheim-monsters`, or `drakkenheim-scgd` is active. Foraging requires Journeys 0.3.5+ for its terrain/DC configuration and food rules. No build step is required.

## Available controls

- **Player Settings:** select the characters in scope once. The Verify characters heading uses the same section heading as the other tabs. Party requests and selected-token requests use that scope. Core supplies character identities, eligible players, and GM fallback routing.
- **Roll Requests:** the check builder stays on one line: type, skill or ability, DC, and who rolls (the whole party, selected tokens with character or NPC actors, or one character). Character appears on that row only when Who rolls is One character, and it hides again as soon as Who rolls changes. The list is every player character in the world, with the label above the select. The chosen character stays selected. Sending with none chosen warns and leaves the row as it is. The request names only that character, so only that character's owner can roll. Then Blind roll and the dice button. Specialty requests sit below it in a card grid: three columns when the tray is wide, two when it is medium, and one when it is very narrow. Each card shows its name, then one row: the selector fills the space, Blind roll follows it, and the dice button is at the right. The check builder uses the same card surface. Encounter Check uses the die. Delerium Search uses Core’s Outer City and Inner City areas, and the card is hidden unless a Drakkenheim content module is active. Foraging Check uses the terrain. Death Save uses the character. Treasure Hoard chooses CR 0-4 or CR 5-10 and one Player Settings character. The card is titled Roll for Treasure. The character rolls the d100, then that row's gems or art, then each magic item, on that same card. Private whispers the card to the character's owners and the GMs. Public and private hoards both add the items and any coins. Roll of Fate is labeled and public; Who rolls is Party or Selected tokens. The last choices are remembered. GM Settings can hide or reorder any specialty, and a hidden card leaves no empty grid cell. Field labels sit above their controls.
- **GM Settings:** a separate tab from Player Settings. Roll Requests, Bulk Actions, Triggers, and Cheat Sheet are sections. Each row has a grip icon and a show/hide toggle. Dragging a row reorders that section for this world. The whole row follows the pointer, and a line shows where it will drop. Hidden items keep their place and leave the tab. New worlds and upgrades keep every item visible until a GM turns it off. Those choices are world settings only a GM can change. Ambience folders stay in Foundry Game Settings. The list starts empty. A previous single folder is copied from the stored setting, which is found by its key. A world whose list was emptied while that path was still stored gets the folder back once, and the old setting is then cleared. A GM can add or remove more than one folder there. Add folder opens Foundry's folder browser beside that dialog, at the data root, including when rows already exist and when the browser remembers another directory. The chosen folder is added to the list, and Save stores it. Each folder is scanned recursively and keeps its file source. A folder that cannot be read is skipped, with one notice.
- **Visibility:** Blind defaults off and is remembered separately for the builder and each specialty request. Blind results and summaries go only to GMs and Assistant GMs; switching it off makes both public. Requests never contain private totals. Blind death saves keep sheet counters unchanged, while public death saves use native counter updates.
- **Encounter:** select d4, d6, d8, d10, d12, or d20 from the dropdown on the Encounter Check card; default d8.
- **Checks:** skill checks, ability checks, and saving throws use an optional DC and the dnd5e native roll. The chat card has one Roll button. Advantage and disadvantage come from the system's roll dialog and automatic modifiers. Complete-only summary cards include individual totals, pass/fail when a DC is set, and averages, including a single character.
- **Delerium Search:** uses Morelord Core’s `deleriumSearch` rules, rewards, and results window. The chat card stays in chat, Blind roll still controls who sees the results, and the party comes from Player Settings. Foraging uses Journeys terrain/DC settings and food rules. Both produce complete-only chat summaries.
- **Sound:** Add Playlist opens above the tray and starts the chosen playlist at the volume in that dialog. The playlist list starts empty, and Add clears the choice for the next open. The button is usable again after success or failure, and a playback error is a Foundry notification. Saved playlist and ambience controls start immediately. Add Ambience searches every configured folder and its subfolders. Each layer is one compact grid row: checkbox, file name, help icon, and volume. One Name field above the list names the whole mix. That field starts empty, and Add requires the GM to type the group name. Saved buttons show that name. Now Playing titles each layer with its file name and shows the group name underneath. The help icon shows the full path in a tooltip that opens to the left. The button says Add. Layers open unchecked, using the ambience volume last set for the world. Buttons share one height, except macro pins, which are taller so the icon fits. A world that still has a non-empty older folder is moved into the list once. A missing folder is skipped while scanning. Saved ambience buttons keep the full file path they stored and play that path. Starting music stops other music first and shuffles. Above Now Playing, enter a percentage (0–100) and choose **Set All Track Volumes** to update every song in every playlist, including stopped songs. Ambience is not changed. **Set Ambience Volumes** sets every ambience layer that is playing now and leaves stopped layers and saved ambience buttons alone. That percent is remembered for the world and becomes the default volume the next time Add Ambience opens. The percentages are remembered per world and use Foundry's volume-slider scale. Foundry stores each PlaylistSound volume at hundredths, so the saved gain is the hundredth closest to that percent on the volume curve. 37 is stored as 0.23, which the slider reads as 38. 30 is stored as 0.16, which the slider reads as 29. No hundredth reads back as 37 or 30. Every song in every playlist receives that same gain. Now Playing uses that same scale. The playlist level is stored on saved playlist buttons so starting one later does not restore an older volume. Saved ambience buttons keep their own volume and reapply it when started. Saved volumes from before this scale are converted once. **Stop All Sound** stops every playlist and every ambience layer, including a track that is still audible after its PlaylistSound document says it has stopped, and every sound Foundry still has playing. It leaves the Game Master tray open. Stop Music and Stop Ambience still appear under Now Playing while those kinds are playing.
- **Bulk Actions:** precedes Macros. Coins and XP sit side by side on the first row. Inspiration and Prototype Token Sync share the next row and stretch to the same height. Undo Last Action is one right-aligned button between the tab bar and those sections. It is disabled when nothing can be undone, and that state updates as soon as an undoable action is stored or undone. Card titles stay on one line. Apply sits beside its field, and that row wraps inside the card instead of running past the edge. They operate on the characters configured on Player Settings. Coin removal uses personal coins first, then the shared Party/Group purse, and reports any remaining deficit. Each applied action posts a standard public chat card when something changes and leaves the tray open. A Heroic Inspiration grant or clear that changes a character enables Undo. Calling for a roll, running a macro, and the sound controls also leave the tray open. Escape and the handle close it. See [Bulk Actions](#bulk-actions).
- **Macros:** immediately after Bulk Actions, starts empty. Drag a macro into the panel to pin it. Drag a pin to reorder; the whole pin follows the pointer, a line shows where it will drop, and the new order is saved immediately for the world. That drag does not run the macro. Click to execute, or right-click and choose Remove. Right-click also offers **Run on load for me** and, for a GM, **Run on load for everyone**. Choosing either again shows **Running on load for me** or **Running on load for everyone** and turns that mark off. For me is stored on that user's client and runs only there. For everyone is stored for the world and runs on every client when the world loads, including players. A pin marked both ways runs once. Macros the user cannot see or execute are skipped, and one failure does not stop the others. A blue user icon (**Runs on load for you**) marks a pin that runs only for you. A pin marked for everyone shows only the gold group icon (**Runs on load for everyone**). Each icon is 14px on a small dark pad. Running a macro leaves the tray open. Each pin is a compact row with the icon on the left and the name on the right. A long name truncates with an ellipsis, and the full name is on hover. The Macros tab has no outer frame. There is no ten-slot limit. Pins are world-specific and shared by GMs in that world; unpinning does not delete the underlying macro.
- **Cheat Sheet:** after Triggers. A compact SRD 5.2.1 reference for the GM: Conditions, actions in combat, improvising damage, Misc, then cover and vision. Misc is one chip each for Typical DC, Exhaustion, Jumping, Travel Pace, Mounted, and Underwater. Hover or keyboard focus shows a Foundry tooltip with a bold title, bold subheadings, and short bullets or a small table. Sections can collapse. The tab does not show a license line. Drakkenheim is one section when `drakkenheim-core`, `drakkenheim-monsters`, or `drakkenheim-scgd` is active. Its chips are static original summaries: one Contamination chip listing levels 1–6, Delerium Search (outside the wall DC 15, inside the wall DC 20; two or more failed checks draw a random encounter), and Delerium sizes in ascending value with weight. GM Settings can hide or reorder the sections. Content conditions join Conditions as purple chips, including Addled, Bewildered, Dazed, and Weakened. Mutations, madness, and container titles are omitted. The sheet does not read compendium text and does not use Craftworks. In the browser console, `game.modules.get('morelord-game-master').api.debugDrakkenheimCheat()` prints whether those modules are active and which static chips are shown.
- **Triggers:** the tab does not create triggers. Trigger behavior stays in module code. Each card is only as tall as its content. One header row shows the name, scope, status icon, and play/pause control. When and Then sit tightly under that row. The card does not also print Running or Stopped. Edit and Delete are hidden. Supports item-use → roll table, Sorcerer-source spell → player d20 request → conditional roll table, and qualifying weapon hit → native Sneak Attack damage. Triggers operate while the tray is hidden. The configured Sneak Attack and Wild Magic rules now apply to every matching character, including Grim Shara and Rhyndor. Legacy character bindings are ignored for these two rule types; rule IDs and existing surge counters are preserved. Item-use rules remain character-specific.

Saved roll requests, macro pins, sound buttons, remembered options, ambience folders, specialty visibility, bulk undo, and Run on load for everyone live in world settings. Only a GM can change them. Run on load for me is stored for the current user. Trigger definitions are global across worlds on the same Foundry installation. The Alt+G tray shortcut stays a per-user keybinding, available to GMs.

## Trigger bindings

From a GM script macro, call:

```js
await game.modules.get("morelord-game-master").api.addTrigger({
  name: "Wild Magic check",
  kind: "sorcerer",
  tableUuid: "Compendium.morelord-game-master.roll-tables.RollTable.aDMFCKJcdKaJjTc6"
});
```

Message-based triggers execute once per source message on the active GM. The Wild Magic rule matches characters with the Sorcerer class and Wild Magic subclass identifiers and requests a blind d20 in chat after the spell attack roll (or after casting for spells without an attack roll), for spells sourced from `class:sorcerer`, including cantrips. A 1 initially rolls the requested Wild Magic Surge table. Each missed d20 raises the threshold by one (2 or lower, then 3 or lower, up to 20); a surge resets it to 1. Thresholds persist per actor/trigger, and pending requests use the current threshold when resolved. A retry reuses its existing d20 and prevents duplicate table results. Racial spells do not trigger it. The Sneak Attack rule matches the Rogue class and Sneak Attack feature identifiers and requires a targeted hit with a Finesse or Ranged weapon, advantage or an eligible adjacent ally, and no disadvantage. It waits for the linked weapon damage card before rolling. It uses native Sneak Attack scaling and critical damage, once per character per combat turn. Without a target, a hit and eligibility cannot be verified automatically. Trigger results are private to GMs and Assistant GMs.

## Verification

Run `npm test` for the dependency-free Node checks. Run `node tests/browser-smoke.mjs` for a headless Chrome interaction check (`CHROME_PATH` can select another Chrome/Edge executable). Screenshots are written to `test-results/`.

The browser harness exercises actual module handlers with real Core UI/services and mocked Foundry documents. It checks chat-only results, duplicate clicks, saved controls, sound, macros, triggers, and hotbar restoration. It does **not** establish live multiplayer/Foundry integration.

Before using this in a session: enable it in the development world, make a request with a second player client, check a real playlist and ambience mix, run a harmless macro, and verify your trigger binding. Run the module-owned in-game checks through Core’s runner as described below.

## In-game regression checks

From a GM browser console in a development world with the module and Core enabled:

```js
const { runInGameTests } = await import("./modules/morelord-core/scripts/testing/in-game.js");
const { gameMasterChecks } = await import("./modules/morelord-game-master/scripts/testing/in-game.mjs");
const report = await runInGameTests({ checks: gameMasterChecks });
console.log(report);
```

The module suite creates and removes its own temporary character and chat cards. It does not alter existing characters or saved board configuration. Separate player-session verification remains necessary for actual delivery/visibility under your world permissions.

The check builder stays on one tray row. Specialty requests use compact cards in a responsive grid. Chat results still use Core cards. Macro pins show the icon beside the name. Dragging a pin reorders it, shows the whole pin and a landing line, and saves that order immediately without running the macro. The native context menu removes only the pin. Popup forms have distinct stable IDs, allowing Core to remember each form's size and position independently.

Foraging uses the saved Player Settings scope and remembers the selected terrain. Survival checks use Journeys' six terrain choices and current configured DCs, with one Roll button that calls the native Survival roll. After all rolls finish, a chat card, respecting the Blind roll toggle, lists each total and pass/fail, food found, meals still needed, and water availability. It does not modify an active journey or consume inventory.

The check builder stays on one line and chooses a skill check, ability check, or saving throw. Changing that type updates the next list: a skill check offers the SRD 5.2 skills, and an ability check or saving throw offers the six abilities. Specialty cards are Encounter Check, Delerium Search, Foraging Check, Death Save, Treasure Hoard, and Roll of Fate. Blind roll defaults off for unconfigured private cards; saved choices remain sticky.

Every trigger card, including Lucky Finds, keeps its name, scope, status icon, and play/pause control on one header row, with When and Then directly underneath. Card height follows that content, so a short rule is not stretched to match a taller neighbor. The status icon carries Running or Stopped; the words are not repeated on the card. Icons have tooltips and accessible labels. In Dev1, run `triggerFooterCheck` from `scripts/testing/trigger-footer.mjs` through Core’s shared in-game runner to verify the header row, the missing text status, and content-sized cards. The September 21 Dev1 run covered the earlier footer layout with Lucky Finds, Sneak Attack, and Wild Magic displayed together (Foundry 14.368 / D&D5e 6.0.3).

All roll-request cards are public, including Wild Magic d20 requests; assigned-player/GM roll permissions still apply. Blind results and summaries remain private. Pending legacy request cards are made public when their active GM loads the module. Wild Magic never waits for optional damage; Sneak Attack still waits for weapon damage.

Core automatically preserves scroll positions when the tray redraws. In-Foundry regression tests run only in Dev1; an absent or different world produces a skip without changing worlds.

## Lucky Finds after combat

Import the **Lucky Finds** table from Dungeons of Drakkenheim into the world. Existing Lucky Finds rules remain available in Triggers; new rules can be registered through the module API. The enabled rule runs once when a started combat is ended/deleted; removing an unstarted combat does not trigger it. The creating GM coordinates it, with Core's active-GM fallback if that GM is offline. Missing world tables skip the action.

The imported table rolls natively to GM-only chat. Game Master does not open another module’s Lucky Finds window.

Regression: `npm test`; in Dev1 run Core's shared runner with `luckyFindChecks` from `scripts/testing/lucky-finds.mjs`. Live verification is pending while Demo2 is loaded.

## World Clock and global triggers

Configured World Clock rules advance world time by the saved game-minute increment and real-minute interval; defaults are **10** and **1**. There is one World Clock rule. Pause or enable it using its trigger card; configuration is currently programmatic while the editor is unavailable. It runs while the tray is hidden, provided an eligible GM is connected.

The clock adds whole configured increments to Foundry world time. Game pause and any started combat suspend its real-time countdown. Pausing the game retains the partial interval; changing the interval, disabling the trigger, reloading, or changing the coordinating GM starts a fresh interval. It does not count time while no GM is connected. The GM can still add or subtract time with the D&D calendar controls.

While managed combat is running, native combat time advancement is deferred. Ending/deleting it adds **6 seconds per round**, including the final round being played: ending in round 3 adds 18 seconds. Rewinding rounds adjusts the deferred duration; resetting to round zero cancels it. Deferred seconds are saved on the combat document, survive reloads, and are settled even if the trigger is disabled before combat ends. Enabling the clock midway through combat tracks subsequent rounds and the final round only. Unstarted combats add nothing.

Global trigger definitions are stored in **Foundry User Data → Data/morelord-game-master/triggers.json**, outside the module directory so module updates do not replace them. Back up this file. The active GM loads it when joining; Core's contextual socket service coordinates GM saves and the current world's board setting mirrors the definitions for connected clients. File-upload permission is required. This is installation-wide sharing, not synchronization between separate Foundry installations.

On first use, existing triggers from the first loaded world seed the shared file without changing their IDs. Each world's previous trigger list is retained as `board.legacyWorldTriggers` before loading the global definitions. Previously deleted global triggers are not recreated from an old world's cache. Global class rules match that world's characters; actor counters and combat state remain with their world documents. Compendium table UUIDs remain portable; world tables are resolved by their saved name in other worlds. Character-specific item rules retain their original-world binding until edited to select a character in another world.

Macros, saved roll requests, sound buttons, and remembered options remain **world-specific**. Existing browser macro pins that resolve in a world are copied into its world setting on its first migration; their original browser storage is retained.

Per-scene time-per-hex and token-movement time advancement are planned for later and are not enabled here.

Verification: `npm test` covers clock timing, pause/combat suspension, GM handoff, calendar changes, combat rewind/settlement, and global-file migration across worlds. The offline browser harness covers clock creation, interval editing, and shared saves using Core UI. In Dev1, run Core's `runInGameTests({checks:worldClockChecks})` with `worldClockChecks` imported from `scripts/testing/world-clock.mjs`; this creates a disposable combat, verifies deferred native time and manual changes, then restores the clock, board, and pause state. Live verification was skipped because the running world is Demo2.


Clicking a roll immediately replaces that character’s response controls with centered **Completed** text using Core’s shared submission/completion helpers. Other characters can roll while the dice animate, and rejected submissions restore their controls. GM acknowledgments preserve private outcomes and duplicate protection. Summaries, search rewards, and Wild Magic outcomes still wait for the relevant optional Dice So Nice animations; those waits do not hold the shared roll queue. Saved result messages recover missing outcomes after reload.

## Managed trigger macros and compendiums

Compendiums are **Morelord Gaming → Game Master → Game Master Macros** and **Game Master Roll Tables**. Eleven script macros include Wild Magic Surge, Volatile Magic, Sneak Attack, Hunter's Mark, Ammunition Recovery, Lucky Finds, World Clock, Critical Hit, Critical Fumble, Item Use — Roll Table, and Roll of Fate. The eight copied roll tables preserve their original result content; the personal Graypes Compendium originals are untouched. No dependency on Graypes Compendium is added.

The Triggers tab starts and stops managed script macros; stopping removes their registered listeners and timers, and refresh restores only enabled rules. The tray does not create triggers. Edit and Delete are absent. Each managed macro calls `api.installTrigger` for its kind, and Roll of Fate calls `api.rollOfFate`. The module owns the listeners, including Sneak Attack adjacency on the target token's scene. The manager provides shared Core services, a serialized action queue, and disposable hook/timer registration. Open worlds replace an older pasted macro command once. Running a managed trigger macro from the hotbar explains how to start it instead of installing an unmanaged listener. Rule IDs, enabled states, custom table overrides, and per-character surge counters survive migration. Known personal surge-table references migrate to Game Master Roll Tables; other custom bindings remain unchanged. Volatile Magic is added stopped, ready for the GM to enable.

Volatile Magic qualifies on any spell cast by a character, including cantrips and racial spells, after the spell attack or non-attack casting completion. It requests a d4 and rolls the Volatile Magic Table only on a 1, with no progression. Existing Volatile counters are ignored and left untouched. Wild Magic retains its escalating d20; both may respond to the same qualifying Sorcerer spell without suppressing one another. Requests are public, assigned players or GMs can resolve them, and blind results remain private.

Roll of Fate is available on Roll Requests and as a macro. The tray card is labeled Roll of Fate and offers Who rolls: Party uses the Player Settings characters, and Selected tokens uses the current character-token selection. The macro keeps the selected-token behavior. Either choice ignores NPCs and posts a public Core chat card: [portrait] [Character Name] has been chosen by fate! One candidate is chosen directly; no eligible candidate produces only a notification. Selecting two tokens representing the same character gives that character two entries, because Selected tokens is token-based. Party chooses each configured character once.

After first installation of the new packs, restart the Foundry server/world to load the manifest. A client refresh alone cannot add server-side compendiums. Existing clients should then refresh. Compendium folder placement migrates once, retaining IDs and later manual organization. Pausing World Clock stops its timer; already-deferred combat time is still settled at combat end by the recovery listener.

### Pack development

`tools/build-macros.mjs` writes the managed macro commands that call the module API and builds the two LevelDB packs from `pack-source`. Set `FOUNDRY_CLASSIC_LEVEL` to an installed `classic-level/index.js`; build only while the packs are closed in Foundry. `--json-only` updates macro JSON without opening databases. Building overwrites bundled macro commands, so export personal edits before rebuilding. The table export tool reads only the verified Dev1 world; it never modifies source tables.

### September 22 verification

Core (66), Craftworks (67), and Game Master (19) automated tests pass, together with the Core and Game Master design-system checks. Dev1 live tests passed for compiled native trigger macros, independent escalating surge counters, stopped-listener cleanup, and zero/one/multiple-token Roll of Fate. These tests create disposable native Macro and RollTable documents from the shipped JSON because the running server has not yet registered the new packs. After the server restart, Dev1 verification confirmed both installed packs under Morelord Gaming / Game Master: seven executable macros and both tables with all 25 Wild Magic and 12 Volatile Magic results. Global trigger bindings migrated to the installed macros and copied surge tables; enabled triggers reported Running and Volatile Magic remained Stopped. Graypes Compendium remained a separate top-level folder. Player-session visibility, light theme, and 200% zoom remain unverified for these changes. Repeat the checks with macroTriggerCheck and fateCheck from scripts/testing/macro-triggers.mjs through Core’s shared in-game runner.

## GitHub installation and releases

Install using https://raw.githubusercontent.com/tmoreland72/morelord-game-master/main/module.json in Foundry Setup. That manifest URL stays on `main` and keeps resolving to the latest `module.json`. Morelord Core 0.13.0 or newer is required for shared UI controls, sortable reordering, combat services, Delerium Search, currency, roll-request cards, and Treasure Hoard.

Releases use the shared `release.ps1` workflow. Project values live in `release.config.json`. Copy `.env.example` to `.env` and set `RELEASE_PUBLISH_TOKEN` and `FOUNDRY_RELEASE_TOKEN`. From a clean `master` that matches origin, validate and then publish:

```powershell
.\release.ps1 -Version x.y.z -DryRun
.\release.ps1 -Version x.y.z
```

The script checks `release-notes/RELEASE-NOTES-x.y.z.md`, rebuilds root `CHANGELOG.md`, writes the versioned download URL into `module.json`, builds `morelord-game-master.zip` with `module.json` at the zip root, commits `module.json` and `CHANGELOG.md`, pushes annotated tag `vX.Y.Z`, and publishes the GitHub Release, the Foundry package version, and the morelordgaming.com record. Release-note bullets that should appear on the website sit under `## What Changed` and a category heading such as `### Added`, `### Improvements`, or `### Fixed`. `-WebsiteOnly` and `-FoundryOnly` publish an existing `vX.Y.Z` tag and do not commit, tag, or create a GitHub Release. Stop Foundry before committing pack databases. Run `npm test` and `node scripts/changelog.cjs --check`. Never move an existing version tag.

The download field stays on the master branch archive until a release zip is published. `release.ps1` switches it to `https://github.com/tmoreland72/morelord-game-master/releases/download/vX.Y.Z/morelord-game-master.zip` in the same commit that uploads that zip.

Fresh installations seed ten managed triggers globally: Drakkenheim Mutation, Wild Magic Surge, Volatile Magic, Sneak Attack, Hunter's Mark, Ammunition Recovery, Lucky Finds, World Clock, Critical Hit, and Critical Fumble. Every new rule starts stopped. The 0.1.2 migration adds missing built-ins to existing installations without changing existing rule IDs, enabled states, or table overrides. Explicit deletions after this migration remain deleted. The Item Use macro remains a compendium template and only becomes a control-panel trigger when configured through the API; 0.1.4 removes the accidentally seeded unconfigured entry while preserving configured item rules. Lucky Finds needs its world table. Roll of Fate is a one-shot macro, not a background trigger. The catalog and saved start/stop choices are shared across worlds on the same installation.

Regression: run defaultTriggersCheck from scripts/testing/default-triggers.mjs through Core’s shared in-game runner in Dev1. It checks fresh and Volatile-only catalogs against installed Macro documents, confirms every runtime stays stopped, and restores the prior world board.

Version 0.1.3 requires Core 0.3.12 or newer. Core 0.3.11 omitted the public runSerialized export and can save a roll without displaying its outcome. Update Core and refresh connected clients to use the corrected API.

The Game Master panel and tray tab use Core’s shared window surface with a fully opaque background. Forms opened by the tray, including Add Playlist, open above it as native modal dialogs. Close or cancel the form to return to the tray. Its chevron points up when closed and down when open; the button also exposes its expanded state to assistive technology.

Version 0.1.4 requires Core 0.3.13 for the shared tray-handle styling.

Each GM loads the installation-wide trigger catalog when joining, even if another GM is connected. An empty shared catalog is repaired with the ten stopped built-ins; disabling rules is the supported way to keep them inactive. Existing nonempty configurations and enabled states are preserved.

Hunter's Mark is a stopped-by-default global trigger. Enable it in Triggers. It waits for linked attack damage, verifies a hit against a target with an active effect originating from the attacker's `hunters-mark` spell while concentrating on that spell, and rolls its native damage activity once per attack. Natural 20s (including the kept die for advantage/disadvantage) and native criticals include critical damage. The spell retains its native Force damage type. Apply/move the native mark effect to the target; merely knowing the spell or concentrating without a marked target does not qualify. All automatic trigger rolls and results are public: Hunter's Mark, Sneak Attack, Wild Magic Surge, Volatile Magic, Critical Hit, Critical Fumble, Item Use — Roll Table, Lucky Finds, and Ammunition Recovery. This applies even if the triggering attack or spell was private or blind. World Clock advances time without rolling dice. Manually sent roll requests keep their separate **Blind roll** option. Existing chat messages keep their original visibility. Refresh connected clients after updating. Existing catalogs receive this new stopped rule without restoring previously deleted rules.

Roll of Fate starts its public card with the chosen character's Core portrait/name identity: "[portrait] Affrun has been chosen by fate!"

Hunter's Mark recognizes D&D5e 6's native casting provenance (`system.origin.activity` / `system.origin.item`) as well as legacy item origins. Imported spell effects may retain a compendium `origin`; that alone does not identify their caster.

September 28 Hunter's Mark fix: verified Dev1 on Foundry 14.368 / D&D5e 6.0.3 using Core's shared runner and scripts/testing/hunters-mark.mjs. All five checks passed, including native mark provenance and 1d6/2d6 Force damage; tests/hunters-mark-live-report.json records the result. Updated the installed Hunter's Mark macro through Foundry's native API. The reported attack was inspected without rerolling it or applying damage.

Ammunition Recovery is paused by default. Enable it before combat. When a started combat is ended/deleted, it returns half the ammunition actually consumed by native attacks during that combat, rounded down separately per character and ammunition stack (5 arrows returns 2). Hits and misses both count; returning ammunition, thrown weapons, and manual inventory edits do not. Receipts persist in chat across refreshes; retain attack messages until combat ends. It restores depleted, auto-deleted stacks and posts a public Core chat summary. Recovery receipts on inventory items prevent duplicate returns. Only consumption while enabled is counted; no retroactive recovery for earlier combats.

Ammunition Recovery verification: all 35 Node tests and the Core design-system boundary scan passed. The Dev1 shared-runner regression passed all five checks on Foundry 14.368 / D&D5e 6.0.3, including five native receipts, restoration of a depleted stack to two arrows, and duplicate recovery prevention. Report: tests/ammo-recovery-live-report.json. Refresh GM and player clients to load the consumption hooks, then enable the trigger before combat.

Panel regression: run `node tools/verify-panel.mjs` in Dev1. It uses Core's shared runner to check the 65% width, 75% height, foreground stacking above opened and refocused Foundry windows, dialogs above the tray, and opaque body/handle at three viewport sizes without changing world documents.

The cumulative changelog is `CHANGELOG.md` at the module root, newest version first, so an installed copy and GitHub readers open the same file. Per-version notes stay in `release-notes/`. That directory is omitted from the release archive, so it is not what in-Foundry viewers read. The manifest changelog field points at the GitHub Releases page. Regenerate `CHANGELOG.md` with `node scripts/changelog.cjs`. `release.ps1` rebuilds that file from `release-notes/RELEASE-NOTES-*.md` when it publishes. Use the module-local `/tmp/` directory for working files; it is ignored by Git and excluded from release packages.

## Critical Hit and Critical Fumble

**Critical Hit** and **Critical Fumble** appear in **Triggers**, stopped by default. Use **Enable trigger** to start either rule and **Pause trigger** to stop it. Existing installations receive the two stopped rules on their next GM refresh; existing IDs, enabled states, and counters are preserved. Definitions and enable/pause choices are shared across worlds.

Both rules apply to character and NPC attack rolls immediately after the attack card, without waiting for damage or requiring a target. Critical Hit uses the system's native critical threshold (normally a kept natural 20); Critical Fumble uses its native fumble threshold (normally a kept natural 1). Discarded advantage/disadvantage dice, ability checks, saves, spell casting cards, and damage rolls do not qualify.

The rules choose **Critical Hit - Melee**, **Critical Hit - Ranged**, **Critical Hit - Magic**, **Critical Miss - Melee**, **Critical Miss - Ranged**, or **Critical Miss - Magic** in **Game Master Roll Tables**. All six tables retain the 60 source results from Morelord Compendium's **Critical Rolls** folder. Spell attacks use Magic; ranged weapons and selected thrown attacks use Ranged; melee/unarmed attacks use Melee. Native attack classification determines the category, so an enchanted weapon remains a weapon attack. No world-table import or installed Morelord Compendium is required. The source tables are unchanged.

Each rule posts at most one blind table result per attack card, visible only to GMs and Assistant GMs. The GM adjudicates the described effects; the trigger does not alter damage, items, conditions, or actor sheets. It reuses Core's GM routing and shared trigger card controls.

Verification: run `node tools/verify-critical-triggers.mjs` for the native macro/table regression and shared footer check through Core's runner, only in verified Dev1. `--install` installs missing bundled tables/macros and updates managed macro commands through native Foundry APIs, preserving unrelated pack documents and existing tables. Refresh connected GM clients after installing code changes.

October 5 verification: all 37 Node tests and Core's Game Master design-system scan passed. All six Dev1 shared-runner checks passed on Foundry 14.368 / D&D5e 6.0.3, covering native attacks selecting all six installed tables, private results, duplicate prevention, and stopped listeners. Trigger cards were visually inspected with Core/Foundry styles loaded. Evidence: tests/critical-triggers-live-report.json and tests/critical-triggers-live.png. The test restores the prior board and deletes its disposable actor and chat cards. Full player/theme/zoom coverage is not claimed.

Critical-result chat cards use Core's shared success/danger callout and attacker portrait/name. The heading says Critical Hit or Critical Fumble; the card identifies the melee/ranged/magic attack, weapon or spell, and kept attack die that caused it. The native table die and drawn result stay below this explanation. This applies to newly created results. Existing cards remain as posted. Dice So Nice settings are unchanged. Run the live check with --capture-cards to capture both result-card styles.

The critical-card follow-up passed all six Dev1 checks with no browser errors, including native rendering and completed optional dice animations. Both result-card styles were visually inspected; see tests/critical-result-cards-live.png.

October 8 verification for 0.1.11: all 50 module tests, the browser smoke harness, five release-synchronizer tests, and Core's design-system boundary check passed. In-Foundry Dev1 tests were skipped for this release by Troy's explicit approval, because Foundry was not running. Compatibility remains the previously verified Foundry VTT 14.368.

October 22 verification for 0.1.12: all 50 module tests, five release-synchronizer tests, the browser smoke harness, and Core's Game Master design-system boundary check passed. Dev1 on Foundry 14.369 / D&D5e 6.0.6 verified private/public requests, Delerium Search, foraging, native triggers, macro controls, World Clock, Mass Combat and Smithy deployment. The ammo/clock checks require the coordinating active GM; their passing follow-up supersedes the broad run's two coordinator-precondition failures. Reports are in `tests/in-game-reports/2026-10-22-release-dev1*.json`. Run `node tools/verify-release.mjs` with Dev1 loaded; set `FOUNDRY_TEST_URL` or `FOUNDRY_TEST_GM` when needed. `--checks=ammo-recovery,world-clock` runs the coordinating-GM checks separately. The full release launcher also reuses Encounters' shared-combat regressions; `--checks=in-game,completed-rolls,macro-triggers,ammo-recovery,critical-triggers,trigger-footer,panel,default-triggers,lucky-finds,world-clock,mass-combat,smithy` restricts it to Game Master-owned checks.

## Bulk Actions

The **Bulk Actions** tab operates on the same characters selected on **Player Settings**, including offline characters. Only non-ignored GMs and Assistant GMs can apply operations. Characters and party membership are configured outside this tab on **Player Settings**. The shared purse is resolved through Core's party service: the native D&D5e primary Party/Group takes precedence, followed by the first Group containing character members. If there is no eligible shared purse, any personal shortfall remains a chat deficit.

The **Coins** form has **Platinum (pp)**, **Gold (gp)**, **Electrum (ep)**, **Silver (sp)**, and **Copper (cp)** fields. Each defaults to 0 and accepts non-negative whole numbers up to 9,007,199,254,740,991; at least one field must be positive. A resulting balance must also remain a safe whole number. Each number field uses Core's shared stacked stepper, with increment above decrement on the right, and decrements and typed negative values stop at 0. All five denominations stay in one row, with Clear and Apply/Take buttons at the end of that row. The Action dropdown sits above the coins; the selected option is remembered for this world and defaults to Split amount amongst party members. The coin row scrolls horizontally when space is limited. Field values are remembered for this world while entering them. A successful Apply or Take clears all amounts to zero and saves the cleared values; failed operations retain the entered amounts.

| Action | Effect |
| --- | --- |
| **Split amount amongst party members** | Divide the entered coins among the selected characters and add their individual shares. |
| **Give amount to all party members** | Add the entire entered amount to every selected character. |
| **Split removal amongst party members** | Divide the entered coins among the selected characters and charge each character their share. |
| **Take amount from all party members** | Charge the entire entered amount to every selected character. |

Splits first convert the combined value to copper, divide it equally, then express each share as whole platinum, gold, silver, and copper coins. Only the remaining copper goes to a randomly selected party member. For example, splitting 1 gp among three characters gives each 3 sp and 3 cp, plus 1 extra cp to one random member. Give amount to all party members and Take amount from all party members retain the entered denominations.

Removals use D&D5e's native currency rules to make change from a character's carried coins. Any shortfall is paid from the shared Party/Group purse, in participant order. Other characters are not charged extra to cover a member's shortfall. If the shared purse also runs out, its available funds are used and the remaining **Deficit** is reported in chat; balances never become negative and no debt is added to a sheet. Chat always displays whole coins. Partial denominations are expressed as smaller coins: a 99 cp payment is shown as 9 sp, 9 cp.

For example, **Take amount from all party members** with 3 gp and three characters holding 2 gp, 0 gp, and 0 gp first removes the first character's 2 gp. A shared purse holding 3 gp then covers 1 gp for that character and 2 gp for the second character. The final deficits are 0 gp, 1 gp, and 3 gp, with 4 gp unpaid in total.

Select Split amount amongst party members, Give amount to all party members, Split removal amongst party members, or Take amount from all party members, then click Apply or Take to apply the selected operation. Every applied operation posts one standard public Core chat card listing each character and the actual Added or Removed amount. Removal cards show Paid by Party only when the shared purse covers the shortfall, or Deficit when personal and party funds cannot cover it; zero-value lines and requested amounts are omitted. Paid by Party and Deficit use Core's standard orange warning color. There is no separate party-purse entry in the chat card; purse contributions remain listed under the affected characters. Additions do not change the shared purse. An empty participant selection disables Apply or Take. Repeated socket delivery of the same operation cannot apply it twice; a deliberate new click after completion starts a new operation after entering fresh amounts. If a document update fails, the card is marked failed and asks the GM to review the affected character sheets before trying again.

Verification: `node --test tests/bulk-coins.test.mjs` checks allocation, input validation, deficits, shared-purse fallback, GM permissions, configured scope, and duplicate protection. In verified Dev1, `node tools/verify-bulk-coins.mjs` uses Core's shared runner to exercise all four operations through the dropdown options and Apply or Take button, native change-making, party-purse exhaustion, final chat deficits, saved fields, and empty-party controls. It creates disposable characters and a Party/Group, then removes them and their chat cards and restores Player Settings and the native primary party. Dark/light 1280px/700px captures, effective 200% zoom reachability, and the passing report are under `tests/in-game-reports/2026-10-22-bulk-coins*`.

Game Master stays above other Foundry windows while its tray is open. Tooltips and notifications retain their native foreground layers.

In Bulk Actions, Clear resets all five coin fields to zero and saves them without changing the selected action. The execution button reads Apply for additions or Take for removals. Clear sits immediately to its left.

### XP

XP sits under Coins. Action and Apply share one row. Amount is the next line, with its label above the field. The Action label has a help icon; Foundry's tooltip shows how the three actions differ. **Split amount amongst party members** divides a positive whole number equally. The entire remainder goes to one random party member, the same way leftover copper is assigned for coins. Splitting 10 XP among three characters gives 3, 3, and 4. **Give amount to each party member** adds the full amount to everyone. **Set all party XP to this amount** replaces each member's experience with that non-negative whole number. The action updates `system.details.xp.value`. Undo restores the previous values. A successful Apply clears the amount.

### Inspiration

Inspiration and Prototype Token Sync are separate cards in that order inside the multi-column grid. **Grant Heroic Inspiration** sets `system.attributes.inspiration` for party members who do not already have it. **Clear Heroic Inspiration** turns it off for members who have it. Characters who would not change are skipped. The chat card can say how many were skipped. If everyone is already in the requested state, a notice says so and the previous undo is left in place.

### Prototype Token Sync

The card matches Inspiration: the title, then a Target label above its select, then Apply. **Party** copies each party character's placed token on the active GM's current scene. **Selected Tokens** copies the tokens selected on that scene, including NPCs. **All Tokens** copies every token on that scene, including NPCs. Foundry persists the copy through `Actor.updateDocuments` with a `prototypeToken` change. When one actor has several tokens, a selected token is used; otherwise the lowest token id is used. A party character with no token on the scene is skipped and named in the chat card. Selecting no token, or using All Tokens on a scene with none, leaves the previous undo in place and posts a notice. The copied settings are name, name display, actor link, image and scale, width, height, depth, disposition, resource bar display, primary resource bar, secondary resource bar, vision, detection modes, light, lock rotation, rotation, opacity, dynamic ring, and occlusion. The tray card stays short. Its help icon shows that description in Foundry's tooltip and opens that list. Only settings that differ are written. A prototype that already matches is skipped, including when Foundry would treat the copy as unchanged.

### Scene token actions

Token Disposition, Token Vision, Token Display Bars, and Token Display Name sit with the other bulk cards. Each card has that title, then a Target label above its select, the setting label above its select, and Apply. Target is **All Tokens on Current Scene** or **Selected Tokens**. Disposition offers Friendly, Neutral, Hostile, and Secret. Enable Vision can turn `sight.enabled` on or off and leaves range and angle alone. Display Bars and Display Name use Foundry's display modes and their localized labels. Apply calls `scene.updateEmbeddedDocuments('Token', ...)` once. If no tokens match, a warning is shown and the previous undo stays. Undo Last Action writes the previous values back the same way. The help icon tooltip has a bold title and short bullets.

### Undo Last Action

Undo restores only the most recent Coins, XP, Inspiration, or Prototype Token Sync change, using the before-values stored for this world. There is no earlier history. The snapshot stores only the characters whose values changed. The button sits between the tab bar and the bulk sections, aligned to the right, and it is not a card. It enables as soon as the action finishes, without reopening the tray. With nothing stored it stays labeled Undo Last Action and is disabled. With a snapshot it is enabled. The enabled state updates as soon as an undoable action is stored or undone. The snapshot is cleared after a successful undo. It remains available after a reload. An action that changes nobody, including a prototype sync, leaves the previous snapshot in place.

XP, Inspiration, Prototype Token Sync, and Undo each post one short public chat card, the same way Coins does.

Bulk coin inputs use compact widths suitable for typical four-digit amounts, with larger spacing between denominations. Larger whole numbers remain accepted. Coin labels inherit the same Core uppercase muted field styling as Roll Requests.

## SRD attribution

This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

Treasure Hoard uses SRD 5.2.1 magic item names. Gems and art are recorded by count and GP value. See [ATTRIBUTION.md](ATTRIBUTION.md).

Shared-dialog integration: Game Master no longer applies its tray control and stack sizing to every Morelord dialog. Core owns those shared controls, allowing Encounters wave fields, grouped-attack selects, and footers to retain their intended layout.

Releases run through `.github/workflows/release.yml` on `main`. After successful publication, the workflow advances the legacy `master` branch without force so existing installed manifest URLs continue to receive updates.


### Saved presets and pending requests (next update)

The check builder can save a named preset in the existing world-scoped board saved list (`type: check`). The saved fields keep dynamic party/token scope instead of a snapshot of actors. Saved Roll Requests appears only when entries exist, immediately after the builder, as compact Core cards that reflow with the tray width. Pending Requests is derived from existing chat documents and reuses the original Core chat controls via a native chat popout. Results stay in chat. No Core API or dependency changes are required. Website guide changes are prepared in `docs/README.md`; publication awaits explicit approval to run GitHub Actions.

Repeatable Dev1 coverage: `scripts/testing/roll-presets.mjs`, with evidence under `tests/in-game-reports/2026-12-03-roll-presets-pending.json`. See `tests/ROLL-PRESETS-REGRESSION.md`.

Selected-token checks and saved token presets no longer intersect with Player Settings. The request retains `scope: "tokens"` for validation of explicitly selected world character/NPC actors. Party requests keep their existing participation rules; token requests retain one roll per distinct actor. Repeatable Dev1 regression: `scripts/testing/selected-token-requests.mjs`.

Pending Requests now sits after the specialty cards. GM cancellation is serialized with roll resolution, records a cancellation marker on the original request, and retires Core entries while preserving prior result messages. Dev1 regression `verifySelectedTokenRequests` also covers confirmation/cancel, a partially rolled group, bottom placement, and rejected late rolls. Evidence: `tests/in-game-reports/2026-12-03-selected-tokens-cancellation.json`.

## Integration Health repair review (next update)

Core's **Integration Health** combines duplicate table UUID/ID findings and names the global trigger. **Open Trigger** opens **Triggers** and scrolls to that card. **Fix It** opens **Review Fix** without saving. **Action** defaults to **Disable global trigger** for enabled triggers; **Replace RollTable** and **Delete global trigger definition** are alternatives. Disabled triggers offer replacement or deletion. **Replacement** appears for replacement actions, defaults to **Choose a replacement**, and requires a current world RollTable. Replacement preserves enabled/disabled state. **What will change** warns that the catalog is shared across worlds. **Continue** opens **Confirm Fix**; **Confirm Fix** saves to the shared catalog and runtime mirror, while **Cancel** leaves it unchanged. Deletion removes only the definition; tables, Actors, counters, and chat results remain. Changed definitions or restored references require another scan.

An unavailable remembered Death Save character offers **Open Roll Requests** and **Fix It**. **Action** defaults to **Clear missing character selection**. **Choose another character** is available when Player Settings has eligible characters; **Replacement** requires a current eligible character. Confirmation changes only the missing remembered selection, preserving other selections, settings, sent requests, and results. Disabled triggers are informational under **All findings**. Legacy trigger snapshots are ignored. Foreign-world triggers use the same local table-name fallback as normal execution.


### Delerium Search rolls

Choose **Search area**: **Outer City - DC 15** (default) or **Inner City - DC 20**, then use the **Delerium Search** dice button for the Player Settings party. Each assigned player receives Core’s **Delerium Search** character window, the same window used by Craftworks. The **Arcana**, **Investigation**, and **Survival** buttons show the character’s modifiers and open the native D&D skill roll dialog; cancelling leaves the search pending. **Decline** skips that character, and **Close** leaves an unanswered request pending. The GM receives the window for offline characters. Delerium Search creates no public chat roll-request card: all roll and decline actions are in the character window. A private GM progress record provides **Reopen Search / Roll as GM · [character]** to reopen a pending window or route it to its connected player. Existing search request cards are converted to that private record on reload; recorded rolls and outcomes are preserved.

Each character spends **1 hour** and chooses Intelligence (**Arcana** or **Investigation**) or Wisdom (**Survival**) to search for delerium. Meeting the DC earns one success; exceeding it by 5 or more earns two successes. A natural 20 uses the total and has no automatic success or bonus success. For example, Outer City totals of 15–19 earn one success, and totals of 20 or higher earn two. Inner City totals of 20–24 earn one, and totals of 25 or higher earn two.

**Within ¼ mile of the Crater’s Edge** is an optional checkbox, initially unchecked. Enable it only for a search in that area. It adds **one automatic success to the party total**, regardless of the number of characters; failed checks still count as failures, and two or more trigger a random encounter. The option is remembered with the last search configuration and used by its Favorite. The location bonus is saved with the request and is not added again when a window is reopened.

**Blind roll** preserves GM-only results and summaries. Each character rolls once on the requesting client; the GM records those dice without rerolling. After all selected characters roll or decline, the search totals its successes and failures. Two failures require a random encounter. **Finalize / open search results (GM)** opens the results after completion. **Open Search Results** opens Core’s **Delerium Search Results**: choose **Recipient** and use **Roll & Award All Delerium** to give the earned items to a character or Group. Three successes award `3d6` Delerium Chips; four also award `1d6` Fragments; five or more also award one Shard. Each search can be awarded once.


Delerium Search chat results use Core’s shared **Character**, **Roll**, and **Result** table in both Game Master and Craftworks. The summary includes the area DC, successes, failures, random-encounter outcome, rewards, and **Open Search Results**.

### Drakkenheim Mutation

**Drakkenheim Mutation** appears on **Triggers** when Drakkenheim Core, Monsters of Drakkenheim, or Sebastian Crowe’s Guide to Drakkenheim is active. It starts paused. Click **Enable trigger** to start new checks and **Pause trigger** to stop them. GM Settings can hide or reorder its card; hiding it does not pause it. No additional Foundry Game Settings are added.

The trigger watches a world character’s native Drakkenheim contamination value, including the standard and Tidy character sheets. Each gained level creates a public **Mutation Check · Contamination N · 1d6** chat request. Increasing contamination from 1 to 3 creates checks against 2 and 3. Lowering contamination creates no d6 request. Each lost level instead removes one randomly selected managed mutation, including its reminder and granted feature. Losing multiple levels removes that many distinct mutations, up to the number the character has. Unlinked token copies are excluded. A higher d6 result avoids mutation; an equal or lower result rolls the installed **Mutations** table, which must be allowed in D&D 5e **Configure Sources**.

The eligible player can click **Roll**, and any GM can roll for the character, including after a disconnect. The threshold is saved when contamination is gained. Outcomes are saved before application so retrying a saved result does not reroll it or add another copy. A mutation already recorded by name on the character’s effects or features is rerolled. **Rampant Mutation!** draws two distinct new mutations, ignoring further Rampant results and duplicates. If only one new mutation remains it grants that one; if none remain the result says no further new mutations are available.

Every one of the nineteen character mutations creates a named, visible **temporary Active Effect** with the full source wording, including any four-level consequences. It also creates a feature with that description. Reminder effects have no timed expiry: they remain until contamination reaches zero or the GM removes them. Rampant Mutation is the table procedure that grants two mutations, rather than a twentieth character mutation.

| Mutation | Mechanical automation and reminder coverage |
| --- | --- |
| Rasping | Full reminder of gurgling speech and inability to speak at four levels. Speech and component restrictions require GM adjudication. |
| Wasting | Full reminder, including the source’s clickable 2d6 roll. Cosmetic losses require GM narration. |
| Rotting | Full reminder of the cosmetic changes and four-level consequences. |
| Molting | Full reminder of the cosmetic changes and four-level consequences. |
| Shedding | Full reminder of hair loss and four-level consequences. |
| Lambent Glow | Updates the Prototype Token and linked scene tokens’ light fields: dim 10 feet below four contamination levels; bright 30 feet at four or more. Stronger existing light is preserved, and prior settings return when the mutation is lost or disabled. |
| Ocular Tumors | Full reminder; native token sight angle becomes 360 degrees at four or more contamination levels. |
| Spiked Growths | Native 1d10 Piercing damage activity. Use it at the start of the character’s turn for creatures they are grappling. |
| Aquatic Adaptation | Swim speed at least equal to walking speed. The full reminder covers underwater breathing and the four-level restriction to water breathing, with one hour of breath outside water. |
| Amorphous Form | Full reminder of movement through a six-inch opening without squeezing. The GM handles passage through Foundry walls and collision boundaries. |
| Chitinous Skin | +1 AC below four contamination levels; +2 at four or more. |
| Cyclopean Vision | Native Intelligence ranged spell attack dealing 2d6 Radiant damage. |
| Spatial Displacement | Links the actual allowed 2024 **Misty Step** spell and supplies a native **Misty Step** casting activity. Uses equal current contamination levels and recover on a Long Rest. Casting consumes a mutation use, rather than a spell slot. |
| Tentacled Limb | Native effects add 5 feet to melee attack activities, including existing Reach weapons, melee spell attacks, and unarmed attacks. In combat the increase applies on the character’s turn and is disabled on other turns. Ranged attacks and stored weapon statistics are preserved. |
| Spider Climb | Climb speed at least equal to walking speed; full reminder covers difficult surfaces, ceilings, and no required ability check. |
| Whispering Voices | Telepathy range of at least 10 feet, increasing to 60 feet at four or more, with the full reminder about how the voice is perceived. |
| Belly Maw | Native Strength unarmed attack dealing 1d6 + Strength modifier Piercing damage. |
| Eyeless Sight | Blindsight of at least 10 feet, increasing to 30 feet at four or more. The reminder includes blindness beyond that radius; the GM adjudicates other vision sources. |
| Arcane Blood | Adds a slot of the highest available spell level, capped at fifth level; doubles the added slots at four or more contamination levels. Characters without slots instead gain maximum HP equal to character level, doubled at four or more. Current HP is not healed. |

**Spatial Displacement** requires an allowed source containing the 2024 **Misty Step** spell. The mutation’s linked casting activity checks Configure Sources before casting. The reminder is still created if the spell is unavailable; enabling an appropriate source restores its link and casting activity. Disabling the Spatial Displacement effect prevents its mutation casting activity.

**Lambent Glow** updates the stored **Dim Light** and **Bright Light** values, so Token Configuration reflects the glow. Newly placed linked tokens inherit it. For example, prior light of dim 2 feet and bright 1 foot becomes dim 10 feet and bright 1 foot, then returns to 2/1 when the mutation is removed. Later manual lighting changes are preserved.

Damage activities do not select targets or subtract HP automatically. Narrative consequences, breathing, speech, narrow passages, and vision beyond the blindsight radius remain explicitly recorded reminders for GM adjudication.

Random mutation loss and effect scaling continue when contamination changes while the trigger is paused. A public **Mutation lost** card names the removed mutation and shows the random selection roll when more than one choice exists. The saved selection is reused after an interrupted operation, so retries cannot remove another mutation. At zero contamination, Game Master removes its mutation effects, features, cached mutation spell, and reach effects and restores the ordinary slot/HP limits. Unrelated character data and independently imported mutations are preserved. Resolving a pending check after contamination is cleared applies no mutation. Pausing the trigger or losing access does not remove campaign data.

Regression: in verified Dev1, run `mutationCheck` and `mutationAuditCheck` from `scripts/testing/drakkenheim-mutations.mjs` and `scripts/testing/drakkenheim-mutation-audit.mjs` through Core’s shared runner. `node tools/verify-drakkenheim-mutations.mjs` runs the owning checks. Fixtures are disposable and cleanup preserves unrelated documents. Results and captures live under `tests/in-game-reports/`.

December 17 verification: the complete mutation audit passed in Dev1 on Foundry 14.371 / D&D5e 6.1.2, and all 220 Game Master tests passed. The Rasping reminder’s full wording was inspected in the native effect editor. Evidence is in `tests/in-game-reports/2026-12-17-mutation-audit.json` and `2026-12-17-mutation-reminder-wording-1280.png`. Core’s 297 tests and the shared design-system check passed. The website guide source is updated locally; no release or deployment was requested.

Mutation-loss/light follow-up: both owning Dev1 regressions passed, including the rendered Token Configuration Light tab and one/multiple-level random removal. All 234 Node tests passed. See `tests/in-game-reports/2026-12-17-mutation-loss-light.json`. Prototype and linked-token light fields restore their saved baseline when Lambent Glow is lost or disabled, while preserving manual changes. No production release or documentation deployment was requested.

## Scene export and import

### Export and import Scenes

**Export** (the file export icon beside a saved Scene’s name) downloads a Morelord Scene `.json` file containing its preparation: notes, asset references, encounter choices, Start on Play selections, and planned rewards. It excludes the Scene’s saved identity and reward-delivery history.

**Import Scene**, beside **New Scene**, opens a dialog with **Scene File**. Choose an exported Morelord Scene JSON file, up to 2 MB, then select **Import Scene**. Closing the dialog cancels the import. Invalid or unsupported files show a message and keep the dialog open. A successful import creates a new Scene, even if one with that name already exists; it does not replace existing Scenes, play assets, award rewards, or add a Favorite.

The dialog explains that every assigned asset must also exist in the destination world. Foundry maps, journals/pages/headings, macros, saved encounters, compendium items, Sound presets, and reward recipients retain their references; their documents or media are not included. References must match in the destination world. Use **Edit** to relink missing assets before **Play**, and ensure required compendiums are allowed in **Configure Sources**.

For example, export **Tavern Arrival**, import it into another world, then edit the imported copy to assign that world’s tavern map, journal, and Sound presets.



Drag a Favorite by the grip handle in its card header to change its position. The order saves automatically and is shared by GMs in this world. New Favorites append to the saved order. An unavailable Favorite retains its stored position; reordering available cards does not remove it. **Stop All Sound** stays at the end and is not draggable. Clicking a card’s action or heart keeps its existing behavior.
