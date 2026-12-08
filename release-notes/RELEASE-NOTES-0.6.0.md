# Morelord Game Master 0.6.0

## What Changed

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

## Compatibility

- Verified Foundry build: 14.371. Existing supported minimum and maximum bounds are preserved.
- Requires Morelord Core 0.10.0 or later.
