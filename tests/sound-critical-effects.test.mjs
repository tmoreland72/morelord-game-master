import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {favoritesHTML} from '../scripts/favorites.mjs';
import {createCriticalEffect,temporaryCriticalEffect,criticalActions,initializeCriticalEffects,prepareCriticalAttack,renderCriticalActions} from '../scripts/critical-effects.mjs';
import {CRITICAL_TABLES} from '../scripts/trigger-catalog.mjs';

const source=readFileSync(new URL('../scripts/main.mjs',import.meta.url),'utf8');
test('full paths disambiguate playlists and mixes, with one derived stop action',()=>{
  const playlist={name:'Road',folder:{name:'Rain',folder:{name:'Travel'}}};
  const context=vm.createContext({game:{playlists:new Map([['p',playlist]])}});
  vm.runInContext(source.slice(source.indexOf('function playlistPath('),source.indexOf('function saved(type)')),context);
  assert.equal(context.soundPath({type:'playlist',config:{playlist:'p'}}),'Travel / Rain / Road');
  const path=context.soundPath({type:'ambience',config:{files:[{path:'forest/a.ogg'},{path:'city/a.ogg'}]}});
  assert.equal(path,'forest/a.ogg\ncity/a.ogg');
  globalThis.game={settings:{get:()=>[]}};
  const catalog=['one','two'].map(id=>({key:'sound:'+id,category:'Sound',id,name:id,path,action:'saved'}));
  for(const keys of [[],['sound:gone'],['sound:one'],['sound:one','sound:two']]){
    const html=favoritesHTML(catalog,keys);
    const visible=keys.includes('sound:one');
    assert.equal(html.match(/data-action="stop-all-sound"/g)?.length??0,visible?1:0);
    if(visible)assert.ok(html.includes(path));
  }
});

test('music fades default to one second and restore original values even after errors',async()=>{
  const context=vm.createContext({ID:'test',setTimeout:fn=>fn()});
  vm.runInContext(source.slice(source.indexOf('function playlistSounds('),source.indexOf('async function stopEverySound')),context);
  const tracks=[{id:'one',fadeDuration:0,fade:null},{id:'two',fadeDuration:1800,fade:1800}];
  const sounds=new Map(tracks.map(s=>[s.id,s]));
  const playlist={sounds,getFlag:()=>false,updateEmbeddedDocuments:async(type,updates)=>{
    for(const update of updates)sounds.get(update._id).fade=update.fade;
  }};
  for(const fail of [false,true]){
    const task=context.withMusicFade(playlist,tracks,async()=>{
      assert.deepEqual(tracks.map(t=>t.fade),[1000,1800]);
      if(fail)throw Error('cancelled');
    });
    if(fail)await assert.rejects(task,/cancelled/);else await task;
    assert.deepEqual(tracks.map(t=>t.fade),[null,1800]);
  }
});

test('published tables retain all rows and both physical hits start with maximum damage',()=>{
  for(const [kind,types] of Object.entries(CRITICAL_TABLES))for(const [attackType,id] of Object.entries(types)){
    const table=JSON.parse(readFileSync(new URL('../pack-source/roll-tables/'+id+'.json',import.meta.url)));
    assert.equal(table.results.length,10);
    for(const [i,result] of table.results.entries()){
      assert.deepEqual(result.range,[i+1,i+1]);
      if(!i&&attackType!=='magic'&&kind==='critical-hit'){
        assert.equal(result.name,'Devastating');
        assert.match(result.description,/Maximum damage applies/);
      }
      for(const action of criticalActions(kind,{attackType,row:i+1}))assert.ok(['attacker','target'].includes(action.role));
    }
  }
});

test('critical effects scope attacks to the opponent, expire only on a completed roll and leave sheet AC alone',async()=>{
  const hooks={};
  globalThis.Hooks={on:(name,fn)=>{hooks[name]=fn;}};
  initializeCriticalEffects();
  let deleted=0;
  const effect=rule=>({active:true,getFlag:()=>rule,isOwner:true,delete:async()=>deleted++});
  const actor={uuid:'attacker',effects:[effect({mode:'advantage',once:true,opponent:'victim'})]};
  const victim={uuid:'victim',effects:[effect({breach:true,opponent:actor.uuid})]};
  globalThis.fromUuidSync=uuid=>uuid==='victim'?victim:null;
  const config={subject:{actor},rolls:[{options:{}}]};
  const target={actor:'other',ac:17};
  const message={data:{system:{targets:[target]}}};
  prepareCriticalAttack(config,{},message);
  assert.equal(config.advantage,undefined);
  assert.equal(target.ac,17);
  target.actor='victim';
  prepareCriticalAttack(config,{},message);
  assert.equal(config.advantage,true);
  assert.equal(target.ac,8);
  assert.equal(config.rolls[0].options.target,8);
  const rolls=[{}];
  hooks['dnd5e.postAttackRollConfiguration'](rolls,config);
  await hooks['dnd5e.rollAttackV2']([]);
  assert.equal(deleted,0);
  await hooks['dnd5e.rollAttackV2'](rolls);
  await hooks['dnd5e.rollAttackV2'](rolls);
  assert.equal(deleted,1);
});

test('only a GM sees controls, and Cripple applies a native Prone effect to the target once',async()=>{
  let button,created=[];
  const victim={name:'Victim',uuid:'Actor.v',effects:[],statuses:new Set(),async createEmbeddedDocuments(type,[data]){
    assert.equal(type,'ActiveEffect');created.push(data);
    this.effects.push({active:true,getFlag:()=>data.flags['morelord-game-master'].criticalEffect});return this.effects;
  }};
  globalThis.game={user:{isGM:false,targets:new Set([{actor:victim}])}};
  globalThis.fromUuid=async()=>({name:'Attacker'});
  globalThis.MorelordCore={ui:{confirm:async()=>true,hostWindowOptions:()=>({})}};
  globalThis.CONST={ACTIVE_EFFECT_SHOW_ICON:{ALWAYS:2}};
  globalThis.CONFIG={ActiveEffect:{documentClass:{fromStatusEffect:async status=>({toObject:()=>({name:'Prone',statuses:[status]})})}}};
  globalThis.ui={notifications:{info(){},error(){}}};
  globalThis.document={createElement:()=>({dataset:{},addEventListener(_,fn){this.click=fn;},append(child){button=child;}})};
  const card={actor:{actorUuid:'Actor.a'},row:8,attackType:'ranged',name:'Cripple',text:'Prone'};
  const message={id:'one',uuid:'ChatMessage.one',author:{isGM:true},getFlag:(_,key)=>key==='criticalCard'?card:{kind:'critical-hit'}};
  const html={querySelector:()=>({querySelector:()=>null,append(){}})};
  renderCriticalActions(message,html);
  assert.equal(button,undefined);
  game.user.isGM=true;
  renderCriticalActions(message,html);
  for(let i=0;i<2;i++){button.click({stopPropagation(){}});await new Promise(resolve=>setImmediate(resolve));}
  assert.equal(created.length,1);
  assert.deepEqual(created[0].statuses,['prone']);
});

test('critical indicators preserve expiry on timed effects and expose manual effects as temporary',()=>{
  globalThis.CONST={ACTIVE_EFFECT_SHOW_ICON:{ALWAYS:2}};
  for(const duration of [undefined,{expiry:'turnStart'},{expiry:'combatEnd'},{value:60}]){
    const data=temporaryCriticalEffect({duration,flags:{dnd5e:{other:true},module:{id:'fixture'}}});
    assert.equal(data.flags.dnd5e.isTemporary,!duration);
    assert.equal(data.showIcon,2);
    assert.equal(data.duration,duration);
    assert.equal(data.flags.dnd5e.other,true);
    assert.equal(data.flags.module.id,'fixture');
  }
});

test('Collide keeps its advantage through the unarmed counter and ignores other targets',async()=>{
  const hooks={};
  globalThis.Hooks={on:(name,fn)=>{hooks[name]=fn;}};
  initializeCriticalEffects();
  const [rule]=criticalActions('critical-fumble',{attackType:'melee',row:8});
  assert.equal(rule.role,'target');
  rule.opponent='Actor.attacker';
  let deleted=0;
  const effect={isOwner:true,active:true,getFlag:()=>rule,delete:async()=>deleted++,
    update:async data=>{rule.counterPending=data['flags.morelord-game-master.criticalEffect.counterPending'];}};
  globalThis.fromUuidSync=uuid=>({uuid});
  async function attack(classification,target=rule.opponent){
    const config={subject:{actor:{effects:[effect]},attack:{type:{classification}}}};
    const rolls=[{}];
    prepareCriticalAttack(config,{}, {data:{system:{targets:[{actor:target}]}}});
    hooks['dnd5e.postAttackRollConfiguration'](rolls,config);
    await hooks['dnd5e.rollAttackV2'](rolls);
    return config.advantage;
  }
  assert.equal(await attack('unarmed'),undefined);
  assert.equal(rule.counterPending,false);
  assert.equal(await attack('weapon','Actor.other'),undefined);
  assert.equal(deleted,0);
  assert.equal(await attack('unarmed'),true);
  assert.equal(deleted,1);
});

test('Snagged supplies a complete Foundry start with the affected combatant',async()=>{
  const start={time:0,combat:'combat',combatant:'current',initiative:17,round:2,turn:1};
  globalThis.CONFIG={ActiveEffect:{documentClass:{getEffectStart:()=>start}}};
  globalThis.CONST={ACTIVE_EFFECT_SHOW_ICON:{ALWAYS:2}};
  const actor={createEmbeddedDocuments:(_,data)=>data};
  const combat={getCombatantsByActor:a=>a===actor?[{id:'affected'}]:[]};
  const [data]=await createCriticalEffect(actor,{duration:{expiry:'turnStart'}},combat);
  assert.deepEqual(data.start,{...start,combatant:'affected'});
  assert.equal(data.duration.expiry,'turnStart');
  assert.equal(data.flags.dnd5e.isTemporary,false);
});

test('critical table durations use Foundry and system expiry events',()=>{
  const duration=(attackType,row,index=0)=>criticalActions('critical-fumble',{attackType,row})[index].duration;
  for(const [row,expiry] of [[1,'roundEnd'],[2,'targetEnd'],[3,'shortRest'],[7,'longRest'],[8,'longRest'],[9,'shortRest']])
    assert.equal(duration('magic',row).expiry,expiry);
  for(const row of [5,6])assert.deepEqual(duration('magic',row),{value:1,units:'minutes'});
  assert.equal(duration('ranged',2).expiry,'turnEnd');
  assert.equal(duration('ranged',3).expiry,'turnStart');
  assert.equal(duration('ranged',5).expiry,'shortRest');
  assert.equal(duration('ranged',5,1).expiry,'combatEnd');
});

test('only matching attack and damage events end conditional effects',async()=>{
  const hooks={};
  globalThis.Hooks={on:(name,fn)=>{hooks[name]=fn;}};
  initializeCriticalEffects();
  globalThis.fromUuidSync=uuid=>({uuid});
  const effect=rule=>({active:true,isOwner:true,getFlag:()=>rule,async delete(){this.active=false;}});
  const spell=effect({mode:'disadvantage',spell:true,untilHit:true});
  const mark=effect({mode:'advantage',opponent:'A',untilSwitch:true});
  for(const isSuccess of [false,true]){
    const config={subject:{actor:{effects:[spell,mark]},item:{type:'spell'}}};
    const rolls=[{isSuccess}];
    prepareCriticalAttack(config,{}, {data:{system:{targets:[{actor:isSuccess?'B':'A'}]}}});
    hooks['dnd5e.postAttackRollConfiguration'](rolls,config);
    await hooks['dnd5e.rollAttackV2'](rolls);
    assert.equal(spell.active,!isSuccess);
    assert.equal(mark.active,!isSuccess);
  }
  const breach=effect({breach:true,opponent:'A'});
  const weapon=effect({weapon:true,combat:true,itemId:'bow'});
  globalThis.ChatMessage={getSpeakerActor:uuid=>({uuid,effects:[weapon]})};
  for(const [amount,speaker,id,active] of [[0,'A','bow',true],[1,'B','other',true],[1,'A','bow',false]]){
    await hooks['dnd5e.applyDamage']({effects:[breach]},amount,{origin:{speaker,system:{item:{id}}}});
    assert.equal(breach.active,active);
    assert.equal(weapon.active,active);
  }
});
