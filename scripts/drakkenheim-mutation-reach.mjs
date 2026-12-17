import {ID} from './core.mjs';
import {temporaryEffectData} from '../../morelord-core/scripts/services/reminder-effects.js';
const feetIn=(feet,units)=>units==='m'?feet*0.3:feet;
export function tentacledReachData(actor,item,reminder) {
  const changes=[];
  for(const activity of item.system.activities??[]) {
    if(activity.type!=='attack'||activity.attack?.type?.value!=='melee')continue;
    const source=activity._source??{},range=source.range?.override?source.range:item._source?.system?.range??item.system.range??activity.range??{};
    const units=range.units||activity.range?.units||'ft';
    const reach=(Number(range.reach)||feetIn(5,units))+feetIn(5,units);
    const prefix=`system.activities.${activity.id}.range`;
    for(const [field,value]of Object.entries({override:true,units,reach,value:reach}))changes.push({key:`${prefix}.${field}`,type:'override',value,phase:'initial'});
  }
  if(!changes.length)return null;
  const ownTurn=!game.combat?.started||game.combat.combatant?.actor?.uuid===actor.uuid;
  return temporaryEffectData({name:reminder.name,description:reminder.description,img:reminder.img,type:'enchantment',transfer:true,disabled:!reminder.active||!ownTurn,system:{changes,magical:false,origin:{effect:reminder.uuid}},flags:{[ID]:{mutationReach:{effectId:reminder.id}}}});
}
export async function refreshTentacledReach(actor,{remove=false}={}) {
  const reminder=!remove&&actor.effects.find(effect=>effect.getFlag(ID,'mutation')?.key==='tentacled-limb');
  for(const item of actor.items) {
    const existing=Array.from(item.effects??[]).filter(effect=>effect.getFlag(ID,'mutationReach'));
    const desired=reminder?tentacledReachData(actor,item,reminder):null;
    if(!desired){if(existing.length)await item.deleteEmbeddedDocuments('ActiveEffect',existing.map(effect=>effect.id));continue;}
    if(!existing.length){await item.createEmbeddedDocuments('ActiveEffect',[desired]);continue;}
    const before=existing[0];
    const fields=changes=>JSON.stringify(changes.map(({key,type,value,phase})=>({key,type,value,phase})));
    if(before.disabled!==desired.disabled||fields(before.system.changes)!==fields(desired.system.changes))await before.update({disabled:desired.disabled,'system.changes':desired.system.changes});
    if(existing.length>1)await item.deleteEmbeddedDocuments('ActiveEffect',existing.slice(1).map(effect=>effect.id));
  }
}
