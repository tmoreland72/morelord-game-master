import {ID} from './core.mjs';
export const SITUATIONS = 'situations';
export const SITUATION_COINS = ['pp', 'gp', 'ep', 'sp', 'cp'];
let channel;
const core = () => game.modules.get('morelord-core').api;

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
  const list = value => [...new Set(Array.isArray(value) ? value.filter(entry => typeof entry === 'string' && entry.length < 256) : [])];
  return {id: String(raw.id ?? ''), name, notes: String(raw.notes ?? '').slice(0, 20000), scene: String(raw.scene ?? ''), music: String(raw.music ?? ''), ambience: String(raw.ambience ?? ''),
    journals: list(raw.journals), macros: list(raw.macros), items: list(raw.items), gold, coins, xp};
}

export function situationList() { return structuredClone(game.settings.get(ID, SITUATIONS)); }
export function initializeSituations() {
  channel = core().socket.createChannel(`${ID}.situations`);
  channel.on('change', async (data, payload) => {
    if (!game.user.isGM || !game.users.get(payload.senderUserId)?.isGM) throw Error('Situations are GM-only.');
    const records = situationList(), index = records.findIndex(row => row.id === data.id);
    const current = records[index];
    if (data.action !== 'save' && !current) throw Error('Situation is no longer available.');
    if (data.action === 'save') {
      if (data.id && !current) throw Error('Situation was deleted. Reopen the board.');
      const row = {...normalizeSituation(data.value), id: current?.id ?? foundry.utils.randomID(), awards: current?.awards ?? []};
      if (current && data.expected !== JSON.stringify(current)) throw Error('Another GM changed this Situation. Reopen it before saving.');
      if (index < 0) records.push(row); else records[index] = row;
      await game.settings.set(ID, SITUATIONS, records); return row;
    }
    if (data.action === 'delete') {
      if (data.expected !== JSON.stringify(current)) throw Error('Situation changed. Review it again before deleting.');
      records.splice(index, 1); await game.settings.set(ID, SITUATIONS, records); return null;
    }
    if (data.action !== 'award') throw Error('Unknown Situation action.');
    if (data.expected !== JSON.stringify(current)) throw Error('Situation changed. Reopen it before awarding rewards.');
    const actor = await fromUuid(String(data.actorUuid ?? ''));
    if (!['character', 'group'].includes(actor?.type)) throw Error('Choose a character or Party actor to receive this reward bundle.');
    if (current.awards?.length) throw Error('This Situation’s reward bundle has already been attempted. Review its award record.');
    if (!current.items.length && !current.gold && !current.xp && !Object.values(current.coins ?? {}).some(amount => amount > 0)) throw Error('No rewards are prepared.');
    let xpActors = [actor], xpPlan = [];
    if (current.xp) {
      if (actor.type === 'group') {
        xpActors = core().ui.participation.listGroupCharacterActors(actor);
        if (!xpActors.length) throw Error('This Party has no eligible characters to receive XP.');
      }
      const {planXp} = await import('./bulk-actions.mjs');
      xpPlan = planXp(xpActors, actor.type === 'group' ? 'split' : 'each', current.xp);
    }
    const items = [];
    for (const uuid of current.items) {
      if (!core().sources.isUuidAllowed(uuid)) throw Error('A reward is excluded by Configure Sources.');
      const item = await fromUuid(uuid);
      if (item?.documentName !== 'Item') throw Error('A reward Item is unavailable.');
      const copy = item.toObject(); delete copy._id;
      if ('quantity' in copy.system) copy.system.quantity = 1;
      items.push(copy);
    }
    const award = {actorUuid: actor.uuid, actorName: actor.name, at: Date.now(), status: 'in-progress'};
    current.awards = [award]; await game.settings.set(ID, SITUATIONS, records);
    try {
      if (items.length) await core().inventory.addItems(actor, items);
      if (current.gold) await core().currency.adjustCurrencyCopper(actor, Math.round(current.gold * core().currency.copperRate("gp")));
      if (current.coins) await core().currency.addCoins(actor, current.coins);
      for (const entry of xpPlan) if (entry.added) await xpActors.find(character => character.id === entry.actorId).update({'system.details.xp.value': entry.after});
      award.status = 'awarded'; await game.settings.set(ID, SITUATIONS, records);
    } catch (error) {
      award.status = 'needs-review'; await game.settings.set(ID, SITUATIONS, records);
      throw Error('Reward delivery was interrupted. Review the character inventory, currency, and XP before making manual corrections. Automatic retry is blocked to prevent duplicates.');
    }
    return current;
  }, {serialize: 'situations'});
}

export async function changeSituation(action, row, extra = {}) {
  if (!game.user.isGM) throw Error('Situations are GM-only.');
  const payload = {action, id: row?.id, expected: row?.id ? JSON.stringify(row) : '', value: row, ...extra};
  return channel.executeAsGM('change', payload);
}

export async function runSituationAction(row, action, uuid) {
  if (!game.user.isGM) throw Error('Situations are GM-only.');
  if (action === 'music' || action === 'ambience') {
    if (!uuid || uuid !== row[action]) throw Error('Choose a saved sound from the Sound tab.');
    return game.modules.get(ID).api.sounds.play(uuid, action);
  }
  const allowed = action === 'scene' ? [row.scene] : action === 'journal' ? row.journals : action === 'macro' ? row.macros : [];
  if (!uuid || !allowed.includes(uuid) || !core().sources.isUuidAllowed(uuid)) throw Error('This assigned document is unavailable or excluded by Configure Sources.');
  const document = await fromUuid(uuid);
  const type = {scene: 'Scene', journal: 'JournalEntry', macro: 'Macro'}[action];
  if (document?.documentName !== type) throw Error('The assigned document is no longer available.');
  if (action === 'scene') return document.activate();
  if (action === 'macro') return document.execute();
  return document.sheet.render(true);
}

export function situationCoins(row) {
  if (row.coins) return {...row.coins};
  return core().currency.cpToCurrency(Math.round(Number(row.gold ?? 0) * core().currency.copperRate('gp')));
}
