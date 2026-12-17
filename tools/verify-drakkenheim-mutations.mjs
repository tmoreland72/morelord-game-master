import {startBrowser} from '../tests/browser-driver.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const url='http://127.0.0.1:31400';const status=await(await fetch(url+'/api/status')).json();console.log(status);if(status.world!=='dev1')throw Error('Dev1 required');
const browser=await startBrowser();
try{
await browser.command('Page.navigate',{url:url+'/join'});
await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
await browser.evaluate(`if(!globalThis.game?.ready){const select=document.querySelector('[name=userId], [name=username]');const user=[...select.options].find(o=>o.textContent.trim()==='Chuck'&&!o.disabled);if(!user)throw Error('Chuck unavailable');select.value=user.value;document.querySelector('button[name=join]').click();}`);
await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.socket?.ready',60000);
await browser.wait('!!document.querySelector("#mlgm")',60000);
if(await browser.evaluate('game.world.id')!=='dev1')throw Error('Dev1 required');
const report=process.argv.includes('--ui-only')?JSON.parse(await readFile(new URL('../tests/in-game-reports/2026-12-17-drakkenheim-mutations.json',import.meta.url),'utf8')):await browser.evaluate(`await(async()=>{const {runChecks}=await import('/modules/morelord-core/scripts/testing/in-game.js');const {mutationCheck}=await import('/modules/morelord-game-master/scripts/testing/drakkenheim-mutations.mjs');const {mutationAuditCheck}=await import('/modules/morelord-game-master/scripts/testing/drakkenheim-mutation-audit.mjs');const {mutationLossCheck,mutationLightCheck}=await import('/modules/morelord-game-master/scripts/testing/drakkenheim-mutation-loss-light.mjs');return {world:game.world.id,foundry:game.version,system:game.system.version,results:await runChecks([mutationCheck,mutationAuditCheck,mutationLossCheck,mutationLightCheck])};})()`);
if(report.results.every(result=>result.status==='pass')) {
  await browser.command('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await browser.wait('!!document.querySelector("#mlgm")',60000);
  await browser.evaluate(`await(async()=>{for(const app of foundry.applications.instances.values())if(/Performance Setup|Welcome to Hero Mancer/.test(app.title??app.window?.title??''))await app.close();ui.notifications.clear();})()`);
  await browser.evaluate(`game.modules.get('morelord-game-master').api.integrationHealth.open({kind:'trigger',recordId:'drakkenheim-mutation'})`);
  await browser.wait(`!!document.querySelector('[data-health-trigger="drakkenheim-mutation"]')`);
  const output=new URL('../tests/in-game-reports/',import.meta.url);await mkdir(output,{recursive:true});
  for(const width of [1280,700]) {
    await browser.command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    await browser.evaluate(`document.querySelector('[data-health-trigger="drakkenheim-mutation"]').scrollIntoView({block:'center'})`);
    const capture=await browser.command('Page.captureScreenshot',{format:'png'});await writeFile(new URL(`2026-12-17-mutation-trigger-${width}.png`,output),Buffer.from(capture.data,'base64'));
  }
  let fixture;
  try {
    fixture=await browser.evaluate(`await(async()=>{if(game.world.id!=='dev1')throw Error('Dev1 required');const actor=await Actor.create({name:'Mutation UI regression',type:'character',flags:{drakkenheim:{contamination:1}}});const {mutationTable}=await import('/modules/morelord-game-master/scripts/drakkenheim-mutations.mjs');const {createRequest}=await import('/modules/morelord-game-master/scripts/requests.mjs');const table=await mutationTable();const request=await createRequest({kind:'surge',surgeName:'Mutation',mutationLevel:1,actorIds:[actor.id],triggerId:'mutation-ui-regression',tableUuid:table.uuid});game.modules.get('morelord-game-master').api.toggle(false);return {actorId:actor.id,requestId:request.id};})()`);
    await browser.evaluate(`await MorelordCore.ui.openChatMessage(game.messages.get('${fixture.requestId}'));ui.notifications.clear()`);
    await browser.wait(`!!document.querySelector('.chat-popout [data-ml-core-roll]')`);
    await browser.evaluate(`document.querySelector('.chat-popout').scrollIntoView({block:'center'})`);
    const capture=await browser.command('Page.captureScreenshot',{format:'png'});await writeFile(new URL('2026-12-17-mutation-chat-700.png',output),Buffer.from(capture.data,'base64'));
    await browser.evaluate(`document.querySelector('.chat-popout [data-ml-core-roll]').click()`);
    await browser.wait(`game.messages.get('${fixture.requestId}')?.getFlag('morelord-game-master','request')?.completed?.includes('${fixture.actorId}')`,30000);
    await browser.wait(`game.messages.some(message=>message.getFlag('morelord-game-master','result')?.requestId==='${fixture.requestId}'&&message.getFlag('morelord-game-master','surge')?.resolved)`,30000);
    report.results=report.results.filter(result=>result.id!=='game-master.mutation-rendered-chat-roll');
    report.results.push({id:'game-master.mutation-rendered-chat-roll',status:'pass'});
  } finally {
    if(fixture)await browser.evaluate(`await(async()=>{const actor=game.actors.get('${fixture.actorId}');for(const message of game.messages.filter(message=>message.id==='${fixture.requestId}'||message.speaker?.actor===actor?.id))await message.delete();await actor?.update({'flags.drakkenheim.contamination':0});const {refreshMutationEffects}=await import('/modules/morelord-game-master/scripts/drakkenheim-mutations.mjs');if(actor){const end=Date.now()+10000;while(actor.effects.some(effect=>effect.getFlag('morelord-game-master','mutation'))||actor.items.some(item=>item.getFlag('morelord-game-master','mutation'))){if(Date.now()>end)throw Error('UI fixture cleanup timeout');await new Promise(resolve=>setTimeout(resolve,50));}await actor.delete();}})()`);
  }
}
report.errors=browser.errors;await mkdir(new URL('../tests/in-game-reports/',import.meta.url),{recursive:true});await writeFile(new URL('../tests/in-game-reports/2026-12-17-drakkenheim-mutations.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(report.results.some(result=>result.status!=='pass'))process.exitCode=1;
}finally{await browser.close();}
