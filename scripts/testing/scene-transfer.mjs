import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {situationList,changeSituation} from '../situations.mjs';
import {sceneExportData} from '../scene-transfer.mjs';
import {ID} from '../core.mjs';

export async function prepareSceneTransferTest(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const originalFavorites=structuredClone(game.settings.get(ID,'favorites'));
 const originalWindows=new Set(foundry.applications.instances.keys());
 const fixture={originalFavorites,originalWindows,scenes:[],exported:null};
 globalThis.sceneTransferFixture=fixture;
 const name=`Scene transfer ${foundry.utils.randomID()}`;
 const source=await changeSituation('save',{name,notes:'Portable plan',scene:'Scene.unavailable',journals:['JournalEntry.unavailable.JournalEntryPage.page#heading'],macros:['Macro.unavailable'],startOnPlay:['Macro.unavailable'],music:'unavailable-sound',ambience:'unavailable-ambience',encounterMode:'random',encounterDifficulty:'hard',encounterType:'boss',xp:25,coins:{gp:7},itemRewards:[{uuid:'Item.unavailable',quantity:2}]});
 fixture.scenes.push(source);
 game.modules.get(ID).api.toggle(true);
 document.querySelector('#mlgm [data-action="tab"][data-id="situations"]').click();
 return {id:source.id,name};
}
export async function finishSceneTransferTest(){
 const fixture=globalThis.sceneTransferFixture;if(!fixture)return;
 for(const app of [...foundry.applications.instances.values()])if(!fixture.originalWindows.has(app.id)&&app.id==='ml-game-master-import-scene')await app.close();
 await game.settings.set(ID,'favorites',fixture.originalFavorites);
 for(const row of situationList().filter(row=>fixture.scenes.some(own=>own.id===row.id)||row.name===fixture.scenes[0]?.name))await changeSituation('delete',row);
 delete globalThis.sceneTransferFixture;
}
export function verifyImportedScene(){
 const fixture=globalThis.sceneTransferFixture;
 const rows=situationList().filter(row=>row.name===fixture.scenes[0].name);
 assert(rows.length===2&&rows[0].id!==rows[1].id,'Import creates a distinct Scene without replacing its source.');
 const imported=rows.find(row=>row.id!==fixture.scenes[0].id);fixture.scenes.push(imported);
 assert(JSON.stringify(sceneExportData(imported))===JSON.stringify(fixture.exported),'The imported Scene must retain every plan field and asset reference.');
 assert(!imported.awards.length,'Import must start with no award history.');
 return imported.id;
}
export async function prepareFavoriteDrag(){
 const fixture=globalThis.sceneTransferFixture;
 const third=await changeSituation('save',{name:'Favorite drag fixture '+foundry.utils.randomID()});fixture.scenes.push(third);
 const keys=fixture.scenes.map(row=>'scene:'+row.id);
 await game.settings.set(ID,'favorites',keys);
 document.querySelector('#mlgm [data-action="tab"][data-id="favorites"]').click();
 return keys;
}
