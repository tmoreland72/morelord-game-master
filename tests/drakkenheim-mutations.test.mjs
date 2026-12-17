import test from 'node:test';
import assert from 'node:assert/strict';
import {gainedContamination,mutationChanges,installMutationTrigger,finishMutation,applyMutation,refreshMutationEffects} from '../scripts/drakkenheim-mutations.mjs';
import {surgeDie,requestTitle} from '../scripts/requests.mjs';
const ID='morelord-game-master';
const actor={id:'pc',uuid:'Actor.pc',type:'character',name:'PC',items:[],flags:{drakkenheim:{contamination:3}},system:{attributes:{movement:{speeds:{walk:30}},senses:{ranges:{}}},traits:{languages:{communication:{}}}}};

test('one check per gained level; decreases, unchanged values and invalid values do not trigger',()=>{
  assert.deepEqual(gainedContamination(0,3),[1,2,3]);
  for(const [a,b] of [[3,3],[3,0],[null,3],[0,7],[0,1.5]])assert.deepEqual(gainedContamination(a,b),[]);
  assert.equal(surgeDie({mutationLevel:3}),6);assert.match(requestTitle({mutationLevel:3}),/Contamination 3.*1d6/);
});

test('native effects use walking speed during native movement preparation, increase at four, preserve existing stronger light/senses',()=>{
  const find=(name,level,key)=>mutationChanges(name,level,actor).find(change=>change.key===key);
  assert.equal(find('Chitinous Skin',3,'system.attributes.ac.bonus').value,'1');
  assert.equal(find('Chitinous Skin',4,'system.attributes.ac.bonus').value,'2');
  assert.deepEqual(find('Aquatic Adaptation',3,'system.attributes.movement.speeds.swim'),{key:'system.attributes.movement.speeds.swim',type:'upgrade',value:'@attributes.movement.speeds.walk',phase:'initial'});
  assert.equal(find('Spider Climb',3,'system.attributes.movement.speeds.climb').type,'upgrade');
  assert.equal(find('Lambent Glow',3,'token.light.dim').value,'10');assert.equal(find('Lambent Glow',4,'token.light.bright').value,'30');
  assert.equal(find('Eyeless Sight',4,'system.attributes.senses.ranges.blindsight').value,'30');
  assert.equal(find('Whispering Voices',4,'system.traits.languages.communication.telepathy.value').value,'60');
});

test('native mutation application is idempotent and adds actionable Spiked Growths damage',async()=>{
  const items=[],effects=[];const created=[];
  const target={...actor,items,effects,async createEmbeddedDocuments(type,[data]){created.push({type,data});const doc={...data,id:'id',uuid:'Actor.pc.Item.id',getFlag:(scope,key)=>data.flags[scope][key]};(type==='Item'?items:effects).push(doc);return [doc];}};
  await applyMutation(target,{name:'Spiked Growths',description:'source text'},'event');
  await applyMutation(target,{name:'Spiked Growths'},'event');
  assert.equal(created.length,2);assert.equal(created[0].data.system.activities.mutationactivity.damage.parts[0].denomination,10);
  assert.equal(created[1].data.description,'source text');assert.ok(created[1].data.system.changes);
});

test('remote contamination updates use Drakkenheim previous value and only coordinator requests rolls',async()=>{
  const hooks={},requests=[];globalThis.game={user:{id:'gm'},modules:new Map([['drakkenheim-core',{active:true}]])};
  globalThis.foundry={utils:{randomID:()=> 'event'}};
  globalThis.MorelordCore={sources:{getAllowedPacks:()=>[{collection:'drakkenheim-core.tables',getIndex:async()=>new Map([['t',{_id:'t',name:'Mutations'}]]),getDocument:async()=>({uuid:'Compendium.drakkenheim-core.tables.RollTable.t'})}]}};
  installMutationTrigger({trigger:{id:'mutation'},Hooks:{on:(name,fn)=>hooks[name]=fn},enqueue:fn=>fn()},{coordinator:()=>({id:'gm'}),request:async req=>requests.push(req)});
  await hooks.updateActor(actor,{}, {drakkenheim:{previousContamination:1}});
  assert.deepEqual(requests.map(req=>req.mutationLevel),[2,3]);assert.ok(requests.every(req=>req.actorIds[0]==='pc'&&req.kind==='surge'));
  game.user.id='other';await hooks.updateActor(actor,{}, {drakkenheim:{previousContamination:1}});assert.equal(requests.length,2);
});

function saved(flags={},extra={}) {return {id:'result',flags,getFlag:(scope,key)=>flags[key],setFlag:async(scope,key,value)=>{flags[key]=value;},update:async data=>{for(const [key,value] of Object.entries(data))if(key.startsWith(`flags.${ID}.`))flags[key.slice(`flags.${ID}.`.length)]=value;},...extra};}

test('equal d6 mutates once; a higher roll avoids mutation; saved outcomes support safe retry',async()=>{
  globalThis.MorelordCore={sources:{isUuidAllowed:()=>true}};
  const messages=[];globalThis.game={messages};
  let rolls=0,created=0;const row={name:'Rasping',description:'source text',toObject(){return {name:this.name,description:this.description};}};
  const table={roll:async()=>{rolls++;return {roll:{toJSON:()=>({formula:'1d20'})},results:[row]};},toMessage:async(rows,config)=>{const identity=config.messageData.flags[ID].mutationDraw;messages.push({author:{isGM:true},getFlag:()=>identity});}};
  globalThis.fromUuid=async()=>table;globalThis.Roll={fromData:x=>x};globalThis.ChatMessage={getSpeaker:()=>({actor:'pc'})};globalThis.CONFIG={TableResult:{documentClass:class {constructor(data){Object.assign(this,data);}}}};
  const target={...actor,items:[],effects:[],async createEmbeddedDocuments(type,[data]){created++;const doc={id:'m',uuid:'Actor.pc.Item.m',getFlag:()=>data.flags[ID].mutation};(type==='Item'?this.items:this.effects).push(doc);return [doc];}};
  const request=saved(),req={mutationLevel:3,tableUuid:'Compendium.allowed'};
  const result=saved({}, {rolls:[{total:3}]});
  await finishMutation(request,target,result,req);await finishMutation(request,target,result,req);
  assert.equal(rolls,1);assert.equal(created,2);assert.equal(messages.length,1);assert.equal(result.flags.surge.resolved,true);
  await finishMutation(saved(),target,saved({}, {rolls:[{total:4}]}),req);assert.equal(rolls,1);
});

test('refresh compares native effect fields without rewriting unchanged effects',async()=>{
  const changes=mutationChanges('Chitinous Skin',3,actor).map(change=>({...change,_id:'nativeId',priority:20}));let writes=0;
  const effect={id:'effect',name:'Chitinous Skin',system:{changes},flags:{dnd5e:{isTemporary:true}},showIcon:2,getFlag:()=>({key:'chitinous-skin'})};
  const target={...actor,effects:[effect],updateEmbeddedDocuments:async()=>writes++};
  await refreshMutationEffects(target);assert.equal(writes,0);
  target.flags={drakkenheim:{contamination:4}};await refreshMutationEffects(target);assert.equal(writes,1);
});

test('zero contamination removes only owned mutation documents and prevents late checks from applying mutations',async()=>{
  const removed=[];const owned={id:'ours',getFlag:()=>({key:'lambent-glow'})},other={id:'other',getFlag:()=>null};
  const target={...actor,flags:{drakkenheim:{contamination:0}},effects:[owned,other],items:[owned,other],deleteEmbeddedDocuments:async(type,ids)=>removed.push({type,ids})};
  await refreshMutationEffects(target);
  assert.deepEqual(removed,[{type:'Item',ids:['ours']},{type:'ActiveEffect',ids:['ours']}]);
  const result=saved({}, {rolls:[{total:1}]});await finishMutation(saved(),target,result,{mutationLevel:1});assert.equal(result.flags.surge.resolved,true);
  await applyMutation(target,{name:'Lambent Glow'},'late');
});

test('Rampant Mutation rolls twice more, ignores repeats and saves all draws before application',async()=>{
  const names=['Rampant Mutation!','Rampant Mutation!','Rasping','Rotting'];let rolls=0,published=0;
  const row=name=>({name,toObject:()=>({name})});
  const table={roll:async()=>({roll:{toJSON:()=>({formula:'1d20'})},results:[row(names[rolls++])]}),toMessage:async()=>published++};
  globalThis.fromUuid=async()=>table;globalThis.MorelordCore={sources:{isUuidAllowed:()=>true}};
  globalThis.game={messages:[]};globalThis.ChatMessage={getSpeaker:()=>({actor:'pc'})};globalThis.Roll={fromData:data=>data};globalThis.CONFIG={TableResult:{documentClass:class {constructor(data){Object.assign(this,data);}}}};
  const target={...actor,items:[],effects:[],async createEmbeddedDocuments(type,[data]){const doc={id:data.name,uuid:data.name,getFlag:()=>data.flags[ID].mutation};(type==='Item'?this.items:this.effects).push(doc);return [doc];}};
  const result=saved({}, {rolls:[{total:1}]});await finishMutation(saved(),target,result,{mutationLevel:2,tableUuid:'allowed'});
  assert.equal(rolls,4);assert.equal(published,3);assert.equal(result.flags.mutationOutcome.draws.length,3);assert.deepEqual(target.effects.map(effect=>effect.id),['Rasping','Rotting']);
});

test('overlapping zero-contamination refreshes remove each owned document only once',async()=>{
  let deletions=0;const own={id:'mutation',getFlag:()=>({key:'lambent-glow'})};
  const target={...actor,flags:{drakkenheim:{contamination:0}},effects:[own],items:[],async deleteEmbeddedDocuments(type,ids){await new Promise(resolve=>setImmediate(resolve));assert.equal(this.effects.length,1);this.effects=[];deletions++;}};
  await Promise.all([refreshMutationEffects(target),refreshMutationEffects(target)]);assert.equal(deletions,1);
});

test('cleanup respects integrations that remove originating effects with their mutation feature',async()=>{
  const own={id:'mutation',getFlag:()=>({key:'lambent-glow'})};const removed=[];
  const target={...actor,flags:{drakkenheim:{contamination:0}},items:[own],effects:[own],async deleteEmbeddedDocuments(type){removed.push(type);this.items=[];this.effects=[];}};
  await refreshMutationEffects(target);assert.deepEqual(removed,['Item']);
});
import {rollNewMutationDraws} from '../scripts/drakkenheim-mutation-draws.mjs';
import {tentacledReachData} from '../scripts/drakkenheim-mutation-reach.mjs';
import {mutationDescription,clearMutationSpellCache,arcaneBloodChanges} from '../scripts/drakkenheim-mutation-assets.mjs';

test('duplicates are rerolled before publishing, including duplicates within Rampant Mutation',async()=>{
 const names=['Lambent Glow','Rampant Mutation!','Lambent Glow','Chitinous Skin','Chitinous Skin','Spider Climb'];let count=0;
 const target={effects:[{name:'Lambent Glow',getFlag:()=>null}],items:[]};
 const table={results:['Rampant Mutation!','Lambent Glow','Chitinous Skin','Spider Climb'].map(name=>({name})),roll:async()=>({results:[{name:names[count++]}]})};
 const result=await rollNewMutationDraws(table,target);
 assert.deepEqual(result.draws.flatMap(draw=>draw.results.map(row=>row.name)),['Rampant Mutation!','Chitinous Skin','Spider Climb']);assert.equal(count,6);
 const exhausted=await rollNewMutationDraws({results:[{name:'Lambent Glow'}],roll:()=>{throw Error('must not roll');}},target);assert.equal(exhausted.exhausted,true);assert.deepEqual(exhausted.draws,[]);
});

test('every applied mutation creates a visible temporary effect with its exact name and full wording',async()=>{
 const target={...actor,items:[],effects:[],async createEmbeddedDocuments(type,[data]){const doc={...data,id:data.name,uuid:data.name,getFlag:(scope,key)=>data.flags?.[scope]?.[key]};(type==='Item'?this.items:this.effects).push(doc);return [doc];}};
 for(const name of ['Rasping','Wasting','Rotting','Molting','Shedding','Ocular Tumors','Amorphous Form','Tentacled Limb']) {
   await applyMutation(target,{name,description:`<p>Full ${name} mutation wording, including four-level consequences.</p>`},'audit');
   const effect=target.effects.find(effect=>effect.name===name);assert.ok(effect);assert.equal(effect.flags.dnd5e.isTemporary,true);assert.equal(effect.showIcon,2);assert.equal(effect.description,`<p>Full ${name} mutation wording, including four-level consequences.</p>`);
 }
});

test('Spatial Displacement links only an allowed 2024 Misty Step spell',async()=>{
 clearMutationSpellCache();const spell={uuid:'Compendium.allowed.spells.Item.misty',type:'spell',system:{source:{rules:'2024'}}};
 globalThis.MorelordCore={sources:{getAllowedPacks:()=>[{collection:'allowed.spells',getIndex:async()=>new Map([['misty',{_id:'misty',name:'Misty Step',type:'spell'}]]),getDocument:async()=>spell}],isUuidAllowed:()=>true}};
 const value=await mutationDescription({name:'Spatial Displacement',description:'<p>You can cast @UUID[Compendium.old.spells.Item.original] once per level.</p>'});
 assert.equal(value,'<p>You can cast @UUID[Compendium.allowed.spells.Item.misty]{Misty Step} once per level.</p>');
});

test('Tentacled Limb enchants melee reach only on the actor turn, preserving ranged attacks and base item data',()=>{
 const target={uuid:'Actor.pc'},reminder={id:'effect',uuid:'Actor.pc.ActiveEffect.effect',name:'Tentacled Limb',description:'Full wording',active:true};
 const item={_source:{system:{range:{reach:10,units:'ft'}}},system:{activities:[{id:'melee',type:'attack',attack:{type:{value:'melee'}},_source:{range:{override:false}}},{id:'ranged',type:'attack',attack:{type:{value:'ranged'}}}]}};
 globalThis.game={combat:{started:true,combatant:{actor:target}}};const effect=tentacledReachData(target,item,reminder);
 assert.equal(effect.disabled,false);assert.equal(effect.system.changes.find(change=>change.key==='system.activities.melee.range.reach').value,15);assert.ok(effect.system.changes.every(change=>!change.key.includes('ranged')));assert.equal(item._source.system.range.reach,10);
 game.combat.combatant.actor={uuid:'Actor.other'};assert.equal(tentacledReachData(target,item,reminder).disabled,true);
});

test('Arcane Blood adds the highest slot capped at five, or level-based HP, and doubles at four',()=>{
 const caster={system:{spells:{spell5:{level:5,max:2},spell6:{level:6,max:1}}}};
 assert.deepEqual(arcaneBloodChanges(caster,3).grant,{key:'spell5',amount:1});assert.equal(arcaneBloodChanges(caster,4).changes[0].value,'4');
 const noncaster={system:{details:{level:7}},_source:{system:{attributes:{hp:{max:20}}}}};assert.equal(arcaneBloodChanges(noncaster,3).changes[0].value,'7');assert.equal(arcaneBloodChanges(noncaster,4).changes[0].value,'14');
});
