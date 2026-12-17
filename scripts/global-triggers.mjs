import {applyReviewedTriggerRepair} from './integration-health.mjs';
import {ID} from './core.mjs';
import {core,activeGM} from './requests.mjs';
import {migrateTriggerMacros} from './trigger-catalog.mjs';

const directory = 'morelord-game-master';
const path = `${directory}/triggers.json`;
let channel, queue = Promise.resolve();

async function write(triggers) {
  const picker = foundry.applications.apps.FilePicker;
  const file = new File([JSON.stringify({version:1,macroMigration:6,triggers}, null, 2)], 'triggers.json', {type:'application/json'});
  const result = await picker.upload('data', directory, file, {}, {notify:false});
  if (!result?.path) throw new Error('Could not save global triggers. Check Foundry file-upload permissions.');
}

export function saveGlobalTriggers(triggers) {
  return channel.executeAsUser('saveGlobalTriggers', {triggers}, activeGM()?.id);
}

export function repairGlobalTrigger(payload){return channel.executeAsUser('repairGlobalTrigger',payload,game.user.id);}

export async function initializeGlobalTriggers() {
  channel = core().socket.createChannel(`${ID}-global-triggers`);
  channel.on('saveGlobalTriggers', ({triggers}, execution) => {
    if (!game.user.isGM || !game.users.get(execution.senderUserId)?.isGM) throw new Error('Only GMs can save global triggers.');
    if (!Array.isArray(triggers)) throw new Error('Invalid trigger configuration.');
    queue = queue.catch(()=>{}).then(async () => {
      await write(triggers);
      // The world setting is a runtime mirror for all connected clients.
      const board = foundry.utils.deepClone(game.settings.get(ID, 'board'));
      board.triggers = triggers;
      await game.settings.set(ID, 'board', board);
      return triggers;
    });
    return queue;
  });
  channel.on('repairGlobalTrigger',(payload,execution)=>{
    if(!game.user.isGM||!game.users.get(execution.senderUserId)?.isGM)throw Error('Only GMs can repair global triggers.');
    queue=queue.catch(()=>{}).then(async()=>{
      const board=game.settings.get(ID,'board'),trigger=board.triggers?.find(trigger=>trigger.id===payload.target?.recordId);
      const repaired=await applyReviewedTriggerRepair(trigger,payload);
      const fresh=foundry.utils.deepClone(game.settings.get(ID,'board'));
      if(JSON.stringify(fresh.triggers?.find(entry=>entry.id===payload.target.recordId))!==payload.expected)throw Error('The trigger changed since this review. Scan again.');
      const triggers=repaired?fresh.triggers.map(entry=>entry.id===repaired.id?repaired:entry):fresh.triggers.filter(entry=>entry.id!==payload.target.recordId);
      await write(triggers);
      const latest=foundry.utils.deepClone(game.settings.get(ID,'board'));latest.triggers=triggers;await game.settings.set(ID,'board',latest);
      return {action:payload.action,recordLabel:trigger.name};
    });return queue;
  });
  // Every GM loads the catalog; another connected GM may still have an older client.
  if (!game.user.isGM) return;
  const response = await fetch(foundry.utils.getRoute(path), {cache:'no-store'});
  const board = foundry.utils.deepClone(game.settings.get(ID, 'board'));
  let triggers;
  let includeDefaults = true;
  let addHuntersMark = false;
  let addAmmoRecovery = false;
  let addCritical = false;
  let addMutation = false;
  if (response.status === 404) {
    const picker = foundry.applications.apps.FilePicker;
    const root = await picker.browse('data', '');
    if (!root.dirs.includes(directory)) await picker.createDirectory('data', directory);
    triggers = (board.triggers ?? []).map(t=>({...t,sourceWorld:game.world.id}));
  } else {
    if (!response.ok) throw new Error(`Could not load global triggers (${response.status}).`);
    const data = await response.json();
    if (data.version !== 1 || !Array.isArray(data.triggers)) throw new Error('Invalid global trigger file; existing configuration was retained.');
    triggers = data.triggers;
    addMutation = (data.macroMigration ?? 0) < 6;
    addCritical = (data.macroMigration ?? 0) < 5;
    addAmmoRecovery = (data.macroMigration ?? 0) < 4;
    addHuntersMark = (data.macroMigration ?? 0) < 3;
    includeDefaults = (data.macroMigration ?? 0) < 2 || triggers.length === 0;
  }
  // Upgrade in place; actor counters and existing rule IDs remain unchanged.
  const upgraded = migrateTriggerMacros(triggers, {includeDefaults});
  if (addHuntersMark && !upgraded.some(t=>t.kind==='hunters-mark'))
    upgraded.push(migrateTriggerMacros([]).find(t=>t.kind==='hunters-mark'));
  if (addAmmoRecovery && !upgraded.some(t=>t.kind==='ammo-recovery'))
    upgraded.push(migrateTriggerMacros([]).find(t=>t.kind==='ammo-recovery'));
  if (addCritical) for (const kind of ['critical-hit','critical-fumble'])
    if (!upgraded.some(t=>t.kind===kind)) upgraded.push(migrateTriggerMacros([]).find(t=>t.kind===kind));
  if (addMutation && !upgraded.some(t=>t.kind==='drakkenheim-mutation'))
    upgraded.push(migrateTriggerMacros([]).find(t=>t.kind==='drakkenheim-mutation'));
  if (addMutation || addCritical || addAmmoRecovery || addHuntersMark || includeDefaults || JSON.stringify(upgraded) !== JSON.stringify(triggers)) await write(upgraded);
  triggers = upgraded;
  // Preserve former world-specific bindings without reviving globally deleted rules.
  board.legacyWorldTriggers ??= board.triggers ?? [];
  board.triggers = triggers;
  await game.settings.set(ID, 'board', board);
}
