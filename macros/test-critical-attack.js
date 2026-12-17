// Foundry Script macro. Set face to 1 or 20. Use 0 to disarm.
const face = 20;
if (!game.user.isGM) return ui.notifications.warn("GM only.");
const hook = "dnd5e.postAttackRollConfiguration";
const key = "morelordTestAttack";
if (globalThis[key] != null) Hooks.off(hook, globalThis[key]);
delete globalThis[key];
if (![1, 20].includes(face)) return ui.notifications.info("Test attack cancelled.");
globalThis[key] = Hooks.once(hook, rolls => {
  delete globalThis[key];
  const die = rolls[0]?.d20;
  if (!die) return;
  const roll = die.roll.bind(die);
  die.roll = options => roll({...options, minimize: face === 1, maximize: face === 20});
  ui.notifications.info("Test attack used a natural " + face + ".");
});
ui.notifications.info("Next attack on this client will roll a natural " + face + ".");
