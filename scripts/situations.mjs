import {resolveJournal, openJournal} from './scene-journals.mjs';
import {ID} from './core.mjs';
import {waitForSceneReady} from '../../morelord-core/scripts/services/scene-ready.js';
export const SITUATIONS = 'situations';
export const SITUATION_COINS = ['pp', 'gp', 'ep', 'sp', 'cp'];
let channel;
const playing = new Map();
const core = () => game.modules.get('morelord-core').api;

export function situationItemRewards(raw) {
  const entries=Array.isArray(raw.itemRewards)?raw.itemRewards:(raw.items??[]).map(uuid=>({uuid,quantity:1,actorUuid:''}));
  const seen=new Set();
  return entries.map(entry=>{
    const uuid=String(entry.uuid??''),quantity=Number(entry.quantity??1),actorUuid=String(entry.actorUuid??'');
    if(!uuid || uuid.length>255 || seen.has(uuid))throw Error('Choose each reward item once and set its quantity.');
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>999999)throw Error('Reward quantity must be a whole number from 1 to 999999.');
    seen.add(uuid);return {uuid,quantity,actorUuid};
  });
}

export function normalizeSituation(raw) {
  const name = String(raw.name ?? '').trim();
  if (!name || name.length > 120) throw Error('Name must contain 1–120 characters.');
  const gold = Number(raw.gold ?? 0), xp = Number(raw.xp ?? 0);
  if (!Number.isFinite(gold) || gold < 0 || gold > 100000000 || Math.abs(Math.round(gold * 100) - gold * 100) > 0.000001) throw Error('Gold must be a non-negative amount with up to two decimal places.');
  if (!Number.isSafeInteger(xp) || xp < 0) throw Error('XP must be a non-negative whole number.');
  let coins = null;
  if (raw.coins != null) {
    if (typeof raw.coins !== 'object' || Array.isArray(raw.coins)) throw Error('Rewards must contain valid coin amounts.');
    coins = Object.fromEntries(SITUATION_COINS.map(key => {
      const amount = Number(raw.coins[key] ?? 0);
      if (!Number.isSafeInteger(amount) || amount < 0) throw Error('Coin amounts must be non-negative whole numbers.');
      return [key, amount];
    }));
  }
  const list = (value, limit = 256) => [...new Set(Array.isArray(value) ? value.filter(entry => typeof entry === 'string' && entry.length < limit) : [])];
  const itemRewards=situationItemRewards(raw);
  return {id: String(raw.id ?? ''), name, notes: String(raw.notes ?? '').slice(0, 20000), scene: String(raw.scene ?? ''), music: String(raw.music ?? ''), ambience: String(raw.ambience ?? ''),
    journals: list(raw.journals, 2048), macros: list(raw.macros), startOnPlay: list(raw.startOnPlay).filter(uuid => list(raw.macros).includes(uuid)),
    drakkenheimTableId:String(raw.drakkenheimTableId??''),
    encounterMode:['none','saved','random','drakkenheim'].includes(raw.encounterMode)?raw.encounterMode:(raw.encounterId?'saved':'none'),encounterDifficulty:['easy','medium','hard','deadly'].includes(raw.encounterDifficulty)?raw.encounterDifficulty:'medium',encounterType:['pack','boss','boss-minions','horde','elite','random'].includes(raw.encounterType)?raw.encounterType:'random',encounterId: String(raw.encounterId ?? ''), autoStartCombat:raw.autoStartCombat===true, combat:raw.autoStartCombat===true, items: itemRewards.map(entry=>entry.uuid), itemRewards, coinMode:raw.coinMode==='party'?'party':'split',rewardPartyUuid:String(raw.rewardPartyUuid??''), gold, coins, xp};
}

export function situationList() { return structuredClone(game.settings.get(ID, SITUATIONS)); }
export function initializeSituations() {
  channel = core().socket.createChannel(`${ID}.situations`);
  channel.on('change', async (data, payload) => {
    if (!game.user.isGM || !game.users.get(payload.senderUserId)?.isGM) throw Error('Scenes are GM-only.');
    const records = situationList(), index = records.findIndex(row => row.id === data.id);
    const current = records[index];
    if (data.action !== 'save' && !current) throw Error('Scene is no longer available.');
    if (data.action === 'save') {
      if (data.id && !current) throw Error('Scene was deleted. Reopen the board.');
      const row = {...normalizeSituation(data.value), id: current?.id ?? foundry.utils.randomID(), awards: current?.awards ?? []};
      if (current && data.expected !== JSON.stringify(current)) throw Error('Another GM changed this Scene. Reopen it before saving.');
      if (index < 0) records.push(row); else records[index] = row;
      await game.settings.set(ID, SITUATIONS, records); return row;
    }
    if (data.action === 'delete') {
      if (data.expected !== JSON.stringify(current)) throw Error('Scene changed. Review it again before deleting.');
      records.splice(index, 1); await game.settings.set(ID, SITUATIONS, records); return null;
    }
    if (data.action === 'play') return playSceneAssets(current);
    if (data.action !== 'award') throw Error('Unknown Scene action.');
    if (data.expected !== JSON.stringify(current)) throw Error('Scene changed. Reopen it before awarding rewards.');
    const partyUuid=String(data.rewardPartyUuid??'');
    const party=partyUuid?await fromUuid(partyUuid):null;
    if(partyUuid&&!['group','character'].includes(party?.type))throw Error('Choose an available reward recipient.');
    const board=game.settings.get(ID,'board');
    const members=(board?.partyActorIds??[]).map(id=>game.actors.get(id)).filter(actor=>actor?.type==='character');
    if (current.awards?.length) throw Error('This Scene’s rewards have already been attempted. Review its award record.');
    const rewardItems=situationItemRewards(current),coins=situationCoins(current);
    if (!rewardItems.length && !current.xp && !Object.values(coins).some(amount => amount > 0)) throw Error('No rewards are prepared.');
    let xpPlan=[];
    if(current.xp){if(!members.length)throw Error('Select player characters in Player Settings for XP.');const {planXp}=await import('./bulk-actions.mjs');xpPlan=planXp(members,'split',current.xp);}
    const coinRecipient=String(data.coinRecipient??(data.coinMode==='party'?partyUuid:'split'));
    let coinPlan=[];
    if(Object.values(coins).some(amount=>amount>0)){
      if(coinRecipient==='split'){
        if(!members.length)throw Error('Select player characters before splitting coins.');
        const {coinShares}=await import('./bulk-coins.mjs');coinPlan=coinShares(coins,members.length,true).map((coins,index)=>({actor:members[index],coins}));
      }else{
        const actor=await fromUuid(coinRecipient);
        if(!['character','group'].includes(actor?.type))throw Error('Choose a character or Party to receive coins.');
        coinPlan=[{actor,coins}];
      }
    }
    const items=[];
    for(const entry of rewardItems){
      const recipientUuid=String(data.itemRecipients?.[entry.uuid]??data.actorUuid??'');
      const actor=await fromUuid(recipientUuid);
      if(!['character','group'].includes(actor?.type))throw Error('Assign each reward item to a character or Party.');
      if(!core().sources.isUuidAllowed(entry.uuid))throw Error('A reward is excluded by Configure Sources.');
      const item=await fromUuid(entry.uuid);if(item?.documentName!=='Item')throw Error('A reward Item is unavailable.');
      const copy=item.toObject();delete copy._id;
      if('quantity' in copy.system)copy.system.quantity=entry.quantity;
      else if(entry.quantity!==1)throw Error('This item does not support a quantity.');
      items.push({actor,copy,quantity:entry.quantity,uuid:entry.uuid});
    }
    const award = {actorUuid: party?.uuid??'', actorName: party?.name??'Party characters', actorUuids:[...new Set([...items.map(entry=>entry.actor.uuid),...coinPlan.map(entry=>entry.actor.uuid),...members.filter(actor=>xpPlan.some(entry=>entry.actorId===actor.id)).map(actor=>actor.uuid)])], recipients:items.map(entry=>({uuid:entry.uuid,actorUuid:entry.actor.uuid,quantity:entry.quantity})), at: Date.now(), status: 'in-progress'};
    current.awards = [award]; await game.settings.set(ID, SITUATIONS, records);
    try {
      for(const entry of items)await core().inventory.addItems(entry.actor,[entry.copy]);
      for(const entry of coinPlan)await core().currency.addCoins(entry.actor,entry.coins);
      for(const entry of xpPlan)if(entry.added)await members.find(actor=>actor.id===entry.actorId).update({'system.details.xp.value':entry.after});
      award.status = 'awarded'; await game.settings.set(ID, SITUATIONS, records);
    } catch (error) {
      award.status = 'needs-review'; await game.settings.set(ID, SITUATIONS, records);
      throw Error('Reward delivery was interrupted. Review the character inventory, currency, and XP before making manual corrections. Automatic retry is blocked to prevent duplicates.');
    }
    return current;
  }, {serialize: 'situations'});
}

export async function playSceneAssets(row) {
  if (!game.user.isGM) throw Error('Only GMs can play Scenes.');
  const assigned = async (uuid, type) => {
    if (!core().sources.isUuidAllowed(uuid)) throw Error('An assigned document is excluded by Configure Sources.');
    const document = await fromUuid(uuid);
    if (document?.documentName !== type) throw Error(`An assigned ${type} is unavailable.`);
    return document;
  };
  const isCombat = row.autoStartCombat===true;
  const scene = row.scene ? await assigned(row.scene, 'Scene') : isCombat ? canvas.scene : null;
  if (isCombat && !scene) throw Error('View or assign a Foundry Scene before starting combat.');
  const journals = await Promise.all((row.journals ?? []).map(resolveJournal));
  const macros = await Promise.all((row.startOnPlay ?? []).filter(uuid => row.macros.includes(uuid)).map(uuid => assigned(uuid, 'Macro')));
  if (macros.some(macro => !macro.canExecute)) throw Error('An automatic macro cannot be executed.');
  const sounds = game.modules.get(ID).api.sounds;
  for (const kind of ['music', 'ambience']) if (row[kind] && !sounds.list(kind).some(sound => sound.id === row[kind])) throw Error(`The assigned ${kind} preset is unavailable.`);
  const encounterMode=row.encounterMode??(row.encounterId?'saved':'none');
  const encounters=game.modules.get('morelord-encounters');
  let preparedEncounter;
  if(encounterMode!=='none'){
    if(!encounters?.active||!encounters.api?.prepareSceneEncounter||!encounters.api?.openSceneEncounter)throw Error('Enable and update Morelord Encounters to generate this encounter.');
    preparedEncounter=await encounters.api.prepareSceneEncounter({mode:encounterMode,id:row.encounterId,drakkenheimTableId:row.drakkenheimTableId,difficulty:row.encounterDifficulty??'medium',type:row.encounterType??'random',partyUuids:(game.modules.get(ID).api.partyActors?.()??[]).map(actor=>actor.uuid)});
  }
  if (scene) {await scene.activate(); await scene.view(); await waitForSceneReady(scene);}
  await sounds.stopAll();
  for (const journal of journals) await journal.open();
  for (const kind of ['music', 'ambience']) if (row[kind]) await sounds.play(row[kind], kind);
  let combat;
  if (isCombat) {
    combat = await Combat.create({scene: scene.id, active: true});
    const tokens = scene.tokens.filter(token => ['character', 'npc'].includes(token.actor?.type));
    if (tokens.length) await combat.createEmbeddedDocuments('Combatant', tokens.map(token => ({tokenId: token.id, actorId: token.actor.id, sceneId: scene.id, hidden: token.hidden})));
  }
  if(preparedEncounter)await encounters.api.openSceneEncounter(preparedEncounter);
  if(combat){const npcIds=combat.combatants.filter(entry=>entry.actor?.type==='npc' && entry.initiative==null).map(entry=>entry.id);if(npcIds.length)await combat.rollInitiative(npcIds);}
  for (const macro of macros) await macro.execute();
  if (combat) await ui.combat?.render({force: true});
  return {sceneId: scene?.id, combatId: combat?.id};
}

export async function changeSituation(action, row, extra = {}) {
  if (!game.user.isGM) throw Error('Scenes are GM-only.');
  if (action === 'play') {
    if (playing.has(row.id)) return playing.get(row.id);
    const current = situationList().find(entry => entry.id === row.id);
    if (!current) throw Error('Scene is no longer available.');
    const pending = playSceneAssets(current).finally(() => playing.delete(row.id));
    playing.set(row.id, pending);
    return pending;
  }
  const payload = {action, id: row?.id, expected: row?.id ? JSON.stringify(row) : '', value: row, ...extra};
  return channel.executeAsGM('change', payload);
}

export async function runSituationAction(row, action, uuid) {
  if (!game.user.isGM) throw Error('Scenes are GM-only.');
  if (action === 'music' || action === 'ambience') {
    if (!uuid || uuid !== row[action]) throw Error('Choose a saved sound from the Sound tab.');
    return game.modules.get(ID).api.sounds.play(uuid, action);
  }
  const allowed = action === 'scene' ? [row.scene] : action === 'journal' ? row.journals : action === 'macro' ? row.macros : [];
  if (!uuid || !allowed.includes(uuid) || (action !== 'journal' && !core().sources.isUuidAllowed(uuid))) throw Error('This assigned document is unavailable or excluded by Configure Sources.');
  if (action === 'journal') return openJournal(uuid);
  const document = await fromUuid(uuid);
  const type = {scene: 'Scene', macro: 'Macro'}[action];
  if (document?.documentName !== type) throw Error('The assigned document is no longer available.');
  if (action === 'scene') return document.activate();
  return document.execute();
}

export function situationCoins(row) {
  if (row.coins) return {...row.coins};
  return core().currency.cpToCurrency(Math.round(Number(row.gold ?? 0) * core().currency.copperRate('gp')));
}
