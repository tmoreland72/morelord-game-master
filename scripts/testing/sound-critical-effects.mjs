import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {ID} from '../core.mjs';
import {renderCriticalActions} from '../critical-effects.mjs';

async function until(read,reason){
  for(let i=0;i<150;i++){
    const match=read();
    if(match)return match;
    await new Promise(resolve=>setTimeout(resolve,40));
  }
  throw Error(reason);
}

export const soundEffectsChecks=[{id:'game-master.apply-critical-effect',async run(){
  assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
  const actor=await Actor.create({type:'npc',name:'Critical effect fixture '+foundry.utils.randomID()});
  const root=document.createElement('div');
  root.className='ml-window';
  root.innerHTML='<section class="ml-chat-card ml-stack"></section>';
  document.body.append(root);
  let token;
  try{
    const scene=canvas.scene;
    assert(scene && canvas.ready,'An active Dev1 canvas is required.');
    const data=await actor.getTokenDocument({actorLink:true,hidden:true,x:scene.dimensions.sceneX,y:scene.dimensions.sceneY},{parent:scene});
    [token]=await scene.createEmbeddedDocuments('Token',[data.toObject()]);
    const spriteCount=()=>token.object?.effects?.children.filter(child=>child instanceof PIXI.Sprite).length;
    await until(()=>token.object?.effects?.renderable,'Missing rendered fixture token.');
    const baseline=spriteCount();
    const str=actor.system.abilities.str.value;
    const card={name:'Strained',row:10,attackType:'melee',actor:{actorUuid:actor.uuid},text:'Strength reduction'};
    renderCriticalActions({id:actor.id,author:game.user,getFlag:(_,key)=>key==='criticalCard'?card:{kind:'critical-fumble'}},root);
    root.querySelector('[data-strain]').value='2';
    root.querySelector('button').click();
    const dialog=await until(()=>[...document.querySelectorAll('.ml-confirm-dialog')].find(node=>node.textContent.includes(actor.name)),'Missing effect confirmation.');
    dialog.querySelector('[data-action="yes"]').click();
    const effect=await until(()=>actor.effects.find(effect=>effect.getFlag(ID,'criticalEffect')),'Missing Strained effect.');
    assert(effect.isTemporary && effect.duration.expiry==='combatEnd' && effect.isExpiryTrackable,'Strained stays temporary with native combat expiry.');
    assert(effect.showIcon===CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS && actor.temporaryEffects.includes(effect),'Strained must be visible on tokens.');
    assert(actor.system.abilities.str.value===str-2,'Strained reduces Strength.');
    await until(()=>spriteCount()===baseline+1,'Timed effect icon must appear on the token.');
    await effect.delete();
    await until(()=>spriteCount()===baseline,'Timed effect icon must clear.');
    assert(actor.system.abilities.str.value===str,'Removing Strained restores Strength.');
    root.querySelector('[data-critical-actions]').remove();
    const next={...card,name:'Sweaty Palms',attackType:'ranged',row:4,text:'Next attack at Disadvantage'};
    renderCriticalActions({id:actor.id,author:game.user,getFlag:(_,key)=>key==='criticalCard'?next:{kind:'critical-fumble'}},root);
    root.querySelector('button').click();
    const confirm=await until(()=>[...document.querySelectorAll('.ml-confirm-dialog')].find(node=>node.textContent.includes(next.name)),'Missing next attack confirmation.');
    confirm.querySelector('[data-action="yes"]').click();
    const manual=await until(()=>actor.effects.find(effect=>effect.name===next.name),'Missing next attack effect.');
    assert(manual.isTemporary && actor.temporaryEffects.includes(manual) && manual.showIcon===CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS,'Next attack effect must appear as temporary with a token icon.');
    assert(manual.img.endsWith('/downgrade.svg') && !manual.isExpiryTrackable,'Manual expiry stays available for the next attack.');
    await until(()=>spriteCount()===baseline+1,'Next attack effect icon must appear on the token.');
    await manual.delete();
    await until(()=>spriteCount()===baseline,'Next attack effect icon must clear.');
  }finally{root.remove();try{await token?.delete();}finally{await actor.delete();}}
}},{id:'game-master.sound-fades-paths-favorites',async run(){
  assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
  const api=game.modules.get(ID).api;
  const board=structuredClone(game.settings.get(ID,'board')),keys=game.settings.get(ID,'favorites');
  const key=foundry.utils.randomID(),mix=key+'mix';
  let folder,playlist,listener;
  try{
    folder=await Folder.create({type:'Playlist',name:'Fixture '+key});
    playlist=await Playlist.create({name:'Fixture playlist',folder:folder.id,sounds:[{name:'Silent test',volume:0,fade:0,path:'sounds/drums.wav',repeat:true}]});
    const track=playlist.sounds.contents[0];
    await game.settings.set(ID,'board',{...board,saved:[...board.saved,{id:key,type:'playlist',config:{playlist:playlist.id,volume:0}},{id:mix,type:'ambience',config:{name:'Test layers',files:[{path:'wind/a.ogg'},{path:'rain/a.ogg'}]}}]});
    await game.settings.set(ID,'favorites',[...keys,'sound:'+key,'sound:'+mix]);
    api.toggle(true);
    const root=document.querySelector('#mlgm');
    for(const tab of ['favorites','sound']){
      root.querySelector('#mlgm-tab-'+tab).click();
      const find=id=>root.querySelector(tab==='sound'?'[data-sound-preset="'+id+'"]':'[data-favorite-key="sound:'+id+'"]');
      const music=await until(()=>find(key),'Missing playlist card in '+tab);
      assert(music.dataset.tooltip===folder.name+' / '+playlist.name,'Playlist tooltip has full path.');
      assert(find(mix).dataset.tooltip.includes('wind/a.ogg')&&find(mix).dataset.tooltip.includes('rain/a.ogg'),'All layer paths visible.');
      assert(root.querySelectorAll('[data-action="stop-all-sound"]').length===1,'One stop-all control on '+tab);
      assert(music.getBoundingClientRect().width>0,'Card has a rendered width.');
    }
    assert(!game.playlists.some(p=>p.playing||p.sounds.some(s=>s.playing||s.pausedTime)),'Playback test requires idle playlists.');
    const fades=[];
    listener=Hooks.on('updatePlaylistSound',sound=>{if(sound.parent.id===playlist.id)fades.push(sound.fade);});
    for(const fade of [0, null, 350]){
      await track.update({fade});
      const baseline=track.fade, effective=track.fadeDuration;
      fades.length=0;
      await api.sounds.play(key,'music');
      assert(track.playing && track.fade===baseline && (effective>0 ? !fades.includes(1000) : fades.includes(1000)),'Fade on play '+JSON.stringify({playing:track.playing,fade:track.fade,baseline,fades,effective}));
      fades.length=0;
      const button=await until(()=>root.querySelector('[data-action="stop-sound"][data-id="'+playlist.id+':'+track.id+'"]'),'Missing track stop.');
      button.click();
      await until(()=>!track.playing&&track.fade===baseline,'Stopped track must restore original fade.');
      assert(effective>0 ? !fades.includes(1000) : fades.includes(1000),'Fade on stop '+JSON.stringify({baseline,fades,effective}));
    }
  }finally{
    if(listener)Hooks.off('updatePlaylistSound',listener);
    await game.settings.set(ID,'favorites',keys);
    await game.settings.set(ID,'board',board);
    await playlist?.delete();await folder?.delete();
  }
}}];
