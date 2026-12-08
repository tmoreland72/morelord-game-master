import {ID, escapeHTML as e} from './core.mjs';
import {situationList, situationCoins, changeSituation, runSituationAction} from './situations.mjs';
const core = () => game.modules.get('morelord-core').api;

export function rewardRecipients() {
  return [...core().ui.participation.listCharacterActors(), ...game.actors.filter(actor => actor.type === 'group')];
}

function documentFor(uuid) {
  if (!uuid || !core().sources.isUuidAllowed(uuid)) return null;
  try {return fromUuidSync(uuid);} catch {return null;}
}

const actionIcons = {scene:'fa-map',music:'fa-music',ambience:'fa-volume-high',journal:'fa-book-open',macro:'fa-code'};

function runButton(row, kind, uuid, label, available) {
  const reason = available ? '' : `The assigned ${kind === 'music' || kind === 'ambience' ? 'Sound tab preset' : 'document'} is unavailable.`;
  return `<button type="button" class="ml-button" data-action="situation-run" data-id="${e(row.id)}" data-kind="${kind}" data-uuid="${e(uuid)}" data-disabled-reason="${e(reason)}"><i class="fa-solid ${actionIcons[kind]}" aria-hidden="true"></i> <span>${e(label)}</span></button>`;
}

export function situationControls(row) {
  const actions = [];
  if (row.scene) actions.push(runButton(row, 'scene', row.scene, 'Activate Scene', documentFor(row.scene)));
  for (const [kind, label] of [['music', 'Play Music'], ['ambience', 'Start Ambience']]) {
    if (!row[kind]) continue;
    const sound = game.modules.get(ID).api.sounds.list(kind).find(sound => sound.id === row[kind]);
    actions.push(runButton(row, kind, row[kind], `${label}: ${sound?.name ?? 'Unavailable preset'}`, sound));
  }
  for (const [kind, values] of [['journal', row.journals], ['macro', row.macros]]) for (const uuid of values) {
    const document = documentFor(uuid);
    actions.push(runButton(row, kind, uuid, `${kind === 'journal' ? 'Open Journal' : 'Run Macro'}: ${document?.name ?? 'Unavailable document'}`, document));
  }
  const coins = situationCoins(row);
  const rewardLabels = Object.entries(coins).filter(([, amount]) => amount > 0).map(([key, amount]) => `${amount} ${key}`);
  if (row.xp) rewardLabels.push(`${row.xp} XP`);
  for (const uuid of row.items) rewardLabels.push(`${documentFor(uuid)?.name ?? 'Unavailable reward Item'} × 1`);
  const award = row.awards?.[0];
  const reason = award ? 'Rewards have already been attempted.\nReview the award record before making manual corrections.' : !rewardLabels.length ? 'Prepare rewards using Edit first.' : '';
  return `${row.notes ? `<p>${e(row.notes).replaceAll('\n', '<br>')}</p>` : ''}<div class="ml-cluster" data-situation-asset-actions>${actions.join('')}</div>
    <div class="ml-stack" data-situation-rewards>
      <header class="ml-section-heading"><strong class="ml-section-label">Rewards</strong></header>
      <div class="ml-item-row" data-situation-reward-row>
        <div class="ml-stack"><p>${e(rewardLabels.join(' · ') || 'No rewards prepared.')}</p>
          ${award ? `<p>${e(award.status === 'awarded' ? `Rewards awarded to ${award.actorName}.` : `Reward delivery for ${award.actorName} needs review.`)}</p>` : ''}
        </div>
        <div class="ml-field-action-row">
          <label class="ml-stack" data-gap="1"><span>Reward Recipient</span><select name="rewardRecipient"><option value="">Choose a character or Party</option>${rewardRecipients().map(actor => `<option value="${e(actor.uuid)}">${e(actor.name)}${actor.type === 'group' ? ' (Party)' : ''}</option>`).join('')}</select></label>
          <button type="button" class="ml-button" data-action="situation-award" data-id="${e(row.id)}" data-disabled-reason="${e(reason)}">Award Rewards</button>
        </div>
      </div>
    </div>`;

}

export function mountSituations(root) {
  const list = root.querySelector('[data-ml-game-master-situations-list]');
  if (!list) return;
  const rows = situationList().sort((a, b) => a.name.localeCompare(b.name));
  if (!rows.length) {list.innerHTML = '<div class="ml-empty-state ml-surface"><i class="fa-solid fa-clapperboard" aria-hidden="true"></i><h3>No Situations saved</h3><p>Choose New Situation to prepare one.</p></div>'; return;}
  for (const row of rows) {
    const body = document.createElement('div'); body.className = 'ml-stack'; body.dataset.situationCard = row.id;
    body.innerHTML = situationControls(row);
    const section = core().ui.createCollapsibleSection({key: `game-master.situation.${row.id}`, title: row.name, compact: true, content: [body]});
    section.dataset.mlSectionDefault = 'closed'; section.dataset.situationId = row.id;
    const actions = document.createElement('div'); actions.className = 'ml-actions';
    actions.innerHTML = `<button type="button" data-action="situation-edit" data-id="${e(row.id)}">Edit</button><button type="button" data-action="situation-delete" data-id="${e(row.id)}">Delete</button>`;
    actions.addEventListener('click', event => event.preventDefault());
    section.querySelector('summary').append(actions); list.append(section);
  }
  for (const button of list.querySelectorAll('[data-disabled-reason]')) core().ui.setDisabled(button, button.dataset.disabledReason);
  core().ui.activateCollapsibleSections({element: root});
}

export async function handleSituationAction(action, id, target) {
  if (action === 'situation-new') return game.modules.get(ID).api.editSituation();
  const row = situationList().find(row => row.id === id);
  if (!row) throw Error('Situation is no longer available.');
  if (action === 'situation-edit') return game.modules.get(ID).api.editSituation(id);
  if (action === 'situation-delete') {
    if (await core().ui.confirm({renderOptions:core().ui.hostWindowOptions(target),title: 'Delete Situation', content: `<p>Delete <strong>${e(row.name)}</strong>? Assigned documents and awarded rewards remain.</p>`, danger: true})) await changeSituation('delete', row);
    return;
  }
  if (action === 'situation-run') return runSituationAction(row, target.dataset.kind, target.dataset.uuid);
  if (action === 'situation-award') {
    const uuid = target.closest('[data-situation-card]').querySelector('[name="rewardRecipient"]').value;
    const actor = rewardRecipients().find(actor => actor.uuid === uuid);
    if (!actor) throw Error('Choose a character or Party in Reward Recipient.');
    if (await core().ui.confirm({renderOptions:core().ui.hostWindowOptions(target),title: 'Award Situation Rewards', content: `<p>Give this Situation’s reward bundle to <strong>${e(actor.name)}</strong>? Coins and Items go to the selected Actor. Party XP is split among its eligible characters. This bundle can be awarded once.</p>`, yesLabel: 'Award Rewards', noLabel: 'Cancel'})) await changeSituation('award', row, {actorUuid: uuid});
  }
}
