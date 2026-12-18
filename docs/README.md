---
title: Morelord Game Master Documentation
description: Your in-game Dungeon Master Screen for roll requests, party rewards, macros, sound, triggers, and a rules cheat sheet.
slug: morelord-game-master
product: morelord-game-master
version: 0.10.0
foundry: 14
order: 0
---

# Morelord Game Master

Morelord Game Master is free. Every DM needs a screen. This one lives inside Foundry and only the GM sees it. Players never open it, but they receive the roll requests you send.

## Setup

Requires Foundry VTT v14 or newer, the D&D 5e system 6.0.3 or newer, and Morelord Core 0.13.0 or newer. Enable Core and Game Master in your world. Delerium Search also needs one of `drakkenheim-core`, `drakkenheim-monsters`, or `drakkenheim-scgd` active.

As a GM, click the **Game Master** handle at the bottom of the screen, or press **Alt+G**. You can change the shortcut in Foundry's keybinding settings. The screen opens as a tray above the canvas and ordinary Foundry windows, with dialogs above the tray, so you can keep working while it is open.

## Player Settings

Choose the characters in scope once. Party requests and party bulk actions use that scope. **Selected tokens** checks use the selected character or NPC actors without requiring party membership. The heading matches the other sections in the tray.

## Roll Requests

Build a skill check, ability check, or saving throw with an optional DC, then choose who rolls: the whole party, selected tokens with character or NPC actors, or one character. One character lists every player character in the world. The label sits above that select. Sending with none chosen warns and leaves the form as it is. The request names only the chosen character, so only that character's owner can roll. Field labels sit above their controls. Players receive the request in chat and roll with the system's roll dialog, including advantage, disadvantage, and automatic modifiers. A summary card lists each total and, when a DC is set, who passed.

Turn on **Blind roll** to keep results and summaries visible only to GMs and Assistant GMs. Specialty requests sit below the builder: Encounter Check, Delerium Search, Foraging Check, Death Save, Treasure Hoard, and Roll of Fate. Treasure Hoard sends one Player Settings character a CR 0-4 or CR 5-10 hoard. The card is titled Roll for Treasure. The player rolls the d100, then each gem, art, and magic item step, on that same card. Private whispers that card to the character's owners and the GMs. Public and private hoards both add the items and any coins. GM Settings can hide any of them or change their order.

## Bulk Actions

Coins and XP share the first row. Inspiration and Prototype Token Sync share the next. Undo Last Action appears first, aligned left with an Undo icon. It is disabled when nothing can be undone, and that state updates as soon as an undoable action is stored or undone. Each row is only as tall as its tallest card. Every label sits above its control, lined up on the left. Selects are wide enough for their longest choice. Coins puts the coin amounts, Clear, and Apply on the line under Action. XP puts Action and Apply on one line and Amount on the next line, with the label above the field. Inspiration puts Action and Apply together the same way. Card titles stay on one line. Prototype Token Sync uses that same row: Target above its select, then Apply. Party, Selected Tokens, and All Tokens are the choices. All Tokens includes NPC tokens on the scene. Token Disposition, Token Vision, Token Display Bars, and Token Display Name use the same card row as the other bulk actions. Each one has a title, then Target and the setting with labels above the selects, then Apply. Target is All Tokens on Current Scene or Selected Tokens. Apply updates those scene tokens in one batch. An empty target warns. Undo restores the previous token fields.

Enter coins once, then split them amongst the party, give the amount to each member, or take coins back. Removal uses personal coins first, then the shared party purse, and reports any shortfall in chat. You can also grant or set XP, grant or clear Heroic Inspiration, and copy prototype tokens for the party, the selected tokens, or every token on the scene, including NPCs.

Undo restores the latest of those changes. Until something can be undone, the Undo Last Action button stays disabled.

## Macros

Drag a macro into the panel to pin it, drag pins to reorder them, and click to run. While a pin is moving, the whole pin follows the pointer and a line shows where it will drop. Each pin is tall enough to show its icon, with the name beside it. Pins are saved for the world. Unpinning does not delete the macro.

Right-click a pin to run it on load for you, or, as a GM, for everyone in the world.

## Sound

**Add Playlist** lists each playlist by its complete Foundry folder path. Choose **Playlist**, set **Volume (%)** from 0 to 100 (initially 65, then the last value), and click **Add** to save it and start shuffled playback. Starting a playlist fades out the previous music and fades in the new music. **Stop**, **Stop Music**, and **Stop All Sound** fade out music too. Game Master uses the track or playlist fade when set, otherwise one second.

**Add Ambience** lists each audio file by full path. Enter a **Name**, select one or more files under **Layers and volume (%)**, and set each **Volume (%)** from 0 to 100 (initially 40 or the last ambience setting). **Add** saves the mix. Click its card to start the layers. Hover over a saved card in Sound, Favorites, or Scenes to see the playlist path or every file path in the mix.

Use the heart or right-click **Favorite / Unfavorite** on a sound card. **Stop All Sound** appears automatically in Favorites while at least one saved playlist or ambience mix is favorited. Removing the last sound favorite removes that shortcut.

**Now Playing** lists tracks and ambience layers with volume sliders. **Stop** stops one track or layer. **Stop Music** and **Stop Ambience** stop their respective categories. **Stop All Sound** stops all playback. **Set All Track Volumes** applies **All track volumes (%)** (0–100, initially 25) to playing and stopped music tracks. **Set Ambience Volumes** applies **Ambience volume (%)** (0–100, initially 40) to playing layers.

## Triggers

Triggers react to moments in play, such as a Wild Magic surge check after a Sorcerer spell, Sneak Attack damage on a qualifying hit, Lucky Finds after combat, or a World Clock that advances time. Each trigger card shows when it runs and what it does. Turn each trigger on or off with its play and pause control to suit your table. When a started combat ends, **Lucky Finds** rolls the world table once and whispers the result to GMs only. These automatic trigger rolls and results are public: Hunter's Mark, Sneak Attack, Wild Magic Surge, Volatile Magic, Critical Hit, Critical Fumble, Item Use — Roll Table, and Ammunition Recovery. This applies even if the triggering attack or spell was private or blind. World Clock advances time without rolling dice. Manually sent roll requests keep their separate **Blind roll** option. Existing chat messages keep their original visibility. Refresh connected clients after updating. Triggers keep running while the screen is closed. GM Settings can hide a trigger card or change the order; hiding one does not pause it.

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

### Critical Hit and Critical Fumble

The public chat card shows the table result. Only GMs see its effect controls. On **Critical Hit - Melee** and **Critical Hit - Ranged**, a roll of 1 is **Devastating**. Maximum damage applies to the critical hit. Resolve that damage manually.

Click a die formula to roll it. For a saving throw, select the creature's token and click the save link. The GM can roll for a disconnected player this way. Use the listed DC where provided. When the result leaves the ability or DC open, the GM determines them and clicks the appropriate ability. Click **Prone**, **Grappled**, or **Frightened** to read its rule, or drag the condition name onto a token to apply the standard condition. Use the GM effect button instead for a result-specific duration.

**Attacker** uses the original attacker. **Target** uses the GM’s one currently targeted token, or the original attack’s single target if the GM has none targeted. Target one token when the original target is ambiguous. Check the recipient and click **Apply** or **Cancel**. For a saving throw, resolve it first and choose the matching outcome. Each control applies once per actor while that effect is present. Remove effects from the actor’s Effects tab when their stated end condition occurs unless they expire automatically.

| Control | What it does |
| --- | --- |
| **Apply Prone**, **Failure · Prone**, **Success · Frightened**, **Failure · Frightened**, **Apply Grappled** | Adds the named condition. Grappled expires at the start of the attacker’s next turn in combat. Resolve escape, fear saves, and standing up separately. |
| **Collide · Advantage after Unarmed Strike** | Applies a temporary effect to the original opponent, even if the GM has since changed targets. If the original target is missing, target the opponent before applying. Have the opponent target only the fumbler. The first Unarmed Strike against the fumbler leaves the effect in place. The following attack against the fumbler gets Advantage and clears it. If the opponent skips the Unarmed Strike, the next non-unarmed attack against the fumbler gets Advantage. |
| **Half AC vs. Attacker** | Chink in Defenses halves the target AC used by the original attacker’s single-target attack rolls, rounding down. Clears when damage from that attacker is applied through D&D 5e. |
| **Apply Wide Open** | Subtracts the target’s current positive Dexterity contribution to AC and gives attacks against that single target Advantage. Remove when the target takes an action. |
| **Apply Half Speed**, **Success · Half Speed** | Halves movement until the end of the current turn for Distracted or the start of the next turn for Slipped. Enforce action restrictions manually. |
| **Reduce Strength**, **Reduce Dexterity** | For Strained, enter the result in **Rolled 1d4** (1–4) and apply the reduction until combat ends. |
| **Thrown · Reduce Dexterity** | For Damaged with a thrown weapon, enter **Rolled 1d2** (1 or 2). The reduction lasts until combat ends. |
| **Apply Bleeding** | Wound rolls 1d4 and Cut rolls 1d2 in chat at the start of the affected combatant’s turns. Apply the damage manually. The effect expires at combat end. |
| **Next Attack · Advantage**, **Next Attack · Disadvantage**, **Next Spell Attack · Advantage** | Sets the indicated roll mode and clears after the next matching attack roll. Marksman also expires at combat end. |
| **Next Attack vs. Target**, **Next Attack vs. Attacker**, **Next Attack vs. Attacker · Advantage**, **Next Attack vs. Attacker · Disadvantage** | Applies the result’s Advantage or Disadvantage against the named opponent only. Target that opponent alone. Each side of a paired result has its own control. For Dropped, use these only on a successful save. |
| **Advantage vs. Target**, **Weapon Disadvantage**, **Spell Attack Disadvantage** | Applies to the marked opponent, the original weapon, or spell attacks respectively. Marked clears on an attack against a different single target. Remove it manually if line of sight breaks. Remove Bent when the weapon is straightened. |
| **Add Reminder** | Adds a visible Active Effect with the table instructions. The GM handles its mechanics, including spell redirection, spell slot costs, and other situational outcomes. |

**Automatic expiry** uses the combat tracker, world clock and D&D 5e rest actions. Fizzle lasts through the end of the next round. Drained ends at the end of the affected creature's next turn. Mirror Feedback and Misguided last one minute. Short Circuit, Blowback and the Damaged reminder clear on a Short or Long Rest. Unstable clears on a Long Rest.

Crisis of Confidence ends on a successful spell attack or Long Rest for a spellcaster, or on damage from the original weapon or combat end for a ranged weapon. Intimidating clears when the caster takes damage. If you edit HP directly, the attack has no recorded outcome, or the damage source is missing, check the Effects tab and remove any effect whose end condition was met.

Resolve any remaining instructions on the card manually, including extra attacks, movement, item drops, saving throws, and damage adjustments. A result with no persistent effect may have no controls.

## Cheat Sheet

Look up conditions, actions, DCs, exhaustion, travel pace, and other quick rules without leaving the game. Hover or focus a chip for a short summary. Sections can collapse, and GM Settings can hide or reorder them.

## GM Settings

Roll Requests, Bulk Actions, Triggers, and Cheat Sheet each have a list. A grip on the row reorders that list for this world. While a row is moving, the whole row follows the pointer and a line shows where it will drop. The checkbox shows or hides the item. These choices are saved for the world. Ambience folders stay in Foundry's Game Settings.

## Game Settings

Open **Configure Settings → Morelord Game Master → Configure** as a GM. **Ambience folders** lists the content folders searched by Add Ambience. **Add folder** appends a folder row; browse to choose its source and folder path, or remove the row to exclude it. **Save Changes** saves the world folder list and closes the dialog only after both the folder list and its migration state save successfully. A failed save keeps the dialog open with your entries for retry. Closing without saving discards edits. These folders do not change sound that is already playing.


The Roll Requests specialty cards use fewer columns in a narrow tray so their fields and roll buttons stay inside each card. The tray body scrolls when the single-column layout is taller than the window.


## Saved Roll Requests and Pending Requests (version 0.6.0)

These additions are in development after version 0.5.5.

In **Roll Requests**, configure **Type**, **Skill** or **Ability**, **DC**, **Who rolls**, **Character** when shown, and **Blind roll**, then click the disk button **Save roll request preset**. The **Save Roll Request Preset** dialog asks for **Name**: enter a name of 1 to 100 characters after trimming leading and trailing whitespace and click **Save**. Closing cancels. Saving sends no roll request. Reusing an existing name updates that preset without changing its ID.

After the first save, saved roll request cards appear at the top of Roll Requests in an orange section. Each compact card shows the name, a dice button **Roll [name]**, and **Delete [name]**. Roll sends a fresh chat request using the saved fields. **Party** and **Selected tokens** resolve the currently eligible party or currently selected character or NPC token actors each time, without a party-membership requirement; **One character** retains its chosen character. If that character is missing, choose it again in the builder and save under the same name. Card helper text shows the saved check and type, DC (or **No DC**), and recipient scope or chosen character. A small eye icon after the target identifies **Public roll** or **Blind roll**; Heart stays at the top right. Character names reflect current actor names; a deleted actor shows **missing character**. Cards reflow into fewer columns as the tray narrows, and long names wrap inside the card. The preset preserves a blank DC or a whole-number DC of 0 or more and its Blind roll choice. Presets are shared by GMs in this world, persist across reloads, and do not include results. Delete removes only the preset; already-sent requests remain available.

**Pending Requests** appears at the very bottom of **Roll Requests**, below the specialty cards. It lists existing Game Master chat requests with outstanding characters, newest first. Each request shows its name and how many characters still owe a roll. **Open Chat Request** opens that original chat card without sending another request. Each character's dice button **Roll for [character]** opens the same card and starts its existing Roll workflow, including when the player's account is offline. A request that needs a choice, such as Delerium Search, opens its existing choice control for the GM to select before rolling. A missing character has a disabled control explaining that the actor no longer exists.

**Cancel request** is the ban icon beside **Open Chat Request**. It opens **Cancel Request** confirmation; **Keep Request** is the safe default. Confirming cancels only outstanding rolls for that request, removes it from the pending panel, and replaces the original chat card with **Cancelled**. Existing result messages and already-applied outcomes remain. Original and already-open chat controls cannot submit further rolls; a roll racing with cancellation is serialized by the same authority GM as normal resolution. Closing the confirmation keeps the request.

The panel updates when a request or result chat message is created, updated, or deleted. Completed characters disappear from its list, and a completed request disappears entirely. Completion remains on the original chat documents; the panel keeps no second request queue. It never shows roll totals, pass/fail, or summaries: these stay in chat and retain the request's public or blind visibility. Core's existing roll permissions and duplicate-resolution safeguards apply. **No pending requests.** appears when none remain. Clearing chat also removes the panel's underlying requests; saving a preset does not preserve chat history.

For example, save a DC 14 Wisdom saving throw for **Party** as **Fear Save**. Clicking **Roll Fear Save** sends that request to the current party. Pending Requests lists only party members still to roll, and a GM can use their Roll button for an absent player without changing the preset.

### Saved and pending request labels (version 0.6.0)

**Saved Roll Requests** and **Pending Requests** use the same compact Core section-label format as the other tray sections. **Open Chat Request** opens the existing native chat card at a readable on-screen size above the tray, even if an earlier popout was minimized or off-screen. It creates no new request or roll. Existing request visibility and roll permissions remain unchanged. This improvement uses the updated shared Core chat opener; if it is unavailable, Game Master asks you to update Core.

## Integration Health repair review (version 0.6.0)

Core's **Integration Health** combines duplicate table UUID/ID findings and names the global trigger. **Open Trigger** opens **Triggers** and scrolls to that card. **Fix It** opens **Review Fix** without saving. **Action** defaults to **Disable global trigger** for enabled triggers; **Replace RollTable** and **Delete global trigger definition** are alternatives. Disabled triggers offer replacement or deletion. **Replacement** appears for replacement actions, defaults to **Choose a replacement**, and requires a current world RollTable. Replacement preserves enabled/disabled state. **What will change** warns that the catalog is shared across worlds. **Continue** opens **Confirm Fix**; **Confirm Fix** saves to the shared catalog and runtime mirror, while **Cancel** leaves it unchanged. Deletion removes only the definition; tables, Actors, counters, and chat results remain. Changed definitions or restored references require another scan.

An unavailable remembered Death Save character offers **Open Roll Requests** and **Fix It**. **Action** defaults to **Clear missing character selection**. **Choose another character** is available when Player Settings has eligible characters; **Replacement** requires a current eligible character. Confirmation changes only the missing remembered selection, preserving other selections, settings, sent requests, and results. Disabled triggers are informational under **All findings**. Legacy trigger snapshots are ignored. Foreign-world triggers use the same local table-name fallback as normal execution.


<div id="situations"></div>

<span id="situations"></span>

## Scenes

### Export and import Scenes

**Export** (the file export icon beside a saved Scene’s name) downloads a Morelord Scene `.json` file containing its preparation: notes, asset references, encounter choices, Start on Play selections, and planned rewards. It excludes the Scene’s saved identity and reward-delivery history.

**Import Scene**, beside **New Scene**, opens a dialog with **Scene File**. Choose an exported Morelord Scene JSON file, up to 2 MB, then select **Import Scene**. Closing the dialog cancels the import. Invalid or unsupported files show a message and keep the dialog open. A successful import creates a new Scene, even if one with that name already exists; it does not replace existing Scenes, play assets, award rewards, or add a Favorite.

The dialog explains that every assigned asset must also exist in the destination world. Foundry maps, journals/pages/headings, macros, saved encounters, compendium items, Sound presets, and reward recipients retain their references; their documents or media are not included. References must match in the destination world. Use **Edit** to relink missing assets before **Play**, and ensure required compendiums are allowed in **Configure Sources**.

For example, export **Tavern Arrival**, import it into another world, then edit the imported copy to assign that world’s tavern map, journal, and Sound presets.


**Scenes** follows **Sound** in the tray. Favorited Scenes appear first. Expand a Scene with the chevron before its name to use asset cards and award its rewards. **Play**, **Edit**, **Export**, **Delete**, and **Heart** appear beside the Scene name. Scene forms use cards for Scene Details, Encounters, Journal Entries, Macros, Sound, XP, Coins, and Items.

**Play** activates the assigned Foundry scene, opens journals, stops current sounds, starts assigned playlists and ambience, and runs macros marked **Start on Play**. The encounter and combat options below control the next steps. Playing a Scene from Favorites asks for confirmation.

| Field or action | Values and effect |
| --- | --- |
| **Name** | Required, 1–120 characters. |
| **GM Notes** | Optional text, up to 20,000 characters. |
| **Assigned Scene** | Drop a Foundry Scene into **Drop a Scene here**. Click its card to inspect it; **Remove Scene** clears the assignment. |
| **Encounter** | **No Generated Encounter** by default. **Saved Encounter**, **Random Encounter**, and **Drakkenheim Encounter** require Morelord Encounters. **Drakkenheim Encounter** appears with Morelord Encounters 0.6.1 or newer, Champion access and both official modules (`drakkenheim-core` and `drakkenheim-monsters`) active, with the tables and monsters allowed in Configure Sources. |
| **Drakkenheim Location** | Select a published location table. The first available table is selected by default. Each **Play** rolls a fresh encounter there and opens the roster for placement. Difficulty and Encounter Type do not apply. If a saved location becomes unavailable, restore access or edit the Scene to choose a replacement before playing. |
| **Saved Encounter** | Choose one saved encounter when Encounter is **Saved Encounter**. Play opens its generated roster for placement. |
| **Difficulty** | **Easy**, **Standard** (default), **Hard**, or **Deadly**, matching the Encounters random encounter selector. |
| **Encounter Type** | **Pack Skirmish**, **Boss Battle**, **Boss and Minions**, **The Horde**, **Elite Team / Mirror Team**, or **Random** (default). Random Encounter uses Encounters' current default monster sources and the selected player characters. |
| **Auto Start Combat** | At the top of Encounters, with a short explanation. Off by default. Play creates a combat with all pre-existing character and NPC tokens on the assigned or currently viewed scene and rolls NPC initiative. Players roll their character initiative. The GM places remaining PCs and NPCs and starts round one manually. This toggle works with every Encounter option. |
| **Journal Entries** | Drag a whole entry from the Journal directory, or drag a page or section heading from an open journal’s table of contents. Click a card to open that location. **Play** opens assignments in order, so the last location for each journal stays visible. If a heading changes, the link opens the page. Remove the card with **×** and drag the new heading to retarget it. |
| **Macros** | Drop Macros into the drop area. Square cards open the macros, and flat remove buttons clear assignments. **Start on Play** is off by default for each macro. |
| **Sound: Playlists**, **Ambience** | Saved presets from Sound, each defaulting to **None**. These selectors share one row and fit their selected values. |
| **XP** | A non-negative whole number, default **0**, split among the characters selected in Player Settings when rewards are awarded. |
| **Platinum**, **Gold**, **Electrum**, **Silver**, **Copper** | Non-negative whole numbers, each defaulting to **0**. Enter the prepared amounts in Coins. |
| **Items**, **Add Items** | Add Items opens the reward catalog. Selected quantities appear in Marketplace-style cart rows. |
| Quantity controls | **+** adds one, **−** removes one, and the trash button removes the item. Quantities range from 1 to 999999. |
| **Save Changes** | Saves the Scene and closes the editor. |
| **Cancel** | Closes the editor and discards the draft. |
| **Delete** | Confirms deletion of the saved Scene. |

### Awarding rewards

Expand a saved Scene to choose recipients. Each reward item appears in a card with a larger image and name, quantity subtext, and a recipient selector on the right. Click the image or name area to open item details. Choose a player character or an available Party actor for each item.

The prepared coin amounts appear beside **Coin recipient**. Choose **Split among player characters** (default), a player character, or an available Party actor. **Award Rewards** confirms and delivers the chosen items, coins, and XP. Each saved Scene's rewards can be attempted once. If delivery is interrupted, review the listed recipients' inventories, currency, and XP before correcting the award manually.

For example, prepare four healing potions and 20 Gold, then save the Scene. When awarding, select the Party actor for the potions and **Split among player characters** for the coins.

### Reward catalog

**Add Items** opens the catalog with filters on the left, item results in the center, and the **Rewards** cart on the right. It includes physical world Items and Item compendiums permitted by D&D 5e **Configure Sources**.

| Field or action | Values and effect |
| --- | --- |
| **Refresh Catalog** | Reloads available items while retaining selections and filters. |
| **Search**, **Clear Search** | Search item names, then press Enter. Clear Search resets the text. |
| **Filters**, **Clear Filters** | Narrow results by available facets. Clear Filters restores their defaults. |
| **Minimum Price (gp)**, **Maximum Price (gp)** | Optional catalog price limits, empty by default. |
| **Attunement** | **Any** by default, **Required**, or **Not Required**. |
| **Item Type**, **Category**, **Rarity**, **Source** | Narrow results by the selected facets. |
| **Weapon Class**, **Weapon Range**, **Weapon Properties**, **Weapon Masteries** | Additional filters available when applicable to the selected types. |
| **Item**, **Rarity**, **List Price**, **Source** | Item results. Click an item name to preview it. |
| **Previous page**, **Next page** | Move through 30 items per page. |
| **+** | Adds one of the item to Rewards. The adjacent quantity shows how many are selected. |
| **Rewards**, **Qty** | Selected items use cart rows with increment, decrement, and remove controls. Long item names end with ellipses; click a name to preview the item. |
| **Confirm Rewards** | Applies selected quantities to the Scene draft. |
| **Cancel** | Closes the catalog and discards its pending selection. |

For example, add four healing potions, confirm the quantities, and save the Scene. Expand its saved entry to choose the Party actor as the item recipient before awarding.

<div id="game-master-pop-out"></div>

## Pop Out Game Master

Available in version 0.6.0. The icon-only **Documentation** book button appears before the dock/undock control in the Game Master header. **Pop Out** uses Foundry’s standard arrow-out-of-square icon at the far-right edge; **Dock in Foundry** replaces it with the standard arrow-into-square icon when detached. Hover labels and accessible names identify each control. **Pop Out** in the Game Master header moves the entire panel into a separate browser window using Foundry 14's native detached-window support. All enabled tabs remain available in the same GM session. The Foundry Scene stays visible in the original window. Keep that original Foundry tab open and allow browser popups for your Foundry server.

**Dock in Foundry** returns the panel to its original tray while retaining the selected tab and in-panel input values. Closing the detached browser window also restores the panel; restoration can take about a second. Escape in the detached panel docks it rather than leaving an inaccessible collapsed panel. Game Master dialogs and Scene editing open in the detached window. Opening a detached window does not create another Foundry login or copy campaign records.

`game.modules.get('morelord-game-master').api.popOut()` performs the same GM-only action as **Pop Out**. The detached state is temporary UI state, with no new world setting. A blocked popup leaves the original tray available and Foundry reports the blocker.


### Scene list refresh (version 0.6.1)

**Save Changes** displays a newly saved Scene immediately in the open **Scenes** tab, including the first Scene saved in a world. Saving edits updates the card, and confirming **Delete** removes it immediately. No Foundry refresh or reopening of the tab is required. Existing Scenes and reward records are preserved.


### Scene editor package repair (version 0.6.2)

Version 0.6.2 restores the required Scene editor template to the installed package. If **New Scene** or **Edit** reports that `templates/situations.hbs` cannot be loaded, update Game Master to 0.6.2 and refresh Foundry once. Existing saved Scenes and reward records are preserved. The immediate list-refresh correction from 0.6.1 is included.


### Delerium Search rolls

The GM’s **Delerium Search** progress page shows every selected character and their status. Pending characters have **Reopen Window** when a player is connected, or **Roll as GM** when offline. The same page is used by Game Master’s Delerium Search request. **Cancel Search** cancels unresolved work and closes the character windows, preserving earlier chat rolls. **Finalize Search** requires every character to roll or decline; after completion it becomes **Open Search Results**. The private chat record has **Open Search Progress** to recover the page; individual roll and reopen controls live on the page. Native roll cancellation leaves a request pending and retries reuse submitted dice.

Choose **Search area**: **Outer City - DC 15** (default) or **Inner City - DC 20**, then use the **Delerium Search** dice button for the Player Settings party. Each assigned player receives Core’s **Delerium Search** character window, the same window used by Craftworks. The **Arcana**, **Investigation**, and **Survival** buttons show the character’s modifiers and open the native D&D skill roll dialog; cancelling leaves the search pending. **Decline** skips that character, and **Close** leaves an unanswered request pending. The GM receives the window for offline characters. Delerium Search creates no public chat roll-request card: all roll and decline actions are in the character window. A private GM progress record provides **Open Search Progress** to recover the page. Existing search request cards are converted to that private record on reload; recorded rolls and outcomes are preserved.

Each character spends **1 hour** and chooses Intelligence (**Arcana** or **Investigation**) or Wisdom (**Survival**) to search for delerium. Meeting the DC earns one success; exceeding it by 5 or more earns two successes. A natural 20 uses the total and has no automatic success or bonus success. For example, Outer City totals of 15–19 earn one success, and totals of 20 or higher earn two. Inner City totals of 20–24 earn one, and totals of 25 or higher earn two.

**Within ¼ mile of the Crater’s Edge** is an optional checkbox, initially unchecked. Enable it only for a search in that area. It adds **one automatic success to the party total**, regardless of the number of characters; failed checks still count as failures, and two or more trigger a random encounter. The option is remembered with the last search configuration and used by its Favorite. The location bonus is saved with the request and is not added again when a window is reopened.

**Blind roll** preserves GM-only results and summaries. Each character rolls once on the requesting client; the GM records those dice without rerolling. After all selected characters roll or decline, the search totals its successes and failures. Two failures require a random encounter. **Finalize / open search results (GM)** opens the results after completion. **Open Search Results** opens Core’s **Delerium Search Results**: choose **Recipient** and use **Roll & Award All Delerium** to give the earned items to a character or Group. Three successes award `3d6` Delerium Chips; four also award `1d6` Fragments; five or more also award one Shard. Each search can be awarded once.


Delerium Search chat results use Core’s shared **Character**, **Roll**, and **Result** table in both Game Master and Craftworks. The summary includes the area DC, successes, failures, random-encounter outcome, rewards, and **Open Search Results**.

## Favorites and enabled tabs

Drag a Favorite by the grip handle in its card header to change its position. The order saves automatically and is shared by GMs in this world. New Favorites append to the saved order. An unavailable Favorite retains its stored position; reordering available cards does not remove it. **Stop All Sound** stays at the end and is not draggable. Clicking a card’s action or heart keeps its existing behavior.

Heart saved roll requests, specialty roll requests, Scenes, saved Bulk Actions, macros, playlists, or ambience to add them to **Favorites**. Favorites are shared across GMs. When at least one asset is favorited and Favorites is enabled, opening the tray selects Favorites by default.

Favorites use one compact grid. Each card shows its source tab next to the icon. Click anywhere on the card to run its action; the flat Heart button toggles its favorite status. Scene cards ask for confirmation before playing. Macro cards show their **Start on Load** indicators alongside their labels.

**Enabled Tabs** is the first card in the GM Settings grid, with the same width as the other settings sections. Each tool tab starts enabled. Checkbox changes apply to every GM in the world. **GM Settings** and **Player Settings** remain available for configuration.

## Saved Bulk Actions

Use the Save icon next to a Bulk Action's Play button to save its current configuration under a **Name**. Names contain 1–100 characters. Saving under the same name updates that saved action. Saved cards appear in an orange section at the top of Bulk Actions, with Play, Heart, and Delete controls. Play applies the action to the current eligible targets.

**Undo Last Action** appears first, aligned left with an Undo icon. It restores the most recent supported bulk change. Hover a disabled Undo control to see why it is unavailable.

### Inspiration targets

In **Bulk Actions → Inspiration**, **Target** defaults to **Party**, using the characters selected in Player Settings. **Selected Tokens** applies to the selected character tokens. **Individual** shows a **Character** selector. **Action** is **Grant Heroic Inspiration** or **Clear Heroic Inspiration**. Saved Inspiration actions remember the target choice; Selected Tokens uses the current selection when played.

The Coins card uses compact amount fields with Run, Clear, and Save icons on the same row. Sound shows responsive Playlist cards followed by Ambience cards, with Add buttons that fit their text. **Stop All Sound** follows the individual and category Stop controls.

Item names open readable previews above their parent form. Popped-out Game Master forms and previews use the detached browser's normal window ordering.

### Sound volume sliders and action rows

**All track volumes (%)** and **Ambience volume (%)** use sliders from **0%** to **100%**, in whole percentages. The percentage appears beside each slider. The defaults are **25%** for all tracks and **40%** for ambience; each slider remembers its last applied value. **Set All Track Volumes** applies the chosen percentage to playlist tracks; **Set Ambience Volumes** applies it to playing ambience. Sound card headers use normal text, with sound names in smaller subtext.

Bulk Coins fields keep visible space between denominations and their increment controls. Inspiration, Token Vision, and Token Disposition place Target above their Action controls.

Reward item details can be opened directly from saved Scenes, including items that have not yet been opened during the current session. Click the item image or name area on its reward card.

The **Delerium Search** GM progress window’s title-bar **Close** button dismisses the window without cancelling the search or changing stored rolls and rewards. Reopen the progress record or **Open Search Results** from chat to continue. Updating search actions temporarily disables controls in the content area; title-bar Close remains available.
