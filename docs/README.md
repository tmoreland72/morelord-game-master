---
title: Morelord Game Master Documentation
description: Your in-game Dungeon Master Screen for roll requests, party rewards, macros, sound, triggers, and a rules cheat sheet.
slug: morelord-game-master
product: morelord-game-master
version: 0.6.3
foundry: 14
order: 0
---

# Morelord Game Master

Morelord Game Master is free. Every DM needs a screen. This one lives inside Foundry and only the GM sees it. Players never open it, but they receive the roll requests you send.

## Setup

Requires Foundry VTT v14 or newer, the D&D 5e system 6.0 or newer, and Morelord Core 0.10.3 or newer. Enable Core and Game Master in your world. Delerium Search also needs one of `drakkenheim-core`, `drakkenheim-monsters`, or `drakkenheim-scgd` active.

As a GM, click the **Game Master** handle at the bottom of the screen, or press **Alt+G**. You can change the shortcut in Foundry's keybinding settings. The screen opens as a tray above the canvas and ordinary Foundry windows, with dialogs above the tray, so you can keep working while it is open.

With Core 0.10.3 or newer, Game Master's six tray window patches use libWrapper when it is enabled. This fixes unregistered wrapping warnings with Monk's Little Details while preserving its monitor placement. libWrapper remains optional. After updating both modules, reload Foundry.

## Player Settings

Choose the characters in scope once. Party requests and party bulk actions use that scope. **Selected tokens** checks use the selected character or NPC actors without requiring party membership. The heading matches the other sections in the tray.

## Roll Requests

Build a skill check, ability check, or saving throw with an optional DC, then choose who rolls: the whole party, selected tokens with character or NPC actors, or one character. One character lists every player character in the world. The label sits above that select. Sending with none chosen warns and leaves the form as it is. The request names only the chosen character, so only that character's owner can roll. Field labels sit above their controls. Players receive the request in chat and roll with the system's roll dialog, including advantage, disadvantage, and automatic modifiers. A summary card lists each total and, when a DC is set, who passed.

Turn on **Blind roll** to keep results and summaries visible only to GMs and Assistant GMs. Specialty requests sit below the builder: Encounter Check, Delerium Search, Foraging Check, Death Save, Treasure Hoard, and Roll of Fate. Treasure Hoard sends one Player Settings character a CR 0-4 or CR 5-10 hoard. The card is titled Roll for Treasure. The player rolls the d100, then each gem, art, and magic item step, on that same card. Private whispers that card to the character's owners and the GMs. Public and private hoards both add the items and any coins. GM Settings can hide any of them or change their order.

## Bulk Actions

Coins and XP share the first row. Inspiration and Prototype Token Sync share the next. Undo Last Action is one right-aligned button between the tab bar and those sections. It is disabled when nothing can be undone, and that state updates as soon as an undoable action is stored or undone. Each row is only as tall as its tallest card. Every label sits above its control, lined up on the left. Selects are wide enough for their longest choice. Coins puts the coin amounts, Clear, and Apply on the line under Action. XP puts Action and Apply on one line and Amount on the next line, with the label above the field. Inspiration puts Action and Apply together the same way. Card titles stay on one line. Prototype Token Sync uses that same row: Target above its select, then Apply. Party, Selected Tokens, and All Tokens are the choices. All Tokens includes NPC tokens on the scene. Token Disposition, Token Vision, Token Display Bars, and Token Display Name use the same card row as the other bulk actions. Each one has a title, then Target and the setting with labels above the selects, then Apply. Target is All Tokens on Current Scene or Selected Tokens. Apply updates those scene tokens in one batch. An empty target warns. Undo restores the previous token fields.

Enter coins once, then split them amongst the party, give the amount to each member, or take coins back. Removal uses personal coins first, then the shared party purse, and reports any shortfall in chat. You can also grant or set XP, grant or clear Heroic Inspiration, and copy prototype tokens for the party, the selected tokens, or every token on the scene, including NPCs.

Undo restores the latest of those changes. Until something can be undone, the Undo Last Action button stays disabled.

## Macros

Drag a macro into the panel to pin it, drag pins to reorder them, and click to run. While a pin is moving, the whole pin follows the pointer and a line shows where it will drop. Each pin is tall enough to show its icon, with the name beside it. Pins are saved for the world. Unpinning does not delete the macro.

Right-click a pin to run it on load for you, or, as a GM, for everyone in the world.

## Sound

Start a playlist or a saved ambience, set every track's volume at once, and stop what is playing from **Now Playing**. When you add ambience, type a name for the whole mix. The Name field starts empty. Add with an empty name warns and leaves the dialog open, with your layers and volumes still selected, and puts the cursor in Name. Saved playlist and ambience buttons fill the column, with delete at the right end of the same row. Add Playlist and Add Ambience are accent buttons of that same width. Now Playing lists each layer by its file name, with the mix name underneath. **Stop All Sound** stops music, ambience, and anything else Foundry still has playing.

## Triggers

Triggers react to moments in play, such as a Wild Magic surge check after a Sorcerer spell, Sneak Attack damage on a qualifying hit, Lucky Finds after combat, or a World Clock that advances time. Each trigger card shows when it runs and what it does. Turn each trigger on or off with its play and pause control to suit your table. All automatic trigger rolls and results are public: Hunter's Mark, Sneak Attack, Wild Magic Surge, Volatile Magic, Critical Hit, Critical Fumble, Item Use — Roll Table, Lucky Finds, and Ammunition Recovery. This applies even if the triggering attack or spell was private or blind. World Clock advances time without rolling dice. Manually sent roll requests keep their separate **Blind roll** option. Existing chat messages keep their original visibility. Refresh connected clients after updating. Triggers keep running while the screen is closed. GM Settings can hide a trigger card or change the order; hiding one does not pause it.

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

After the first save, **Saved Roll Requests** appears immediately below the check builder. Each compact card shows the name, a dice button **Roll [name]**, and **Delete [name]**. Roll sends a fresh chat request using the saved fields. **Party** and **Selected tokens** resolve the currently eligible party or currently selected character or NPC token actors each time, without a party-membership requirement; **One character** retains its chosen character. If that character is missing, choose it again in the builder and save under the same name. Card helper text shows the saved check and type, DC (or **No DC**), and recipient scope or chosen character. The top-right visibility icon is an eye with a slash for **Blind roll**, or an open eye for **Public roll**. Hover or focus the icon for its tooltip. Character names reflect current actor names; a deleted actor shows **missing character**. Cards reflow into fewer columns as the tray narrows, and long names wrap inside the card. The preset preserves a blank DC or a whole-number DC of 0 or more and its Blind roll choice. Presets are shared by GMs in this world, persist across reloads, and do not include results. Delete removes only the preset; already-sent requests remain available.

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

## Situations

Available in version 0.6.0. Open the Game Master tray and choose **Situations**, immediately after **Roll Requests**, to see saved Situations directly. Asset action buttons are left-aligned and wrap onto additional rows. Distinct map, music-note, volume, book, and code icons identify Scene, Music, Ambience, Journal Entry, and Macro actions. Saved cards use a compact Situation name without the redundant section heading or Scene description. Expand a Situation to use its assigned actions and rewards. **Rewards** has a divider; the reward summary and recipient controls appear below it, with **Award Rewards** immediately beside the **Reward Recipient** dropdown. Narrow cards move the recipient controls below the summary while keeping the dropdown and award button together. **New Situation** opens a blank preparation form; **Edit** opens the selected Situation's form above the tray. Saving never activates a Scene, plays audio, runs a Macro, or grants rewards. **Situation Details**, **References**, **Sound**, and **Rewards** use Core’s collapsible sections and remember their open state. Coin denominations and XP use Core numeric controls in one row at wide widths, wrapping into additional rows in narrow windows; edit the number directly or use the up/down arrows. Narrow windows scroll that row horizontally. These GM-only world records are separate from saved Encounter Check scenarios.

| Field or action | Values and effect |
| --- | --- |
| **New Situation** | Opens a blank form. |
| **Edit** | Opens the saved Situation for changes. |
| **Delete** | Confirms deletion of the preparation record. Assigned documents and previously awarded rewards remain. |
| **Name** | Required, 1–120 characters. |
| **GM Notes** | Optional text, up to 20,000 characters. |
| **Assigned Scene**, **Drop a Scene here** | Drag a Scene from its directory onto this Core drop zone. Starts unassigned. Each drop replaces the assigned Scene. The assigned Scene fills the same drop area with its thumbnail as the background. Its top-right **Remove Scene** × or right-click **Remove** clears only the reference. Click the card to open Scene configuration; drop another Scene onto it to replace it. **Activate Scene** explicitly activates it from the saved list. |
| **Journal Entries**, **Drop Journal Entries here** | Drag Journal Entries from their directory onto this Core drop zone. Starts empty; each distinct document is added once. Assigned entries use cards with a basic journal icon and a top-right remove ×; right-click **Remove** is also available. Click a card to inspect the entry. The add-more drop area stays below the cards. Removing a reference preserves the document. **Open Journal** opens it from the saved list. |
| **Music** | Saved Music presets from Game Master's **Sound** tab only; **None** by default. **Play Music** uses the selected preset's playback and volume settings. |
| **Ambience** | Saved Ambience presets from Game Master's **Sound** tab only; **None** by default. **Start Ambience** plays the saved layers and volumes. Music and ambience can play together. An unavailable preset remains identified until replaced; arbitrary Playlists are not offered. |
| **Macros**, **Drop Macros here** | Drag Macros from their directory onto this Core drop zone. Starts empty; duplicates are ignored. Assigned Macros use their own icons on cards with a top-right remove × and right-click **Remove**. Click a card to inspect the Macro; this never executes it. The add-more drop area stays below the cards. Removing a reference preserves the Macro. **Run Macro** deliberately executes it from the saved list. Dropping never executes it. |
| **Select Reward Items** | Opens the shared Buy-style catalog of world Items and allowed Item compendiums. Defaults to none. Includes mundane weapons and armor, consumables, tools, loot, containers, and magical equipment. Prepares one of each selected Item without buying or importing it. Configure Sources applies when browsing and granting rewards. |
| **Platinum**, **Gold**, **Electrum**, **Silver**, **Copper** | Separate non-negative whole-number fields, each defaulting to **0**. Coins retain their denominations and go into the selected Actor's inventory through Core currency services. Existing gold-only preparations retain their value when edited. |
| **XP** | Non-negative whole number, default **0**. A character receives the full amount. A Party's XP is split among its eligible character members, preserving the total including any remainder. Ignored-only characters and NPC members receive no XP. A Party with no eligible characters cannot receive an XP bundle. |
| **Reward Recipient** | On the expanded saved Situation, **Choose a character or Party** by default. Select a participating character or a world Party/Group Actor. This execution choice is not saved. Items and coins go to that Actor, while Party XP goes to its eligible members. |
| **Award Rewards** | Confirms the selected recipient and grants the prepared bundle. A bundle can be attempted once. Disabled until rewards are prepared, and disabled after any delivery attempt. |
| **Documentation** | Opens this website guide in a new browser tab. |
| **Cancel** | Closes the preparation form without saving. |
| **Save Changes** | Validates, saves, and closes the form. Another GM's simultaneous changes must be reviewed before saving again. |

Award records survive reloads. **awarded** means delivery completed. **in-progress** or **needs-review** means delivery may have been interrupted: inspect the recipient inventory, currency, and affected characters' XP, then correct manually. Automatic retry is blocked because part of the bundle may already have arrived. Editing does not reset this protection. Campaign records remain if access or optional integrations become unavailable.

For example, save tavern music and fireplace ambience on **Sound**, then prepare a confrontation with a Scene, two Journal Entries, those saved presets, a door-opening Macro, 2 Platinum, 5 Gold, and 120 XP. Expand it on **Situations**, run the assigned actions when needed, and award its bundle to a character or Party after resolution. Existing Sound controls stop playback.

`game.modules.get('morelord-game-master').api.openSituations(id)` opens the tray's saved list; an optional saved id expands that Situation. `api.editSituation(id)` opens the preparation form; omit the id to create one. `api.sounds.list('music')` and `api.sounds.list('ambience')` return Sound-tab preset ids and names. `api.sounds.play(id, kind)` plays an existing matching preset. Situations are campaign content, excluded from Core's configuration-only transfer. Reward attempts appear in Core's **Recent Activity** for permitted recipients; players see generic reward labels without GM names or notes.

Scene, Journal Entry, and Macro drops update only the draft; **Save Changes** persists the references and **Cancel** discards edits. Drop zones reject the wrong document type, unavailable documents, and sources excluded by Configure Sources. Scene drops never activate a Scene; Macro drops never run it. Existing references remain editable.

### Reward catalog

**Select Reward Items** uses the familiar Marketplace Buy layout: filters on the left, paginated Items in the center, and selected **Rewards** on the right. Marketplace need not be active; this catalog is provided by Core. The reward catalog includes physical Items regardless of sale availability or whether they have a price. Spells, feats, class features and Actor documents are not reward Items in this catalog. Existing saved references remain preserved until removed.

| Field or action | Values and effect |
| --- | --- |
| **Refresh Catalog** | Reloads world Items and currently allowed Item compendium indexes. Retains the current selection and filters. Failed compendiums are reported without hiding successful results. |
| **Search** | Empty by default. Matches Item names; press Enter to apply. **Clear Search** removes the search text. |
| **Filters** | Shared collapsible sidebar. Remembers its open state separately from Marketplace Buy. |
| **Clear all filters** | Appears when a filter is active. Resets search, price, rarity, type, source, property, mastery and attunement filters. |
| **Any**, **Include**, **Exclude** | The filter-state key. Each facet button cycles from no filter to inclusion, then exclusion, then no filter. Several inclusions within a group match any included value; exclusions remove matching Items. |
| **Price (gp)**, **Min**, **Max** | Optional non-negative whole-number bounds, both blank by default. Inclusive list-value range; values are reference information and are not charged. |
| **Rarity** | Available rarities, including **Mundane**, with counts. Defaults to no restriction. |
| **Attunement** | **Any** by default, **Required**, or **Not Required**. |
| **Item Type** | Available physical Item types, including weapons and equipment/armor. Defaults to no restriction. |
| **Category** | Type-specific categories shown when relevant to included types. |
| **Weapon Class**, **Weapon Range**, **Weapon Properties**, **Weapon Masteries** | Conditional weapon facets. Defaults to no restriction. |
| **Source** | Narrows currently allowed sources. It cannot restore a pack excluded by D&D Configure Sources. World Items are included alongside allowed compendium Items. |
| **Item**, **Rarity**, **List Price**, **Source** | Catalog columns. Item names open a read-only preview; price is informational. Long values truncate with ellipses. |
| **Previous page**, **Next page** | Navigate 30 Items per page. Page boundaries disable the corresponding control. |
| **Add Reward** | Adds one copy of that Item to the selection. Changes to **Added** and disables duplicate addition while selected. It does not buy, import, or grant an Item. |
| **Rewards**, **Quantity: 1** | Selected Item references. The named remove × removes an Item from this selection. |
| **Confirm Rewards** | Applies the selected references to the Situation draft. **Save Changes** still persists the draft; **Award Rewards** later grants the bundle. |
| **Cancel** | Closes the picker without applying its selection. |

For example, search **Longsword**, include **Mundane** in **Rarity**, select **Add Reward**, then **Confirm Rewards**. The weapon can come directly from an allowed compendium; importing it into the world first is unnecessary. No Actor inventory or currency changes until **Award Rewards** is confirmed for the saved Situation.

<div id="game-master-pop-out"></div>

## Pop Out Game Master

Available in version 0.6.0. The icon-only **Documentation** book button appears before the dock/undock control in the Game Master header. **Pop Out** uses Foundry’s standard arrow-out-of-square icon at the far-right edge; **Dock in Foundry** replaces it with the standard arrow-into-square icon when detached. Hover labels and accessible names identify each control. **Pop Out** in the Game Master header moves the entire panel into a separate browser window using Foundry 14's native detached-window support. All nine tabs remain available in the same GM session. The Foundry Scene stays visible in the original window. Keep that original Foundry tab open and allow browser popups for your Foundry server.

**Dock in Foundry** returns the panel to its original tray while retaining the selected tab and in-panel input values. Closing the detached browser window also restores the panel; restoration can take about a second. Escape in the detached panel docks it rather than leaving an inaccessible collapsed panel. Game Master dialogs and Situation editing open in the detached window. Opening a detached window does not create another Foundry login or copy campaign records.

`game.modules.get('morelord-game-master').api.popOut()` performs the same GM-only action as **Pop Out**. The detached state is temporary UI state, with no new world setting. A blocked popup leaves the original tray available and Foundry reports the blocker.


### Situation list refresh (version 0.6.1)

**Save Changes** displays a newly saved Situation immediately in the open **Situations** tab, including the first Situation saved in a world. Saving edits updates the card, and confirming **Delete** removes it immediately. No Foundry refresh or reopening of the tab is required. Existing Situations and reward records are preserved.


### Situation editor package repair (version 0.6.2)

Version 0.6.2 restores the required Situation editor template to the installed package. If **New Situation** or **Edit** reports that `templates/situations.hbs` cannot be loaded, update Game Master to 0.6.2 and refresh Foundry once. Existing saved Situations and reward records are preserved. The immediate list-refresh correction from 0.6.1 is included.
