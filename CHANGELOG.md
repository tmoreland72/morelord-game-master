# Morelord Game Master Changelog

## 0.10.0

Requires Morelord Core 0.13.0 or later.

### Features

- Export a saved Scene to JSON and use Import Scene beside New Scene to create a new copy. The import dialog explains that assigned assets must exist in the destination world; assets and reward-delivery history are not included.
- Drag Favorites using their grip handles to save a world-wide order. Missing entries are preserved and Stop All Sound stays last.
- Added Within ¼ mile of the Crater’s Edge to search setup, granting exactly one automatic party success per search.

### Fixes

- Delerium Search requests use DC 15 for the Outer City and DC 20 for the Inner City and offer Arcana, Investigation, and Survival, including GM rolls for offline characters.
- Search scoring and the Drakkenheim cheat sheet now match the shared rules: one hour per character, an extra success at DC +5, and a random encounter at two failed checks. Natural 20 alone grants no bonus.

## 0.9.0

Drakkenheim contamination and mutations now have a managed trigger, temporary reminders, and character effects. Requires Morelord Core 0.12.0 and supports Foundry VTT 14.371 with D&D 5e 2024 rules.

### Features

- Added the Drakkenheim Mutation trigger, shown only while a Drakkenheim content module is active. It starts paused, including when added to an existing trigger catalog.
- Each gained contamination level requests a public d6 check. Equal or lower than that level draws the allowed Mutations table; higher avoids mutation. Players can roll, and any GM can roll for an offline or disconnected player.
- All nineteen character mutations create named, visible temporary effects with their complete source wording. Existing mutations are rerolled; Rampant Mutation grants distinct new results and handles an exhausted mutation list.
- Losing a contamination level removes one randomly selected mutation and its granted documents. Multi-level reductions remove distinct mutations; zero contamination clears all remaining managed mutations.
- Added native lighting, movement, Armor Class, vision and telepathy effects, plus rollable Spiked Growths, Cyclopean Vision and Belly Maw activities. Situational and cosmetic rules retain full reminders for GM adjudication.
- Spatial Displacement links and casts the allowed 2024 Misty Step spell, with contamination-based uses and Long Rest recovery. Tentacled Limb extends melee reach by five feet on the character's turn. Arcane Blood grants the appropriate capped spell slots or maximum HP.

### Improvements

- Lambent Glow updates visible prototype and linked-token light fields, preserves stronger/manual lighting, and restores prior values when lost or disabled.
- Mutation effects scale with contamination while the trigger is paused. Saved outcomes and removal selections prevent duplicate application and repeated loss on retry.
- Expanded the website guide to cover every mutation, its automation, source requirements and reminder-only consequences.

## 0.8.0

### Improvements

- Music fades out when stopped or replaced and fades in when started. Game Master uses the configured track or playlist fade, with a one-second fallback.
- **Stop All Sound** appears in Favorites while any playlist or ambience mix is favorited.
- Playlist and ambience selectors show full paths. Hover over a card in Sound, Favorites, or Scenes to see its playlist path or every file in the mix.

### Features

- **Lucky Finds** results are visible only to GMs.
- **Devastating** replaces No Bonus on the melee and ranged Critical Hit tables. Apply maximum damage manually.
- Click dice and saving throws on critical cards to roll. Open linked conditions to read their rules or drag them onto tokens.
- GMs can confirm the recipient and apply temporary effects from critical hit and fumble cards. Use the card controls for result-specific durations. Dragging a condition applies the standard condition.
- Effects can modify attack rolls, Armor Class, movement and ability scores. Bleeding rolls damage at the start of the affected creature's turns. The GM applies that damage.
- **Collide** preserves Advantage through the immediate Unarmed Strike. **Inspired** grants Advantage on the next spell attack.
- Effects expire on qualifying rolls, damage, turn or round boundaries, combat end, elapsed time or rests when specified. For example, Snagged ends at the start of the affected creature's next turn, and Unstable ends on a Long Rest.
- Use **Add Reminder** for situational instructions. Remove effects manually when a trigger requires judgment, such as losing line of sight, or when damage is applied without its source.

## 0.7.2

### Features

- Choose **Drakkenheim Encounter** and save a **Drakkenheim Location** in Scenes. Each **Play** rolls a fresh encounter from that location and opens the roster.
- Requires Morelord Encounters 0.6.1 or newer, Champion access, and both official Drakkenheim modules with their encounter tables and monsters enabled in Configure Sources.

## 0.7.1

### Features

- Drag a journal page or heading from the table of contents into **Journal Entries**. Scene cards and **Play** open the saved location. Existing whole-journal links still work.
- Requires Morelord Core 0.11.1 or later.

## 0.7.0

### Features

- Added **Favorites** for quick access to roll requests, Scenes, saved Bulk Actions, macros, playlists, and ambience.
- Added **Enabled Tabs** in GM Settings to choose which tools appear.
- Renamed **Situations** to **Scenes**. Playing a Scene activates its Foundry scene, opens journals, starts assigned sounds, and runs selected macros.
- Scenes support saved encounters and random encounters with selectable difficulty and encounter type.
- Added **Auto Start Combat** to create combat with existing tokens and roll NPC initiative.
- Scene rewards support item quantities and recipient selection when awarding. Coins can be split among characters or delivered to a selected recipient.
- Added saved Bulk Actions for reuse and Favorites.
- Inspiration supports targeting the party, selected tokens, or an individual character.
- Added percentage sliders for sound volume.
- Delerium Search now provides progress tracking, reopening player windows, GM rolling, cancellation, and finalization.

### Fixes

- Fixed Scene reward items failing to open until the Scene was edited and saved.
- Fixed overlapping coin controls, item details opening behind forms, and scrolling in popped-out windows.
- Corrected Drakkenheim Delerium Search checks and updated the Cheat Sheet.

## 0.6.3

### Fixes

- All six tray window patches now use Core's libWrapper-aware registration, fixing non-libWrapper conflict warnings with Monk's Little Details. Requires Morelord Core 0.10.3 or newer.
- libWrapper remains optional; worlds without it retain the existing window behavior.

## 0.6.2

### Fixed

- Include the required Situation editor template in the release package, fixing the missing-template error when opening New Situation or Edit.
- Check all runtime Handlebars template references against required release paths to prevent omitted templates in future packages.
- Retain the immediate Situation list refresh fix from 0.6.1 and preserve existing saved Situations and reward history.

### Compatibility

- Retain the previously verified Foundry build 14.371, supported Foundry/D&D5e bounds, and required dependencies. This is a packaging correction; runtime behavior is unchanged from 0.6.1.

## 0.6.1

### Fixed

- Show newly saved Situations immediately, including the first save in a world, without refreshing Foundry.
- Refresh Situation cards after edits and deletions while preserving existing records and reward history.

### Compatibility

- Retain the previously verified Foundry build 14.371 and existing Foundry/D&D5e support bounds and required dependencies.

## 0.6.0

### Improvements

- Save named roll-request presets from the check builder and run or delete them from compact responsive cards in Saved Roll Requests.
- Add a live Pending Requests panel that reopens existing chat cards and reuses their GM roll controls without exposing results in the tray.
- Show saved check, DC, recipients, and roll visibility as helper text on each preset card.

- Move preset visibility to a top-right eye/eye-slash indicator with tooltip and accessible label.
- Allow Selected tokens checks and saved token presets to target non-party characters and NPCs, including when Player Settings has no party.

- Move Pending Requests to the bottom of Roll Requests and add confirmed cancellation that retires remaining chat controls while preserving earlier results.
- Use Core compact section labels for saved and pending roll requests.
- Restore Open Chat Request cards visibly above the tray, including off-screen or minimized popouts, using the shared Core opener.
- Add Core health review for remembered characters and global trigger table bindings; persist trigger fixes to the shared catalog and retain results.
- List saved Situations directly on the tray and use Core sections, form rows, document selectors, and numeric controls for preparation.
- Prepare Platinum, Gold, Electrum, Silver, Copper, and XP in a responsive row; award coins and Items to a character or Party, splitting Party XP among eligible characters.
- Restrict Situation audio to saved Sound-tab presets and keep the editor and Core selectors above the tray.
- Assign Scenes, Journal Entries, and Macros by dragging them into Core drop zones; replace or remove references without activating documents, with duplicate and source checks. Reward Items retain the Core selector.

- Show assigned Scene, Journal Entry and Macro cards with the appropriate imagery, close controls and Remove context menus; keep multi-reference drop areas below saved cards.
- Use Core’s shared Marketplace Buy-style reward catalog, including mundane weapons and armor directly from allowed compendiums, with Add Reward and Confirm Rewards actions.
- Pop Out the complete Game Master panel into a native detached browser window, retain all tabs and route child forms there; dock or close to restore the tray.
- Use Core icon buttons for Documentation and Foundry-standard dock/undock actions, with dock/undock on the outer-right edge of the header.

- Place Situations after Roll Requests and use left-aligned, wrapping asset actions with distinct Scene, Music, Ambience, Journal and Macro icons.
- Simplify saved Situation headers and group reward details, recipient selection and the adjacent Award Rewards button below a Rewards divider.

- Keep all six reward amount fields visible in narrow Situation editors by wrapping the row.

### Compatibility

- Requires Morelord Core 0.10.0 or later.

## 0.5.5

### Improvements

- Use Core shared styling and improve specialty-card layout in narrow tray windows.
- Preserve verified macro and roll-table compendium contents.
- Remove the obsolete standalone website publisher and validate packaging exclusions.
- Add a repeatable Foraging terrain regression with Journeys integration.

## 0.5.4

### Fixed

- Automatic trigger rolls and results now appear publicly in chat, including Hunter's Mark, Sneak Attack, Wild Magic Surge, Volatile Magic, critical tables, Item Use tables, Lucky Finds, and Ammunition Recovery. Manual roll requests retain their Blind roll option.
- Fixed Hunter's Mark and Sneak Attack damage failing to build with D&D5e 6.1.2.
- Hunter's Mark uses the 2024 spell's native Force damage for qualifying attacks.

### Compatibility

- Refresh connected clients after updating. Existing chat messages keep their original visibility.

## 0.5.3

### Fixed

- Preserve the complete cumulative changelog, including older release notes, by using the same formatter for release preparation and packaging.

## 0.5.2

### Fixed

- Use Save Changes for Game Settings and wait for both ambience-folder settings to save before closing the dialog. Failed saves keep the dialog open for retry.

## 0.5.1

### Improvements

- Shared Core Mass Combat cycles attacks across living targets before repeating; misses advance the cycle, dead targets are skipped, and excess killing-blow damage is lost.
- Removed tray styles that affected other Morelord dialogs so shared controls, stacks, and footers use Core layout. Native activity/save dialog behavior was verified through Encounters in Dev1.
- Requires Morelord Core 0.9.4 or later. Update Core first, then refresh connected clients.

### Compatibility

## 0.5.0

### Added

- Treasure Hoard on Roll Requests asks one Player Settings character to roll a CR 0-4 or CR 5-10 hoard from the SRD 5.2.1 tables. The chat card is titled Roll for Treasure. The character rolls one step at a time on that same card: the d100, shown as Initial Roll, then that row's gems or art objects, then each magic item. A Rare row's Rare or Rare II choice is part of that item's roll. A row that lists nothing says No treasure. The card does not show table names, and it shows how many magic items the row calls for.
- Public and private hoards add each item to that character once. Coins on a row are one gp, sp, or cp total through Morelord Core. Private whispers the card to the character's owners and the GMs and hides it from other players. Treasure Hoard uses Private, not Blind roll. Each roll animates once and uses the character owner's dice.
- Spell scrolls are filled in only when Craftworks is active and its generator allows access. The magic item names are the SRD 5.2.1 names.

### Changed

- Skill checks, ability checks, saving throws, foraging, encounter checks, death saves, Delerium Search, Wild Magic checks, and Treasure Hoard steps use Morelord Core's shared roll-request card. Ammunition recovered uses Core's shared item card.
- Bulk coin splits and removals use Morelord Core's currency rates. The coins each character receives are unchanged.
- Requires Morelord Core 0.9.2 for shared currency, roll-request cards, and Treasure Hoard.
- Private Treasure Hoards keep their whisper through Core's `preserveMessageMode`. Hoard steps use `holdCompletion`, so a step does not flash Completed before the next roll. Treasure grants use Core's `inventory.addItems`.

### Fixed

- Bulk Action cards keep Apply beside the last control, including after Amount on the XP card. Help icons sit on the label line, so those labels line up with the others.

## 0.4.4

### Changed

- Delerium Search uses Morelord Core 0.9.0 for zones, scoring, rewards, and the results window. The tray card appears only while a Drakkenheim content module is active and Show Delerium Search is on, including on the GM Settings list. Reordering the other specialty rows keeps Delerium Search in its saved place. Chat cards, Blind roll, the Player Settings party, and the authority GM's award socket stay in Game Master.
- Combat-end Lucky Finds rolls the world table into GM chat.
- Requires Morelord Core 0.9.0.
- The disabled Undo Last Action button reads Nothing to undo, and its tooltip says the same. A saved snapshot updates that label without rebuilding the tray. While a snapshot exists, the button still reads Undo Last Action, including while a bulk action is busy.
- Bulk chat cards no longer add a skipped-characters line for people already in the target state. XP, inspiration, prototype token sync, and coins still leave those characters unchanged. The notice when nobody changes stays, and a missing scene token is still named on the prototype sync card.

## 0.4.3

### Fixed

- Fixed an error that could interrupt opening some windows while the GM tray was open. Windows that are still loading are now skipped when the tray sorts window order.

## 0.4.2

### Changed

- Game Master now releases the same way as every other Morelord module: GitHub release with a module zip, Foundry package version, and morelordgaming.com release record. Same features as 0.4.1; requires Morelord Core 0.8.0+.

## 0.4.1

### What Changed

- Hotfix. CSS files use LF line endings, including on Windows, so the tray stylesheet test matches a literal newline.
- The README states version 0.4.1. The missing-Core error message now says Morelord Core 0.8.0+.

## 0.4.0

### What Changed

- Removed Game Master's Token Distance Indicator override. The indicator stays a Morelord Core feature. Game Master no longer promotes Core's setting, copies a previous client value, or changes its hint.
- Macro pins and GM Settings rows reorder with Morelord Core's sortable helper. Dragging shows the whole card under the pointer and a landing line where it will drop. The new order is saved for the world. Dragging a macro pin does not run it. Dropping a new macro still pins it. Requires Morelord Core 0.8.0.
- GM Settings groups Roll Requests, Bulk Actions, Triggers, and Cheat Sheet in the same ml-card used by Roll Requests and Bulk, laid out side by side in Core's auto-fit grid. Each section title is the same strong card title used on Bulk and token cards, with no subtitle. Each section lists its items in one vertical column, and dragging reorders that list. Long row labels wrap inside the card. Player Settings uses Core's horizontal character choice grid.

## 0.3.0

### What Changed

- The Game Master tray stays open until you press Escape or click the handle. Calling for a roll, applying a bulk action, undoing an action, running a macro, and opening Foundry Game Settings no longer close it.
- The tray sits above normal Foundry windows. Roll dialogs (including the D&D system's roll configuration dialog and Foundry's dice roller), chat card popouts, confirm and prompt dialogs, and the file browser open above the tray. Tooltips and notifications stay above both. A focused character sheet stays underneath.
- Roll Requests: Character appears on the check builder row only when Who rolls is One character, and shows or hides the moment you change Who rolls. Its list is every player character in the world, not only the Player Settings party. Sending with no character chosen warns and leaves the form open. The request names only that character, so only their owner gets the Roll button.
- Bulk Actions adds four scene token actions: Token Disposition, Token Vision, Token Display Bars, and Token Display Name. Each applies to all tokens on the current scene or to the selected tokens in one batch. Tokens that already match are skipped, and an empty target warns. Undo Last Action restores the previous token settings.
- Prototype Token Sync has a Target choice: Party, Selected Tokens, or All Tokens, where All Tokens includes NPC tokens on the scene.
- Undo Last Action is one right-aligned button between the tab bar and the bulk cards. It is disabled until there is something to undo and updates as soon as an action is saved or undone. The XP card keeps Action and Apply on one row, with Amount on the next line.

## 0.2.0

### What Changed

- Skill checks, ability checks, saving throws, Foraging, and death saves show a single Roll button. The button uses the dnd5e native roll, including the system's roll dialog and automatic advantage or disadvantage. The custom advantage and disadvantage prompt is removed.
- Blind results and summaries stay visible only to GMs and assistants. A blind check is evaluated by the active GM. A public death save still updates the character sheet; a blind death save does not.
- Bulk Actions adds XP, Inspiration, Prototype Token Sync, and Undo Last Action. Coins and XP sit side by side on the first row. Inspiration, Prototype Token Sync, and Undo Last Action share the second row and stretch to the same height. Apply sits beside its field.
- XP can be split among the Player Settings party, given in full to each member, or set to the same amount for every member. A split gives any remainder to one random party member, matching leftover copper for coins. Set replaces each character's experience with a non-negative whole number. The action updates each character's experience, and Undo restores the previous values.
- Inspiration grants Heroic Inspiration to every party member or clears it.
- Prototype Token Sync copies each party character's token on the active GM's current scene onto that character's prototype token. A selected token is preferred when several are placed. Characters with no token on that scene are skipped and named in the chat card. Linked and unlinked tokens both copy name, name display, actor link, image and scale, width, height, depth, disposition, resource bar display, primary resource bar, secondary resource bar, vision, detection modes, light, lock rotation, rotation, opacity, dynamic ring, and occlusion. The tray card stays short. Its help icon opens that list. Only settings that differ are written. A prototype Foundry would leave unchanged is skipped, so that copy is not reported as a cancelled character update.
- Undo Last Action restores only the most recent Coins, XP, Inspiration, or Prototype Token Sync change, then clears. Each of those actions, including every XP mode, saves a snapshot and enables Undo as soon as the action finishes, without reopening the tray. The button is disabled and reads Nothing to undo when there is nothing to undo, and Undo Last Action when a snapshot is stored. The snapshot is stored for the world and survives a reload.
- The first click applies the control after a tray field is edited. That includes Bulk Actions, Set All Track Volumes and the Now Playing sliders, playlist and ambience buttons, roll requests, and macros. Saving the edited field no longer rebuilds the tray before that click, including when the setting update arrives after the save. Set all party XP stays selected when the tray rebuilds.
- Bulk Actions labels the Coins addition button, the XP button, and Prototype Token Sync Apply. Coin removals still use Take. Inspiration already uses Apply. Undo Last Action keeps its name.
- The XP action explanation is a help icon beside the Action label, and Foundry's tooltip shows that text. Prototype Token Sync shows its description on the existing help icon the same way. That icon still opens the copied-settings list.
- Changing the Roll Requests type updates the second dropdown. A skill check lists the SRD 5.2 skills. An ability check or saving throw lists the six abilities. The selected value stays inside that list.
- Add folder opens the folder browser at the data root. An existing ambience row and a directory the file browser used earlier in the session stay out of that starting location.
- Set All Track Volumes writes one hundredth gain to every song in every playlist, then reads those sounds back. Ambience playlists are left unchanged, including stopped ambience layers and saved ambience buttons. Foundry v14 cleans PlaylistSound volume on the server to hundredths, so a thousandth such as 0.225 is stored as 0.23. 37 is stored as 0.23 and the slider reads 38. 30 is stored as 0.16 and the slider reads 29. No hundredth reads back as 37 or as 30. A second click while that update is still running is ignored, and the button stays disabled until the update finishes.
- Set Ambience Volumes sets every ambience layer that is playing now to the entered percent. Stopped ambience layers keep their current level, and saved ambience buttons keep the volume they will reapply the next time they play. The percent is remembered for the world and is the default volume for each layer in Add Ambience afterward.
- Stop All Sound stops every playlist and every ambience layer, including a PlaylistSound whose document says it is stopped while its audio is still playing, and every sound in Foundry's playing, pending, and cached audio. Those sounds stop immediately. It does not close the Game Master tray. Stop Music and Stop Ambience still appear while those kinds are playing.
- Add Playlist starts the chosen playlist at the dialog volume. The playlist list opens with nothing selected, and Add clears that choice for the next time. The volume stays at the last Set All Track Volumes percent. Add Ambience lists each layer on one compact row: checkbox, file name, help icon, and volume. One Name field above the list names the whole mix. That field starts empty, and Add requires the GM to type the group name. Saved buttons show that name. Playlists and Ambience use the same full-width row: the name fills the column and the trash icon is a fixed square at the right end of that row. Add Playlist and Add Ambience are accent buttons as wide as those rows. An empty ambience name warns, leaves the dialog open with the selected layers and volumes intact, and focuses Name. Choosing no playlist, no sound, no character, or a volume outside 0–100 warns the same way and leaves that dialog open. Now Playing titles each playing layer with its file name and shows the group name underneath. The help icon's tooltip shows the full path to the left. The button says Add. Every layer starts unchecked, at the remembered ambience volume. Buttons share one height, except macro pins. Field labels sit above their fields, and those controls keep that height.
- Granting inspiration no longer fails when a party member already has it. Grant skips members who already have inspiration, and clear skips members who do not. A stored false value is not treated as already granted. XP, coins, and prototype token sync also skip a character who would not change. Only characters who change are saved for undo. A grant or clear that changes someone enables Undo even when Foundry omits that actor from the update result. If nobody changes, the previous undo stays and a notice says so. The chat card can say how many were skipped.
- Each new bulk action posts a short public chat card, the same way Coins does.
- Opening Foundry Game Settings closes the Game Master tray. The module Configure menu opened from Game Settings does the same. The tray handle opens it again afterward.
- Ambience can use more than one source folder. Foundry Game Settings lists the folders, and a GM can add or remove them with the folder FilePicker. The list starts empty. A previous single folder is copied into that list once when the saved value has a path. That value is read from the setting document by its key. A world whose list was emptied while that path was still stored gets the folder back once, and the old setting is then cleared so a removed folder stays removed. Each folder is scanned recursively, including S3 and other FilePicker sources. A missing or invalid folder is skipped, with a console warning and one notice, and Add Ambience still opens for the folders that can be read. Saved ambience buttons still play the full path they already stored.
- Add folder in Game Master settings opens Foundry's folder browser without the settings dialog blocking it. The browser comes to the front at the data root, including when ambience rows already exist and when the browser remembers another directory. Browsing into a folder and choosing it adds that folder to the list, and Save stores the list.
- Token Distance Indicator is registered by Morelord Core. Core's history has no Force choice; it was a per-client checkbox. Game Master makes it a world setting that only a GM can change, so that choice is forced for every client. Turning it off hides the hover distance for players. A world that has never saved the setting takes a GM's previous client choice when that choice was off; otherwise it stays on.
- Game Master settings are world settings only a GM can change. That covers the tray board, macro pins, specialty order, the legacy ambience folder, ambience folders, the ambience migration flag, bulk undo, and each specialty visibility toggle. They were already stored for the world. Players can no longer write them. The Alt+G shortcut stays a per-user keybinding.
- The Cheat Sheet places Misc immediately after Improvising Damage. Misc is one chip each for Typical DC, Exhaustion, Jumping, and Travel Pace, plus Mounted and Underwater. Each tooltip is a bold title, bold subheadings where a rule has parts, and short bullets or a small table. Cover and vision stays its own section after Misc. The tab does not show a license line.
- Drakkenheim is one collapsible section when `drakkenheim-core`, `drakkenheim-monsters`, or `drakkenheim-scgd` is active. The summaries are static and original. Contamination is one chip whose tooltip lists levels 1–6. Delerium Search covers outside the wall (DC 15) and inside the wall (DC 20). Two or more failed checks draw a random encounter. Delerium lists Chip, Fragment, Shard, Crystal, and Geode in ascending value, with weight. Dazed and Weakened join the main Conditions section with a faint purple background. Mutations, madness, and container titles such as New Conditions are not shown. The sheet does not read compendium text and does not wait on Craftworks. `game.modules.get('morelord-game-master').api.debugDrakkenheimCheat()` reports whether those modules are active and which static chips are shown.
- Bulk Actions rows stay as tall as their content. Cards in a row match that height. Each field is a left-aligned stack: the label sits above the control. Selects are as wide as their longest option. Coins keeps Action on the first line and the five coin amounts with Clear and Apply on the next. XP keeps Action, Amount, and Apply together, wrapping inside the card when the card is narrow. Inspiration keeps Action and Apply together the same way. Card titles stay on one line. Prototype Token Sync and Undo use a normal-width left-aligned button. Inputs, selects, steppers, and buttons keep one control height, and Apply lines up with the control. Macro pins are the exception: they are tall enough for the icon and its padding.
- Drakkenheim conditions in the Conditions section are the content set: Addled, Bewildered, Bleeding, Bloodied, Burning, Clumsy, Dazed, Defenseless, Distracted, Enfeebled, Entangled, Frozen, Helpless, Immobilized, Jinxed, Shocked, Sickened, Slowed, Staggered, Valor, and Weakened.
- GM Settings groups Roll Requests, Bulk Actions, Triggers, and Cheat Sheet. Each row has a grip icon and a show/hide toggle. Dragging saves that world's order. Hidden items stay in the order and leave the tab. Player Settings uses the same section heading as the other tabs.
- Calling for a roll, applying a bulk action, or running a macro closes the Game Master tray. A bulk action that changes nothing still closes it. The handle opens it again. A cancelled character check and the sound controls, including Stop All Sound, leave the tray open.
- Right-click a Macros tab pin for Run on load for me, or, as a GM, Run on load for everyone. Each entry switches to Running on load for me or Running on load for everyone while it is on, and choosing it again turns it off. For me is stored for that user and runs only on that client. For everyone is stored for the world and runs for every user who loads the world, including players. A pin marked both ways runs once. Macros the user cannot see or execute are skipped, and one failure does not stop the others. A blue user icon (Runs on load for you) marks a pin that runs only for you. A pin marked for everyone shows only the gold group icon (Runs on load for everyone). Each icon is 14px on a small dark pad.

## 0.1.15

### What Changed

- Removed Campaign AI from the GM tray, including its tab, Foundry settings, local service, and provider configuration. The tray tabs are Roll Requests, Bulk Actions, Macros, Sound, Triggers, GM Settings, and Player Settings.

## 0.1.14

### What Changed

- Fixed Game Master forms, including Start Playlist, opening behind the tray. Forms now use the native Foundry modal dialog layer above the tray while retaining shared Core styling.

## 0.1.13

### What Changed

- Added Bulk Actions immediately before Macros, using the party configured on Player Settings.
- The Action dropdown supports Split amount amongst party members, Give amount to all party members, Split removal amongst party members, and Take amount from all party members.
- Split operations divide total copper value before making whole-coin shares. Any remaining copper goes to a random party member.
- Removals use personal coins first, then the shared D&D5e Party/Group purse. Unpaid amounts appear as Deficit; balances never become negative. Mixed-coin deductions retain exact copper precision.
- Standard public chat cards show Added or Removed, with orange Paid by Party or Deficit only when applicable. All displayed coin counts are whole numbers.
- Compact coin fields use Core's stacked-right number arrows and standard field labels. Clear resets all five amounts; Send/Take clears them after a successful operation. The selected action stays saved for the world.
- Game Master remains above other Foundry windows when they open or regain focus.
- Requires Morelord Core 0.5.2 for the shared stacked number controls and field-label styling.

## 0.1.12

Released October 22, 2026.

### Improvements

- Mass Combat uses Core's shared combat service while preserving Game Master's saved groups, flag namespace, macro IDs, and pins.
- Mass Combat supports native weapon and saving-throw activities, updates fields when the activity changes, and summarizes hits, kills, and actual damage in private chat. Preview leaves HP unchanged; Apply Damage retains defense, temporary HP, stale-preview, and duplicate-application protection. Non-damage effects, resources, and recharge remain GM-managed.
- Smithy at the Scar uses Core's shared perimeter placement while preserving its wave, reinforcement, initiative, independent-HP, and Ratling Safe Word rules.
- Bundled trigger macros use the current module API wrappers. Existing imported macros remain supported.
- Requires Morelord Core 0.5.0 or newer. Verified on Foundry VTT 14.369 and D&D5e 6.0.6; supported minimum versions remain unchanged apart from Core.

### Fixed

- Release regressions wait for summaries and surge outcomes after dice animations, explicitly choose the party/skill scope, and create disposable rogue/sorcerer fixtures instead of requiring named campaign characters. Modifier checks follow the installed D&D5e native behavior.

### Distribution

Game Master continues to distribute through its GitHub manifest and branch archive. It has no Foundry package-directory or Morelord website listing.

## 0.1.11

Released October 8, 2026.

- The open tray stays above the canvas and below Foundry windows, so dialogs, notifications, and context menus can be used. Rebuilding the tray keeps in-progress fields. Chat messages no longer rebuild it. Success messages use Foundry notifications.
- Playlist, ambience, Now Playing, and Set All Track Volumes use Foundry's volume-slider scale. Saved levels from the older linear scale convert once.
- Managed trigger macros call the module API instead of pasting trigger source. Sneak Attack adjacency is measured on the target token's scene. An older pasted compendium command is replaced on load.
- GM Settings can reorder specialty requests by dragging them. The order is saved for this world and used on the Roll Requests grid. Hidden requests keep their place, and the check builder stays where it is. Specialty visibility stays on that tab, using the existing world setting keys.
- Start Playlist opens its dialog above the tray, starts the chosen playlist at the chosen volume, and re-enables the button after success or failure. A playback error is shown as a Foundry notification.
- Set All Track Volumes stores the level on every PlaylistSound in every playlist, including stopped tracks and ambience, and on saved playback buttons. The current song changes immediately, and a playlist started afterward plays at that level.
- Roll Requests keeps the check builder on one row inside a card that matches the specialty cards. Each specialty card puts its selector, Blind roll, and dice button on one row under the title. Roll of Fate can choose the party or the selected tokens. GM Settings can hide each specialty for the current world.
- Macro pins show the icon on the left and the name on the right. Long names truncate with an ellipsis, and the full name is on hover. Dragging a pin reorders it and saves that order immediately without running the macro.
- Trigger cards use one header row for the name, scope, status icon, and play/pause control. When and Then sit tightly underneath, and each card is only as tall as that content. The Triggers tab no longer has a New Trigger button. Trigger behavior stays in module code.

Compatibility remains the previously verified Foundry VTT 14.368.

## 0.1.10

Released October 5, 2026.

- Add stopped-by-default **Critical Hit** and **Critical Fumble** triggers for character and NPC attack rolls. Native critical/fumble detection respects kept advantage/disadvantage dice and system critical thresholds; selected ranged/thrown attacks use the ranged table, and spell attacks use magic.
- Include all six **Critical Rolls** tables (60 results) from Morelord Compendium in **Game Master Roll Tables**. Results remain blind GM/Assistant-only chat cards, once per attack card; no world-table import or Morelord Compendium dependency is required.
- Upgrade existing global catalogs with only the two new stopped rules, preserving saved rules and states. Reuse Core services, trigger macro lifecycle, and card controls.
- Give new critical-result chat cards a Core success/danger heading, attacker portrait/name, attack category, weapon/spell, and kept attack die so the reason for the table roll is clear. Preserve native table dice, results, and GM-only visibility; leave Dice So Nice settings unchanged.

## 0.1.9

### Improvements

- Documentation uses Core to open the website documentation index.
- Added a manifest changelog link and moved release history into `release-notes/`. Local working files belong in ignored `/tmp/`.

## 0.1.8

### Improvements

- Resize the bottom-centered panel to 65% of viewport width and 75% of viewport height.
- Keep the panel above other Foundry windows.
- Make the panel and handle backgrounds fully opaque using Morelord Core's shared window opacity control. Requires Core 0.4.1 or newer.

## 0.1.7

- Added Hunter's Mark automatic damage against the caster's marked target, including critical damage on a kept natural 20. Supports native D&D5e 6 effect provenance.
- Added Ammunition Recovery: return half the ammunition consumed during combat, rounded down per character and stack, when combat ends. Handles depleted stacks and prevents duplicate recovery.
- Roll of Fate now starts with the selected character's portrait and name: "Affrun has been chosen by fate!"
- New triggers start paused. Refresh GM and player clients after updating, then enable the desired triggers. Ammunition tracking begins when enabled; keep attack messages until combat ends.

Install/update through the [module manifest](https://raw.githubusercontent.com/tmoreland72/morelord-game-master/master/module.json). This repository distributes the master branch archive; the release tag records version 0.1.7. Foundry compatibility remains verified at 14.368. There is no Foundry package-directory listing.

## 0.1.6

### Improvements

- Add native Mass Combat macros for attacker selection, batch attacks, focus fire, private previews, and explicit HP/temporary-HP damage. Do not automatically mark tokens Dead or combatants defeated.
- Add Select NPCs with a dynamic type dropdown and scene token counts.
- Add optional Smithy at the Scar macros for four waves, perimeter placement, independent HP, ten reinforcement rounds, and the ratling safe word. Support unlinked combats and all four Haze Hulk variants.
- Add remembered Set All Track Volumes controls with native Foundry volume conversion.

## 0.1.5

- Volatile Magic now requests a d4 and rolls its table only on a 1. It ignores prior progression counters; Wild Magic retains its escalating d20.
- All GM clients load the shared trigger catalog on startup, including when another GM is already connected. Empty catalogs recover the five built-ins stopped by default.
- Preserve configured triggers, saved rolls, private outcomes, and existing character data.

## 0.1.4

- Remove the unconfigured “Configured character” template from the default trigger control panel and clean it up on upgrade.
- Preserve configured item-use triggers and the Item Use macro in the compendium. The five built-in triggers still start stopped.
- Match the tray tab to the control panel’s transparency using Core’s shared tray-handle component, with an up/down chevron reflecting its closed/open state.

Requires Core 0.3.13 for the shared tray surface.

## 0.1.3

- Require Core 0.3.12, which fixes the missing public runSerialized socket method in Core 0.3.11.
- Saved-roll results can finish through the corrected Core API. Existing roll records and trigger settings are preserved.

This release changes dependency metadata and its error message only.

## 0.1.2

- Fix first installation showing only Volatile Magic: seed all six managed triggers, each stopped by default.
- Repair existing incomplete catalogs without changing existing IDs, enabled states, or custom bindings. Keep global settings shared across worlds and retain later explicit deletions.
- New programmatic trigger registrations also start stopped. Roll of Fate remains a one-shot macro.

Previously verified Foundry compatibility remains 14.368. This code-only release retains the previously verified pack databases.

## 0.1.1

Initial GitHub-only distribution of the GM tray: roll requests, macro pins, sound controls, and managed trigger macros.

- Includes Game Master Macros and Game Master Roll Tables under Morelord Gaming / Game Master.
- Includes independent escalating Wild Magic and Volatile Magic checks, selected-token Roll of Fate, and start/stop trigger controls.
- Requires Morelord Core 0.3.11 or newer for shared roll-request services.

Install through the manifest URL in README.md. No Foundry package-directory or Morelord website listing is published.
