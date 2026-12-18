import {chromium} from 'file:///E:/Code/morelord-gaming-web/node_modules/playwright/index.mjs';
import {mkdir,mkdtemp,writeFile,readFile} from 'node:fs/promises';
const url='http://127.0.0.1:31400';const status=await(await fetch(url+'/api/status')).json();if(status.world!=='dev1')throw Error('Dev1 required.');
await mkdir('tmp',{recursive:true});await mkdir('tests/in-game-reports',{recursive:true});const stamp=new Date().toISOString().slice(0,10);
const context=await chromium.launchPersistentContext(await mkdtemp('tmp/scene-transfer-'),{headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',viewport:{width:1400,height:1100}});
const page=context.pages()[0];const errors=[];page.on('pageerror',e=>errors.push(e.message));const results=[];
try{
 await page.goto(url+'/join');await page.locator('[name=userId]').selectOption({label:'Chuck'});await page.locator('button[name=join]').click();
 await page.waitForFunction(()=>globalThis.game?.ready&&globalThis.MorelordCore?.socket?.ready&&game.modules.get('morelord-game-master')?.api?.editSituation,null,{timeout:60000});if(await page.evaluate(()=>game.world.id)!=='dev1')throw Error('Dev1 required.');
 const source=await page.evaluate(async()=>{const test=await import('/modules/morelord-game-master/scripts/testing/scene-transfer.mjs');return test.prepareSceneTransferTest();});
 const add=page.locator('[data-action="situation-new"]');const importer=page.locator('[data-action="situation-import"]');
 if(await add.evaluate(node=>node.nextElementSibling?.dataset.action)!=='situation-import')throw Error('Import Scene must be next to New Scene.');
 const downloading=page.waitForEvent('download');
 await page.locator(`[data-action="situation-export"][data-id="${source.id}"]`).click();
 const download=await downloading;await download.saveAs('tmp/scene-transfer-export.json');
 const payload=JSON.parse(await readFile('tmp/scene-transfer-export.json','utf8'));
 await page.evaluate(value=>{sceneTransferFixture.exported=value;},payload);if(!payload||payload.scene.id||payload.scene.awards)throw Error('Export must contain a Scene definition.');
 await importer.click();const dialog=page.locator('#ml-game-master-import-scene');await dialog.waitFor();
 if(!(await dialog.innerText()).includes('All assets assigned to this Scene must also exist'))throw Error('Missing asset warning.');
 await dialog.locator('[name="sceneFile"]').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{broken')});await dialog.locator('[data-action="import"]').click();
 await page.waitForFunction(()=>document.querySelector('#notifications')?.textContent.includes('valid JSON'));
 if(!(await dialog.isVisible()))throw Error('Invalid JSON must leave the import dialog open.');
 await dialog.locator('[name="sceneFile"]').setInputFiles({name:'scene.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});await dialog.locator('[data-action="import"]').click();await dialog.waitFor({state:'hidden'});
 await page.evaluate(async()=>{const test=await import('/modules/morelord-game-master/scripts/testing/scene-transfer.mjs');return test.verifyImportedScene();});results.push({id:'scene-export-import-native-file-dialog',status:'pass'});
 const keys=await page.evaluate(async()=>{const test=await import('/modules/morelord-game-master/scripts/testing/scene-transfer.mjs');return test.prepareFavoriteDrag();});
 const from=page.locator(`[data-favorite-key="${keys[2]}"] .ml-action-card__drag-handle`);const to=page.locator(`[data-favorite-key="${keys[0]}"] .ml-action-card__drag-handle`);
 await from.dragTo(to,{targetPosition:{x:5,y:3}});
 await page.waitForFunction(expected=>JSON.stringify(game.settings.get('morelord-game-master','favorites'))===JSON.stringify(expected),[keys[2],keys[0],keys[1]],{timeout:15000});
 await page.locator('[data-action="tab"][data-id="situations"]').click();await page.locator('[data-action="tab"][data-id="favorites"]').click();
 const shown=await page.locator('[data-ml-game-master-favorites] [data-favorite-key]').evaluateAll(nodes=>nodes.map(node=>node.dataset.favoriteKey));if(JSON.stringify(shown)!==JSON.stringify([keys[2],keys[0],keys[1]]))throw Error('Favorite order did not survive reopening.');
 if(await page.locator('.ml-confirm-dialog').count())throw Error('Dragging must not play a Scene.');results.push({id:'favorites-native-drag-persists-order',status:'pass'});
 await page.screenshot({path:`tests/in-game-reports/${stamp}-scene-transfer-favorites.png`});
}catch(error){results.push({id:'scene-transfer-favorites',status:'fail',reason:error.message});process.exitCode=1;}
finally{
 try{await page.evaluate(async()=>{const test=await import('/modules/morelord-game-master/scripts/testing/scene-transfer.mjs');await test.finishSceneTransferTest();});}catch(error){results.push({id:'cleanup',status:'fail',reason:error.message});process.exitCode=1;}
 await writeFile(`tests/in-game-reports/${stamp}-scene-transfer-favorites.json`,JSON.stringify({results,browserErrors:errors,ok:results.every(row=>row.status==='pass')},null,2));console.log(JSON.stringify({results,browserErrors:errors}));await context.close();
}
