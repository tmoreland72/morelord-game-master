export const TRIGGER_MACROS = {
  'drakkenheim-mutation':'DrakMutation0001', sorcerer:'WildMagicSurge01', volatile:'VolatileMagic001', sneak:'SneakAttack00001', 'hunters-mark':'HuntersMark00001', item:'ItemUseTable0001',
  'ammo-recovery':'AmmoRecovery0001', 'lucky-find':'LuckyFinds000001', 'world-clock':'WorldClock000001',
  'critical-hit':'CriticalHit00001', 'critical-fumble':'CriticalFumble01'
};
export const triggerMacroUuid = kind => TRIGGER_MACROS[kind]
  ? `Compendium.morelord-game-master.macros.Macro.${TRIGGER_MACROS[kind]}` : null;
export const SURGE_TABLES = {
  sorcerer:'Compendium.morelord-game-master.roll-tables.RollTable.aDMFCKJcdKaJjTc6',
  volatile:'Compendium.morelord-game-master.roll-tables.RollTable.JtRByu566t45mzkG'
};
export const CRITICAL_TABLES = {
  'critical-hit': {melee:'6h8fBCDiPGXNSKwS',ranged:'5hG6GtUrvbMLDRUC',magic:'uwz0wHvB633FWZGo'},
  'critical-fumble': {melee:'m6yM1hyKtwjVf2Te',ranged:'Cgiccgaz84ZJzWt0',magic:'4zAhdcHX6HzdoXtT'}
};
export function defaultTriggers() {
  const names = {'drakkenheim-mutation':'Drakkenheim Mutation',sorcerer:'Wild Magic Surge',volatile:'Volatile Magic',sneak:'Sneak Attack','hunters-mark':"Hunter's Mark",item:'Item Use — Roll Table','ammo-recovery':'Ammunition Recovery','lucky-find':'Lucky Finds','world-clock':'World Clock','critical-hit':'Critical Hit','critical-fumble':'Critical Fumble'};
  return Object.keys(TRIGGER_MACROS).filter(kind => kind !== 'item').map(kind => ({
    id:kind==='sorcerer'?'wild-magic-surge':kind==='volatile'?'volatile-magic':kind==='sneak'?'sneak-attack':kind,
    kind,name:names[kind],enabled:false,macroUuid:triggerMacroUuid(kind),
    ...(SURGE_TABLES[kind]?{tableUuid:SURGE_TABLES[kind],tableName:kind==='volatile'?'Volatile Magic Table':'Wild Magic Surge'}:{}),
    ...(kind==='world-clock'?{gameMinutes:10,realMinutes:1}:{})
  }));
}
export function migrateTriggerMacros(triggers, {includeDefaults = true} = {}) {
  const result = triggers.filter(trigger => !(trigger.id === 'item' && trigger.kind === 'item'
    && trigger.actorName === 'Configured character' && !trigger.actorId && !trigger.itemId
    && !trigger.tableUuid && !trigger.tableId)).map(trigger => {
    const next = {...trigger, macroUuid:trigger.macroUuid || triggerMacroUuid(trigger.kind)};
    if (SURGE_TABLES[trigger.kind] && (!trigger.tableUuid || trigger.tableUuid === SURGE_TABLES[trigger.kind].replace('morelord-game-master.roll-tables','morelord-compendium.tables-1'))) {
      next.tableUuid = SURGE_TABLES[trigger.kind];
    }
    return next;
  });
  if (includeDefaults) for (const trigger of defaultTriggers()) {
    if (!result.some(existing => existing.kind === trigger.kind)) result.push(trigger);
  }
  return result;
}
export function managedTriggerCommand(kind) {
  return `// Managed by the Game Master Triggers tab. Start/stop there, not from the hotbar.
if (!game.user.isGM) return;
if (!scope.runtime) { ui.notifications.info('Use the Game Master Triggers tab to start or stop this macro.'); return; }
const api = game.modules.get('morelord-game-master')?.api;
if (typeof api?.installTrigger !== 'function') { ui.notifications.error('Morelord Game Master is not ready to run this trigger.'); return; }
return api.installTrigger(${JSON.stringify(kind)}, scope.runtime);
`;
}
export function rollOfFateCommand() {
  return `const api = game.modules.get('morelord-game-master')?.api;\nif (typeof api?.rollOfFate !== 'function') { ui.notifications.error('Morelord Game Master is not ready.'); return; }\nreturn api.rollOfFate();`;
}
