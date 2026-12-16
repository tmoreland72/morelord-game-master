import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSituation, playSceneAssets} from '../scripts/situations.mjs';
import {TAB_LABELS, visibleTabs, favoriteCatalog, initializeFavorites, toggleFavorite} from '../scripts/favorites.mjs';
import {saveBulkPreset} from '../scripts/bulk-presets.mjs';

test('Scenes preserve legacy assets and default macros to manual; only assigned macros may start on Play', () => {
  const legacy = normalizeSituation({id:'existing',name:'Legacy',scene:'Scene.a',macros:['Macro.manual'],gold:10});
  assert.equal(legacy.id,'existing');assert.equal(legacy.combat,false);assert.equal(legacy.encounterId,'');assert.deepEqual(legacy.startOnPlay,[]);
  const row=normalizeSituation({...legacy,combat:true,encounterId:'one',startOnPlay:['Macro.manual','Macro.foreign']});
  assert.deepEqual(row.startOnPlay,['Macro.manual']);assert.equal(row.encounterId,'one');
  assert.equal(normalizeSituation({name:'Deadly encounter',encounterMode:'random',encounterDifficulty:'deadly'}).encounterDifficulty,'deadly');
});

test('Play activates assets, stops prior sound, loads one encounter and prepares a fresh combat with every character/NPC', async () => {
  const calls=[];
  const tokens=[{id:'hero',actor:{id:'a',type:'character'}},{id:'enemy',actor:{id:'b',type:'npc'},hidden:true},{id:'prop',actor:{id:'c',type:'group'}}];
  const scene={id:'s',documentName:'Scene',tokens,activate:async()=>calls.push('activate'),view:async()=>calls.push('view')};
  const journal={documentName:'JournalEntry',sheet:{render:async()=>calls.push('journal')}};
  const macro={documentName:'Macro',canExecute:true,execute:async()=>calls.push('automatic')};
  const sounds={list:()=>[{id:'music'},{id:'ambience'}],stopAll:async()=>calls.push('stop'),play:async(id)=>calls.push(id)};
  const encounters={active:true,api:{prepareSceneEncounter:async({id})=>({id}),openSceneEncounter:async encounter=>calls.push(encounter.id)}};
  globalThis.game={user:{isGM:true},modules:new Map([['morelord-core',{api:{sources:{isUuidAllowed:()=>true}}}],['morelord-game-master',{api:{sounds}}],['morelord-encounters',encounters]])};
  globalThis.fromUuid=async uuid=>({'Scene.s':scene,'JournalEntry.j':journal,'Macro.auto':macro}[uuid]);
  globalThis.Combat={create:async data=>{assert.deepEqual(data,{scene:'s',active:true});calls.push('combat');return{id:'new',createEmbeddedDocuments:async(type,rows)=>{assert.equal(type,'Combatant');assert.deepEqual(rows.map(row=>row.tokenId),['hero','enemy']);},combatants:[{id:'npc',actor:{type:'npc'},initiative:null},{id:'pc',actor:{type:'character'},initiative:null}],rollInitiative:async ids=>{assert.deepEqual(ids,['npc']);calls.push('npc initiative');},startCombat:async()=>calls.push('start')};}};
  globalThis.ui={};
  globalThis.canvas={ready:true,scene};
  try {
    const result=await playSceneAssets({scene:'Scene.s',journals:['JournalEntry.j'],macros:['Macro.auto','Macro.manual'],startOnPlay:['Macro.auto'],music:'music',ambience:'ambience',autoStartCombat:true,combat:true,encounterId:'encounter'});
    assert.equal(result.combatId,'new');assert.deepEqual(calls,['activate','view','stop','journal','music','ambience','combat','encounter','npc initiative','automatic']);
    encounters.active=false;
    const before=calls.length;
    await assert.rejects(()=>playSceneAssets({scene:'Scene.s',journals:[],macros:[],encounterId:'missing'}),/Enable and update/);
    assert.equal(calls.length,before,'Missing integration is rejected before modifying a scene or sounds.');
  } finally {delete globalThis.game;delete globalThis.fromUuid;delete globalThis.Combat;delete globalThis.ui;delete globalThis.canvas;}
});

test('Favorites lead the tabs, preserve protected settings tabs, and categorize saved single-click actions', () => {
  assert.equal(Object.keys(TAB_LABELS)[0],'favorites');assert.equal(TAB_LABELS.situations,'Scenes');
  assert.deepEqual(visibleTabs(Object.fromEntries(Object.keys(TAB_LABELS).map(key=>[key,false]))),['settings','party']);
  const catalog=favoriteCatalog({board:{saved:[{id:'r',type:'check',name:'Roll'},{id:'b',type:'bulk',name:'Bulk'},{id:'s',type:'playlist',config:{}}]},scenes:[{id:'x',name:'Scene'}],macros:['Macro.m'],specialties:[{id:'search',label:'Delerium'}],macroFor:()=>({name:'Macro'}),soundName:()=> 'Music'});
  assert.deepEqual([...new Set(catalog.map(row=>row.category))],['Roll Requests','Scenes','Bulk Actions','Macros','Sound']);
  assert.equal(catalog.find(row=>row.key==='scene:x').action,'situation-play');
  assert(!catalog.some(row=>row.id==='check'),'Build-a-roll is not a favorite action.');
});

test('Favorites are GM-authorized and world-shared; bulk preset updates preserve their identity', async () => {
  let keys=[],handler;
  globalThis.game={user:{isGM:true},users:new Map([['gm',{isGM:true}],['player',{isGM:false}]]),settings:{get:()=>keys,set:async(_id,_key,value)=>{keys=value;}},modules:new Map([['morelord-core',{api:{socket:{createChannel:()=>({on:(_type,run)=>{handler=run;},executeAsGM:(_type,data)=>handler(data,{senderUserId:'gm'})})}}}]])};
  try{initializeFavorites();await toggleFavorite('scene:x');assert.deepEqual(keys,['scene:x']);await assert.rejects(()=>handler({key:'scene:x'},{senderUserId:'player'}),/Only GMs/);await toggleFavorite('scene:x');assert.deepEqual(keys,[]);}finally{delete globalThis.game;}
  const first=saveBulkPreset([],{id:'one',name:'Award XP',config:{kind:'xp',operation:'split',amount:100}});
  const second=saveBulkPreset(first,{id:'two',name:'Award XP',config:{kind:'xp',operation:'split',amount:200}});
  assert.equal(second.length,1);assert.equal(second[0].id,'one');assert.equal(second[0].config.amount,200);
});

test('Scenes roll the saved Drakkenheim location on each Play and stop before changing sound if unavailable', async () => {
  const calls=[];
  const saved=normalizeSituation({name:'City',encounterMode:'drakkenheim',drakkenheimTableId:'sewers'});
  const switched=normalizeSituation({...saved,encounterMode:'random'});
  const row=normalizeSituation({...JSON.parse(JSON.stringify(switched)),encounterMode:'drakkenheim'});
  assert.equal(row.drakkenheimTableId,'sewers');
  const api={
    prepareSceneEncounter:async request=>{
      assert.equal(request.mode,'drakkenheim');
      assert.equal(request.drakkenheimTableId,'sewers');
      return {name:'Sewers'};
    },
    openSceneEncounter:async encounter=>calls.push(encounter.name)
  };
  globalThis.game={user:{isGM:true},modules:new Map([
    ['morelord-encounters',{active:true,api}],
    ['morelord-game-master',{api:{sounds:{stopAll:async()=>calls.push('stop')}}}]
  ])};
  try {
    await playSceneAssets(row);
    await playSceneAssets(row);
    api.prepareSceneEncounter=async()=>{throw Error('Unavailable location');};
    await assert.rejects(playSceneAssets(row),/Unavailable location/);
    assert.deepEqual(calls,['stop','Sewers','stop','Sewers']);
  } finally {delete globalThis.game;}
});
