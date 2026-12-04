import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {ID} from '../core.mjs';
import {rollRequest,validRequest} from '../requests.mjs';

export async function verifySelectedTokenRequests() {
  assert(game.world.id==='dev1'&&game.user.isGM&&canvas.scene,'Dev1 GM with an active scene required.');
  const board=structuredClone(game.settings.get(ID,'board'));
  const api=game.modules.get(ID).api,wasOpen=document.body.classList.contains('mlgm-open');
  const previousTab=document.querySelector('#mlgm [role="tab"][aria-selected="true"]')?.dataset.id;
  const selected=canvas.tokens.controlled.map(token=>token.id),actors=[],tokens=[];
  const name='Selected token regression '+foundry.utils.randomID();let dialog;
  const wait=async(fn,label)=>{for(let i=0;i<300;i++){if(fn())return;await new Promise(r=>setTimeout(r,50));}throw Error('Timed out: '+label);};
  const requests=()=>game.messages.filter(message=>message.getFlag(ID,'request')?.actorIds?.some(id=>actors.some(actor=>actor.id===id)));
  try {
    for(const type of ['character','npc'])actors.push(await Actor.create({name:name+' '+type,type,ownership:{default:0}}));
    assert(actors.every(actor=>!MorelordCore.ui.participation.listCharacterActors().some(member=>member.id===actor.id)),'Both fixture actors are outside the party.');
    tokens.push(...await canvas.scene.createEmbeddedDocuments('Token',actors.map((actor,index)=>({name:actor.name,actorId:actor.id,actorLink:true,hidden:true,x:index*canvas.grid.size,y:0}))));
    await wait(()=>tokens.every(token=>canvas.tokens.get(token.id)),'fixture tokens draw');
    canvas.tokens.releaseAll();for(const token of tokens)canvas.tokens.get(token.id).control({releaseOthers:false});
    await game.settings.set(ID,'board',{...board,partyActorIds:[],last:{...board.last,check:{checkType:'skill',checkId:'prc',scope:'party',dc:12,blind:true}}});
    api.toggle(true);document.querySelector('#mlgm-tab-rolls').click();
    let scope=document.querySelector('[data-roll-card="check"] [name="scope"]');scope.value='party';scope.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-action="send-check"]').disabled,'Empty Party starts disabled.');
    scope=document.querySelector('[data-roll-card="check"] [name="scope"]');scope.value='tokens';scope.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-action="send-check"]').disabled,'Switching to Selected tokens enables Send without a party.');
    document.querySelector('[data-action="send-check"]').click();
    await wait(()=>requests().length===1,'non-party token request');
    const originalRequest=requests()[0],request=originalRequest.getFlag(ID,'request');
    assert(actors.every(actor=>request.actorIds.includes(actor.id))&&request.actorIds.length===2,'The request includes both non-party character and NPC.');
    assert(request.scope==='tokens'&&request.blind,'Token scope and blind visibility are retained.');
    document.querySelector('[data-action="save-check-preset"]').click();
    await wait(()=>document.getElementById('morelord-game-master-save-roll-request-preset'),'preset dialog');
    dialog=document.getElementById('morelord-game-master-save-roll-request-preset');dialog.querySelector('[name="name"]').value=name;dialog.querySelector('[data-action="save"]').click();
    await wait(()=>game.settings.get(ID,'board').saved.some(entry=>entry.name===name),'preset saved');
    const preset=game.settings.get(ID,'board').saved.find(entry=>entry.name===name);
    canvas.tokens.releaseAll();canvas.tokens.get(tokens[1].id).control({releaseOthers:true});
    await wait(()=>canvas.tokens.controlled.length===1&&canvas.tokens.controlled[0].actor?.id===actors[1].id,'NPC-only selection');
    await wait(()=>document.querySelector(`[data-action="roll-check-preset"][data-id="${preset.id}"]`),'preset button');
    document.querySelector(`[data-action="roll-check-preset"][data-id="${preset.id}"]`).click();
    await wait(()=>requests().length===2,'preset uses new token selection');
    assert(requests().some(message=>{const ids=message.getFlag(ID,'request').actorIds;return ids.length===1&&ids[0]===actors[1].id;}),'Saved token preset targets the currently selected NPC without party membership: '+JSON.stringify({scope:preset.config.scope,expected:actors[1].id,controlled:canvas.tokens.controlled.map(token=>token.actor?.id),requests:requests().map(message=>message.getFlag(ID,'request').actorIds)}));
    await rollRequest(originalRequest.id,actors[0].id);
    const result=game.messages.find(message=>message.getFlag(ID,'result')?.requestId===originalRequest.id);
    assert(result,'The first selected character rolled before cancellation.');
    const panel=document.querySelector('[data-ml-game-master-pending]');
    assert(panel===panel.parentElement.lastElementChild,'Pending Requests is at the very bottom of Roll Requests.');
    const cancel=()=>document.querySelector(`[data-action="cancel-pending-request"][data-id="${originalRequest.id}"]`).click();
    cancel();await wait(()=>document.querySelector('.ml-confirm-dialog [data-action="no"]'),'cancel confirmation');
    document.querySelector('.ml-confirm-dialog [data-action="no"]').click();
    await wait(()=>!document.querySelector('.ml-confirm-dialog'),'keep request');
    assert(validRequest(originalRequest),'Keep Request preserves outstanding rolls.');
    cancel();await wait(()=>document.querySelector('.ml-confirm-dialog [data-action="yes"]'),'confirm cancellation');
    document.querySelector('.ml-confirm-dialog [data-action="yes"]').click();
    await wait(()=>originalRequest.getFlag(ID,'request').cancelled,'request cancelled');
    await wait(()=>!document.querySelector(`[data-pending-request="${originalRequest.id}"]`),'cancelled request removed from panel');
    assert(validRequest(originalRequest)===null&&originalRequest.content.includes('Cancelled'),'Original chat card records cancellation.');
    assert(Object.values(originalRequest.getFlag('morelord-core','rollRequest').entries).every(entry=>entry.completed),'Original Core roll controls are retired.');
    let rejected=false;try{await rollRequest(originalRequest.id,actors[1].id);}catch{rejected=true;}
    assert(rejected,'A late roll cannot resolve after cancellation.');
    assert(game.messages.get(result.id)===result&&result.blind,'Existing blind results are retained.');
  } finally {
    if(dialog?.isConnected){const apps=foundry.applications.instances;await [...(apps.values?.()??Object.values(apps))].find(app=>app.element===dialog)?.close();}
    for(const message of requests()){
      for(const result of [...game.messages].filter(result=>result.getFlag(ID,'result')?.requestId===message.id||result.getFlag(ID,'summary')?.requestId===message.id))await result.delete();
      await message.delete();
    }
    canvas.tokens.releaseAll();
    if(tokens.length)await canvas.scene.deleteEmbeddedDocuments('Token',tokens.map(token=>token.id));
    for(const actor of actors)await actor.delete();
    for(const id of selected)canvas.tokens.get(id)?.control({releaseOthers:false});
    await game.settings.set(ID,'board',board);
    if(previousTab)document.querySelector(`#mlgm-tab-${previousTab}`)?.click();api.toggle(wasOpen);
  }
}
