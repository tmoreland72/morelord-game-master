import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
const waitFor=async test=>{for(let attempt=0;attempt<150;attempt++){if(test())return;await new Promise(resolve=>setTimeout(resolve,30));}throw Error('Detached panel did not reach its expected state.');};
function assertHeaderIcons(root,detached=false){
 const actions=root.querySelector('.ml-hero > .ml-actions'),buttons=[...actions.querySelectorAll('button')];
 assert(buttons.length===2&&buttons[0].dataset.action==='documentation'&&buttons[1].dataset.action===(detached?'dock-panel':'popout-panel'),'Documentation is first and dock/undock is on the outside right.');
 assert(buttons.every(button=>button.classList.contains('ml-icon-button')&&!button.textContent.trim()&&button.getAttribute('aria-label')&&button.title),'Header actions use labeled Core icon buttons.');
 assert(buttons[0].querySelector('.fa-book-open'),'Documentation uses the standard book icon.');
 assert(buttons[1].querySelector(detached?'.fa-arrow-down-to-square':'.fa-arrow-up-right-from-square'),'Dock and undock use Foundry standard icons.');
 const rect=buttons[1].getBoundingClientRect(),before=buttons[0].getBoundingClientRect();assert(rect.left>=before.right,'Dock/undock stays at the far right of the header.');
}
export const browserPopoutCheck={id:'game-master.browser-popout',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const api=game.modules.get('morelord-game-master').api;
 let win,chatMessage,chatApp;
 try{
  api.toggle(true);assertHeaderIcons(document.getElementById('mlgm'));document.querySelector('#mlgm [data-action="tab"][data-id="sound"]').click();
  const beforeVolume=document.getElementById('ml-game-master-track-volume').value;document.getElementById('ml-game-master-track-volume').value='37';
  await api.popOut();win=[...foundry.applications.detached.windows.values()].find(entry=>entry.window.id.startsWith('ml-game-master-browser-')&&!entry.window.closed)?.window;
  assert(win&&!win.closed,'The entire panel opens in a native detached browser window.');
  assert(!document.getElementById('mlgm')&&win.document.getElementById('mlgm'),'The main Foundry Scene is free of the Game Master tray.');
  await win.document.fonts.ready;
  const root=win.document.getElementById('mlgm');assertHeaderIcons(root,true);
  assert(root.querySelector('[name="allTrackVolume"]').value==='37','Detaching preserves in-panel input values.');
  assert(root.querySelectorAll('[role="tab"]').length===9,'All Game Master tabs remain available.');
  const bounds=root.getBoundingClientRect();assert(bounds.width>win.innerWidth*.9,'The panel fills the detached window.');
  root.querySelector('[data-action="tab"][data-id="sound"]').click();
  root.querySelector('[data-action="playlist"]').click();
  await waitFor(()=>win.document.getElementById('morelord-game-master-add-playlist')?.matches(':modal'));
  const dialog=[...foundry.applications.instances.values()].find(app=>app.id==='morelord-game-master-add-playlist');await dialog.close();
  assert(!win.closed,'Closing a child dialog preserves the detached panel.');
  chatMessage=await ChatMessage.create({content:'Detached Game Master regression card',whisper:[game.user.id]});
  chatApp=await MorelordCore.ui.openChatMessage(chatMessage,MorelordCore.ui.hostWindowOptions(root));
  assert(chatApp.element.ownerDocument===win.document,'Pending chat request cards can remain in the detached browser.');await chatApp.close();await chatMessage.delete();chatMessage=null;

  await api.editSituation();
  await waitFor(()=>win.document.querySelector('#ml-game-master-situations .ml-form-footer'));
  const editor=[...foundry.applications.instances.values()].find(app=>app.id==='ml-game-master-situations');
  editor.element.querySelector('[data-field="items"]').closest('details').open=true;editor.element.querySelector('[data-field="items"]').click();
  await waitFor(()=>win.document.querySelector('#ml-core-reward-item-picker .ml-marketplace-buy-layout'));
  const picker=[...foundry.applications.instances.values()].find(app=>app.id==='ml-core-reward-item-picker');await picker.close();await editor.close();
  assert(!win.closed,'Situation editing stays in the detached browser.');
  root.querySelector('[data-action="dock-panel"]').click();
  await waitFor(()=>document.getElementById('mlgm')&&win.closed);
  assert(document.getElementById('ml-game-master-track-volume').value==='37','Docking preserves in-panel input values.');document.getElementById('ml-game-master-track-volume').value=beforeVolume;
  assertHeaderIcons(document.getElementById('mlgm'));
  assert(document.querySelector('#mlgm [data-action="popout-panel"]'),'Dock in Foundry restores the original panel and its controls.');
  return {nativeBrowser:true,allTabs:true,childDialogs:true,dock:true};
 }finally{
  await chatApp?.close();await chatMessage?.delete();
  if(win&&!win.closed)win.close();
  await waitFor(()=>!!document.getElementById('mlgm'));api.toggle(false);
 }
}};

export const browserCloseCheck={id:'game-master.browser-close-restore',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const api=game.modules.get('morelord-game-master').api;
 api.toggle(true);await api.popOut();
 const win=[...foundry.applications.detached.windows.values()].find(entry=>entry.window.id.startsWith('ml-game-master-browser-')&&!entry.window.closed)?.window;
 assert(win&&!win.closed,'A fresh user action opens the detached window.');win.close();
 await waitFor(()=>!!document.getElementById('mlgm'));api.toggle(false);
 return {browserCloseRestores:true};
}};
