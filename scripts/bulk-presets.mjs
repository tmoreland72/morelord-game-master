import {applyBulkCoins, readCoins} from './bulk-coins.mjs';
import {applyBulkXp, applyBulkInspiration, applyBulkTokens, applySceneTokens, readXp, tokenScopeChoice, inspirationScopeChoice, inspirationTargetIds} from './bulk-actions.mjs';
import {sceneTokenScopeChoice} from './scene-tokens.mjs';

export function readBulkPreset(card, kind) {
  const value = name => card.querySelector(`[name="${name}"]`)?.value;
  if (kind === 'coins') return {kind, operation: value('bulkCoinAction'), coins: readCoins(Object.fromEntries(new FormData(card.querySelector('form'))))};
  if (kind === 'xp') return {kind, operation: value('bulkXpAction'), amount: readXp(value('xp'), {allowZero: value('bulkXpAction') === 'set'})};
  if (kind === 'inspiration') return {kind, operation:value('bulkInspirationAction'),scope:inspirationScopeChoice(value('bulkInspirationScope')),actorId:value('bulkInspirationActor')??''};
  if (kind === 'tokens') return {kind, scope: tokenScopeChoice(value('bulkTokenScope'))};
  if (!['disposition', 'vision', 'bars', 'name'].includes(kind)) throw Error('Unknown Bulk Action.');
  return {kind, scope: sceneTokenScopeChoice(card.querySelector('[name$="Scope"]')?.value), value: card.querySelector('select:not([name$="Scope"])')?.value};
}
export function saveBulkPreset(saved, {name, config, id}) {
  name = String(name ?? '').trim();
  if (!name || name.length > 100) throw Error('Enter a preset name from 1 to 100 characters.');
  const existing = saved.find(entry => entry.type === 'bulk' && entry.name === name);
  const row = {id: existing?.id ?? id, type: 'bulk', name, config: structuredClone(config)};
  return existing ? saved.map(entry => entry === existing ? row : entry) : [...saved, row];
}
export function runBulkPreset(config) {
  if (config.kind === 'coins') return applyBulkCoins(config.operation, config.coins);
  if (config.kind === 'xp') return applyBulkXp(config.operation, config.amount);
  if (config.kind === 'inspiration') return applyBulkInspiration(config.operation,undefined,{scope:inspirationScopeChoice(config.scope),actorIds:inspirationTargetIds(config.scope,config.actorId)});
  if (config.kind === 'tokens') return applyBulkTokens(undefined, config.scope);
  if (['disposition', 'vision', 'bars', 'name'].includes(config.kind)) return applySceneTokens(config.kind, config.scope, config.value);
  throw Error('Unknown saved Bulk Action.');
}
