import {refreshMutationLight} from './drakkenheim-mutation-light.mjs';
import {mutationGroups,removeMutationKeys,resolveMutationLoss} from './drakkenheim-mutation-removal.mjs';
import {temporaryEffectData,mutationDescription,mistyStepSource,spatialActivity,arcaneBloodChanges,clearMutationSpellCache} from './drakkenheim-mutation-assets.mjs';
import {rollNewMutationDraws} from './drakkenheim-mutation-draws.mjs';
import {refreshTentacledReach} from './drakkenheim-mutation-reach.mjs';
import { ID, escapeHTML as e } from './core.mjs';

export const contaminationLevel = actor => Math.min(6,Math.max(0,Number(actor?.flags?.drakkenheim?.contamination ?? 0)));
const keyOf = name => String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const active = () => ['drakkenheim-core','drakkenheim-monsters','drakkenheim-scgd'].some(id=>game.modules.get(id)?.active);
const sources = () => globalThis.MorelordCore.sources;

export async function mutationTable() {
  const packs=sources().getAllowedPacks({documentName:'RollTable'}).filter(pack=>/^drakkenheim-(core|monsters|scgd)\./.test(pack.collection));
  for(const pack of packs) {
    const index=await pack.getIndex();
    const entry=Array.from(index.values()).find(row=>/^mutations$/i.test(row.name.trim()));
    if(entry)return pack.getDocument(entry._id??entry.id);
  }
  throw Error('Enable the Drakkenheim Mutations table in D&D 5e Configure Sources before enabling this trigger.');
}

export function gainedContamination(before, after) {
  if(!Number.isInteger(before)||!Number.isInteger(after)||before<0||after>6||after<=before)return [];
  return Array.from({length:after-before},(_,index)=>before+index+1);
}

export function installMutationTrigger({trigger,Hooks,enqueue},{coordinator,request}) {
  const previous=new WeakMap();
  Hooks.on('preUpdateActor',(actor,changes,options)=>{
    if(actor.type!=='character'||actor.isToken||!active())return;
    previous.set(options,contaminationLevel(actor));
  });
  Hooks.on('updateActor',(actor,changes,options)=>{
    const before=previous.get(options)??options.drakkenheim?.previousContamination;
    previous.delete(options);
    if(actor.type!=='character'||actor.isToken||!active()||coordinator(trigger)?.id!==game.user.id)return;
    const levels=gainedContamination(before,contaminationLevel(actor));
    if(!levels.length)return;
    const eventId=foundry.utils.randomID();
    return enqueue(async()=>{
      const table=await mutationTable();
      for(const level of levels) await request({kind:'surge',surgeName:'Mutation',mutationLevel:level,actorIds:[actor.id],triggerId:trigger.id,sourceId:`${actor.uuid}:${eventId}:${level}`,tableUuid:table.uuid});
    });
  });
  return true;
}

// Native effects own actor mechanics; managed token light also keeps Token Configuration fields in sync.
export function mutationChanges(name,level,actor) {
  const changes=[], high=level>=4;
  const change=(key,type,value,phase='initial')=>changes.push({key,type,value:String(value),phase});
  const modern=Boolean(actor.system.attributes.movement.speeds);
  const movement=modern?'system.attributes.movement.speeds.':'system.attributes.movement.';
  const senses=actor.system.attributes.senses?.ranges?'system.attributes.senses.ranges.':'system.attributes.senses.';
  switch(keyOf(name)) {
    case 'lambent-glow':
      change('token.light.dim','upgrade',high?30:10);change('token.light.bright','upgrade',high?30:0);break;
    case 'aquatic-adaptation':change(movement+'swim','upgrade',`@${movement.slice(7)}walk`,'initial');break;
    case 'spider-climb':change(movement+'climb','upgrade',`@${movement.slice(7)}walk`,'initial');break;
    case 'chitinous-skin':change('system.attributes.ac.bonus','add',high?2:1);break;
    case 'eyeless-sight':change(senses+'blindsight','upgrade',high?30:10);break;
    case 'ocular-tumors':if(high)change('token.sight.angle','override',360);break;
    case 'tentacled-limb':change('flags.morelord-game-master.mutationReach','override',5);break;
    case 'arcane-blood':return arcaneBloodChanges(actor,level).changes;
    case 'whispering-voices':
      if(actor.system.traits.languages.communication)change('system.traits.languages.communication.telepathy.value','upgrade',high?60:10);
      break;
  }
  return changes;
}

function mutationActivity(name) {
  const key=keyOf(name);
  const damage={parts:[{number:key==='cyclopean-vision'?2:1,denomination:key==='spiked-growths'?10:6,types:[key==='cyclopean-vision'?'radiant':'piercing'],bonus:key==='belly-maw'?'@abilities.str.mod':''}]};
  if(!['spiked-growths','belly-maw','cyclopean-vision'].includes(key))return {};
  const activity={_id:'mutationactivity',name,type:key==='spiked-growths'?'damage':'attack',damage,activation:{type:key==='spiked-growths'?'':'action',value:key==='spiked-growths'?null:1},consumption:{targets:[]}};
  if(key!=='spiked-growths')activity.attack={ability:key==='cyclopean-vision'?'int':'str',type:{value:key==='cyclopean-vision'?'ranged':'melee',classification:key==='cyclopean-vision'?'spell':'unarmed'}};
  return {mutationactivity:activity};
}

export async function applyMutation(actor,row,eventId) {
  if(contaminationLevel(actor)===0)return;
  const key=keyOf(row.name);
  if(key==='rampant-mutation')return;
  if(actor.effects.some(effect=>effect.getFlag(ID,'mutation')?.key===key||keyOf(effect.name)===key))return;
  const description=await mutationDescription(row);
  const spell=key==='spatial-displacement'?await mistyStepSource():null;
  if(key==='spatial-displacement'&&!spell)ui.notifications.warn('Enable a 2024 Misty Step source in D&D 5e Configure Sources to use Spatial Displacement.');
  const activities=key==='spatial-displacement'?spatialActivity(spell,contaminationLevel(actor)):mutationActivity(row.name);
  let item=actor.items.find(item=>item.type==='feat'&&(item.getFlag(ID,'mutation')?.key===key||keyOf(item.name)===key));
  if(!item) [item]=await actor.createEmbeddedDocuments('Item',[{name:row.name,type:'feat',img:row.img,system:{description:{value:description},source:{rules:'2024'},activities,...(key==='spatial-displacement'?{uses:{max:String(contaminationLevel(actor)),spent:0,recovery:[{period:'lr',type:'recoverAll'}]}}:{})},flags:{[ID]:{mutation:{key,eventId}}}}]);
  await actor.createEmbeddedDocuments('ActiveEffect',[temporaryEffectData({name:row.name,img:row.img,origin:item.uuid,description,disabled:false,transfer:false,system:{changes:mutationChanges(row.name,contaminationLevel(actor),actor)},flags:{[ID]:{mutation:{key,eventId,itemId:item.id}}}})]);
  const authority=globalThis.MorelordCore?.users?.list?.().find(user=>user.active&&user.isGM);
  if(actor.updateEmbeddedDocuments&&(!authority||authority.id===game.user.id))await refreshMutationEffects(actor);
}

const mutationRefreshes = new WeakMap();
function queueMutationUpdate(actor,task) {
  const next=(mutationRefreshes.get(actor)??Promise.resolve()).catch(()=>{}).then(task);
  mutationRefreshes.set(actor,next);
  return next;
}
export function refreshMutationEffects(actor) {return queueMutationUpdate(actor,()=>refreshActorMutationEffects(actor));}
export function updateMutationContamination(actor,change) {return queueMutationUpdate(actor,async()=>{await resolveMutationLoss(actor,change);await refreshActorMutationEffects(actor);});}

async function refreshActorMutationEffects(actor) {
  await refreshMutationLight(actor);
  if(contaminationLevel(actor)===0) {
    await removeMutationKeys(actor,mutationGroups(actor).map(row=>row.key));
    return;
  }
  const updates=[];
  const comparable=changes=>JSON.stringify(changes.map(({key,type,value,phase})=>({key,type,value,phase})));
  for(const effect of actor.effects.filter(effect=>effect.getFlag(ID,'mutation'))) {
    const changes=mutationChanges(effect.name,contaminationLevel(actor),actor);
    const update={_id:effect.id};
    if(comparable(changes)!==comparable(effect.system.changes))update['system.changes']=changes;
    if(effect.flags?.dnd5e?.isTemporary!==true)update['flags.dnd5e.isTemporary']=true;
    if(effect.showIcon!==2)update.showIcon=2;
    if(Object.keys(update).length>1)updates.push(update);
  }
  if(updates.length)await actor.updateEmbeddedDocuments('ActiveEffect',updates);
  await refreshTentacledReach(actor);
  await refreshSpatialDisplacement(actor);
  await refreshArcaneBlood(actor);
}

export async function finishMutation(message,actor,result,req) {
  if(result.getFlag(ID,'surge')?.resolved)return;
  if(contaminationLevel(actor)===0) {
    await result.update({content:`<section class="ml-chat-card"><p>${e(actor.name)} · Contamination cleared. No mutation applied.</p></section>`,[`flags.${ID}.surge`]:{resolved:true}});
    await message.setFlag(ID,'request',{...req,completed:[actor.id]});
    return;
  }
  const triggered=result.rolls[0].total<=req.mutationLevel;
  if(triggered&&sources().isUuidAllowed(req.tableUuid)===false)throw Error('The Mutations table is excluded by Configure Sources. Re-enable it to finish this saved check.');
  let outcome=result.getFlag(ID,'mutationOutcome');
  if(triggered&&!outcome) {
    const table=await fromUuid(req.tableUuid);
    if(!table)throw Error('The Mutations table is unavailable. Restore it and retry the saved check.');
    const rolled=await rollNewMutationDraws(table,actor);
    outcome={exhausted:rolled.exhausted,draws:await Promise.all(rolled.draws.map(async draw=>({roll:draw.roll.toJSON(),results:await Promise.all(draw.results.map(async row=>({...row.toObject(),description:await mutationDescription(row)})))})))};
    await result.setFlag(ID,'mutationOutcome',outcome);
  }
  for(const [index,draw]of (outcome?.draws??[]).entries()) {
    const identity=`${result.id}:${index}`;
    if(!game.messages.some(message=>message.author?.isGM&&message.getFlag(ID,'mutationDraw')===identity)) {
      const table=await fromUuid(req.tableUuid);
      const rows=draw.results.map(data=>new CONFIG.TableResult.documentClass(data,{parent:table}));
      await table.toMessage(rows,{roll:Roll.fromData(draw.roll),messageData:{speaker:ChatMessage.getSpeaker({actor}),blind:false,whisper:[],flags:{[ID]:{mutationDraw:identity}}},messageOptions:{messageMode:'public'}});
    }
    for(const row of draw.results)await applyMutation(actor,row,result.id);
  }
  await result.update({content:`<section class="ml-chat-card"><p>${e(actor.name)} · Mutation check ${result.rolls[0].total} against contamination ${req.mutationLevel}: ${triggered?(outcome?.exhausted?'No further new mutations available':'Mutation'):'No mutation'}.</p></section>`,[`flags.${ID}.surge`]:{resolved:true}});
  await message.setFlag(ID,'request',{...req,completed:[actor.id]});
}

async function refreshSpatialDisplacement(actor) {
  const item=actor.items.find(item=>item.type==='feat'&&item.getFlag(ID,'mutation')?.key==='spatial-displacement');
  if(!item)return;
  const spell=await mistyStepSource(),level=contaminationLevel(actor);
  const description=await mutationDescription({name:item.name,description:item.system.description.value});
  const activity=item.system.activities.get('mutationactivity');
  const update={_id:item.id};
  if(description!==item.system.description.value)update['system.description.value']=description;
  if(String(item._source.system.uses.max)!==String(level))update['system.uses.max']=String(level);
  if(spell&&activity?.spell?.uuid!==spell.uuid)update['system.activities']=spatialActivity(spell,level);
  if(Object.keys(update).length>1)await actor.updateEmbeddedDocuments('Item',[update]);
  const effect=actor.effects.find(effect=>effect.getFlag(ID,'mutation')?.key==='spatial-displacement');
  if(effect&&effect.description!==description)await effect.update({description});
}
async function refreshArcaneBlood(actor) {
  const effect=actor.effects.find(effect=>effect.getFlag(ID,'mutation')?.key==='arcane-blood');
  if(!effect)return;
  const grant=effect.active?arcaneBloodChanges(actor,contaminationLevel(actor)).grant:null;
  const previous=effect.getFlag(ID,'arcaneGrant')??null;
  if(JSON.stringify(previous)===JSON.stringify(grant))return;
  const deltas={};
  if(previous)deltas[previous.key]=(deltas[previous.key]??0)-previous.amount;
  if(grant)deltas[grant.key]=(deltas[grant.key]??0)+grant.amount;
  await effect.setFlag(ID,'arcaneGrant',grant);
  const updates={};
  for(const [key,delta]of Object.entries(deltas))if(delta)updates[`system.spells.${key}.value`]=Math.max(0,(actor._source.system.spells[key]?.value??0)+delta);
  if(Object.keys(updates).length)await actor.update(updates);
}

export function initializeMutationEffects({hooks=globalThis.Hooks,coordinator,actors=()=>game.actors?.values?.()??[]}={}) {
  const refresh=actor=>{
    if(actor?.type==='character'&&coordinator()?.id===game.user.id)
      refreshMutationEffects(actor).catch(error=>ui.notifications.error(error.message));
  };
  hooks.on('preUpdateActor',(actor,_changes,options)=>{
    if(actor.type!=='character'||actor.isToken)return;
    options[ID]??={};
    options[ID].contaminationChange={before:contaminationLevel(actor),id:foundry.utils.randomID()};
  });
  hooks.on('updateActor',(actor,_changes,options={})=>{
    const saved=options[ID]?.contaminationChange;
    const before=saved?.before??options.drakkenheim?.previousContamination;
    const after=contaminationLevel(actor);
    if(actor.type==='character'&&!actor.isToken&&coordinator()?.id===game.user.id&&Number.isInteger(before)&&before>after){
      const id=saved?.id??`${actor.uuid}:${actor._stats.modifiedTime}:${before}:${after}`;
      updateMutationContamination(actor,{before,after,id}).catch(error=>ui.notifications.error(error.message));
    }else refresh(actor);
  });
  hooks.on('createToken',token=>refresh(token.actor));
  hooks.on('updateToken',(token,changes,options={})=>{if(!options[ID]?.mutationLightSync&&(changes.light||Object.keys(changes).some(key=>key.startsWith('light.'))))refresh(token.actor);});
  for(const name of ['createItem','updateItem','deleteItem'])hooks.on(name,item=>refresh(item.parent));
  for(const name of ['createActiveEffect','updateActiveEffect','deleteActiveEffect'])hooks.on(name,effect=>{
    if(effect.getFlag(ID,'mutationReach'))return;
    refresh(effect.parent?.documentName==='Actor'?effect.parent:effect.parent?.actor);
  });
  const refreshAll=()=>{
    const litActors=new Set();
    for(const scene of game.scenes?.values?.()??[])for(const token of scene.tokens)if(token.actorLink&&token.getFlag(ID,'mutationLight'))litActors.add(token.actorId);
    for(const actor of actors())if(actor.effects?.some(effect=>effect.getFlag(ID,'mutation'))||actor.items?.some(item=>item.getFlag(ID,'mutation'))||actor.prototypeToken?.getFlag(ID,'mutationLight')||litActors.has(actor.id))refresh(actor);
  };
  for(const name of ['createCombat','updateCombat','deleteCombat'])hooks.on(name,refreshAll);
  hooks.on('morelordCoreConfigureSourcesChanged',()=>{clearMutationSpellCache();refreshAll();});
  hooks.on('preCreateItem',item=>{
    const actor=item.parent,cached=item.getFlag('dnd5e','cachedFor');if(!actor||!cached)return;
    const feature=actor.items.find(feature=>feature.type==='feat'&&feature.getFlag(ID,'mutation')?.key==='spatial-displacement'&&Array.from(feature.system.activities).some(activity=>activity.relativeUUID===cached));
    if(feature)item.updateSource({[`flags.${ID}.mutation`]:{...feature.getFlag(ID,'mutation'),derived:true}});
  });
  hooks.on('dnd5e.preUseLinkedSpell',activity=>{
    if(activity.item?.getFlag(ID,'mutation')?.key==='spatial-displacement'&&!activity.actor.effects.some(effect=>effect.active&&effect.getFlag(ID,'mutation')?.key==='spatial-displacement')){ui.notifications.warn('Spatial Displacement’s mutation effect is disabled.');return false;}
    if(activity.item?.getFlag(ID,'mutation')?.key==='spatial-displacement'&&sources().isUuidAllowed(activity.spell.uuid)===false){ui.notifications.warn('Misty Step is excluded by D&D 5e Configure Sources.');return false;}
  });
  refreshAll();
}
