import {actionCardHTML} from '../../morelord-core/scripts/ui/action-card.js';
import {ID, escapeHTML as e} from './core.mjs';

export const TAB_LABELS = {favorites: 'Favorites', rolls: 'Roll Requests', bulk: 'Bulk Actions', macros: 'Macros', sound: 'Sound', situations:'Scenes', triggers: 'Triggers', cheat: 'Cheat Sheet', settings: 'GM Settings', party: 'Player Settings'};
export function visibleTabs(enabled = {}) { return Object.keys(TAB_LABELS).filter(id => ['settings', 'party'].includes(id) || (enabled ?? {})[id] !== false); }
export function isFavorite(key) { return (game.settings.get(ID, 'favorites') ?? []).includes(key); }
export function favoriteButton(key, name) {
  const checked = isFavorite(key);
  return `<button type="button" class="ml-icon-button" data-variant="flat" data-action="favorite-toggle" data-id="${e(key)}" aria-label="${checked ? 'Unfavorite' : 'Favorite'} ${e(name)}" title="${checked ? 'Unfavorite' : 'Favorite'} ${e(name)}" data-tooltip="${checked ? 'Unfavorite' : 'Favorite'} ${e(name)}" aria-pressed="${checked}" ${checked ? 'data-tone="accent"' : ''}><i class="fa-${checked ? 'solid' : 'regular'} fa-heart" aria-hidden="true"></i></button>`;
}
export function mergeFavoriteOrder(current, order) {
  if (!Array.isArray(order) || order.length > 10000 || order.some(key => typeof key !== 'string') || new Set(order).size !== order.length) throw Error('Invalid Favorites order.');
  const existing = new Set(current), next = order.filter(key => existing.has(key)), selected = new Set(next);
  let index = 0;
  return current.map(key => selected.has(key) ? next[index++] : key);
}
let channel;
export function initializeFavorites() {
  channel = game.modules.get('morelord-core').api.socket.createChannel(`${ID}.favorites`);
  channel.on('reorder', async ({keys}, {senderUserId}) => {
    if (!game.user.isGM || !game.users.get(senderUserId)?.isGM) throw Error('Only GMs can change Favorites.');
    const current = game.settings.get(ID, 'favorites') ?? [];
    const next = mergeFavoriteOrder(current, keys);
    if (JSON.stringify(next) !== JSON.stringify(current)) await game.settings.set(ID, 'favorites', next);
  }, {serialize: 'favorites'});
  channel.on('toggle', async ({key}, {senderUserId}) => {
    if (!game.user.isGM || !game.users.get(senderUserId)?.isGM) throw Error('Only GMs can change Favorites.');
    if (typeof key !== 'string' || key.length > 350 || !/^(quick|preset|scene|bulk|macro|sound):/.test(key)) throw Error('Invalid favorite.');
    const values = new Set(game.settings.get(ID, 'favorites') ?? []);
    if (values.has(key)) values.delete(key); else values.add(key);
    await game.settings.set(ID, 'favorites', [...values]);
  }, {serialize: 'favorites'});
}
export function saveFavoriteOrder(keys) { return channel.executeAsGM('reorder', {keys}); }
export function toggleFavorite(key) { return channel.executeAsGM('toggle', {key}); }

export function favoriteCatalog({board, scenes, macros, specialties, macroFor, soundName, soundPath, macroIndicators = () => ''}) {
  return [
    ...specialties.map(item => ({key: `quick:${item.id}`, name: item.label, category: 'Roll Requests', action: 'favorite-quick', id: item.id})),
    ...(board.saved ?? []).filter(item => item.type === 'check').map(item => ({key: `preset:${item.id}`, name: item.name, category: 'Roll Requests', action: 'roll-check-preset', id: item.id})),
    ...scenes.map(item => ({key: `scene:${item.id}`, name: item.name, category: 'Scenes', action: 'situation-play', id: item.id})),
    ...(board.saved ?? []).filter(item => item.type === 'bulk').map(item => ({key: `bulk:${item.id}`, name: item.name, category: 'Bulk Actions', action: 'run-bulk-preset', id: item.id})),
    ...macros.map(uuid => ({key: `macro:${uuid}`, name: macroFor(uuid)?.name ?? 'Missing macro', category: 'Macros', action: 'macro', id: uuid, image:macroFor(uuid)?.img ?? 'icons/svg/dice-target.svg', indicators:macroIndicators(uuid)})),
    ...(board.saved ?? []).filter(item => ['playlist', 'ambience'].includes(item.type)).map(item => ({key: `sound:${item.id}`, name: soundName(item), path:soundPath?.(item), category: 'Sound', action: 'saved', id: item.id}))
  ];
}

export function favoritesHTML(catalog, keys) {
  const selected = [...new Set(keys)].map(key => catalog.find(item => item.key === key)).filter(Boolean);
  if (!selected.length) return '<section class="ml-empty-state ml-surface"><h3>No Favorites</h3><p>Heart saved actions or Scenes, or right-click a Macro or Sound card.</p></section>';
  if(selected.some(item=>item.category==='Sound'))selected.push({category:'Sound',name:'Stop All Sound',action:'stop-all-sound',id:''});
  const icons = {'Roll Requests':'fa-dice-d20',Scenes:'fa-play','Bulk Actions':'fa-users',Macros:'fa-code',Sound:'fa-music'};
  return `<div class="gm-macros" data-ml-game-master-favorites>${selected.map(item => actionCardHTML({layout:'compact',dragHandle:Boolean(item.key),type:item.category,label:item.name,action:item.action,id:item.id,image:item.image,icon:`fa-solid ${item.key?icons[item.category]:"fa-stop"}`,labelControls:item.indicators ?? '',controls:item.key?favoriteButton(item.key,item.name):'',data:item.key?{favoriteKey:item.key,...(item.path?{tooltip:e(item.path)}:{})}:{}})).join('')}</div>`;
}
