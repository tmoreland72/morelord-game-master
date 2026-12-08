import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {situationList, runSituationAction, situationCoins} from '../situations.mjs';
import {SituationsApp} from '../situations-app.mjs';
export const situationsCheck = {id: 'game-master.situations', async run() {
  assert(game.world.id === 'dev1' && game.user.isGM, 'Dev1 GM required.');
  let actor, item, macro, row, app, party, member, scene, journal, rewardWeapon;
  const api = game.modules.get('morelord-game-master').api;
  const channel = MorelordCore.socket.createChannel('morelord-game-master.situations');
  const changeSituation = (action,row,extra={}) => channel.executeAsUser('change',{action,id:row?.id,expected:row?.id ? JSON.stringify(row) : '',value:row,...extra},game.user.id);
  const presetIds = [foundry.utils.randomID(), foundry.utils.randomID()];
  const board = structuredClone(game.settings.get('morelord-game-master','board'));
  board.saved.push({id:presetIds[0],type:'playlist',config:{playlist:'regression-only'}},{id:presetIds[1],type:'ambience',config:{name:'Regression ambience',files:[]}});
  await game.settings.set('morelord-game-master','board',board);
  try {
    scene=await Scene.create({name:'Situation regression Scene',thumb:'icons/svg/mystery-man.svg'});
    journal=await JournalEntry.create({name:'Situation regression Journal'});
    actor = await Actor.create({name: 'Situation regression character', type: 'character'});
    item = await Item.create({name: 'Situation regression reward', type: 'loot'});
    macro = await Macro.create({name: 'Situation regression macro', type: 'script', command: 'globalThis.__mlSituationRegression = (globalThis.__mlSituationRegression ?? 0) + 1;'});
    row = await changeSituation('save', {name: 'Situation regression', notes: 'GM notes', music:presetIds[0], ambience:presetIds[1], items: [item.uuid], macros: [macro.uuid], gold: 1.25, xp: 10});
    assert(situationList().some(entry => entry.id === row.id), 'Situation persists in world settings.');
    assert(!globalThis.__mlSituationRegression, 'Saving runs no macro.');
    await runSituationAction(row, 'macro', macro.uuid);
    assert(globalThis.__mlSituationRegression === 1, 'Explicit macro action executes once.');
    const before = MorelordCore.currency.getCurrencyCopper(actor), xp = Number(actor.system.details.xp.value ?? 0);
    row = await changeSituation('award', row, {actorUuid: actor.uuid});
    assert(MorelordCore.currency.getCurrencyCopper(actor) === before + 125, 'Fractional gold is delivered exactly.');
    assert(actor.system.details.xp.value === xp + 10 && actor.items.some(entry => entry.name === item.name), 'Items and XP are delivered.');
    let duplicate = false; try {await changeSituation('award', row, {actorUuid: actor.uuid});} catch {duplicate = true;} assert(duplicate, 'A second award is blocked.');
    api.openSituations(row.id);
    const card = document.querySelector(`[data-situation-id="${row.id}"]`);
    assert(card && card.querySelector('[data-action="situation-award"]').disabled, 'Saved list and award status render on the tray.');
    assert(!card.querySelector('summary .ml-section-heading')&&card.querySelector('summary .ml-section-label')?.textContent===row.name,'Saved cards keep a compact name without the redundant section heading.');
    const rewards=card.querySelector('[data-situation-rewards]'),heading=rewards.querySelector('.ml-section-heading');
    assert(heading?.textContent.trim()==='Rewards'&&getComputedStyle(heading).borderBottomStyle!=='none','Rewards has a dividing line.');
    const controls=rewards.querySelector('.ml-field-action-row'),select=controls.querySelector('select'),award=controls.querySelector('button');
    assert(award.getBoundingClientRect().left>=select.getBoundingClientRect().right,'Award Rewards sits beside the recipient dropdown.');
    assert(Math.abs(award.getBoundingClientRect().bottom-select.getBoundingClientRect().bottom)<=2,'The dropdown and Award Rewards button align at the bottom.');

    assert(!document.querySelector('#ml-game-master-situations'), 'Opening the list opens no form.');
    app = new SituationsApp(); app.original = row; app.draft = {...structuredClone(row), coins: situationCoins(row), gold: 0}; await app.render({force: true});
    assert(app.element.querySelectorAll('.ml-collapsible-section > summary .ml-section-heading').length===4,'Editor sections retain the standard Core heading.');
    assert(['pp','gp','ep','sp','cp','xp'].every(key => app.element.querySelector(`[name="${key}"][type="number"]`)), 'All reward number fields render.');
    const amounts = [...app.element.querySelectorAll('.ml-game-master-situation-rewards input')];
    assert(new Set(amounts.map(input=>Math.round(input.getBoundingClientRect().top))).size===1,'Coins and XP share one row.');
    const wideWidth = app.position.width;
    app.setPosition({width:400});
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const amountGrid = app.element.querySelector('.ml-game-master-situation-rewards');
    assert(amountGrid.scrollWidth <= amountGrid.clientWidth + 1, 'All six reward fields fit without horizontal scrolling at 400px.');
    assert(new Set(amounts.map(input=>Math.round(input.getBoundingClientRect().top))).size > 1, 'Reward fields wrap into rows in a narrow editor.');
    app.setPosition({width:wideWidth});
    const xpInput=app.element.querySelector('[name="xp"]');
    app.element.querySelector('[aria-label="Increase XP"]').click();
    assert(Number(xpInput.value)===row.xp+1,'Core numeric stepper increments XP.');
    app.element.querySelector('[aria-label="Decrease XP"]').click();
    assert(!app.element.querySelector('[name="rewardRecipient"]'), 'The editor contains preparation fields only.');
    for (const kind of ['music','ambience']) {
      const saved = new Set(api.sounds.list(kind).map(sound => sound.id));
      assert([...app.element.querySelector(`[name="${kind}"]`).options].every(option => !option.value || saved.has(option.value)), 'Sound choices come only from the Sound tab.');
    }
    assert(app.element.querySelectorAll('.ml-collapsible-section').length===4,'The form uses Core collapsible section components.');
    const drop = async (label, document) => {
      const transfer=new DataTransfer();transfer.setData('text/plain',JSON.stringify(document.toDragData()));
      const rendered=new Promise((resolve,reject)=>{const hook=Hooks.once('renderSituationsApp',resolve);setTimeout(()=>{Hooks.off('renderSituationsApp',hook);reject(Error('Dropped document did not rerender the form.'));},3000);});
      app.element.querySelector(`[aria-label="${label}"]`).dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));
      await rendered;
    };
    await drop('Drop a Scene here',scene);
    await drop('Drop Journal Entries here',journal);
    await drop('Drop Macros here',macro);
    await drop('Drop Macros here',macro);
    assert(app.draft.scene===scene.uuid && app.draft.journals.includes(journal.uuid),'Scene and Journal drops populate the draft.');
    assert(app.draft.macros.filter(uuid=>uuid===macro.uuid).length===1,'Repeated Macro drops are deduplicated.');
    assert(globalThis.__mlSituationRegression===1,'Dropping a Macro never executes it.');
    for(const key of ['scene','journals','macros']) {
      const reference=app.element.querySelector(`[data-situation-reference="${key}"]`);
      assert(reference?.dataset.layout==='dropzone','Assigned references use the shared card component.');
      assert(reference.querySelector('.ml-document-reference-close'),'Every assigned reference has a top-right close control.');
      reference.scrollIntoView({block:'center'});await new Promise(resolve=>requestAnimationFrame(resolve));
      const close=reference.querySelector('.ml-document-reference-close'),closeRect=close.getBoundingClientRect();
      assert(close.contains(document.elementFromPoint(closeRect.left+closeRect.width/2,closeRect.top+closeRect.height/2)),'The top-right close control receives clicks.');
      assert(Math.abs(reference.getBoundingClientRect().height-84)<=2,'Assigned references keep the drop-card height.');

      if(key==='scene')assert(reference.querySelector('.ml-document-reference-thumbnail')?.getAttribute('src')===scene.thumb,'Scene uses its thumbnail as a background.');
      if(key==='journals')assert(reference.querySelector('i.fa-book-open'),'Journal uses the basic journal icon.');
      if(key==='macros')assert(reference.querySelector('.ml-document-reference-icon')?.getAttribute('src')===macro.img,'Macro uses its own icon.');
      if(key!=='scene')assert(reference.compareDocumentPosition(app.element.querySelector(`[aria-label="Drop ${key==='journals'?'Journal Entries':'Macros'} here"]`)) & Node.DOCUMENT_POSITION_FOLLOWING,'The add-more drop area follows saved references.');
    }
    const sceneButton=app.element.querySelector('[data-situation-reference="scene"] .ml-document-reference-button');
    sceneButton.scrollIntoView({block:'center'});await new Promise(resolve=>requestAnimationFrame(resolve));
    const bounds=sceneButton.getBoundingClientRect();
    sceneButton.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:bounds.left+10,clientY:bounds.top+10,view:window}));
    for(let attempt=0;attempt<100&&!document.querySelector('#context-menu .context-item');attempt++)await new Promise(resolve=>setTimeout(resolve,20));
    const remove=[...document.querySelectorAll('#context-menu .context-item')].find(entry=>entry.textContent.trim()==='Remove');
    assert(remove,'Right-click opens a Remove option.');remove.click();
    for(let attempt=0;attempt<100&&app.element.querySelector('[data-situation-reference="scene"]');attempt++)await new Promise(resolve=>setTimeout(resolve,20));
    assert(!app.draft.scene&&game.scenes.has(scene.id),'Remove clears only the assigned reference.');
    await drop('Drop a Scene here',scene);
    for(const [key,label,document] of [['journals','Drop Journal Entries here',journal],['macros','Drop Macros here',macro]]){
      app.element.querySelector(`[data-situation-reference="${key}"] .ml-document-reference-close`).click();
      for(let attempt=0;attempt<100&&app.element.querySelector(`[data-situation-reference="${key}"]`);attempt++)await new Promise(resolve=>setTimeout(resolve,20));
      assert(!app.draft[key].includes(document.uuid),'The close control removes only the reference.');await drop(label,document);
    }
    app.capture(); row=await changeSituation('save',{...app.draft,id:row.id},{expected:JSON.stringify(row)});
    assert(row.scene===scene.uuid && row.journals.includes(journal.uuid),'Dropped references persist after saving.');
    api.openSituations(row.id);
    const tabs=[...document.querySelectorAll('#mlgm [role="tab"]')].map(tab=>tab.dataset.id);
    assert(tabs[0]==='rolls'&&tabs[1]==='situations','Situations follows Roll Requests.');
    const actions=document.querySelector(`[data-situation-id="${row.id}"] [data-situation-asset-actions]`);
    assert(getComputedStyle(actions).flexWrap==='wrap'&&['normal','flex-start','start'].includes(getComputedStyle(actions).justifyContent),'Core cluster left-aligns and wraps asset actions.');
    const icons={scene:'fa-map',music:'fa-music',ambience:'fa-volume-high',journal:'fa-book-open',macro:'fa-code'};
    for(const [kind,icon] of Object.entries(icons))assert(actions.querySelector(`[data-kind="${kind}"] i.${icon}`),`The ${kind} action has its distinct icon.`);
    const probe=document.createElement('div');probe.className='ml-window';
    const clone=actions.cloneNode(true);clone.style.width='320px';probe.append(clone);document.body.append(probe);
    try{const positions=[...clone.querySelectorAll('button')].map(button=>Math.round(button.getBoundingClientRect().top));assert(new Set(positions).size>1,'Asset actions wrap into multiple lines at narrow widths.');}finally{probe.remove();}

    const button=app.element.querySelector('[data-field="items"]');button.closest('details').open=true;button.click();
    let picker;
    for(let attempt=0;attempt<100;attempt++) {
      picker=[...foundry.applications.instances.values()].find(candidate=>candidate.id==='ml-core-reward-item-picker'&&candidate.rendered);
      if(picker)break;await new Promise(resolve=>setTimeout(resolve,20));
    }
    try {
      assert(picker?.element.querySelector('.ml-marketplace-buy-layout'),'Reward Items share Marketplace Buy catalog UI from Core.');
      for(let attempt=0;attempt<300&&picker.loading;attempt++)await new Promise(resolve=>setTimeout(resolve,30));
      assert(!picker.loading,'Allowed item compendiums finish loading.');
      const layout=picker.element.querySelector('.ml-marketplace-buy-layout');
      assert(getComputedStyle(layout).display==='grid','The catalog uses the shared three-column Buy layout.');
      const results=picker.element.querySelector('.ml-marketplace-buy-results');
      assert(results.getBoundingClientRect().width<layout.getBoundingClientRect().width,'The result table stays inside its assigned column.');

      for(const width of [1280,600,400]){picker.setPosition({width});await new Promise(resolve=>requestAnimationFrame(resolve));const content=picker.element.querySelector('.window-content');assert(content.scrollWidth<=content.clientWidth+1,`Reward catalog fits ${width}px without window overflow.`);}
      picker.setPosition({width:1280});
      await new Promise(resolve=>requestAnimationFrame(resolve));
      const firstAction=picker.element.querySelector('[data-action="addReward"]'),tableBounds=picker.element.querySelector('.ml-marketplace-table-container').getBoundingClientRect();
      assert(firstAction.getBoundingClientRect().right<=tableBounds.right+1,'Add Reward is visible in the results column.');


      rewardWeapon=picker.catalog.find(entry=>entry.packId&&entry.typeKey==='weapon'&&entry.rarityKey==='mundane');
      const armor=picker.catalog.find(entry=>entry.packId&&entry.typeKey==='equipment'&&entry.rarityKey==='mundane'&&['light','medium','heavy','shield'].includes(entry.subtypeKey));
      assert(rewardWeapon&&armor,'Mundane weapons and armor are available directly from allowed compendiums.');
      assert(!picker.element.querySelector('[data-action="buyItem"], [data-action="checkoutCart"]'),'Reward browsing has no purchasing actions.');
      picker.filters.search=rewardWeapon.name;await picker.refresh();
      const add=picker.element.querySelector(`[data-action="addReward"][data-uuid="${rewardWeapon.uuid}"]`);
      assert(add&&!add.disabled,'Matching item offers Add Reward.');add.click();
      for(let attempt=0;attempt<100&&!picker.element.querySelector(`[data-action="removeReward"][data-uuid="${rewardWeapon.uuid}"]`);attempt++)await new Promise(resolve=>setTimeout(resolve,20));
      assert(picker.selected.has(rewardWeapon.uuid),'Add Reward selects the compendium reference.');
      const count=game.items.size;picker.element.querySelector('[data-action="confirmRewards"]').click();
      for(let attempt=0;attempt<100&&picker.rendered;attempt++)await new Promise(resolve=>setTimeout(resolve,20));
      assert(app.draft.items.includes(rewardWeapon.uuid)&&game.items.size===count,'Confirm Rewards adds the reference without importing or purchasing.');
    } finally {await picker?.close();}
    const play = api.sounds.play, calls=[];
    try {
      api.sounds.play=(id,kind)=>calls.push({id,kind});
      await runSituationAction(row,'music',presetIds[0]); await runSituationAction(row,'ambience',presetIds[1]);
      assert(calls.length===2 && calls[0].id===presetIds[0] && calls[1].kind==='ambience','Assigned actions dispatch saved Sound presets.');
    } finally {api.sounds.play=play;}
    const tray = document.querySelector('#mlgm-tray').closest('#mlgm-root, .ml-game-master, aside');
    await new Promise(resolve => requestAnimationFrame(resolve));
    assert(Number(getComputedStyle(app.element).zIndex) > Number(getComputedStyle(tray).zIndex), `Editor stacks above the tray (${getComputedStyle(app.element).zIndex}/${getComputedStyle(tray).zIndex}; ${app.element.className}; tooltip=${getComputedStyle(document.documentElement).getPropertyValue('--z-index-tooltip')}).`);
    member = await Actor.create({name: 'Situation regression member', type:'character'});
    party = await Actor.create({name:'Situation regression Party',type:'group',system:{members:[{actor:actor.id},{actor:member.id}]}});
    const bundle = await changeSituation('save',{name:'Party reward regression',coins:{pp:1,gp:2,ep:3,sp:4,cp:5},xp:11,items:[item.uuid,rewardWeapon.uuid]});
    try {
      const currency = MorelordCore.currency.getCurrencyCopper(party);
      const totalXp = actor.system.details.xp.value + member.system.details.xp.value;
      const granted = await changeSituation('award',bundle,{actorUuid:party.uuid});
      assert(MorelordCore.currency.getCurrencyCopper(party) === currency + 1395,'All denominations go to the Party inventory.');
      assert(actor.system.details.xp.value + member.system.details.xp.value === totalXp + 11,'Party XP splits without losing remainder.');
      assert(party.items.some(entry=>entry.name===item.name),'Reward Items go into the Party inventory.');
      assert(party.items.some(entry=>entry.name===rewardWeapon.name),'Compendium weapons are granted directly to Party inventory.');
      assert(granted.awards[0].actorUuid === party.uuid,'Award records the Party recipient.');
    } finally {await changeSituation('delete',situationList().find(entry=>entry.id===bundle.id));}
    assert(app.element.querySelector('.ml-form-footer'), 'Core footer renders.');
    return {persistence: true, deliberateMacro: true, rewards: true, duplicateProtection: true};
  } finally {
    const latestBoard = structuredClone(game.settings.get('morelord-game-master','board')); latestBoard.saved = latestBoard.saved.filter(entry=>!presetIds.includes(entry.id)); await game.settings.set('morelord-game-master','board',latestBoard);
    await app?.close(); await party?.delete(); await member?.delete(); if (row) await changeSituation('delete', situationList().find(entry => entry.id === row.id));
    await scene?.delete(); await journal?.delete(); await macro?.delete(); await item?.delete(); await actor?.delete(); delete globalThis.__mlSituationRegression;
  }
}};
