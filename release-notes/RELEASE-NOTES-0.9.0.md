# Morelord Game Master 0.9.0

Drakkenheim contamination and mutations now have a managed trigger, temporary reminders, and character effects. Requires Morelord Core 0.12.0 and supports Foundry VTT 14.371 with D&D 5e 2024 rules.

## What Changed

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
