# Saved presets and pending requests

Run only in the Dev1 world as a GM, with Core and Game Master ready and a non-ignored player account available.

```js
const {runInGameTests} = await import('/modules/morelord-core/scripts/testing/in-game.js');
const {verifyRollPresets} = await import('/modules/morelord-game-master/scripts/testing/roll-presets.mjs');
await runInGameTests({checks: [{id: 'game-master.roll-presets-pending', run: verifyRollPresets}]});
```

The check creates a disposable eligible character and temporarily removes saved check presets while preserving sound presets. It verifies the naming dialog's blank-name rejection, saving the current fields without sending a request, section order, persistence across tray tabs, Roll creating the expected blind request, and the pending list's character. Open Chat Request reopens that original card. A separate encounter request is rolled through the panel using the actual Core chat control as GM; it verifies exactly one blind result and removal from Pending Requests. Deleting the last preset hides the preset section while keeping already-sent requests. Finally it restores the board, open/tab state, and removes only its fixture actor and chat messages/popouts.

Offline tests cover named updates without ID churn, preservation of sound entries and copied configurations, input name limits, live pending-list derivation, ordering, and filtering completed characters. Dev1 captures cover dark/light themes at 1440px and 860px viewports (the tray occupies 65% of the viewport). Preset cards and pending rows must fit without horizontal overflow. Four temporary preset cards, including a long name, exercise the responsive grid; only the original fixture preset remains after capture.

A separate player-client and multiple-GM concurrent pass is not included. Manually repeat a pending request with a player who disconnects, resolve from the GM panel, and confirm the original card completes once without exposing blind totals to players. Delerium Search opens its existing skill selector; Treasure Hoard keeps its existing staged Roll workflow. Confirm these specialty choices with representative world content before claiming a full specialty UI pass.
