import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneExportData,parseSceneExport,importScene} from '../scripts/scene-transfer.mjs';
import {mergeFavoriteOrder,favoritesHTML,initializeFavorites,saveFavoriteOrder} from '../scripts/favorites.mjs';
const scene={id:'source',name:'The Ambush',notes:'Prepare before Play',scene:'Scene.map',journals:['JournalEntry.j.JournalEntryPage.p#heading'],macros:['Macro.m'],startOnPlay:['Macro.m'],music:'saved-music',ambience:'saved-ambience',encounterMode:'saved',encounterId:'encounter',autoStartCombat:true,xp:100,coins:{gp:12},itemRewards:[{uuid:'Item.reward',quantity:2}],awards:[{status:'awarded'}]};

test('Scene export/import preserves the plan and references, strips identity/history, and never runs assets',async()=>{
 const data=sceneExportData(scene);const imported=parseSceneExport(JSON.parse(JSON.stringify(data)));
 assert.equal(data.scene.id,undefined);assert.equal(data.scene.awards,undefined);assert.equal(imported.id,'');assert.equal(imported.awards,undefined);
 for(const key of ['name','notes','scene','journals','macros','startOnPlay','music','ambience','encounterMode','encounterId','autoStartCombat','xp','coins'])assert.deepEqual(imported[key],data.scene[key]);
 assert.deepEqual(imported.itemRewards,[{uuid:'Item.reward',quantity:2,actorUuid:''}]);
 assert.equal(scene.awards.length,1);
 assert.equal(parseSceneExport({...data,scene:{...data.scene,id:'existing',awards:[{}],unknown:true}}).id,'');
 assert.throws(()=>parseSceneExport({...data,version:2}),/supported/);
 assert.throws(()=>parseSceneExport({name:'Foundry map'}),/supported/);
 assert.throws(()=>parseSceneExport({...data,scene:{name:'Bad',xp:-1}}),/XP/);
 globalThis.game={user:{isGM:false}};
 await assert.rejects(importScene(data),/GM-only/);
});

test('Favorites display saved order and keep the derived Stop All Sound card last',()=>{
 globalThis.game={settings:{get:()=>[]}};
 const catalog=[{key:'scene:a',name:'A',category:'Scenes',action:'situation-play',id:'a'},{key:'sound:b',name:'B',category:'Sound',action:'saved',id:'b'}];
 const html=favoritesHTML(catalog,['sound:b','scene:missing','scene:a']);
 assert(html.indexOf('data-favorite-key="sound:b"')<html.indexOf('data-favorite-key="scene:a"'));
 assert(html.lastIndexOf('data-action="stop-all-sound"')>html.indexOf('data-favorite-key="scene:a"'));
 assert.match(html,/data-ml-game-master-favorites/);
});

test('Favorites reorder preserves unavailable and concurrently changed entries without adding or deleting favorites',async()=>{
 assert.deepEqual(mergeFavoriteOrder(['quick:a','scene:hidden','sound:b'],['sound:b','quick:a']),['sound:b','scene:hidden','quick:a']);
 assert.deepEqual(mergeFavoriteOrder(['quick:a','sound:new'],['scene:removed','quick:a']),['quick:a','sound:new']);
 assert.throws(()=>mergeFavoriteOrder(['a'],['a','a']),/Invalid/);
 let stored=['quick:a','scene:b'];const handlers=new Map();
 globalThis.game={user:{isGM:true},users:new Map([['gm',{isGM:true}],['player',{isGM:false}]]),settings:{get:()=>stored,set:async(_id,_key,value)=>{stored=value;}},modules:new Map([['morelord-core',{api:{socket:{createChannel:()=>({on:(key,run)=>handlers.set(key,run),executeAsGM:(key,data)=>handlers.get(key)(data,{senderUserId:'gm'})})}}}]])};
 initializeFavorites();await saveFavoriteOrder(['scene:b','quick:a']);assert.deepEqual(stored,['scene:b','quick:a']);
 await assert.rejects(handlers.get('reorder')({keys:['quick:a','scene:b']},{senderUserId:'player'}),/Only GMs/);
 assert.deepEqual(stored,['scene:b','quick:a']);
});
