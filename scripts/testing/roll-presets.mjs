import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {ID} from '../core.mjs';
import {createRequest,isComplete} from '../requests.mjs';

export async function verifyRollPresets({onRendered=async()=>{}}={}) {
  assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
  const board=structuredClone(game.settings.get(ID,'board'));
  const api=game.modules.get(ID).api, wasOpen=document.body.classList.contains('mlgm-open');
  const previousTab=document.querySelector('#mlgm [role="tab"][aria-selected="true"]')?.dataset.id;
  const name='Preset regression '+foundry.utils.randomID();let actor,dialog;
  const wait=async(fn,label)=>{for(let i=0;i<400;i++){if(fn())return;await new Promise(r=>setTimeout(r,50));}throw Error('Timed out: '+label+'; notices='+[...document.querySelectorAll('#notifications .notification')].map(el=>el.textContent).join('|')+'; popout='+document.querySelector('.chat-popout')?.outerHTML.slice(-3000));};
  const click=selector=>{const button=document.querySelector(selector);assert(button,'Control exists: '+selector);button.click();};
  try {
    const players=MorelordCore.users.list().filter(user=>!user.isGM);
    const player=players.find(user=>!user.active)??players[0];
    assert(player,'A non-ignored player account is needed for the fixture.');
    actor=await Actor.create({name,type:'character',ownership:{default:0,[player.id]:3}});
    await game.settings.set(ID,'board',{...board,saved:(board.saved??[]).filter(entry=>entry.type!=='check')});
    api.toggle(true);click('#mlgm-tab-rolls');
    assert(!document.querySelector('[data-ml-game-master-roll-presets]'),'Preset section is absent until a preset exists.');
    const set=(field,value)=>{const input=document.querySelector(`[data-roll-card="check"] [name="${field}"]`);input.value=value;input.dispatchEvent(new Event('change',{bubbles:true}));};
    set('checkType','skill');set('checkId','prc');set('scope','player');set('actorId',actor.id);set('dc','12');
    const blind=document.querySelector('[data-roll-card="check"] [name="blind"]');blind.checked=true;blind.dispatchEvent(new Event('change',{bubbles:true}));
    click('[data-action="save-check-preset"]');
    await wait(()=>document.querySelector('#morelord-game-master-save-roll-request-preset input[name="name"]'),'name prompt');
    dialog=document.getElementById('morelord-game-master-save-roll-request-preset');
    dialog.querySelector('[data-action="save"]').click();
    await new Promise(r=>setTimeout(r,100));
    assert(dialog.isConnected,'Blank name leaves Save open.');
    dialog.querySelector('[name="name"]').value=name;dialog.querySelector('[data-action="save"]').click();
    await wait(()=>game.settings.get(ID,'board').saved.some(entry=>entry.type==='check'&&entry.name===name),'preset save');
    const preset=game.settings.get(ID,'board').saved.find(entry=>entry.type==='check'&&entry.name===name);
    assert(preset.config.scope==='player'&&preset.config.actorId===actor.id&&preset.config.dc===12&&preset.config.blind,'Preset saves the current request configuration.');
    assert(!game.messages.some(message=>message.getFlag(ID,'request')?.actorIds?.includes(actor.id)),'Saving does not send a request.');
    await wait(()=>document.querySelector(`[data-preset-id="${preset.id}"]`),'preset row');
    const section=document.querySelector('[data-ml-game-master-roll-presets]');
    assert(section.previousElementSibling.classList.contains('gm-builder-card'),'Presets appear immediately below the builder.');
    assert(section.querySelector('strong.ml-section-label')?.textContent==='Saved Roll Requests','Saved presets use the Core compact section-label component.');
    const card=section.querySelector('[data-preset-id]');
    assert(card.matches('article.ml-card')&&getComputedStyle(card.parentElement).display==='grid','Saved presets use Core cards in a responsive grid.');
    const summary=card.querySelector('[data-ml-game-master-preset-summary]')?.textContent;
    assert(summary?.includes('Perception skill check')&&summary.includes('DC 12')&&summary.includes('One character: '+name)&&!summary.includes('Blind roll'),'Card helper text describes its saved check, DC, and character without repeating visibility.');
    assert(card.querySelector('header [role="img"]')?.getAttribute('aria-label')==='Blind roll'&&card.querySelector('header .fa-eye-slash'),'Blind visibility is a labeled top-right icon.');
    click('#mlgm-tab-bulk');click('#mlgm-tab-rolls');
    click(`[data-action="roll-check-preset"][data-id="${preset.id}"]`);
    await wait(()=>game.messages.some(message=>message.getFlag(ID,'request')?.actorIds?.includes(actor.id)),'saved request');
    const message=game.messages.find(message=>message.getFlag(ID,'request')?.actorIds?.includes(actor.id));
    const request=message.getFlag(ID,'request');
    assert(request.skill==='prc'&&request.dc===12&&request.blind,'Preset Roll sends its saved check through the existing request flow.');
    await wait(()=>document.querySelector(`[data-pending-request="${message.id}"]`),'pending panel');
    assert(document.querySelector(`[data-pending-request="${message.id}"]`).textContent.includes(name),'Pending panel identifies the outstanding character.');
    click(`[data-action="open-pending-request"][data-id="${message.id}"]`);
    await wait(()=>Object.values(message.apps??{}).some(app=>app.element?.isConnected),'existing chat popout');
    assert(game.messages.filter(m=>m.getFlag(ID,'request')?.actorIds?.includes(actor.id)).length===1,'Open Chat Request creates no new request.');
    let popout=Object.values(message.apps??{}).find(app=>app.element?.isConnected);
    assert(popout.element.textContent.includes(name),'Open Chat Request displays the requested character.');
    await popout.minimize();popout.setPosition({left:innerWidth+100,top:innerHeight+100});
    click(`[data-action="open-pending-request"][data-id="${message.id}"]`);
    await wait(()=>{popout=Object.values(message.apps??{}).find(app=>app.element?.isConnected);if(!popout)return false;const rect=popout.element.getBoundingClientRect();return rect.left>=0&&rect.top>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight&&rect.height>100;},'pending chat restored on-screen');
    const rect=popout.element.getBoundingClientRect(),point=document.elementFromPoint(rect.left+rect.width/2,rect.top+Math.min(60,rect.height/2));
    assert(point&&popout.element.contains(point),'Pending request is visible above the Game Master tray.');
    assert(document.querySelector('[data-ml-game-master-pending] strong.ml-section-label')?.textContent==='Pending Requests','Pending requests use the Core compact section-label component.');
    for(const app of Object.values(message.apps??{}))await app.close();
    const currentBoard=structuredClone(game.settings.get(ID,'board'));
    await game.settings.set(ID,'board',{...currentBoard,saved:[...currentBoard.saved,...['Travel Perception','Fear Save','A longer saved preset name that wraps inside its compact card'].map((name,index)=>({...preset,id:preset.id+'-layout-'+index,name,config:{...preset.config,blind:index%2!==0}}))]});
    await wait(()=>document.querySelectorAll('[data-preset-id]').length===4,'responsive preset cards');
    assert(document.querySelector('[data-preset-id] ~ [data-preset-id] header [aria-label="Public roll"] .fa-eye'),'Public visibility uses an open-eye icon.');
    await onRendered('saved-preset-cards-pending');
    await game.settings.set(ID,'board',currentBoard);
    await wait(()=>document.querySelectorAll('[data-preset-id]').length===1,'restore fixture preset');
    const encounter=await createRequest({kind:'encounter',die:6,actorIds:[actor.id],blind:true});
    await wait(()=>document.querySelector(`[data-action="roll-pending-request"][data-id="${encounter.id}"]`),'pending roll');
    click(`[data-action="roll-pending-request"][data-id="${encounter.id}"]`);
    await wait(()=>isComplete(encounter,actor.id),'GM fallback roll');
    await wait(()=>!document.querySelector(`[data-pending-request="${encounter.id}"]`),'completed request disappears');
    const results=game.messages.filter(m=>m.getFlag(ID,'result')?.requestId===encounter.id);
    assert(results.length===1&&results[0].blind&&results[0].whisper.every(id=>game.users.get(id)?.isGM),'Panel GM roll resolves once and preserves blind visibility.');
    click(`[data-action="delete-check-preset"][data-id="${preset.id}"]`);
    await wait(()=>!document.querySelector('[data-ml-game-master-roll-presets]'),'delete last preset');
    assert(game.messages.get(message.id)&&document.querySelector(`[data-pending-request="${message.id}"]`),'Deleting a preset keeps its already-sent request.');
  } finally {
    if(dialog?.isConnected){const apps=foundry.applications.instances;await [...(apps.values?.()??Object.values(apps))].find(app=>app.element===dialog)?.close();}
    for(const message of [...game.messages]){
      const request=message.getFlag(ID,'request');
      if(request?.actorIds?.includes(actor?.id)){
        for(const app of Object.values(message.apps??{}))await app.close();
        for(const result of [...game.messages].filter(m=>m.getFlag(ID,'result')?.requestId===message.id||m.getFlag(ID,'summary')?.requestId===message.id))await result.delete();
        await message.delete();
      }
    }
    await game.settings.set(ID,'board',board);await actor?.delete();
    if(previousTab)document.querySelector(`#mlgm-tab-${previousTab}`)?.click();api.toggle(wasOpen);
  }
}
