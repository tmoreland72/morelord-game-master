import {exportScene, openSceneImport} from './scene-transfer.mjs';
import {journalLabel, referenceUuid} from './scene-journals.mjs';
import {iconButtonHTML, actionCardHTML, itemRewardCardHTML} from '../../morelord-core/scripts/ui/action-card.js';
import {favoriteButton, isFavorite} from './favorites.mjs';
import {ID, escapeHTML as e} from './core.mjs';
import {situationList, situationCoins, changeSituation, runSituationAction, situationItemRewards} from './situations.mjs';
const core = () => game.modules.get('morelord-core').api;

export function rewardRecipients() {
  return [...new Map([...core().ui.participation.listCharacterActors(),...game.actors.filter(actor=>actor.type==='group')].map(actor=>[actor.uuid,actor])).values()].sort((a,b)=>a.name.localeCompare(b.name));
}

function documentFor(uuid) {
  if (!uuid || !core().sources.isUuidAllowed(uuid)) return null;
  try {return fromUuidSync(uuid);} catch {return null;}
}

const actionIcons = {scene:'fa-map',music:'fa-music',ambience:'fa-volume-high',journal:'fa-book-open',macro:'fa-code'};

function runButton(row, kind, uuid, label, available) {
  const reason = available ? '' : `The assigned ${kind === 'music' || kind === 'ambience' ? 'Sound tab preset' : 'document'} is unavailable.`;
  return actionCardHTML({layout:'compact',label,type:{scene:'Scene',journal:'Journal',macro:'Macro',music:'Playlist',ambience:'Ambience'}[kind],action:'situation-run',id:row.id,icon:`fa-solid ${actionIcons[kind]}`,data:{assetKind:kind,assetUuid:uuid,...(['music','ambience'].includes(kind)&&available?.path?{tooltip:e(available.path)}:{})}}).replace('<button type="button"',`<button data-disabled-reason="${e(reason)}" type="button"`);
}

export function situationControls(row) {
  const actions = [];
  if (row.scene) actions.push(runButton(row, 'scene', row.scene, documentFor(row.scene)?.name ?? 'Unavailable Scene', documentFor(row.scene)));
  for (const [kind, label] of [['music', 'Play Music'], ['ambience', 'Start Ambience']]) {
    if (!row[kind]) continue;
    const sound = game.modules.get(ID).api.sounds.list(kind).find(sound => sound.id === row[kind]);
    actions.push(runButton(row, kind, row[kind], sound?.name ?? 'Unavailable preset', sound));
  }
  for (const [kind, values] of [['journal', row.journals], ['macro', row.macros]]) for (const uuid of values) {
    const document = documentFor(referenceUuid(uuid));
    actions.push(runButton(row, kind, uuid, journalLabel(document,uuid), document));
  }
  const coins=situationCoins(row),award=row.awards?.[0],recipients=rewardRecipients();
  const rewardItems=situationItemRewards(row),hasCoins=Object.values(coins).some(amount=>amount>0);
  const hasRewards=rewardItems.length||row.xp||hasCoins;
  const options=()=>recipients.map(actor=>`<option value="${e(actor.uuid)}">${e(actor.name)}</option>`).join('');
  const reason=award?'Rewards have already been attempted.\nReview the award record before making manual corrections.':!hasRewards?'Prepare rewards using Edit first.':'';
  return `${row.notes?`<p>${e(row.notes).replaceAll('\n','<br>')}</p>`:''}<div class="gm-macros" data-situation-asset-actions>${actions.join('')}</div>
    <div class="ml-stack" data-situation-rewards>
      <strong class="ml-section-label">Rewards</strong>
      ${row.xp?`<p>${row.xp} XP</p>`:''}
      ${hasCoins?`<div class="ml-form-inline" data-align="center"><span>${e(Object.entries(coins).filter(([,amount])=>amount>0).map(([key,amount])=>`${amount} ${key}`).join(' · '))}</span>${award?'':`<label class="ml-field-auto"><select name="coinRecipient" aria-label="Coin recipient"><option value="split">Split among player characters</option>${options()}</select></label>`}</div>`:''}
      ${rewardItems.map(entry=>{const item=documentFor(entry.uuid),delivered=award?.recipients?.find(recipient=>recipient.uuid===entry.uuid);return itemRewardCardHTML({action:'situation-item',id:row.id,uuid:entry.uuid,name:item?.name??'Unavailable item',image:item?.img??'icons/svg/item-bag.svg',quantity:entry.quantity,controls:award?`<span>${e(game.actors.get(delivered?.actorUuid?.split('.').at(-1))?.name??'Review award record')}</span>`:`<label class="ml-field-auto"><select data-reward-recipient="${e(entry.uuid)}" aria-label="${e(item?.name??'Item')} recipient"><option value="">Choose character or Party</option>${options()}</select></label>`});}).join('')}
      ${award?`<p>${e(award.status==='awarded'?'Rewards awarded.':'Reward delivery needs review.')}</p>`:''}
      <div class="ml-actions"><button type="button" data-action="situation-award" data-id="${e(row.id)}" data-disabled-reason="${e(reason)}">Award Rewards</button></div>
    </div>`;

}

export function mountSituations(root) {
  const list = root.querySelector('[data-ml-game-master-situations-list]');
  if (!list) return;
  const rows = situationList().sort((a,b)=>Number(isFavorite(`scene:${b.id}`))-Number(isFavorite(`scene:${a.id}`))||a.name.localeCompare(b.name));
  if (!rows.length) {list.innerHTML = '<div class="ml-empty-state ml-surface"><i class="fa-solid fa-clapperboard" aria-hidden="true"></i><h3>No Scenes saved</h3><p>Choose New Scene to prepare one.</p></div>'; return;}
  for (const row of rows) {
    const body = document.createElement('div'); body.className = 'ml-stack'; body.dataset.situationCard = row.id;
    body.innerHTML = situationControls(row);
    const encounter = (row.encounterMode??(row.encounterId?'saved':'none'))==='saved' && row.encounterId ? game.journal.get(row.encounterId) : null;
    const encounterName = encounter?.getFlag('morelord-encounters', 'savedEncounter')?.name ?? encounter?.name ?? 'Unavailable saved encounter';
    const section = core().ui.createCollapsibleSection({key: `game-master.situation.${row.id}`, title: row.name, description: (row.encounterMode??(row.encounterId?'saved':'none'))==='saved' ? `Encounter: ${encounterName}` : row.encounterMode==='drakkenheim' ? 'Drakkenheim Encounter' : row.encounterMode==='random' ? `Random Encounter · ${row.encounterType??'random'}` : '', compact: true, iconPosition:'start', content: [body]});
    section.dataset.mlSectionDefault = 'closed'; section.dataset.situationId = row.id;
    const actions = document.createElement('div'); actions.className = 'ml-actions';
    actions.innerHTML = [['play','Play','fa-play'],['edit','Edit','fa-pen'],['export','Export','fa-file-export'],['delete','Delete','fa-trash']].map(([action,label,icon]) => iconButtonHTML({action:`situation-${action}`,id:row.id,label:`${label} ${row.name}`,icon:`fa-solid ${icon}`})).join('') + favoriteButton(`scene:${row.id}`,row.name);
    actions.addEventListener('click', event => event.preventDefault());
    section.querySelector('summary').append(actions); list.append(section);
  }
  for (const button of list.querySelectorAll('[data-disabled-reason]')) core().ui.setDisabled(button, button.dataset.disabledReason);
  core().ui.activateCollapsibleSections({element: root});
}

export async function handleSituationAction(action, id, target) {
  if (action === 'situation-import') return openSceneImport(target);
  if (action === 'situation-new') return game.modules.get(ID).api.editSituation();
  const row = situationList().find(row => row.id === id);
  if (!row) throw Error('Scene is no longer available.');
  if (action === 'situation-play') {
    if (target?.closest('[data-favorite-key]') && !await core().ui.confirm({renderOptions:core().ui.hostWindowOptions(target),title:'Play Scene',yesLabel:'Play Scene',noLabel:'Cancel',content:`<p>Play <strong>${e(row.name)}</strong>?</p><p>This activates its assigned scene, opens journals, replaces playing sounds with its music and ambience, and runs macros marked Start on Play.${row.autoStartCombat ? ' It also creates combat and rolls NPC initiative.' : ((row.encounterMode??(row.encounterId?'saved':'none'))!=='none') ? ' It opens the generated encounter for placement.' : ''}</p>`})) return;
    return changeSituation('play', row);
  }
  if (action === 'situation-export') return exportScene(row);
  if (action === 'situation-edit') return game.modules.get(ID).api.editSituation(id);
  if (action === 'situation-delete') {
    if (await core().ui.confirm({renderOptions:core().ui.hostWindowOptions(target),title: 'Delete Scene', content: `<p>Delete <strong>${e(row.name)}</strong>? Assigned documents and awarded rewards remain.</p>`, danger: true})) await changeSituation('delete', row);
    return;
  }
  if(action==='situation-item'){
    const uuid=target.dataset.uuid;
    if(!situationItemRewards(row).some(entry=>entry.uuid===uuid))throw Error('This reward item is unavailable.');
    if(!core().sources.isUuidAllowed(uuid))throw Error('This item is excluded by Configure Sources.');
    // A synchronous compendium lookup can return only its index entry until the Item is loaded.
    const item=await fromUuid(uuid);
    return core().ui.openItemPreview(item,core().ui.hostWindowOptions(target));
  }
  if (action === 'situation-run') return runSituationAction(row,target.closest('[data-asset-kind]').dataset.assetKind,target.closest('[data-asset-uuid]').dataset.assetUuid);
  if (action === 'situation-award') {
    const card=target.closest('[data-situation-card]');
    const coinRecipient=card.querySelector('[name="coinRecipient"]')?.value??'split';
    const itemRecipients=Object.fromEntries([...card.querySelectorAll('[data-reward-recipient]')].map(select=>[select.dataset.rewardRecipient,select.value]));
    if (await core().ui.confirm({renderOptions:core().ui.hostWindowOptions(target),title:'Award Scene Rewards',content:`<p>Deliver the rewards for <strong>${e(row.name)}</strong> using the selected recipients?</p>`,yesLabel:'Award Rewards',noLabel:'Cancel'})) await changeSituation('award',row,{coinRecipient,itemRecipients});
  }
}
