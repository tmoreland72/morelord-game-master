import {chromium} from 'file:///E:/Code/morelord-gaming-web/node_modules/playwright/index.mjs';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
const url=process.env.FOUNDRY_TEST_URL||'http://127.0.0.1:31400';
if((await(await fetch(`${url}/api/status`)).json()).world!=='dev1')throw Error('Dev1 required.');
await mkdir('tmp',{recursive:true});await mkdir('tests/in-game-reports',{recursive:true});
const profile=await mkdtemp('tmp/scenes-browser-');
const context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',viewport:{width:1400,height:1100}});
const errors=[];
const date=new Date().toLocaleDateString('en-CA',{timeZone:'America/Chicago'});
try{
  const page=context.pages()[0];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${url}/join`);await page.locator('[name=userId]').selectOption({label:'Chuck'});await page.locator('button[name=join]').click();
  await page.waitForFunction(()=>globalThis.game?.ready&&document.querySelector('#mlgm')&&game.modules.get('morelord-game-master')?.api?.sounds?.stopAll&&game.modules.get('morelord-encounters')?.api?.prepareSceneEncounter,null,{timeout:60000});
  await page.locator('#mlgm > .gm-handle').click();
  await page.evaluate(async()=>{await game.audio.unlock;game.modules.get('morelord-game-master').api.toggle(false);});
  await page.exposeFunction('saveScenesCapture',async(id,label)=>{const target=(await Promise.all(context.pages().filter(candidate=>!candidate.isClosed()).map(async candidate=>({candidate,count:await candidate.locator(`#${id}`).count()})))).find(entry=>entry.count)?.candidate??page;await target.locator(`#${id}`).screenshot({path:`tests/in-game-reports/${date}-scenes-${label}.png`});});
  await page.exposeFunction('clickScenesCardNative',async key=>{const card=page.locator('[data-favorite-key]').filter({has:page.locator(`[data-action="macro"][data-id="${key.slice(6)}"]`)});await card.click({position:{x:8,y:8}});});
  await page.exposeFunction('resizeDetached',async(width,height)=>{const popup=context.pages().find(candidate=>candidate!==page&&!candidate.isClosed());await popup.setViewportSize({width,height});await popup.waitForTimeout(150);});
  await page.exposeFunction('verifyDetachedWheel',async()=>{
    const popup=context.pages().find(candidate=>candidate!==page&&!candidate.isClosed());if(!popup)throw Error('Detached browser did not open.');
    await popup.setViewportSize({width:1000,height:550});
    const scroll=popup.locator('#mlgm-tray > .ml-page-body');
    await scroll.evaluate(element=>{element.scrollTop=0;});
    await scroll.hover();await popup.mouse.wheel(0,500);await popup.waitForTimeout(300);
    return scroll.evaluate(element=>element.scrollTop>0);
  });
  await page.evaluate(()=>{globalThis.clickScenesCard=key=>globalThis.clickScenesCardNative(key);});
  await page.evaluate(()=>{globalThis.captureScenes=(element,label)=>globalThis.saveScenesCapture(element.id,label);});
  const report=await page.evaluate(async()=>{
    if(game.world.id!=='dev1')throw Error('Dev1 required');
    const {runChecks}=await import('/modules/morelord-core/scripts/testing/in-game.js');
    const {scenesFavoritesCheck}=await import('/modules/morelord-game-master/scripts/testing/scenes-favorites.mjs');
    const {browserPopoutCheck}=await import('/modules/morelord-game-master/scripts/testing/browser-popout.mjs');
    const results=await runChecks([scenesFavoritesCheck,browserPopoutCheck]);
    return{world:game.world.id,foundry:game.version,system:game.system.version,results,ok:results.every(row=>row.status==='pass')};
  });
  report.browserErrors=errors;
  report.ok &&= errors.length===0;
  await writeFile(`tests/in-game-reports/${date}-scenes-favorites.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));if(!report.ok)process.exitCode=1;
}finally{await context.close();}
