import {percentageSliderHTML,activateRangeControls} from '../../morelord-core/scripts/ui/range-control.js';
import {actionCardHTML, iconizeActionButtons, iconButtonHTML} from '../../morelord-core/scripts/ui/action-card.js';
import {TAB_LABELS, visibleTabs, favoriteButton, isFavorite, initializeFavorites, toggleFavorite, saveFavoriteOrder, favoriteCatalog, favoritesHTML} from './favorites.mjs';
import {readBulkPreset, saveBulkPreset, runBulkPreset} from './bulk-presets.mjs';
import {mountSituations, handleSituationAction} from './situations-panel.mjs';
import {SituationsApp} from "./situations-app.mjs";
import {initializeSituations, situationList, situationCoins, changeSituation, SITUATIONS} from "./situations.mjs";
import {createGameMasterHealth} from './integration-health.mjs';
import {initializeAmmoTracking} from './ammo-recovery.mjs';
import {initializeTriggerMacros,replacePastedTriggerMacros,triggerStatus,triggerMacroUuid} from './trigger-macros.mjs';
import {rollOfFate} from './roll-of-fate.mjs';
import {initializeGlobalTriggers,saveGlobalTriggers,repairGlobalTrigger} from "./global-triggers.mjs";
import {clockInterval,initializeDeferredClockSettlement} from "./world-clock.mjs";
import {initializeTriggers,installTrigger,luckyFindWorldTable} from "./triggers.mjs";
import { ID, escapeHTML as e } from "./core.mjs";
import { core, recipient, initializeRequests, registerRequestRenderers, createRequest, foragingTerrains, validRequest, isComplete, requestTitle, cancelRequest } from "./requests.mjs";
import { CHECK_TYPES, SPECIALTIES, buildCheckRequest, characterFieldVisible, checkChoices, defaultCheckId, playerCharacterChoices, resolveRollActors, specialtyOrder, visibleSpecialties } from "./roll-requests.mjs";
import { HOARD_BANDS } from "./treasure.mjs";
import {applyBulkCoins, initializeBulkCoins, readCoins} from './bulk-coins.mjs';
import {applyBulkInspiration, applyBulkTokens, applyBulkUndo, applyBulkXp, applySceneTokens, bulkPanel, bulkXpChoice, initializeBulkActions, inspirationScopeChoice, inspirationTargetIds, readXp, tokenFieldList, tokenScopeChoice} from './bulk-actions.mjs';
import {sceneTokenScopeChoice} from './scene-tokens.mjs';
import {bulkHTML, bulkText} from './bulk-text.mjs';
import {BULK_UNDO, readBulkUndo} from './bulk-undo.mjs';
import {AMBIENCE_FOLDERS, AMBIENCE_MIGRATED, LEGACY_AMBIENCE_DEFAULT, ambienceGroupName, ambiencePickerOptions, ambienceShownName, collectAmbienceFiles, ensureAmbienceFolders, folderFromFilePicker, normalizeAmbienceFolders, presentAmbienceScan} from './ambience-folders.mjs';
import {BULK_CARDS, CHEAT_LAYOUT, arrangedIds, toggledHidden, visibleIds} from './tray-layout.mjs';
import {activateCheatTooltip, cheatText, deactivateCheatTooltip, rememberCheatSheet, renderCheatSheet} from './cheat-sheet.mjs';
import {debugDrakkenheimCheat, drakkenheimContentActive} from './cheat-sheet-drakkenheim.mjs';
import {RUN_ON_LOAD_COPY, RUN_ON_LOAD_FOR_EVERYONE, RUN_ON_LOAD_FOR_ME, macroContextEntries, macroRunMarks, registerRunOnLoadSettings, runMacrosOnLoad, toggledUuidList, uuidList} from './run-macros-on-load.mjs';
import {openDialog, percentIssue} from './dialog.mjs';
import {installTrayStack} from './tray-stack.mjs';
import {bindVisibleSortables} from './tray-sort.mjs';
import {saveRollPreset, rollPresetSummary} from './roll-presets.mjs';
import {pendingRollRequests} from './pending-requests.mjs';

const tabs = TAB_LABELS;
let popoutApp, popoutOpening=false;
let root, open = false, tab = "rolls", state, saving = Promise.resolve();
let terrainOptions = [];
let settingTrackVolumes = false;
let bulkBusy = false;
let suppressMacroClick = false;
let suppressSpecialtyToggle = false;
let sortingPin = false;
let sortableWarned = false;
const get = key => game.settings.get(ID, key);
const button = (action, label, id = "", extra = "", icon = "") => `<button type="button" data-action="${action}" data-id="${e(id)}" ${extra}>${icon ? `<i class="${e(icon)}" aria-hidden="true"></i> ` : ""}${e(label)}</button>`;
const deleteButton = (action, id, name) => `<button type="button" class="ml-icon-button" data-action="${action}" data-id="${e(id)}" title="Delete ${e(name)}" aria-label="Delete ${e(name)}"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>`;
const soundRow = inner => `<div class="gm-sound-row">${inner}</div>`;
const savedButton = (action, name, id, remove) => soundRow(`${button(action,name,id,`title="${e(name)}"`)}${deleteButton(remove,id,name)}`);
const option = (id, name, selected) => `<option value="${e(id)}" ${id === selected ? "selected" : ""}>${e(name)}</option>`;
const column = (title, body, cls = "", weight = "") => `<div class="ml-stack gm-column ${cls}" data-gap="4"><strong class="ml-section-label" ${weight ? `data-weight="${e(weight)}"` : ""}>${e(title)}</strong>${body}</div>`;
const label = (name, content) => `<label class="gm-field"><span class="ml-card__body">${e(name)}</span>${content}</label>`;
const inlineField = (name, content) => `<label class="gm-inline"><span class="ml-card__body">${e(name)}</span>${content}</label>`;
const requestButton = (action, id, name, extra = "") => `<button type="button" class="ml-icon-button gm-row-action" data-action="${action}" data-id="${e(id)}" title="${e(name)}" aria-label="${e(name)}" ${extra}><i class="fa-solid fa-dice-d20" aria-hidden="true"></i></button>`;
function requestRow({card, fields = "", blind = null, action, id = "", name, disabled = false, actions = ""}) {
  const blindControl = blind == null ? "" : `<label class="ml-check"><input type="checkbox" name="blind" ${blind ? "checked" : ""}><span>Blind roll</span></label>`;
  return `<form class="gm-request-row" data-roll-card="${e(card)}">${fields}${blindControl}${actions}${requestButton(action, id, name, disabled ? "disabled" : "")}</form>`;
}
const input = (name, value = "", attrs = "") => `<input name="${name}" value="${e(value)}" ${attrs}>`;
const select = (name, options) => `<select name="${name}">${options}</select>`;
const gm = () => { if (!game.user.isGM) throw new Error("Only the GM can use this action."); };
const notify = text => ui.notifications.info(text);
function fail(error) { console.error(`${ID} |`, error); ui.notifications.error(error.message ?? String(error)); }
async function press(target, work) {
  target.disabled = true;
  try { await work(); }
  catch (error) { fail(error); }
  finally { if (target.isConnected) target.disabled = false; }
}
let localBoardWrite = 0;
let ownBoardJSON = "";
let trayPointer = 0;
function persist(change) {
  // Serialize settings writes so fast clicks cannot overwrite a previous save.
  saving = saving.catch(() => {}).then(async () => {
    const next = foundry.utils.deepClone(state);
    change(next);
    if (JSON.stringify(next.triggers) !== JSON.stringify(state.triggers)) await saveGlobalTriggers(next.triggers);
    // Blur saves this board value during mousedown, before click. Rebuilding
    // the tray there replaces the button under the pointer. The open tray
    // already shows the edited field, including when the setting echo arrives
    // after this write resolves.
    localBoardWrite++;
    try { await game.settings.set(ID, "board", next); }
    finally { localBoardWrite--; }
    state = foundry.utils.deepClone(get("board"));
    ownBoardJSON = JSON.stringify(state);
  });
  return saving;
}
async function form(title, content, actions = [["ok", "Save"]], {modal = true, validate} = {}) {
  return openDialog({renderOptions:core().ui.hostWindowOptions(root),modal, title, content, actions, validate, id:`${ID}-${title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"")}`, width: /Ambience|Verify/i.test(title) ? 560 : /Trigger Character|Trigger Action|settings/i.test(title) ? 480 : 400});
}

Hooks.once("init", () => {
  registerRequestRenderers();
  game.settings.register(ID, "favorites", {scope:"world", config:false, restricted:true, type:Array, default:[], onChange:()=>render()});
  game.settings.register(ID, "enabledTabs", {scope:"world", config:false, restricted:true, type:Object, default:{}, onChange:()=>render()});
  game.settings.register(ID, SITUATIONS, {scope: "world", config: false, restricted: true, type: Array, default: [], onChange: () => refreshTray(["situations", "favorites"])});
  class GameMasterSettings extends foundry.applications.api.ApplicationV2 {
    render() { settings().catch(fail); return this; }
  }
  game.settings.registerMenu(ID,"configure",{name:"Morelord Game Master",label:"Configure",hint:"Ambience folders.",icon:"fa-solid fa-dice-d20",type:GameMasterSettings,restricted:true});
  game.settings.register(ID, "board", { scope: "world", config: false, restricted: true, type: Object,
    default: { saved: [], scenarios: [], last: {}, triggers: [] } });
  game.settings.register(ID,"macros",{scope:"world",config:false,restricted:true,type:Array,default:[]});
  registerRunOnLoadSettings(game.settings, ID);
  game.settings.register(ID,"specialtyOrder",{scope:"world",config:false,restricted:true,type:Array,default:[]});
  game.settings.register(ID, "trayLayout", { scope: "world", config: false, restricted: true, type: Object, default: {} });
  game.settings.register(ID, "ambienceFolder", { name: "Ambience folder", hint: "Legacy single ambience folder. Copied once into Ambience folders when it has a path.", scope: "world", config: false, restricted: true, type: String, default: LEGACY_AMBIENCE_DEFAULT });
  game.settings.register(ID, AMBIENCE_FOLDERS, { name: "Ambience folders", hint: "Folders scanned recursively for ambience audio. Starts empty. Each folder keeps its FilePicker source.", scope: "world", config: false, restricted: true, type: Array, default: [] });
  game.settings.register(ID, AMBIENCE_MIGRATED, { scope: "world", config: false, restricted: true, type: Boolean, default: false });
  game.settings.register(ID, BULK_UNDO, {scope: "world", config: false, restricted: true, type: String, default: ""});
  for (const specialty of SPECIALTIES) game.settings.register(ID, specialty.setting, { name: `Show ${specialty.label}`, hint: "Show this specialty request on the Roll Requests tab for this world.", scope: "world", config: false, restricted: true, type: Boolean, default: true });
  game.keybindings.register(ID, "toggle", { name: "Toggle Game Master tray", restricted: true,
    editable: [{ key: "KeyG", modifiers: ["Alt"] }], onDown: () => { toggle(); return true; } });
});

Hooks.once("ready", async () => {
  try {
    await runMacrosOnLoad({
      forMe: game.settings.get(ID, RUN_ON_LOAD_FOR_ME),
      forEveryone: game.settings.get(ID, RUN_ON_LOAD_FOR_EVERYONE),
      user: game.user,
      resolve: uuid => fromUuid(uuid)
    });
  } catch (error) { console.error(`${ID} | Could not run macros on load.`, error); }
  game.modules.get(ID).api = { integrationHealth:createGameMasterHealth({updateBoard:change=>persist(change),repairTrigger:repairGlobalTrigger,deathActors:()=>partyActorIds().map(id=>game.actors.get(id)).filter(Boolean),openRequests:()=>{toggle(true);tab='rolls';render();},openTriggers:id=>{toggle(true);tab='triggers';render();requestAnimationFrame(()=>{const card=[...root.querySelectorAll("[data-health-trigger]")].find(element=>element.dataset.healthTrigger===id);card?.scrollIntoView({block:'center'});});}}),toggle, requestCheck, requestEncounter:encounter, requestDeathSave:() => requestCheck({kind:"death",...state?.last.death}), rollOfFate, addTrigger, installTrigger, debugDrakkenheimCheat };
  game.modules.get(ID).api.popOut = () => act("popout-panel");
  initializeSituations();
  initializeFavorites();
  game.modules.get(ID).api.sounds = {
    stopAll: stopEverySound,
    list: kind => (game.settings.get(ID, 'board').saved ?? []).filter(entry => entry.type === (kind === 'music' ? 'playlist' : kind === 'ambience' ? 'ambience' : '')).map(entry => ({id: entry.id, name: savedName(entry.type, entry.config), path:soundPath(entry)})),
    play: (id, kind) => {
      gm();
      const entry = (game.settings.get(ID, 'board').saved ?? []).find(entry => entry.id === id && entry.type === (kind === 'music' ? 'playlist' : kind === 'ambience' ? 'ambience' : ''));
      if (!entry) throw Error('The saved Sound tab preset is unavailable.');
      return run(entry.type, entry.config);
    }
  };
  game.modules.get(ID).api.openSituations = id => {
    toggle(true); tab = 'situations'; render();
    const section = [...root.querySelectorAll('[data-situation-id]')].find(element => element.dataset.situationId === id);
    if (section) {section.open = true; section.scrollIntoView({block: 'nearest'});}
    return root;
  };
  game.modules.get(ID).api.editSituation = id => {
    const app = new SituationsApp(), row = situationList().find(row => row.id === id);
    if (row) {app.original = row; app.draft = structuredClone(row); app.draft.coins = situationCoins(row); app.draft.gold = 0;}
    return app.render({force: true,...core().ui.hostWindowOptions(root)});
  };
  game.modules.get(ID).api.openScenes = game.modules.get(ID).api.openSituations;
  game.modules.get(ID).api.editScene = game.modules.get(ID).api.editSituation;
  game.modules.get(ID).api.playScene = id => changeSituation('play', {id});
  game.modules.get(ID).api.partyOverview = ({actors, user}) => {
    const allowed = new Set(actors.map(actor => actor.id));
    const history = situationList().flatMap(row => (row.awards ?? []).filter(award => actors.some(actor => (award.actorUuids ?? [award.actorUuid]).includes(actor.uuid))).map(award => ({
      id: `${row.id}:${award.actorUuid}`, at: award.at, name: user.isGM ? row.name : 'Scene rewards', detail: `${award.actorName} · ${award.status === 'awarded' ? 'Rewards received' : 'Reward delivery needs review'}`,
      openLabel: user.isGM ? 'Open Scene' : 'Open Character', open: () => user.isGM ? game.modules.get(ID).api.openSituations(row.id) : actors.find(actor => (award.actorUuids ?? [award.actorUuid]).includes(actor.uuid))?.sheet.render(true)
    })));
    return {history, activities: pendingRollRequests([...game.messages].filter(message => message.isContentVisible), {getRequest: validRequest, isComplete}).filter(({actorIds}) => actorIds.some(id => allowed.has(id))).map(({message, request}) => ({name: requestTitle(request), detail: "Pending roll request", openLabel: "Open Request", open: () => core().ui.openChatMessage(message)}))};
  };
  initializeDeferredClockSettlement(() => (game.settings.get(ID,'board').triggers ?? []).some(t => t.kind === 'world-clock' && t.enabled && triggerStatus(t.id) === 'Running'));
  try { initializeRequests(); initializeBulkCoins(partyActorIds); initializeBulkActions(partyActorIds); initializeAmmoTracking(); await initializeGlobalTriggers(); initializeTriggers(); await replacePastedTriggerMacros(); await initializeTriggerMacros(); await core().compendiums?.organize([{collection:`${ID}.macros`,label:"Game Master Macros"},{collection:`${ID}.roll-tables`,label:"Game Master Roll Tables"}],["Morelord Gaming","Game Master"]); } catch(error) { ui.notifications.error(error.message); return; }
  core().ui.documentation.register({id:ID,title:'Morelord Game Master',icon:'fa-solid fa-dice-d20',source:'modules/morelord-game-master/README.md'});
  if (!game.user.isGM) return;
  try { await ensureAmbienceFolders(game.settings, ID); } catch (error) { console.error(`${ID} |`, error); }
  state = foundry.utils.deepClone(get("board"));
  if (migrateSoundVolumes(state)) await game.settings.set(ID, "board", state);
  foragingTerrains().then(options=>{terrainOptions=options;render();}).catch(()=>{});
  root = document.createElement("aside"); root.id = "mlgm"; root.className = "ml-window"; root.setAttribute("aria-label", "Morelord Game Master");
  document.body.append(root);
  try { installTrayStack(root); } catch (error) { console.error(`${ID} | Tray stacking`, error); }
  root.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    trayPointer++;
    let held = true;
    const release = () => { if (!held) return; held = false; trayPointer--; };
    root.ownerDocument.defaultView.addEventListener("pointercancel", release, {once: true, capture: true});
    root.ownerDocument.defaultView.addEventListener("pointerup", () => setTimeout(release, 0), {once: true, capture: true});
  }, true);
  root.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    if (suppressMacroClick && target.dataset.action === "macro") return;
    press(target, () => act(target.dataset.action, target.dataset.id, target));
  });
  new foundry.applications.ux.ContextMenu(root,'[data-macro-uuid]',[...macroContextEntries({
    remove: element => act("unpin-macro", element.dataset.macroUuid).catch(fail),
    toggleMe: element => toggleMacroRunOnLoad(RUN_ON_LOAD_FOR_ME, element.dataset.macroUuid).catch(fail),
    toggleEveryone: element => toggleMacroRunOnLoad(RUN_ON_LOAD_FOR_EVERYONE, element.dataset.macroUuid).catch(fail),
    isGM: () => game.user?.isGM === true,
    runsForMe: uuid => uuidList(game.settings.get(ID, RUN_ON_LOAD_FOR_ME)).includes(uuid),
    runsForEveryone: uuid => uuidList(game.settings.get(ID, RUN_ON_LOAD_FOR_EVERYONE)).includes(uuid),
    text: macroRunLabel
  }), {name:'Favorite / Unfavorite', icon:'<i class="fa-solid fa-heart"></i>', callback:element=>act('favorite-toggle',`macro:${element.dataset.macroUuid}`).catch(fail)}],{jQuery:false,fixed:true});
  new foundry.applications.ux.ContextMenu(root,'[data-sound-preset]',[
    {name:'Favorite / Unfavorite',icon:'<i class="fa-solid fa-heart"></i>',callback:element=>act('favorite-toggle',`sound:${element.dataset.soundPreset}`).catch(fail)},
    {name:'Remove',icon:'<i class="fa-solid fa-trash"></i>',callback:element=>act('remove-saved',element.dataset.soundPreset).catch(fail)}
  ],{jQuery:false,fixed:true});
  new foundry.applications.ux.ContextMenu(root,'[data-favorite-key]',[
    {name:'Unfavorite',icon:'<i class="fa-solid fa-heart"></i>',callback:element=>act('favorite-toggle',element.dataset.favoriteKey).catch(fail)}
  ],{jQuery:false,fixed:true});
  root.addEventListener("submit",event=>{event.preventDefault();const id=event.target.dataset.rollCard;if(id==="check")sendCheck().catch(fail);else if(id)sendQuick(id).catch(fail);});
  root.addEventListener("change", event => {
    const card = event.target?.closest?.("[data-roll-card]");
    if (card?.dataset.rollCard === "check") syncCharacterField(card);
    onChange(event).catch(fail);
  });
  root.addEventListener("dragover", event => {
    if (tab === "macros" && !sortingPin) event.preventDefault();
  });
  root.addEventListener("drop", event => {
    if (tab !== "macros" || sortingPin) return;
    event.preventDefault();
    dropMacro(event).catch(fail);
  });
  root.addEventListener("dragstart", event => {
    if (event.target.closest?.("[data-macro-uuid]")) { suppressMacroClick = true; sortingPin = true; }
    const row = event.target.closest?.("[data-tray-item]");
    const control = event.target.closest?.("input, textarea, select, button, a, summary, [contenteditable='true']");
    if (row && (!control || control === row || !row.contains(control))) suppressSpecialtyToggle = true;
  }, true);
  root.addEventListener("dragend", () => { setTimeout(() => { suppressMacroClick = false; suppressSpecialtyToggle = false; sortingPin = false; }); });
  root.addEventListener("keydown", event => {
    if (event.key === "Escape") { toggle(false); event.stopPropagation(); }
    const current = event.target.closest('[role="tab"]');
    if (!current) return;
    const ids = visibleTabs(get("enabledTabs")), index = ids.indexOf(current.dataset.id);
    const next = event.key === "ArrowRight" ? ids[(index+1)%ids.length] : event.key === "ArrowLeft" ? ids[(index+ids.length-1)%ids.length] : event.key === "Home" ? ids[0] : event.key === "End" ? ids.at(-1) : ["Enter"," "].includes(event.key) ? current.dataset.id : null;
    if (next) { event.preventDefault(); tab = next; render(); root.querySelector(`#mlgm-tab-${next}`).focus(); }
  });
  root.addEventListener("input", event => {
    const card = event.target?.closest?.("[data-roll-card]");
    if (card?.dataset.rollCard === "check") syncCharacterField(card);
    const readout = event.target.dataset.sound && event.target.parentElement?.querySelector("[data-volume-readout]");
    if (readout) readout.textContent = `${Math.round(Number(event.target.value) * 100)}%`;
  });
  root.addEventListener("focusin", event => { activateCheatTooltip(event.target); });
  root.addEventListener("focusout", event => { deactivateCheatTooltip(event); });
  render();
  core().ui.activateCardSelection({element:root});
});

function toggle(value = !open, {focus = true} = {}) {
  if (!game.user?.isGM || !root) return;
  if(popoutApp){if(value===false)return popoutApp.close();popoutApp.element.ownerDocument.defaultView.focus();return;}
  if (!open && value) tab = (get("favorites") ?? []).length && visibleTabs(get("enabledTabs")).includes("favorites") ? "favorites" : "rolls";
  open = Boolean(value); document.body.classList.toggle("mlgm-open", open); render();
  if (focus) root.querySelector(open ? "[role=tab][aria-selected=true]" : ".gm-handle")?.focus();
}
function playlistPath(playlist) {
  if (!playlist) return 'Missing playlist';
  const parts=[playlist.name];
  const seen=new Set();
  for(let folder=playlist.folder;folder && !seen.has(folder);folder=folder.folder){
    seen.add(folder);
    parts.unshift(folder.name);
  }
  return parts.join(' / ');
}
function soundPath(entry) {
  return entry.type==='playlist' ? playlistPath(game.playlists.get(entry.config.playlist))
    : (entry.config.files??[]).map(file=>file.path).join('\n');
}
function saved(type) {
  return state.saved.filter(s => s.type === type).map(s => {const name = savedName(s.type,s.config); return actionCardHTML({layout:'compact', textStyle:'secondary-title', type:type === 'playlist' ? 'Playlist' : 'Ambience', label:name, action:'saved', id:s.id, icon:`fa-solid ${type === 'playlist' ? 'fa-music' : 'fa-volume-high'}`, controls:favoriteButton(`sound:${s.id}`,name), data:{soundPreset:s.id,tooltip:e(soundPath(s))}});}).join("");
}
function soundColumn(title,action,label,type){
  return column(title,`<div class="ml-cluster">${button(action,label,"",'class="gm-sound-add ml-action-auto"',"fa-solid fa-plus")}</div><div class="gm-macros">${saved(type)}</div>`,"","normal");
}

function savedName(type,config) {
  if (type === "group" || type === "player") return `${game.i18n.localize(CONFIG.DND5E.skills[config.skill]?.label ?? config.skill)} Check${type === "player" ? ` - ${game.actors.get(config.actorIds?.[0])?.name ?? "Missing character"}` : ""}`;
  if (type === "playlist") return game.playlists.get(config.playlist)?.name ?? "Missing playlist";
  if (type === "ambience") return String(config.name ?? "").trim();
  return "Death Saving Throw";
}
function controlKey(el) {
  if (el.id) return `#${el.id}`;
  const card = el.closest("[data-roll-card]")?.dataset.rollCard ?? el.closest("[data-situation-card]")?.dataset.situationCard ?? "";
  if (el.dataset.sound) return `sound:${el.dataset.playlist}:${el.dataset.sound}`;
  return `${card}:${el.name}:${el.type === "radio" || el.type === "checkbox" ? el.value : ""}`;
}
function snapshotControls(container, active = container.ownerDocument?.activeElement) {
  return [...container.querySelectorAll("input, select, textarea")].filter(el => el.type !== "file").map(el => {
    const toggle = el.type === "checkbox" || el.type === "radio";
    const value = toggle ? Boolean(el.checked) : el.value;
    const initial = toggle ? Boolean(el.defaultChecked) : el.defaultValue;
    let start = null, end = null;
    try { start = el.selectionStart; end = el.selectionEnd; } catch { /* non-text controls */ }
    return {key: controlKey(el), toggle, value, dirty: value !== initial, focused: el === active, start, end};
  });
}
function restoreControls(container, drafts) {
  if (!drafts?.length) return;
  const fields = [...container.querySelectorAll("input, select, textarea")];
  let focus;
  for (const draft of drafts) {
    if (!draft.dirty && !draft.focused) continue;
    const el = fields.find(field => controlKey(field) === draft.key);
    if (!el || el.type === "file") continue;
    if (draft.toggle) el.checked = draft.value;
    else if (el.tagName === "SELECT" && ![...el.options].some(option => option.value === String(draft.value))) continue;
    else el.value = draft.value;
    if (draft.focused) focus = {el, start: draft.start, end: draft.end};
  }
  if (!focus?.el.isConnected) return;
  focus.el.focus({preventScroll: true});
  if (Number.isInteger(focus.start) && focus.el.setSelectionRange) {
    try { focus.el.setSelectionRange(focus.start, focus.end); } catch { /* number and select controls */ }
  }
}
function render() {
  if (!root) return;
  if (!visibleTabs(get("enabledTabs")).includes(tab)) tab = visibleTabs(get("enabledTabs"))[0];
  const controls = snapshotControls(root);
  rememberCheatSheet(root);
  const tabLabel = id => id === "cheat" ? cheatText("tab") : tabs[id];
  root.innerHTML = `<button type="button" data-action="toggle" class="ml-tray-handle gm-handle" aria-expanded="${open}" aria-controls="mlgm-tray" title="${open ? "Close" : "Open"} Game Master"><i class="fa-solid fa-chevron-${open ? "down" : "up"}" aria-hidden="true"></i><span>Game Master</span></button>
    <section id="mlgm-tray" class="window-content gm-tray" ${open ? "" : "hidden"}><div class="ml-app ml-app-shell"><header class="ml-hero"><i class="fa-solid fa-dice-d20 ml-hero__icon" aria-hidden="true"></i><div class="ml-hero__body"><h1>Morelord Game Master</h1><p>Your table, within reach.</p></div><div class="ml-actions"><button type="button" class="ml-icon-button" data-action="documentation" aria-label="Documentation" title="Documentation"><i class="fa-solid fa-book-open" aria-hidden="true"></i></button><button type="button" class="ml-icon-button" data-action="${popoutApp ? "dock-panel" : "popout-panel"}" aria-label="${popoutApp ? "Dock in Foundry" : "Pop Out"}" title="${popoutApp ? "Dock in Foundry" : "Pop Out"}"><i class="fa-solid ${popoutApp ? "fa-arrow-down-to-square" : "fa-arrow-up-right-from-square"}" aria-hidden="true"></i></button></div></header>

    <nav class="ml-tabs ml-compact" role="tablist" aria-label="Game Master tools">${visibleTabs(get("enabledTabs")).map(id => `<a data-action="tab" data-id="${id}" id="mlgm-tab-${id}" role="tab" tabindex="${tab === id ? 0 : -1}" aria-selected="${tab === id}" aria-controls="mlgm-panel">${e(tabLabel(id))}</a>`).join("")}</nav>
    <section id="mlgm-panel" ${tab === "sound" ? "data-sound-layout" : ""} class="${tab === "sound" ? "ml-surface " : ""}ml-grid ml-compact gm-columns" data-columns="${["favorites","situations","triggers","macros","bulk","party","rolls","settings","cheat","sound"].includes(tab) ? "1" : "3"}" role="tabpanel" aria-labelledby="mlgm-tab-${tab}">${content()}</section></div></section>`;
  mountSituations(root);
  mountFavoriteControls();
  iconizeActionButtons(root);
  restoreControls(root, controls);
  syncCharacterField(root.querySelector('[data-roll-card="check"]'));
  syncUndoButton();
  core().ui.applyPageLayout({element:root});
  activateRangeControls(root);
  bindTraySorting();
}
function syncUndoButton() {
  const button = root?.querySelector?.('[data-action="bulk-undo"]');
  if (!button) return;
  const empty = !readBulkUndo()?.kind;
  button.disabled = bulkBusy || empty;
  const label = bulkText(empty ? 'undo.none' : 'undo.button');
  button.textContent = label;
  button.insertAdjacentHTML?.("afterbegin", '<i class="fa-solid fa-rotate-left" aria-hidden="true"></i> ');
  if (empty) {
    button.setAttribute('title', label);
    button.setAttribute('data-tooltip', label);
  } else {
    button.removeAttribute('title');
    button.removeAttribute('data-tooltip');
  }
}

function mountFavoriteControls() {
  for (const card of root.querySelectorAll('[data-roll-card]')) {
    const id = card.dataset.rollCard;
    if (id === 'check') continue;
    const title = card.querySelector('.gm-specialty-title');
    if (title) {
      const header = document.createElement('div'); header.className = 'ml-item-row';
      const text = document.createElement('div'); text.className = 'ml-stack';
      title.replaceWith(header); text.append(title); header.append(text);
      header.insertAdjacentHTML('beforeend', favoriteButton(`quick:${id}`, SPECIALTIES.find(item => item.id === id)?.label ?? id));
    }
  }
  for (const card of root.querySelectorAll('[data-mlgm-bulk]')) {
    const id = card.dataset.mlgmBulk;
    const actions = document.createElement('div'); actions.className = 'ml-actions';
    actions.innerHTML = button('save-bulk-preset', 'Save Bulk Action', id);
    const play=card.querySelector(`button[data-action="bulk-${id}"]`);
    const save=actions.firstElementChild; save.dataset.saveBulk='';
    if (play) {play.innerHTML='<i class="fa-solid fa-play" aria-hidden="true"></i>'; play.classList.add('ml-icon-button');play.setAttribute('aria-label','Play Bulk Action');play.title='Play Bulk Action';if(play.disabled)core().ui.setDisabled(play,play.dataset.disabledReason??(bulkBusy?'Wait for the current bulk action to finish.':'Choose player characters in Player Settings.'));(id==='coins'?card.querySelector('[data-action="bulk-coins-clear"]'):play).insertAdjacentElement('afterend',save);} else card.append(actions);
  }
}
function bulkPresetsHTML() {
  const rows = (state.saved ?? []).filter(entry => entry.type === 'bulk');
  if (!rows.length) return '';
  return `<section class="ml-card ml-stack ml-saved-actions" aria-label="Saved Bulk Actions" data-ml-game-master-bulk-presets><div class="ml-grid ml-game-master-preset-grid">${rows.map(row => `<article class="ml-card ml-stack"><header class="ml-game-master-preset-heading"><strong>${e(row.name)}</strong>${favoriteButton(`bulk:${row.id}`, row.name)}</header><small>${e(row.config.kind)}</small><div class="ml-actions">${iconButtonHTML({action:'run-bulk-preset',id:row.id,label:`Play ${row.name}`,icon:'fa-solid fa-play'})}${deleteButton('delete-bulk-preset', row.id, row.name)}</div></article>`).join('')}</div></section>`;
}
async function saveBulkAction(kind) {
  const card = root.querySelector(`[data-mlgm-bulk="${kind}"]`);
  if (!card) throw Error('Reopen Bulk Actions before saving.');
  const config = readBulkPreset(card, kind);
  const result = await form('Save Bulk Action', label('Name', input('name', '', 'maxlength="100" required')), [['save', 'Save'], ['cancel', 'Cancel']]);
  if (result?.action !== 'save') return;
  await persist(next => {next.saved = saveBulkPreset(next.saved ?? [], {name:result.data.get('name'), config, id:foundry.utils.randomID()});});
  render();
}
async function runFavoriteQuick(id) {
  await saving;
  const config = state.last[id] ?? {};
  if (id === 'fate') return rollOfFate({scope:config.scope === 'party' ? 'party' : 'tokens', actors:partyActorIds().map(id=>game.actors.get(id)).filter(Boolean)});
  const common = {blind:config.blind === true, actorIds:partyActorIds()};
  if (id === 'encounter') return createRequest({...common, kind:'encounter', die:config.die ?? state.last.die ?? 8});
  if (id === 'foraging') return createRequest({...common, kind:'foraging', terrainIndex:config.terrainIndex ?? 2});
  if (id === 'search') return createRequest({...common, kind:'delerium', zoneId:config.zoneId ?? 'outer', nearCraterEdge:config.nearCraterEdge === true});
  if (id === 'death' || id === 'hoard') return createRequest({...common, ...config, kind:id, actorIds:[config.actorIds?.[0] ?? common.actorIds[0]].filter(Boolean), ...(id === 'hoard' ? {band:config.band ?? HOARD_BANDS[0].id} : {})});
  throw Error('This specialty is unavailable.');
}
function content() {
  if (tab === 'favorites') return favoritesHTML(favoriteCatalog({board:state,scenes:situationList(),macros:get('macros') ?? [],specialties:SPECIALTIES,macroFor:uuid=>fromUuidSync(uuid),soundPath,soundName:entry=>savedName(entry.type,entry.config),macroIndicators}), get('favorites') ?? []);
  if (tab === "situations") return `<section class="ml-stack"><div class="ml-actions">${button("situation-new", "New Scene")}${button("situation-import", "Import Scene")}</div><div class="ml-stack" data-ml-game-master-situations-list></div></section>`;
  if (tab === "rolls") return `<div class="ml-stack gm-request-rows" data-gap="4">${rollPresets()}${checkBuilder()}${specialtyGrid()}${pendingRequests()}</div>`;
  if (tab === "bulk") { const last = state?.last ?? {}; return bulkPanel({saved:bulkPresetsHTML(),actorIds: partyActorIds(), coins: last.bulkCoins, coinAction: last.bulkCoinAction, xp: last.bulkXp, xpAction: last.bulkXpAction, inspiration:last.bulkInspiration,inspirationScope:last.bulkInspirationScope,inspirationActor:last.bulkInspirationActor,characters:playerCharacters(), tokenScope: last.bulkTokenScope, sceneTokens: last.sceneTokens, busy: bulkBusy, undo: readBulkUndo(), cards: readLayout("bulk")}); }
  if (tab === "party") return partySettings();
  if (tab === "settings") return `<div class="ml-stack gm-settings" data-gap="4">${gmSettings()}</div>`;
  if (tab === "triggers") return `<div class="ml-grid gm-triggers" data-columns="3">${triggerCards()}</div>`;
  if (tab === "cheat") return renderCheatSheet({order: trayLayout().cheatOrder, hidden: trayLayout().cheatHidden});
  if (tab === "sound") {
    const playing = game.playlists.contents.flatMap(p => p.sounds.filter(s=>s.playing).map(s=>({p,s})));
    const cards = playing.map(({p,s})=>{const percent=percentFromVolume(s.volume); const ambience=p.getFlag?.(ID,"ambience"); const title=ambience ? ambienceShownName(s) : (s.name ?? ""); const subtitle=ambience ? ambienceGroupName(s) : (p.name ?? ""); return `<div class="ml-card ml-stack" data-tooltip="${e(e(ambience?s.path:playlistPath(p)))}"><span>${e(title)}</span>${subtitle ? `<small>${e(subtitle)}</small>` : ""}<div class="ml-item-row"><input type="range" min="0" max="1" step="0.01" value="${(percent / 100).toFixed(2)}" data-playlist="${p.id}" data-sound="${s.id}" aria-label="${e(title)} volume" aria-valuetext="${percent}%"><span data-volume-readout>${percent}%</span>${button("stop-sound","Stop",`${p.id}:${s.id}`)}</div></div>`;}).join("");
    const stopAll = button("stop-all-sound","Stop All Sound");
    return `<div class="ml-game-master-sound-layout"><div class="ml-stack">`+soundColumn("Playlists", "playlist", "Add Playlist", "playlist")
      + soundColumn("Ambience", "ambience", "Add Ambience", "ambience")
      + `</div><div class="ml-stack gm-column" data-gap="4"><div class="ml-stack">${label("All track volumes (%)",percentageSliderHTML({name:"allTrackVolume",id:"ml-game-master-track-volume",value:state.last.allTrackVolume??25,label:"All track volumes"}))}${button("set-track-volumes",settingTrackVolumes ? "Setting volumes…" : "Set All Track Volumes","",settingTrackVolumes ? "disabled" : "")}<small>Applies to every song in every playlist, including stopped tracks.</small>${label("Ambience volume (%)",percentageSliderHTML({name:"ambienceVolume",id:"ml-game-master-ambience-volume",value:state.last.ambienceVolume??40,label:"Ambience volume"}))}${button("set-ambience-volumes","Set Ambience Volumes")}<small>Sets every ambience layer that is playing now.</small></div>${column("Now Playing",cards + (playing.some(({p})=>!p.getFlag(ID,"ambience")) ? button("stop-music","Stop Music") : "") + (playing.some(({p})=>p.getFlag(ID,"ambience")) ? button("stop-ambience","Stop Ambience") : "") + stopAll,"","normal")}</div></div>`;
  }
  if (tab === "macros") return `<div class="gm-macros">${macroButtons()}</div>`;
  return "";
}
function partyActorIds() {
  const eligible=core().ui.participation.listCharacterActors();
  const selected=state.partyActorIds ?? core().ui.participation.listCharacterChoices().filter(c=>c.checked).map(c=>c.uuid.split('.').at(-1));
  return selected.filter(id=>eligible.some(a=>a.id===id));
}
function catalogs() { return {skills: CONFIG.DND5E?.skills ?? {}, abilities: CONFIG.DND5E?.abilities ?? {}}; }
function worldActors() {
  if (Array.isArray(game.actors?.contents)) return game.actors.contents;
  return typeof game.actors?.values === "function" ? [...game.actors.values()] : [];
}
function playerCharacters() { return playerCharacterChoices(worldActors()); }
function checkBuilder() {
  const c = state.last.check ?? {};
  const checkType = CHECK_TYPES.some(type => type.id === c.checkType) ? c.checkType : "skill";
  const choices = checkChoices(checkType, catalogs());
  const checkId = defaultCheckId(checkType, choices, c.checkId);
  const scope = ["party","tokens","player"].includes(c.scope) ? c.scope : "party";
  const partyIds = partyActorIds().filter(id => game.actors.get(id));
  const characters = playerCharacters();
  const actorId = characters.some(actor => actor.id === c.actorId) ? c.actorId : "";
  const checkLabel = checkType === "skill" ? "Skill" : "Ability";
  const fields = [
    inlineField("Type", select("checkType", CHECK_TYPES.map(type => option(type.id, type.label, checkType)).join(""))),
    inlineField(checkLabel, select("checkId", choices.map(choice => option(choice.id, game.i18n.localize(choice.label), checkId)).join(""))),
    inlineField("DC", input("dc", c.dc ?? "", 'type="number" min="0" step="1"')),
    inlineField("Who rolls", select("scope", [["party","Party"],["tokens","Selected tokens"],["player","One character"]].map(([id, name]) => option(id, name, scope)).join(""))),
    `<label class="gm-inline" data-mlgm-character-field${characterFieldVisible(scope) ? "" : " hidden"}><span>Character</span>${select("actorId", [option("", "Choose a character", actorId), ...characters.map(actor => option(actor.id, actor.name, actorId))].join(""))}</label>`
  ].join("");
  const save = `<button type="button" class="ml-icon-button gm-row-action" data-action="save-check-preset" aria-label="Save roll request preset" data-tooltip="Save roll request preset"><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i></button>`;
  return `<section class="ml-card gm-builder-card">${requestRow({card: "check", fields, blind: c.blind === true, action: "send-check", name: "Send check", disabled: scope === "party" && !partyIds.length, actions: save})}</section>`;
}
function rollPresets() {
  const presets = (state.saved ?? []).filter(entry => entry.type === "check");
  if (!presets.length) return "";
  return `<section class="ml-card ml-stack ml-saved-actions" aria-label="Saved Roll Requests" data-ml-game-master-roll-presets><div class="ml-grid ml-game-master-preset-grid">${presets.map(preset => `<article class="ml-card ml-stack" data-preset-id="${e(preset.id)}"><header class="ml-game-master-preset-heading"><strong class="ml-card__body">${e(preset.name)}</strong>${favoriteButton(`preset:${preset.id}`, preset.name)}</header>${presetSummary(preset.config)}<div class="ml-actions ml-card__footer">${requestButton("roll-check-preset", preset.id, `Roll ${preset.name}`)}${deleteButton("delete-check-preset", preset.id, preset.name)}</div></article>`).join("")}</div></section>`;
}
function presetSummary(config) {
  const checkLabel = checkChoices(config.checkType, catalogs()).find(choice => choice.id === config.checkId)?.label;
  return `<small class="ml-stack" data-gap="1" data-ml-game-master-preset-summary>${rollPresetSummary(config, {
    checkLabel: checkLabel ? game.i18n.localize(checkLabel) : config.checkId,
    actorName: game.actors.get(config.actorId)?.name
  }).slice(0,2).map((line,index) => `<span>${e(line)}${index === 1 ? ` <i class="fa-solid ${config.blind ? 'fa-eye-slash' : 'fa-eye'}" title="${config.blind ? 'Blind roll' : 'Public roll'}" aria-label="${config.blind ? 'Blind roll' : 'Public roll'}"></i>` : ''}</span>`).join("")}</small>`;
}
function pendingRequests() {
  const pending = pendingRollRequests(game.messages, {getRequest: validRequest, isComplete});
  if (!pending.length) return '<section class="ml-card ml-stack" data-ml-game-master-pending><strong class="ml-section-label">Pending Requests</strong><p class="ml-empty-state">No pending requests.</p></section>';
  return `<section class="ml-card ml-stack" data-ml-game-master-pending><strong class="ml-section-label">Pending Requests</strong>${pending.map(({message, request, actorIds}) => `<article class="ml-card ml-stack" data-pending-request="${e(message.id)}"><div class="ml-item-row"><div class="ml-stack"><strong>${e(requestTitle(request))}</strong><small>${actorIds.length} of ${request.actorIds.length} awaiting a roll</small></div><button type="button" class="ml-icon-button" data-action="open-pending-request" data-id="${e(message.id)}" aria-label="Open Chat Request" data-tooltip="Open Chat Request"><i class="fa-solid fa-comments" aria-hidden="true"></i></button><button type="button" class="ml-icon-button" data-action="cancel-pending-request" data-id="${e(message.id)}" aria-label="Cancel request" data-tooltip="Cancel request"><i class="fa-solid fa-ban" aria-hidden="true"></i></button></div>${actorIds.map(actorId => `<div class="ml-item-row"><div class="ml-stack"><span>${e(game.actors.get(actorId)?.name ?? "Missing character")}</span></div><button type="button" class="ml-icon-button" data-action="roll-pending-request" data-id="${e(message.id)}" data-actor-id="${e(actorId)}" aria-label="Roll for ${e(game.actors.get(actorId)?.name ?? "missing character")}" data-tooltip="${e(game.actors.get(actorId) ? `Roll for ${game.actors.get(actorId).name}` : "Character unavailable.\nThis actor no longer exists.")}" ${game.actors.get(actorId) ? "" : "disabled"}><i class="fa-solid fa-dice-d20" aria-hidden="true"></i></button></div>`).join("")}</article>`).join("")}</section>`;
}
async function openPendingRequest(id, actorId) {
  const message = game.messages.get(id), request = validRequest(message);
  if (!request) throw Error("This chat request no longer exists.");
  if (actorId && (!request.actorIds.includes(actorId) || isComplete(message, actorId))) return;
  if(typeof core().ui.openChatMessage!=='function')throw Error('Update Morelord Core to open pending chat requests.');
  const popout=await core().ui.openChatMessage(message,core().ui.hostWindowOptions(root));
  if (!actorId) return;
  const entryKey = Object.entries(message.getFlag("morelord-core", "rollRequest")?.entries ?? {})
    .find(([, entry]) => entry.data?.actorId === actorId || entry.actorUuid === game.actors.get(actorId)?.uuid)?.[0];
  const legacyRoll = [...popout.element.querySelectorAll('[data-mlgm-actor]')].find(button => button.dataset.mlgmActor === actorId);
  const row = [...popout.element.querySelectorAll('[data-ml-roll-entry]')].find(element =>
    element.dataset.mlRollEntry === (entryKey ?? actorId) || request.kind === "hoard") ?? legacyRoll?.closest('.ml-card');
  const choice = row?.querySelector('[data-ml-roll-choice], [data-mlgm-search-skill]');
  if (choice) { choice.focus(); return; }
  const roll = row?.querySelector('[data-ml-core-roll], [data-mlgm-hoard-step]')
    ?? legacyRoll ?? popout.element.querySelector('[data-mlgm-hoard-step]');
  if (!roll) throw Error("Use this chat card to choose and submit the character's roll.");
  if (roll.disabled) throw Error("This roll is already being resolved or is unavailable.");
  roll.click();
}
async function saveCheckPreset() {
  const config = readBuilder();
  const result = await form("Save Roll Request Preset", label("Name", input("name", "", 'type="text" maxlength="100" required autofocus')), [["save", "Save"]], {
    validate: data => {
      const name = String(data.get("name") ?? "").trim();
      return !name || name.length > 100 ? {field: "name", message: "Enter a preset name from 1 to 100 characters."} : null;
    }
  });
  if (!result) return;
  await persist(next => { next.saved = saveRollPreset(next.saved ?? [], {name: result.data.get("name"), config, id: foundry.utils.randomID()}); });
  render();
}
function refreshCheckSelect(card) {
  const typeSelect = card.querySelector('[name="checkType"]');
  const checkType = CHECK_TYPES.some(type => type.id === typeSelect?.value) ? typeSelect.value : "skill";
  const choices = checkChoices(checkType, catalogs());
  const select = card.querySelector('[name="checkId"]');
  if (!select) return;
  const label = select.closest("label")?.querySelector("span");
  if (label) label.textContent = checkType === "skill" ? "Skill" : "Ability";
  const checkId = defaultCheckId(checkType, choices, select.value);
  select.innerHTML = choices.map(choice => option(choice.id, game.i18n.localize(choice.label), checkId)).join("");
  select.value = checkId;
}
function syncCharacterField(card) {
  const field = card?.querySelector("[data-mlgm-character-field]");
  if (!field) return;
  const show = characterFieldVisible(card.querySelector('[name="scope"]')?.value);
  field.hidden = !show;
  if (!show) field.style?.setProperty?.("display", "none", "important");
  else field.style?.removeProperty?.("display");
  const send = card.querySelector('[data-action="send-check"]');
  if (send) core().ui.setDisabled(send, card.querySelector('[name="scope"]')?.value === "party" && !partyActorIds().length
    ? "Party is empty.\nChoose participating characters on Player Settings." : "");
}
function specialtyGrid() {
  const settings = Object.fromEntries(SPECIALTIES.map(specialty => [specialty.setting, game.settings.get(ID, specialty.setting)]));
  const cards = visibleSpecialties(settings, get("specialtyOrder")).map(id => specialtyCard(id)).join("");
  return cards ? `<div class="gm-specialty-grid">${cards}</div>` : "";
}
function specialtyCard(id) {
  const c = state.last[id] ?? {};
  const actors = partyActorIds().map(actorId => game.actors.get(actorId)).filter(Boolean);
  const names = {encounter: "Encounter Check", search: "Delerium Search", foraging: "Foraging Check", death: "Death Save", hoard: "Treasure Hoard", fate: "Roll of Fate"};
  const zones = id === "search" ? searchZones() : [];
  const craterEdge = id === "search" ? `<label class="ml-check"><input type="checkbox" name="nearCraterEdge" ${c.nearCraterEdge === true ? "checked" : ""}><span>Within ¼ mile of the Crater’s Edge</span></label>` : "";
  const fateScope = c.scope === "party" ? "party" : "tokens";
  const blind = id === "fate" ? "" : `<label class="ml-check"><input type="checkbox" name="blind" ${c.blind === true ? "checked" : ""}><span>Blind roll</span></label>`;
  if (id === "hoard") {
    const band = HOARD_BANDS.some(entry => entry.id === c.band) ? c.band : HOARD_BANDS[0].id;
    const actorId = actors.some(actor => actor.id === c.actorIds?.[0]) ? c.actorIds[0] : actors[0]?.id;
    const fields = `<label class="gm-specialty-field"><span>Hoard</span>${select("band", HOARD_BANDS.map(entry => option(entry.id, entry.label, band)).join(""))}</label><label class="gm-specialty-field"><span>Character</span>${select("actorId", actors.map(actor => option(actor.id, actor.name, actorId)).join(""))}</label>`;
    const privacy = `<label class="ml-check"><input type="checkbox" name="private" ${c.private === true ? "checked" : ""}><span>Private</span></label>`;
    return `<form class="ml-card gm-specialty-card" data-roll-card="hoard"><strong class="gm-specialty-title">${e(names.hoard)}</strong><div class="gm-specialty-row">${fields}${privacy}${requestButton("quick-request", id, names.hoard)}</div></form>`;
  }
  const field = id === "encounter" ? ["Die", select("die", [4,6,8,10,12,20].map(die => option(String(die), `d${die}`, String(c.die ?? state.last.die ?? 8))).join(""))]
    : id === "search" ? ["Search area", select("zoneId", zones.map(zone => option(zone.id, `${zone.name} - DC ${zone.dc}`, c.zoneId ?? zones[0]?.id)).join(""))]
    : id === "foraging" ? ["Terrain", select("terrainIndex", terrainOptions.map((terrain, index) => option(String(index), terrain.label, String(c.terrainIndex ?? 2))).join(""))]
    : id === "death" ? ["Character", select("actorId", actors.map(actor => option(actor.id, actor.name, c.actorIds?.[0] ?? actors[0]?.id)).join(""))]
    : ["Who rolls", select("scope", [option("party", "Party", fateScope), option("tokens", "Selected tokens", fateScope)].join(""))];
  return `<form class="ml-card gm-specialty-card" data-roll-card="${e(id)}"><strong class="gm-specialty-title">${e(names[id])}</strong><div class="gm-specialty-row"><label class="gm-specialty-field"><span>${e(field[0])}</span>${field[1]}</label>${blind}${requestButton("quick-request", id, names[id])}</div>${craterEdge}</form>`;
}
function searchZones() {
  try { return core().deleriumSearch.getZones(); } catch { return []; }
}
function readBuilder() {
  const data = new FormData(root.querySelector('[data-roll-card="check"]'));
  const checkType = CHECK_TYPES.some(type => type.id === data.get("checkType")) ? data.get("checkType") : "skill";
  const choices = checkChoices(checkType, catalogs());
  return {checkType, checkId: defaultCheckId(checkType, choices, data.get("checkId")), dc: parseDC(data.get("dc")), scope: ["party","tokens","player"].includes(data.get("scope")) ? data.get("scope") : "party", actorId: data.get("actorId") || "", blind: data.has("blind")};
}
function selectedTokenActorIds() {
  return [...new Set((canvas.tokens?.controlled ?? []).map(token => token.actor?.id).filter(Boolean))];
}
function readQuick(id) {
  const data = new FormData([...root.querySelectorAll("[data-roll-card]")].find(card => card.dataset.rollCard === id));
  const blind = data.has("blind");
  if (id === "encounter") return {kind: "encounter", die: Number(data.get("die")), blind, actorIds: partyActorIds()};
  if (id === "foraging") return {kind: "foraging", terrainIndex: Number(data.get("terrainIndex")), blind, actorIds: partyActorIds()};
  if (id === "death") return {kind: "death", blind, actorIds: [data.get("actorId")].filter(Boolean)};
  if (id === "hoard") return {kind: "hoard", band: HOARD_BANDS.some(entry => entry.id === data.get("band")) ? data.get("band") : HOARD_BANDS[0].id, private: data.has("private"), actorIds: [data.get("actorId")].filter(Boolean)};
  return {kind: "delerium", zoneId: data.get("zoneId"), nearCraterEdge: data.has("nearCraterEdge"), blind, actorIds: partyActorIds()};
}
async function sendCheck(preset) {
  await saving;
  const draft = preset ?? readBuilder();
  const actorIds = resolveRollActors({scope: draft.scope, actorId: draft.actorId, partyIds: partyActorIds(), selectedActorIds: selectedTokenActorIds(), characterIds: playerCharacters().map(actor => actor.id)});
  if (!actorIds) {
    ui.notifications.warn("Choose a character.");
    return;
  }
  await persist(n => { n.last.check = draft; });
  await createRequest(buildCheckRequest({...draft, type: draft.checkType, actorIds}));
}
async function sendBulkCoins(operation) {
  if (bulkBusy) return;
  const form = root.querySelector('[data-mlgm-bulk-coins]');
  if (!form?.reportValidity()) return;
  const coins = readCoins(Object.fromEntries(new FormData(form)));
  await saving;
  if (bulkBusy) return;
  bulkBusy = true; render();
  try {
    const result = await applyBulkCoins(operation, coins);
    if (result?.unchanged) notify(result.notice || 'No coin balances changed.');
    else {
      if (!result?.messageId) throw Error('The coordinating GM must refresh Game Master before using party coins.');
      for (const input of root.querySelectorAll('[data-mlgm-bulk-coins] input')) input.value = '0';
      await persist(n => { n.last.bulkCoins = readCoins(); });
      notify('Party coins updated. See the chat card for changes and deficits.');
    }
  } finally { bulkBusy = false; render(); }
}
async function sendBulkXp(operation) {
  if (bulkBusy) return;
  const form = root.querySelector('[data-mlgm-bulk-xp]');
  if (!form?.reportValidity()) return;
  const amount = readXp(new FormData(form).get('xp'), {allowZero: operation === 'set'});
  await saving;
  if (bulkBusy) return;
  bulkBusy = true; render();
  try {
    const result = await applyBulkXp(operation, amount);
    if (result?.unchanged) notify(result.notice);
    else {
      if (!result?.messageId) throw Error(bulkText('error.noGm'));
      const input = root.querySelector('[data-mlgm-bulk-xp] input[name="xp"]');
      if (input) input.value = '0';
      await persist(n => { n.last.bulkXp = 0; n.last.bulkXpAction = operation; });
      notify(bulkText('xp.updated'));
    }
  } finally { bulkBusy = false; render(); }
}
async function sendBulkInspiration(action) {
  if (bulkBusy) return;
  await saving;
  if (bulkBusy) return;
  const scope=inspirationScopeChoice(root.querySelector('[name="bulkInspirationScope"]')?.value),actorId=root.querySelector('[name="bulkInspirationActor"]')?.value;
  const actorIds=inspirationTargetIds(scope,actorId);
  bulkBusy = true; render();
  try {
    const result = await applyBulkInspiration(action,undefined,{scope,actorIds});
    if (result?.unchanged) notify(result.notice);
    else {
      if (!result?.messageId) throw Error(bulkText('error.noGm'));
      await persist(n => { n.last.bulkInspiration = action; });
      notify(bulkText('inspiration.updated'));
    }
  } finally { bulkBusy = false; render(); }
}
async function sendBulkTokens(scope) {
  if (bulkBusy) return;
  const choice = tokenScopeChoice(scope);
  await saving;
  if (bulkBusy) return;
  bulkBusy = true; render();
  try {
    const result = await applyBulkTokens(undefined, choice);
    if (result?.unchanged) notify(result.notice);
    else {
      if (!result?.messageId) throw Error(bulkText('error.noGm'));
      notify(bulkText('tokens.updatedNotice'));
    }
    await persist(n => { n.last.bulkTokenScope = choice; });
  } finally { bulkBusy = false; render(); }
}
async function sendSceneTokens(action) {
  if (bulkBusy) return;
  const card = root.querySelector(`[data-mlgm-bulk="${action}"]`);
  const scope = sceneTokenScopeChoice(card?.querySelector('[name$="Scope"]')?.value);
  const value = card?.querySelector('select:not([name$="Scope"])')?.value ?? '';
  await saving;
  if (bulkBusy) return;
  bulkBusy = true; render();
  try {
    const result = await applySceneTokens(action, scope, value);
    if (result?.warning) ui.notifications.warn(result.warning);
    else if (result?.unchanged) notify(result.notice);
    else {
      if (!result?.messageId) throw Error(bulkText('error.noGm'));
      notify(bulkText('sceneTokens.updated'));
    }
    await persist(n => { n.last.sceneTokens = {...(n.last.sceneTokens ?? {}), [action]: {scope, value}}; });
  } finally { bulkBusy = false; render(); }
}
async function sendBulkUndo() {
  if (bulkBusy || !readBulkUndo()) return;
  await saving;
  if (bulkBusy || !readBulkUndo()) return;
  bulkBusy = true; render();
  try {
    const result = await applyBulkUndo();
    if (!result?.messageId) throw Error(bulkText('error.noGm'));
    notify(bulkText('undo.done'));
  } finally { bulkBusy = false; render(); }
}
async function sendQuick(id) {
  await saving;
  if (id === "fate") return sendFate();
  const config = readQuick(id);
  if (!config.actorIds.length) throw new Error(id === "death" || id === "hoard" ? "Choose a character from Player Settings." : "Select participating characters on the Player Settings tab first.");
  await persist(n => { n.last[id] = config; if (id === "encounter") n.last.die = config.die; });
  await createRequest(config);
}
async function sendFate() {
  const card = root.querySelector('[data-roll-card="fate"]');
  const scope = card && new FormData(card).get("scope") === "party" ? "party" : "tokens";
  if (card) await persist(n => { n.last.fate = {scope}; });
  return rollOfFate({scope, actors: partyActorIds().map(id => game.actors.get(id)).filter(Boolean)});
}
function macroRunLabel(key) {
  const full = `morelord-game-master.macros.${key}`;
  try {
    const value = game.i18n?.localize?.(full);
    if (value && value !== full) return value;
  } catch { /* The English catalog string remains. */ }
  return RUN_ON_LOAD_COPY[key] ?? key;
}
function macroIndicators(uuid) {
  const marks = macroRunMarks({forMe:uuidList(get(RUN_ON_LOAD_FOR_ME)).includes(uuid), forEveryone:uuidList(get(RUN_ON_LOAD_FOR_EVERYONE)).includes(uuid), text:macroRunLabel});
  return marks ? `<span class="ml-action-card__label-controls">Start on Load ${marks}</span>` : '';
}
function macroButtons() {
  return (get("macros") ?? []).map(uuid => {const macro=fromUuidSync(uuid), name=macro?.name ?? "Missing macro"; return actionCardHTML({layout:'corner', label:name, action:'macro', id:uuid, image:macro?.img ?? 'icons/svg/dice-target.svg', labelControls:macroIndicators(uuid), controls:favoriteButton(`macro:${uuid}`,name), data:{macroUuid:uuid}});}).join("");
}
async function toggleMacroRunOnLoad(key, uuid) {
  gm();
  if (!uuid) return;
  if (key === RUN_ON_LOAD_FOR_EVERYONE && game.user?.isGM !== true) return;
  await game.settings.set(ID, key, toggledUuidList(game.settings.get(ID, key), uuid));
  render();
}
function trayLayout() {
  const value = get("trayLayout");
  return value && typeof value === "object" ? value : {};
}
function layoutCatalog(group) {
  if (group === "bulk") return BULK_CARDS.map(item => item.id);
  if (group === "cheat") return CHEAT_LAYOUT.map(item => item.id);
  if (group === "triggers") return (state?.triggers ?? []).map(trigger => trigger.id);
  return SPECIALTIES.map(item => item.id);
}
function readLayout(group) {
  const layout = trayLayout();
  const orderKey = {bulk: "bulkOrder", triggers: "triggerOrder", cheat: "cheatOrder"}[group];
  const hiddenKey = {bulk: "bulkHidden", triggers: "triggerHidden", cheat: "cheatHidden"}[group];
  return visibleIds(layoutCatalog(group), layout[orderKey], layout[hiddenKey]);
}
function settingsRow(group, id, text, checked) {
  const name = group === "rolls" ? "specialty" : "tray-visible";
  return `<div class="gm-settings-row" data-tray-group="${e(group)}" data-tray-item="${e(id)}"><span class="gm-drag-handle" role="img" aria-label="${e(`Reorder ${text}`)}"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span><label class="ml-check"><input type="checkbox" name="${name}" data-tray-group="${e(group)}" value="${e(id)}" ${checked ? "checked" : ""}><span>${e(text)}</span></label></div>`;
}
function settingsSection(title, group, rows) {
  return `<section class="ml-card ml-stack" data-tray-section="${e(group)}"><strong class="gm-specialty-title">${e(title)}</strong><div class="gm-settings-list ml-stack" data-gap="1">${rows}</div></section>`;
}
function gmSettings() {
  const layout = trayLayout();
  const drakkenheim = drakkenheimContentActive();
  const rolls = specialtyOrder(get("specialtyOrder")).filter(id => id !== "search" || drakkenheim).map(id => {
    const specialty = SPECIALTIES.find(item => item.id === id);
    return settingsRow("rolls", specialty.id, specialty.label, game.settings.get(ID, specialty.setting) !== false);
  }).join("");
  const bulk = layoutRows("bulk", BULK_CARDS, layout.bulkOrder, layout.bulkHidden);
  const triggers = layoutRows("triggers", (state?.triggers ?? []).map(trigger => ({id: trigger.id, label: trigger.name || "Trigger"})), layout.triggerOrder, layout.triggerHidden);
  const cheat = layoutRows("cheat", CHEAT_LAYOUT, layout.cheatOrder, layout.cheatHidden);
  return `<div class="ml-grid" data-columns="auto"><section class="ml-card ml-stack"><strong class="gm-specialty-title">Enabled Tabs</strong><div class="gm-settings-list ml-stack" data-gap="1">${Object.entries(tabs).filter(([id])=>!["settings","party"].includes(id)).map(([id,name])=>`<label class="ml-check"><input type="checkbox" name="enabledTab" value="${id}" ${get("enabledTabs")?.[id] !== false ? "checked" : ""}><span class="ml-card__body">${e(name)}</span></label>`).join("")}</div></section>${settingsSection("Roll Requests", "rolls", rolls)}${settingsSection("Bulk Actions", "bulk", bulk)}${settingsSection("Triggers", "triggers", triggers)}${settingsSection("Cheat Sheet", "cheat", cheat)}</div>`;
}
function layoutRows(group, catalog, order, hidden) {
  const off = new Set(hidden ?? []);
  return arrangedIds(catalog.map(item => item.id), order).map(id => {
    const item = catalog.find(entry => entry.id === id);
    return settingsRow(group, id, item?.label || id, !off.has(id));
  }).join("");
}
function bindTraySorting() {
  let sortable;
  try { sortable = core().sortable; }
  catch { return; }
  if (typeof sortable?.bind !== "function") {
    if (!sortableWarned) {
      sortableWarned = true;
      console.warn(`${ID} | Reordering requires Morelord Core's sortable helper.`);
    }
    return;
  }
  try {
    bindVisibleSortables(sortable, root, tab, {
      onFavorites: ids => { saveFavoriteOrder(ids).catch(fail); },
      onMacros: ids => { saveMacroOrder(ids).catch(fail); },
      onSettings: (group, ids) => { saveSettingsOrder(group, ids).catch(fail); }
    });
  } catch (error) {
    if (!sortableWarned) {
      sortableWarned = true;
      console.error(`${ID} | Sortable reorder`, error);
    }
  }
}
async function saveMacroOrder(ids) {
  gm();
  if (!Array.isArray(ids) || JSON.stringify(ids) === JSON.stringify(get("macros") ?? [])) return;
  await game.settings.set(ID, "macros", ids);
  render();
}
async function saveSettingsOrder(group, ids) {
  gm();
  if (!Array.isArray(ids)) return;
  if (group === "rolls") {
    const next = [...ids];
    if (!next.includes("search")) {
      const previous = specialtyOrder(get("specialtyOrder"));
      const followers = previous.slice(previous.indexOf("search") + 1);
      const anchor = followers.find(id => next.includes(id));
      next.splice(anchor ? next.indexOf(anchor) : next.length, 0, "search");
    }
    if (JSON.stringify(next) === JSON.stringify(specialtyOrder(get("specialtyOrder")))) return;
    await game.settings.set(ID, "specialtyOrder", next);
    render();
    return;
  }
  const key = {bulk: "bulkOrder", triggers: "triggerOrder", cheat: "cheatOrder"}[group];
  if (!key || JSON.stringify(ids) === JSON.stringify(arrangedIds(layoutCatalog(group), trayLayout()[key]))) return;
  await game.settings.set(ID, "trayLayout", {...trayLayout(), [key]: ids});
  render();
}
async function dropMacro(event) {
  gm();
  const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
  if (data.type !== "Macro") throw new Error("Drag a macro into this panel.");
  let macro = await Macro.fromDropData(data);
  if (!macro) throw new Error("Macro not found.");
  if (macro.inCompendium) macro = await Macro.create(macro.toObject());
  const pinned = (get("macros") ?? []).filter(uuid=>uuid !== macro.uuid);
  const before = event.target.closest('[data-macro-uuid]')?.dataset.macroUuid;
  if (before === macro.uuid) return;
  const index = pinned.indexOf(before);
  pinned.splice(index < 0 ? pinned.length : index,0,macro.uuid);
  await game.settings.set(ID,"macros",pinned);render();
}

async function act(action, id, target) {
  gm();
  if (action === 'favorite-toggle') {await toggleFavorite(id); render(); return;}
  if (action === 'save-bulk-preset') return saveBulkAction(id);
  if (action === 'delete-bulk-preset') {await persist(next=>{next.saved=next.saved.filter(entry=>entry.id!==id || entry.type!=='bulk');});render();return;}
  if (action === 'run-bulk-preset') {
    if (bulkBusy) return;
    const row = state.saved.find(entry=>entry.id===id && entry.type==='bulk');
    if(!row)throw Error('This saved Bulk Action is unavailable.');
    bulkBusy=true;
    try {await runBulkPreset(row.config);}finally{bulkBusy=false;render();}
    return;
  }
  if (action === 'favorite-quick') return runFavoriteQuick(id);
  gm();
  if(action==='popout-panel') {
    if(popoutApp){popoutApp.element.ownerDocument.defaultView.focus();return;}
    if(popoutOpening)return;
    popoutOpening=true;
    open=true;document.body.classList.add('mlgm-open');render();
    try {
      popoutApp=await core().ui.openDetachedElement({element:root,title:'Morelord Game Master',id:'ml-game-master-browser',classes:['ml-game-master-browser'],onClose:()=>{popoutApp=null;open=true;document.body.classList.add('mlgm-open');render();}});
      render();return;
    } finally {popoutOpening=false;}
  }
  if(action==='dock-panel')return popoutApp?.close();
  if (action === "open-situations") return game.modules.get(ID).api.openSituations();
  if (action.startsWith("situation-")) return handleSituationAction(action, id, target);
  if (action === "toggle") return toggle();
  if (action === "tab") { tab = id; render(); return; }
  if (action === "send-check") return sendCheck();
  if (action === "cancel-pending-request") {
    const request = validRequest(game.messages.get(id));
    if (!request) return;
    if (await core().ui.confirm({title:"Cancel Request",content:`<p>Cancel the remaining rolls for ${e(requestTitle(request))}?</p><p>Earlier results remain in chat.</p>`,yesLabel:"Cancel Request",noLabel:"Keep Request",danger:true})) await cancelRequest(id);
    return;
  }
  if (action === "open-pending-request" || action === "roll-pending-request") return openPendingRequest(id, action === "roll-pending-request" ? target.dataset.actorId : null);
  if (action === "save-check-preset") return saveCheckPreset();
  if (action === "roll-check-preset") {
    await saving;
    const preset = state.saved.find(entry => entry.id === id && entry.type === "check");
    if (!preset) throw Error("This roll request preset no longer exists.");
    return sendCheck(preset.config);
  }
  if (action === "delete-check-preset") {
    await persist(next => { next.saved = next.saved.filter(entry => entry.id !== id || entry.type !== "check"); });
    render(); return;
  }
  if (action === "quick-request") return sendQuick(id);
  if (action === "bulk-coins") return sendBulkCoins(root.querySelector('[name="bulkCoinAction"]')?.value);
  if (action === "bulk-xp") return sendBulkXp(root.querySelector('[name="bulkXpAction"]')?.value);
  if (action === "bulk-inspiration") return sendBulkInspiration(root.querySelector('[name="bulkInspirationAction"]')?.value === 'clear' ? 'clear' : 'grant');
  if (action === "bulk-tokens") return sendBulkTokens(root.querySelector('[name="bulkTokenScope"]')?.value);
  if (action === "bulk-disposition") return sendSceneTokens("disposition");
  if (action === "bulk-vision") return sendSceneTokens("vision");
  if (action === "bulk-bars") return sendSceneTokens("bars");
  if (action === "bulk-name") return sendSceneTokens("name");
  if (action === "bulk-tokens-help") return form(bulkText('tokens.help'), `<p>${bulkHTML('tokens.copied', {fields: tokenFieldList()})}</p>`, [["close", "Close"]]);
  if (action === "bulk-undo") return sendBulkUndo();
  if (action === "bulk-coins-clear") {
    if (bulkBusy) return;
    for (const input of root.querySelectorAll('[data-mlgm-bulk-coins] input')) input.value = '0';
    await persist(n => { n.last.bulkCoins = readCoins(); });
    return;
  }
  if (action === "bulk-xp-step") {
    const input = root.querySelector('[data-mlgm-bulk-xp] input[name="xp"]');
    if (!input) return;
    if (Number(id) > 0) input.stepUp(); else input.stepDown();
    input.dispatchEvent(new Event('change', {bubbles: true}));
    return;
  }
  if (action === "bulk-coin-step") {
    const [key, direction] = id.split(':');
    const input = root.querySelector(`[data-mlgm-bulk-coins] input[name="${key}"]`);
    if (!input) return;
    if (Number(direction) > 0) input.stepUp(); else input.stepDown();
    input.dispatchEvent(new Event('change', {bubbles:true}));
    return;
  }
  if (action === "settings") return settings();
  if (action === "trigger-edit" || action === "trigger-remove") return;
  if (action === "fate") return sendFate();
  if (action === "unpin-macro") {await game.settings.set(ID,"macros",(get("macros") ?? []).filter(uuid=>uuid !== id));render();return;}
  if (action === "documentation") return core().ui.documentation.open(ID);
  if (action === "scenario") { const s = state.scenarios.find(x => x.id === id); if (s) { await persist(n => { n.last.die = s.die; }); await encounter(s.die, s.name, s.actorIds); } }
  if (action.startsWith("remove-")) { const key = action === "remove-saved" ? "saved" : "scenarios"; await persist(n => { n[key] = n[key].filter(x => x.id !== id); }); }
  if (action === "saved") { const s = state.saved.find(x => x.id === id); if (s) await run(s.type, s.config); }
  if (action === "playlist") return playlistForm();
  if (action === "ambience") return ambienceForm();
  if (action === "set-track-volumes") return setTrackVolumes();
  if (action === "set-ambience-volumes") return setAmbienceVolumes();
  if (action === "stop-all-sound") return stopEverySound();
  if (action === "stop-music" || action === "stop-ambience") for (const p of game.playlists) if (Boolean(p.getFlag(ID,"ambience")) === (action === "stop-ambience")) await stopPlaylist(p);
  if (action === "stop-sound") { const [p,s] = id.split(":"); const playlist=game.playlists.get(p); if(playlist)await stopPlaylist(playlist,s); }
  if (action === "macro") { const m = await fromUuid(id); if (!m?.canExecute) throw new Error("That macro is no longer available."); await m.execute(); notify(`Launched ${m.name}.`); }
  if (action === "trigger-toggle") await persist(n => { const t = n.triggers.find(x => x.id === id); if (t) t.enabled = !t.enabled; });
  render();
}
async function onChange(event) {
  const el = event.target;
  if (el.name === 'enabledTab') {await game.settings.set(ID, 'enabledTabs', {...(get('enabledTabs') ?? {}), [el.value]:el.checked}); return;}
  const quick = el.closest('[data-roll-card]')?.dataset.rollCard;
  if (quick && quick !== 'check') {await persist(next=>{next.last[quick] = quick === 'fate' ? {scope:el.closest('form').querySelector('[name="scope"]').value} : readQuick(quick);}); return;}
  if (el.name === 'bulkCoinAction') { root.querySelector('[data-action=bulk-coins]').textContent = el.value.endsWith('-remove') ? 'Take' : bulkText('coins.apply'); await persist(n => { n.last.bulkCoinAction = el.value; }); return; }
  if (el.name === 'bulkXpAction') { await persist(n => { n.last.bulkXpAction = bulkXpChoice(el.value); }); return; }
  if(el.name==='bulkInspirationScope'||el.name==='bulkInspirationActor'){await persist(n=>{n.last[el.name]=el.value;});render();return;}
  if (el.name === 'bulkInspirationAction') { await persist(n => { n.last.bulkInspiration = el.value === 'clear' ? 'clear' : 'grant'; }); return; }
  if (el.name === 'bulkTokenScope') { await persist(n => { n.last.bulkTokenScope = tokenScopeChoice(el.value); }); return; }
  const sceneTokenField = {bulkDispositionScope: ['disposition', 'scope'], bulkDisposition: ['disposition', 'value'], bulkVisionScope: ['vision', 'scope'], bulkVision: ['vision', 'value'], bulkBarsScope: ['bars', 'scope'], bulkBars: ['bars', 'value'], bulkNameScope: ['name', 'scope'], bulkName: ['name', 'value']}[el.name];
  if (sceneTokenField) {
    const [action, part] = sceneTokenField;
    const value = part === 'scope' ? sceneTokenScopeChoice(el.value) : el.value;
    await persist(n => { n.last.sceneTokens = {...(n.last.sceneTokens ?? {}), [action]: {...(n.last.sceneTokens?.[action] ?? {}), [part]: value}}; });
    return;
  }
  const bulkForm = el.closest('[data-mlgm-bulk-coins]');
  if (bulkForm) {
    if (el.value !== '' && Number(el.value) < 0) el.value = '0';
    if (bulkForm.checkValidity()) await persist(n => { n.last.bulkCoins = readCoins(Object.fromEntries(new FormData(bulkForm))); });
    return;
  }
  const xpForm = el.closest('[data-mlgm-bulk-xp]');
  if (xpForm) {
    if (el.value !== '' && Number(el.value) < 0) el.value = '0';
    if (xpForm.checkValidity()) await persist(n => { n.last.bulkXp = readXp(new FormData(xpForm).get('xp'), {allowZero: true}); });
    return;
  }
  if (el.id === "ml-game-master-track-volume" && el.checkValidity()) {
    gm();
    const percent = Number(el.value);
    await persist(n=>{n.last.allTrackVolume=percent;});return;
  }
  if (el.id === "ml-game-master-ambience-volume" && el.checkValidity()) {
    gm();
    const percent = Number(el.value);
    await persist(n=>{n.last.ambienceVolume=percent;});return;
  }
  if (tab === "party" && el.name === "actorUuids") {
    const ids=[...root.querySelectorAll('[name="actorUuids"]:checked')].map(el=>el.value.split('.').at(-1));
    await persist(n=>{n.partyActorIds=ids;});return;
  }
  if (tab === "settings" && (el.name === "specialty" || el.name === "tray-visible")) {
    if (suppressSpecialtyToggle) { el.checked = !el.checked; return; }
    const group = el.dataset.trayGroup || "rolls";
    if (group === "rolls") {
      const specialty = SPECIALTIES.find(item => item.id === el.value);
      if (specialty) await game.settings.set(ID, specialty.setting, el.checked);
      return;
    }
    const key = {bulk: "bulkHidden", triggers: "triggerHidden", cheat: "cheatHidden"}[group];
    if (!key) return;
    const layout = trayLayout();
    await game.settings.set(ID, "trayLayout", {...layout, [key]: toggledHidden(layout[key], el.value, el.checked)});
    return;
  }
  const card=el.closest('[data-roll-card]');
  if (card?.dataset.rollCard === "check") {
    // The tray stays in place so a field save does not swallow the next click.
    // The second dropdown is the exception: its options belong to the new type.
    if (el.name === "checkType") refreshCheckSelect(card);
    // Visibility follows the select immediately. The tray does not rebuild on
    // this change, and the saved scope is only read again on the next render.
    syncCharacterField(card);
    const draft = readBuilder();
    if (state?.last) state.last.check = draft;
    await persist(n => { n.last.check = draft; });
    return;
  }
  if (card?.dataset.rollCard === "fate") { await persist(n => { n.last.fate = {scope: new FormData(card).get("scope") === "party" ? "party" : "tokens"}; }); return; }
  if (card && ["encounter","search","foraging","death","hoard"].includes(card.dataset.rollCard)) {
    const config = readQuick(card.dataset.rollCard);
    await persist(n => { n.last[card.dataset.rollCard] = config; if (card.dataset.rollCard === "encounter") n.last.die = config.die; });
    return;
  }
  if (el.dataset.sound) {
    if (settingTrackVolumes) return;
    gm();
    await game.playlists.get(el.dataset.playlist)?.sounds.get(el.dataset.sound)?.update({ volume: volumeFromPercent(Math.round(Number(el.value) * 100)) });
  }
}
function volumeFromPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error("Volume must be between 0 and 100.");
  const percent = Math.round(n);
  const exact = foundry.audio.AudioHelper.inputToVolume(percent / 100);
  // PlaylistSound.volume is a core AlphaField. Foundry v14 cleans it on the server
  // with Number#toNearest at the field step, and that step is hundredths: 0.225 is
  // stored as 0.23 and 0.164 is stored as 0.16. A client schema edit never reaches
  // that clean. Choose the hundredth whose slider percent is closest, then the one
  // closest to the curve. Some percents, including 30 and 37, have no hundredth
  // that reads back as themselves.
  const nearest = Number((Math.round(exact * 100) / 100).toFixed(2));
  let chosen = nearest;
  let rank = [Infinity, Infinity, Infinity];
  for (let step = 0; step <= 100; step++) {
    const candidate = Number((step / 100).toFixed(2));
    const read = percentFromVolume(candidate);
    const next = [Math.abs(read - percent), Math.abs(candidate - exact), candidate === nearest ? 0 : 1];
    if (next[0] < rank[0] || (next[0] === rank[0] && (next[1] < rank[1] || (next[1] === rank[1] && next[2] < rank[2])))) {
      chosen = candidate;
      rank = next;
    }
  }
  return chosen;
}
function percentFromVolume(volume) {
  const level = Number(volume);
  if (!Number.isFinite(level)) return 0;
  return Math.round(foundry.audio.AudioHelper.volumeToInput(Math.min(1, Math.max(0, level))) * 100);
}
function migrateSoundVolumes(board) {
  if (!board || board.volumeScale === "foundry") return false;
  const curve = value => foundry.audio.AudioHelper.inputToVolume(Number(value) || 0);
  for (const saved of board.saved ?? []) {
    if (saved.type === "playlist" && saved.config && "volume" in saved.config) saved.config.volume = curve(saved.config.volume);
    if (saved.type === "ambience") for (const file of saved.config?.files ?? []) if ("volume" in file) file.volume = curve(file.volume);
  }
  if (board.last?.playlist && "volume" in board.last.playlist) board.last.playlist.volume = curve(board.last.playlist.volume);
  for (const file of board.last?.ambience?.files ?? []) if ("volume" in file) file.volume = curve(file.volume);
  board.volumeScale = "foundry";
  return true;
}
async function setTrackVolumes() {
  gm();
  const label = `${typeof ID === "string" ? ID : "morelord-game-master"} | Set All Track Volumes`;
  if (settingTrackVolumes) {
    if (typeof console !== "undefined") console.info(label, {ignored: true, reason: "an update is still running"});
    return;
  }
  const field = root.querySelector('#ml-game-master-track-volume');
  if (!field?.reportValidity()) return;
  const percent = Number(field.value);
  const volume = volumeFromPercent(percent);
  settingTrackVolumes = true;
  const control = root.querySelector('[data-action="set-track-volumes"]');
  if (control) { control.disabled = true; control.textContent = "Setting volumes…"; }
  try {
    await persist(n=>{
      n.volumeScale="foundry";
      n.last.allTrackVolume=percent;
      // Playlist buttons reapply their own level on start, so they keep this one.
      if (n.last.playlist) n.last.playlist.volume=volume;
      for (const saved of n.saved ?? []) {
        if (saved.type==="playlist" && saved.config) saved.config.volume=volume;
      }
    });
    const playlists = [...(game.playlists.contents ?? game.playlists)].filter(playlist => playlist?.getFlag?.(ID, "ambience") !== true);
    let count = 0;
    for (const playlist of playlists) {
      const sounds = [...(playlist.sounds?.contents ?? playlist.sounds ?? [])].filter(sound => sound?.id);
      if (!sounds.length) continue;
      await playlist.updateEmbeddedDocuments("PlaylistSound", sounds.map(sound => ({_id: sound.id, volume})), {diff: false});
      count += sounds.length;
    }
    const stored = {};
    let sounds = 0;
    for (const playlist of playlists) {
      for (const sound of [...(playlist.sounds?.contents ?? playlist.sounds ?? [])]) {
        const sourceVolume = sound?._source?.volume;
        const value = Number.isFinite(Number(sourceVolume)) ? Number(sourceVolume) : Number(sound?.volume);
        if (!Number.isFinite(value)) continue;
        const key = Number(value).toFixed(2);
        stored[key] = (stored[key] ?? 0) + 1;
        sounds += 1;
      }
    }
    const passedKey = Number(volume).toFixed(2);
    const record = {percent, passed: volume, playlists: playlists.length, sounds, stored};
    const uniform = sounds === count && (sounds === 0 || (stored[passedKey] === sounds && Object.keys(stored).length === 1));
    if (typeof console !== "undefined") {
      console.info(label, record);
      if (!uniform) console.warn(label, record);
    }
    const summary = Object.entries(stored).map(([gain, total]) => `${gain}×${total}`).join(", ");
    ui.notifications.info(`Set ${count} playlist tracks to ${percent}% (${volume}).${summary ? ` Stored ${summary}.` : ""}`);
  } finally {
    settingTrackVolumes = false;
    render();
  }
}
function audioPlaying(sound) {
  const audio = sound?.sound;
  if (!audio) return false;
  if (typeof audio.playing === "function") return audio.playing() === true;
  return audio.playing === true;
}
function playlistSounds(playlist) {
  return [...(playlist?.sounds?.contents ?? playlist?.sounds ?? [])];
}
function soundDocumentId(sound) {
  return sound?.id ?? sound?._id ?? "";
}
function stopAudioHandle(sound) {
  const audio = sound?.sound;
  try { if (typeof audio?.stop === "function") audio.stop({fade: 0}); }
  catch { /* The document update already ended playback. */ }
  try { if (typeof audio?.howl?.stop === "function") audio.howl.stop(); }
  catch { /* Howler already released this layer. */ }
}
function unwrapPlayingSound(entry) {
  if (!entry) return null;
  if (typeof entry.deref === "function") {
    try { return entry.deref() || null; }
    catch { return null; }
  }
  return entry;
}
function stopSoundObject(sound) {
  if (!sound || typeof sound.stop !== "function") return;
  try { sound.stop({fade: 0}); }
  catch {
    try { sound.stop(); }
    catch { /* This layer was already stopped. */ }
  }
}
function stopManagedSounds(exempt) {
  const audio = game?.audio;
  if (!audio) return;
  for (const bucket of [audio.playing, audio.pending, audio.sounds]) {
    if (!bucket) continue;
    const values = typeof bucket.values === "function" ? bucket.values() : Object.values(bucket);
    for (const entry of values) {
      const handle=unwrapPlayingSound(entry);
      if(!exempt.has(handle))stopSoundObject(handle);
    }
  }
}
// Let Foundry sync fades to all listeners. Restore any temporary track overrides.
async function withMusicFade(playlist, tracks, play) {
  if(playlist.getFlag(ID,'ambience'))return play();
  const overrides=tracks.filter(track=>track.fadeDuration===0).map(track=>({_id:track.id,fade:track.fade??null}));
  if(!overrides.length)return play();
  await playlist.updateEmbeddedDocuments('PlaylistSound',overrides.map(({_id})=>({_id,fade:1000})));
  try {
    await play();
    await new Promise(resolve=>setTimeout(resolve,1000));
  } finally {
    const restore=overrides.filter(({_id})=>playlist.sounds.get(_id)?.fade===1000);
    if(restore.length)await playlist.updateEmbeddedDocuments('PlaylistSound',restore);
  }
}
async function stopPlaylist(playlist,id) {
  const tracks=playlistSounds(playlist).filter(track=>id ? track.id===id : track.playing);
  return withMusicFade(playlist,tracks,()=>id ? playlist.sounds.get(id)?.update({playing:false,pausedTime:null}) : playlist.stopAll());
}
async function stopEverySound() {
  gm();
  const playlists = [...(game.playlists?.contents ?? game.playlists ?? [])];
  const paths = new Set();
  const fading=new Set();
  for (const playlist of playlists) {
    if(playlist.getFlag?.(ID,'ambience'))continue;
    for(const track of playlistSounds(playlist))if(track.playing && track.sound)fading.add(track.sound);
  }
  stopManagedSounds(fading);
  for (const playlist of playlists) {
    const ambience = playlist?.getFlag?.(ID, "ambience") === true;
    const sounds = playlistSounds(playlist);
    if(!ambience && sounds.some(track=>track.playing && Number.isFinite(track.fadeDuration))){
      await stopPlaylist(playlist);
      continue;
    }
    for (const sound of sounds) if (sound?.path) paths.add(String(sound.path));
    // Ambience layers can keep a Howl playing after the document flag is cleared.
    const live = sounds.filter(sound => {
      if (!soundDocumentId(sound)) return false;
      if (ambience) return true;
      return Boolean(sound.playing || sound.pausedTime || audioPlaying(sound));
    });
    if ((playlist?.playing || ambience) && typeof playlist.update === "function") {
      try { await playlist.update({playing: false}, {diff: false}); }
      catch { /* stopAll still runs for this playlist. */ }
    }
    if (live.length && typeof playlist.updateEmbeddedDocuments === "function") {
      try {
        await playlist.updateEmbeddedDocuments("PlaylistSound", live.map(sound => ({
          _id: soundDocumentId(sound), playing: false, pausedTime: null
        })), {diff: false});
      } catch { /* stopAll and the audio handle still run. */ }
    }
    if (typeof playlist.stopAll === "function") {
      try { await playlist.stopAll(); }
      catch { /* Each live sound was already marked stopped. */ }
    }
    for (const sound of sounds) stopAudioHandle(sound);
  }
  const howls = globalThis.Howler?._howls;
  if (howls?.length && paths.size) {
    for (const howl of [...howls]) {
      const sources = [].concat(howl?._src ?? []).map(String);
      if (sources.some(src => paths.has(src) || [...paths].some(path => src.endsWith(path)))) {
        try { howl.stop(); }
        catch { /* This layer was already stopped. */ }
      }
    }
  }
  stopManagedSounds(fading);
  render();
}
async function setAmbienceVolumes() {
  gm();
  const field = root.querySelector("#ml-game-master-ambience-volume");
  if (!field?.reportValidity()) return;
  const percent = Number(field.value);
  const volume = volumeFromPercent(percent);
  await persist(n => { n.last.ambienceVolume = percent; });
  let count = 0;
  for (const playlist of [...(game.playlists.contents ?? game.playlists)]) {
    if (playlist?.getFlag?.(ID, "ambience") !== true) continue;
    const sounds = [...(playlist.sounds?.contents ?? playlist.sounds ?? [])].filter(sound => sound?.playing && sound?.id);
    if (!sounds.length) continue;
    await playlist.updateEmbeddedDocuments("PlaylistSound", sounds.map(sound => ({_id: sound.id, volume})), {diff: false});
    count += sounds.length;
  }
  ui.notifications.info(`Set ${count} playing ambience layers to ${percent}%.`);
  render();
}
async function run(type, config) {
  if (["group", "player", "death"].includes(type)) {
    await createRequest({...config,...(type === "group" ? {actorIds:partyActorIds()} : {}),kind:type === "death" ? "death" : "skill"});
  }
  if (type === "playlist") {
    const p = game.playlists.get(config.playlist);
    if (!p) throw new Error("The saved playlist no longer exists.");
    if (!p.sounds.size) throw new Error("Add tracks to this playlist before starting it.");
    for (const music of game.playlists.filter(m => !m.getFlag(ID,"ambience") && (m.playing || m.sounds.some(s => s.playing || s.pausedTime)))) await stopPlaylist(music);
    await p.update({mode:CONST.PLAYLIST_MODES.SHUFFLE});
    await p.updateEmbeddedDocuments("PlaylistSound", p.sounds.map(s => ({ _id:s.id, volume:config.volume })), {diff:false});
    await withMusicFade(p,playlistSounds(p),()=>p.playAll()); notify(`Playing ${p.name}.`);
  }
  if (type === "ambience") {
    const mix = String(config.name ?? "").trim();
    if (!mix) { ui.notifications.warn("Name your ambience before adding it."); return; }
    let p = game.playlists.find(p => p.getFlag(ID,"ambience"));
    if (!p) p = await Playlist.create({ name:"Morelord · Ambience", mode:CONST.PLAYLIST_MODES.SIMULTANEOUS, flags:{[ID]:{ambience:true}} });
    for (const file of config.files ?? []) {
      const fileName = String(file.path ?? "").split("/").pop();
      let sound = p.sounds.find(s => s.path === file.path);
      if (!sound) [sound] = await p.createEmbeddedDocuments("PlaylistSound", [{ name:fileName, path:file.path, repeat:true, volume:file.volume, flags:{[ID]:{group:mix}} }]);
      await sound.update({ playing:true, repeat:true, volume:file.volume, name:fileName, [`flags.${ID}.group`]:mix });
    }
    notify("Ambience layers started for the table.");
  }
}
async function saveAndRun(type, config) {
  const name = savedName(type,config);
  await persist(n => {
    n.last[type] = config;
    const existing = n.saved.find(s=>s.type === type && savedName(s.type,s.config) === name);
    if (existing) Object.assign(existing,{name,config});
    else n.saved.push({id:foundry.utils.randomID(),type,name,config});
  });
  render();
}
function characterDropdown(actorId) {
  const actors = core().ui.participation.listCharacterActors();
  return label("Player / character",`<select name="actorUuids" data-mlgm-character>${actors.map(a=>option(a.uuid,`${a.name} - ${recipient(a)?.name ?? "GM"}`,game.actors.get(actorId)?.uuid ?? actors[0]?.uuid)).join("")}</select>`);
}
Hooks.on("renderDialogV2", (_app, html) => {
  const dialog = html?.jquery ? html[0] : html;
  for (const field of dialog?.querySelectorAll?.("[data-mlgm-character]") ?? []) core().ui.decorateActorSelect(field);
  bindAmbienceFolderEditor(dialog);
});
function parseDC(value) { if (value === null || String(value).trim() === "") return null; const dc = Number(value); if (!Number.isInteger(dc) || dc < 0) throw new Error("DC must be a non-negative whole number or blank."); return dc; }
function actorChoiceGrid(actorIds, single = false) {
  const selectedUuids = actorIds ? actorIds.map(id => game.actors.get(id)?.uuid).filter(Boolean) : null;
  const choices = core().ui.participation.listCharacterChoices({selectedUuids});
  const singleUuid = choices.find(c => c.checked)?.uuid ?? choices[0]?.uuid;
  return `<div class="ml-actor-choice-grid">${choices.map(c => {
    const actor = game.actors.get(c.uuid.split(".").at(-1)), target = recipient(actor);
    return `<label class="ml-actor-choice"><input type="${single ? "radio" : "checkbox"}" name="actorUuids" value="${e(c.uuid)}" ${(single ? c.uuid === singleUuid : c.checked) ? "checked" : ""}><img src="${e(c.img)}" alt=""><span>${e(c.name)}<br><small>${e(target?.isGM ? `GM · ${target.name} (no active player)` : target?.name ?? "No active GM")}</small></span></label>`;
  }).join("")}</div>`;
}
function partySettings() {
  return `<section class="ml-section gm-party"><p>Characters included in party roll requests and bulk operations.</p><strong class="ml-section-label">Verify characters</strong>${actorChoiceGrid(partyActorIds())}</section>`;
}
function characterChoices(actorIds, single = false) {
  return `<section class="ml-stack" data-gap="3"><strong class="ml-section-label">Verify characters</strong>${actorChoiceGrid(actorIds, single)}</section>`;
}
function selectedActors(data) { return core().ui.participation.selectedCharacterUuids(data).map(uuid => uuid.split(".").at(-1)); }
async function verifyCharacters(actorIds,{single=false,title="Verify characters"}={}) {
  const result = await form(title,characterChoices(actorIds,single),[["run","Confirm & request"]], {validate(data) {
    if (!selectedActors(data).length) return {field: "actorUuids", message: "Select at least one character."};
  }});
  if (!result) return null;
  return selectedActors(result.data);
}
async function encounter(die,name,selected) {
  gm();
  if (!Number.isInteger(die) || die < 2 || die > 1000) throw new Error("Invalid encounter die.");
  const actorIds = await verifyCharacters(selected ?? state.last.encounter?.actorIds,{title:`Encounter Check · 1d${die}`});
  if (!actorIds) return;
  await persist(n => {n.last.encounter = {actorIds};});
  await createRequest({kind:"encounter",die,name,actorIds});
  notify(`Requested blind 1d${die} encounter checks.`);
}
async function playlistForm() {
  const playlists = game.playlists.filter(p => !p.getFlag(ID,"ambience"));
  if (!playlists.length) throw new Error("Create a playlist in Foundry first.");
  const last = state.last.playlist ?? { volume:volumeFromPercent(65) };
  const choices = option("", "Choose a playlist", "") + playlists.map(p => option(p.id, playlistPath(p), "")).join("");
  const result = await form("Add Playlist",label("Playlist",select("playlist",choices)) + label("Volume (%)",input("volume",percentFromVolume(last.volume),'type="number" min="0" max="100" required')) , [["add","Add"]], {validate(data) {
    if (!data.get("playlist")) return {field: "playlist", message: "Choose a playlist."};
    return percentIssue(data.get("volume"));
  }});
  if (!result) return;
  const playlist = result.data.get("playlist");
  const config = {playlist, volume:volumeFromPercent(result.data.get("volume"))};
  await saveAndRun("playlist", config);
  await persist(n => {
    if (n.last.playlist) n.last.playlist = {volume: n.last.playlist.volume, playlist: ""};
  });
  await run("playlist", config);
}
async function ambienceForm() {
  const folders = normalizeAmbienceFolders(get(AMBIENCE_FOLDERS));
  const Picker = foundry.applications.apps.FilePicker.implementation ?? foundry.applications.apps.FilePicker;
  const browse = Picker.browse ?? foundry.applications.apps.FilePicker.browse;
  const {files, errors} = await collectAmbienceFiles(folders, (source, target, options) => browse.call(Picker, source, target, options));
  const playable = presentAmbienceScan({files, errors}, {warn: error => console.warn(`${ID} |`, error), notify});
  if (!playable.length) return;
  const ambiencePercent = Number.isFinite(Number(state.last?.ambienceVolume)) ? Number(state.last.ambienceVolume) : 40;
  const layers = playable.map((file, i) => {
    const fieldId = `ml-game-master-ambience-file-${i}`;
    return `<div class="gm-ambience-layer"><input class="gm-ambience-check" type="checkbox" name="file" id="${fieldId}" value="${i}"><label class="gm-ambience-name" for="${fieldId}">${e(file.path)}</label><button type="button" class="ml-icon-button ml-help-button" data-tooltip="${e(file.path)}" data-tooltip-direction="LEFT" aria-label="${e(file.path)}"><i class="fa-solid fa-circle-question" aria-hidden="true"></i></button><label class="gm-ambience-volume"><span>${e("Volume (%)")}</span>${input(`volume${i}`, ambiencePercent, 'type="number" min="0" max="100" required')}</label></div>`;
  }).join("");
  const result = await form("Add Ambience", `${label("Name", input("name", "", 'id="ml-game-master-ambience-name"'))}<fieldset class="ml-stack"><legend>Layers and volume (%)</legend>${layers}</fieldset>`, [["add", "Add"]], {validate(data) {
    if (!String(data.get("name") ?? "").trim()) return {field: "name", message: "Name your ambience before adding it."};
    const chosen = data.getAll("file");
    if (!chosen.length) return {field: "file", message: "Select at least one sound."};
    for (const index of chosen) {
      const issue = percentIssue(data.get(`volume${index}`), `volume${index}`);
      if (issue) return issue;
    }
  }});
  if (!result) return;
  const selected = result.data.getAll("file").map(i => ({path: playable[Number(i)].path, volume: volumeFromPercent(result.data.get(`volume${i}`))}));
  const name = String(result.data.get("name") ?? "").trim();
  await saveAndRun("ambience", {name, files: selected});
}

export async function requestCheck(config) {
  gm();
  const actorIds = await verifyCharacters(config.actorIds, {single:config.kind === "death", title:config.kind === "death" ? "Death Saving Throw" : "Verify characters"});
  if (!actorIds) return;
  const message = await createRequest({...config,actorIds});
  notify("Check requested. Core routes online players and offline GM fallbacks.");
  render();
  return message;
}
function refreshTray(tabs) {
  if (!open || !root || (tabs && !tabs.includes(tab))) return;
  render();
}
Hooks.on("morelordGameMasterTriggersChanged", () => refreshTray(["triggers"]));
for (const hook of ["updatePlaylist", "updatePlaylistSound"]) Hooks.on(hook, () => { if (settingTrackVolumes) return; refreshTray(["sound", "favorites"]); });
for (const hook of ["createMacro", "updateMacro", "deleteMacro"]) Hooks.on(hook, () => refreshTray(["macros", "favorites"]));
Hooks.on("updateUser", () => refreshTray(["party", "rolls", "bulk"]));
for (const hook of ["createChatMessage", "updateChatMessage", "deleteChatMessage"]) Hooks.on(hook, message => {
  if (message.getFlag(ID, "request") || message.getFlag(ID, "result")) refreshTray(["rolls"]);
});
Hooks.on("updateSetting", setting => {
  if (!game.user.isGM) return;
  if (setting.key === `${ID}.macros` || setting.key === `${ID}.${RUN_ON_LOAD_FOR_EVERYONE}`) refreshTray(["macros", "favorites"]);
  if (setting.key === `${ID}.specialtyOrder` || setting.key === `${ID}.trayLayout`) refreshTray(["settings", "rolls", "bulk", "triggers", "cheat"]);
  if (setting.key === 'dnd5e.primaryParty') refreshTray(['bulk']);
  if (setting.key === `${ID}.${BULK_UNDO}`) syncUndoButton();
  if (setting.key === `${ID}.board`) {
    state = foundry.utils.deepClone(get("board"));
    if (localBoardWrite || trayPointer || JSON.stringify(state) === ownBoardJSON) return;
    ownBoardJSON = "";
    if (open && ["favorites", "situations", "rolls", "sound", "triggers", "party", "settings", "macros", "bulk"].includes(tab)) render();
  }
  if (SPECIALTIES.some(specialty => setting.key === `${ID}.${specialty.setting}`)) refreshTray(["rolls", "settings"]);
});

export async function addTrigger({name,actorId,itemId,tableId,tableUuid,kind="item",id,gameMinutes=10,realMinutes=1}) {
  gm();
  const actor=game.actors.get(actorId),item=actor?.items.get(itemId);
  if ((kind === "item" && !actor) || !["item","sorcerer","volatile","sneak","hunters-mark","ammo-recovery","lucky-find","world-clock","critical-hit","critical-fumble"].includes(kind)) throw new Error("Choose a character and trigger condition.");
  if (kind === "item" && !item) throw new Error("Choose the character's item or feature.");
  const table=kind === "lucky-find" ? luckyFindWorldTable() : ["sneak","hunters-mark","ammo-recovery","world-clock","critical-hit","critical-fumble"].includes(kind) ? null : await fromUuid(tableUuid ?? `RollTable.${tableId}`);
  if (!["sneak","hunters-mark","ammo-recovery","world-clock","critical-hit","critical-fumble"].includes(kind) && !table) throw new Error(kind === "lucky-find" ? "Import the Lucky Finds table into this world first." : "Choose a valid roll-table UUID.");
  if (kind === "world-clock" && id && state.triggers.some(t=>t.kind === kind && t.id !== id)) throw new Error("Edit the existing World Clock trigger instead.");
  const interval=kind === "world-clock" ? clockInterval({gameMinutes,realMinutes}) : {};
  const trigger={macroUuid:triggerMacroUuid(kind),...interval,sourceWorld:game.world?.id,id:id ?? foundry.utils.randomID(),name:name?.trim() || (kind === "critical-hit" ? "Critical Hit" : kind === "critical-fumble" ? "Critical Fumble" : kind === "world-clock" ? "World Clock" : kind === "sneak" ? "Sneak Attack" : kind === "hunters-mark" ? "Hunter's Mark" : kind === "ammo-recovery" ? "Ammunition Recovery" : table.name),actorId:kind === "item" ? actorId : null,itemId:kind === "item" ? itemId : null,tableUuid:table?.uuid,tableId:table?.id,kind,actorName:kind === "item" ? actor.name : null,itemName:item?.name,tableName:table?.name,enabled:false,createdBy:game.user.id};
  await persist(n=>{const existing=n.triggers.find(t=>id ? t.id===id : t.kind===kind && (kind !== "item" || (t.actorId===actorId && t.itemId===itemId && t.tableUuid===trigger.tableUuid)));if(existing){trigger.id=existing.id;trigger.enabled=existing.enabled;Object.assign(existing,trigger);}else n.triggers.push(trigger);});
  render();return trigger;
}
function triggerScope(trigger) {
  if (trigger.kind === "drakkenheim-mutation") return "Any character · Drakkenheim";
  if (["critical-hit","critical-fumble"].includes(trigger.kind)) return "Any character or NPC";
  if (trigger.kind === "ammo-recovery") return "Characters in combat";
  if (trigger.kind === "world-clock") return "World time";
  if (trigger.kind === "lucky-find") return "Combat completed";
  if (trigger.kind === "hunters-mark") return "Any character with Hunter's Mark";
  if (trigger.kind === "sneak") return "Any rogue";
  if (trigger.kind === "volatile") return "Any character";
  if (trigger.kind === "sorcerer") return "Any Wild Magic sorcerer";
  return game.actors.get(trigger.actorId)?.name ?? trigger.actorName;
}
function triggerWhen(trigger) {
  if (trigger.kind === "drakkenheim-mutation") return "A character gains a contamination level";
  if (trigger.kind === "critical-hit") return "An attack roll is a native critical hit";
  if (trigger.kind === "critical-fumble") return "An attack roll is a native critical fumble";
  if (trigger.kind === "ammo-recovery" || trigger.kind === "lucky-find") return "A started combat ends";
  if (trigger.kind === "world-clock") return "Game unpaused and no started combat";
  if (trigger.kind === "volatile") return "A character rolls a spell attack, or completes any spell without an attack";
  if (trigger.kind === "sorcerer") return "A Wild Magic sorcerer rolls a spell attack, or casts a Sorcerer spell without an attack";
  if (trigger.kind === "hunters-mark") return "A character completes attack damage against their marked target";
  if (trigger.kind === "sneak") return "A rogue completes weapon damage for a qualifying Sneak Attack hit";
  return `Uses ${trigger.itemName}`;
}
function triggerThen(trigger) {
  if (trigger.kind === "drakkenheim-mutation") return "Request d6 for each gained level; equal or lower draws Mutations and applies character effects";
  if (["critical-hit","critical-fumble"].includes(trigger.kind)) return "Roll the matching melee, ranged, or magic table publicly in chat";
  if (trigger.kind === "ammo-recovery") return "Return half the ammunition spent, rounded down per character and ammunition stack";
  if (trigger.kind === "world-clock") return `Add ${trigger.gameMinutes ?? 10} game minutes every ${trigger.realMinutes ?? 1} real minutes. Combat adds 6 seconds per round when it ends.`;
  if (trigger.kind === "lucky-find") return "Roll the world Lucky Finds table for the GM, once per combat";
  if (trigger.kind === "hunters-mark") return "Roll Hunter's Mark damage, including critical damage on a natural 20";
  if (trigger.kind === "sneak") return "Roll Sneak Attack damage (once per turn)";
  if (trigger.kind === "volatile") return `Request d4; only a 1 rolls ${trigger.tableName}. No progression.`;
  if (trigger.kind === "sorcerer") return `Request d20; start at 1 or lower to roll ${trigger.tableName}. Increase on a miss; reset after a surge. Tracked separately for each character and trigger.`;
  return `Roll ${trigger.tableName}`;
}
function triggerCards() {
  const triggers = state?.triggers ?? [];
  const byId = new Map(triggers.map(trigger => [trigger.id, trigger]));
  return readLayout("triggers").map(id => byId.get(id)).filter(trigger => trigger && (trigger.kind !== "drakkenheim-mutation" || drakkenheimContentActive())).map(trigger => {
    const status = triggerStatus(trigger.id);
    const running = Boolean(trigger.enabled);
    const name = trigger.name ?? "";
    const scope = triggerScope(trigger) ?? "";
    return `<article class="ml-card gm-trigger-card" data-health-trigger="${e(trigger.id)}"><header class="gm-trigger-header"><strong class="gm-trigger-name" title="${e(name)}">${e(name)}</strong><span class="gm-trigger-scope" title="${e(scope)}">${e(scope)}</span><span class="ml-status gm-trigger-status" data-tone="${running ? "success" : "muted"}" role="img" title="${e(status)}" aria-label="${e(status)}"><i class="fa-solid ${running ? "fa-circle-check" : "fa-circle-pause"}" aria-hidden="true"></i></span><button type="button" class="ml-icon-button gm-row-action" data-action="trigger-toggle" data-id="${e(trigger.id)}" aria-pressed="${running}" title="${running ? "Pause trigger" : "Enable trigger"}" aria-label="${running ? "Pause trigger" : "Enable trigger"}"><i class="fa-solid ${running ? "fa-pause" : "fa-play"}" aria-hidden="true"></i></button></header><dl class="gm-trigger-rule"><div><dt>When</dt><dd>${e(triggerWhen(trigger))}</dd></div><div><dt>Then</dt><dd>${e(triggerThen(trigger))}</dd></div></dl></article>`;
  }).join("");
}

function ambienceFolderRow(folder) {
  const shown = folder.source === "data" ? folder.path : `${folder.source}: ${folder.path}`;
  return `<div class="ml-item-row" data-mlgm-ambience-folder><div class="ml-stack"><span title="${e(`${folder.source}: ${folder.path}`)}">${e(shown)}</span></div><button type="button" class="ml-icon-button" data-mlgm-remove-ambience title="Remove ${e(folder.path)}" aria-label="Remove ${e(folder.path)}"><i class="fa-solid fa-trash" aria-hidden="true"></i></button><input type="hidden" name="ambienceSource" value="${e(folder.source)}"><input type="hidden" name="ambiencePath" value="${e(folder.path)}"></div>`;
}
function ambienceFolderEditor(folders) {
  return `<fieldset class="ml-stack" data-mlgm-ambience-folders><legend>Ambience folders</legend>${folders.map(ambienceFolderRow).join("")}<button type="button" data-mlgm-add-ambience>Add folder</button></fieldset>`;
}
function bindAmbienceFolderEditor(dialog) {
  const fieldset = dialog?.querySelector?.("[data-mlgm-ambience-folders]");
  if (!fieldset || fieldset.dataset.mlgmAmbienceBound) return;
  fieldset.dataset.mlgmAmbienceBound = "1";
  const add = fieldset.querySelector("[data-mlgm-add-ambience]");
  fieldset.addEventListener("click", async event => {
    const remove = event.target.closest?.("[data-mlgm-remove-ambience]");
    if (remove) {
      event.preventDefault();
      event.stopPropagation();
      remove.closest("[data-mlgm-ambience-folder]")?.remove();
      return;
    }
    if (event.target.closest?.("[data-mlgm-add-ambience]") !== add) return;
    event.preventDefault();
    event.stopPropagation();
    try {
      const Picker = foundry.applications.apps.FilePicker.implementation ?? foundry.applications.apps.FilePicker;
      let activePicker;
      const callback = (selected, instance) => {
        const folder = folderFromFilePicker(selected, instance ?? activePicker);
        if (!folder) return;
        const duplicate = [...fieldset.querySelectorAll("[data-mlgm-ambience-folder]")].some(row => row.querySelector('[name="ambienceSource"]').value === folder.source && row.querySelector('[name="ambiencePath"]').value === folder.path);
        if (duplicate) return;
        add.insertAdjacentHTML("beforebegin", ambienceFolderRow(folder));
      };
      // A new row starts at the data root even when other rows already have folders.
      const previousDirectory = Picker.LAST_BROWSED_DIRECTORY;
      Picker.LAST_BROWSED_DIRECTORY = "";
      const picker = new Picker(ambiencePickerOptions({source: "data", path: ""}, callback));
      activePicker = picker;
      try {
        if (picker.browse) {
          try { await picker.browse(""); }
          catch (error) { console.warn(`${ID} |`, error); }
        }
        await picker.render({force: true,...core().ui.hostWindowOptions(root)});
        picker.bringToFront?.();
      } finally {
        Picker.LAST_BROWSED_DIRECTORY = previousDirectory ?? "";
      }
    } catch (error) { fail(error); }
  });
}
async function settings() {
  await ensureAmbienceFolders(game.settings, ID);
  await openDialog({renderOptions:core().ui.hostWindowOptions(root),id: `${ID}-game-master-settings`, title: 'Game Master settings', content: ambienceFolderEditor(normalizeAmbienceFolders(get(AMBIENCE_FOLDERS))), actions: [['ok', 'Save Changes']], modal: false, width: 480,
    submit: async data => {
      const sources = data.getAll('ambienceSource'), paths = data.getAll('ambiencePath');
      await game.settings.set(ID, AMBIENCE_FOLDERS, normalizeAmbienceFolders(sources.map((source, index) => ({source, path: paths[index]}))));
      await game.settings.set(ID, AMBIENCE_MIGRATED, true);
      render();
    }
  });
}

Hooks.on("morelordCoreConfigureSourcesChanged", () => refreshTray(["situations", "favorites"]));
for (const type of ["Scene", "JournalEntry", "JournalEntryPage", "Macro", "Item", "Actor"]) for (const action of ["create", "update", "delete"]) Hooks.on(`${action}${type}`, () => refreshTray(["situations", "favorites"]));
