import {temporaryEffectData} from '../../morelord-core/scripts/services/reminder-effects.js';
import {ID} from './core.mjs';
export {temporaryEffectData};
export const mutationKey=name=>String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let spellCache;
export function clearMutationSpellCache(){spellCache=null;}
export async function mistyStepSource() {
  const packs=globalThis.MorelordCore.sources.getAllowedPacks({documentName:'Item'});
  const key=packs.map(pack=>pack.collection).join('|');
  if(spellCache?.key===key)return spellCache.promise;
  const promise=findMistyStep(packs);spellCache={key,promise};return promise;
}
async function findMistyStep(packs) {
  const api=globalThis.MorelordCore.sources;
  for(const pack of packs) {
    const index=await pack.getIndex({fields:['name','type']});
    for(const entry of index.values()) {
      if(!/^misty step$/i.test(entry.name?.trim())||entry.type&&entry.type!=='spell')continue;
      const spell=await pack.getDocument(entry._id??entry.id);
      if(spell?.type==='spell'&&spell.system.source?.rules==='2024'&&api.isUuidAllowed(spell.uuid)!==false)return spell;
    }
  }
  return null;
}
export function spatialActivity(spell,level) {
  if(!spell)return {};
  return {mutationactivity:{_id:'mutationactivity',name:'Misty Step',type:'cast',spell:{uuid:spell.uuid,level:2,spellbook:true,properties:[]},activation:{type:'bonus',value:1,override:true},consumption:{spellSlot:false,targets:[{type:'itemUses',value:'1',target:''}]}}};
}
export async function mutationDescription(row) {
  if(mutationKey(row.name)!=='spatial-displacement')return row.description??'';
  const spell=await mistyStepSource();
  const link=spell?`@UUID[${spell.uuid}]{Misty Step}`:'Misty Step';
  return (row.description??'').replace(/@UUID\[[^\]]+\](?:\{[^}]+\})?|\bMisty Step\b/g,link);
}
export function arcaneBloodChanges(actor,level) {
  const baseline=typeof actor.clone==='function'?actor.clone({effects:actor.effects.filter(effect=>effect.getFlag(ID,'mutation')?.key!=='arcane-blood').map(effect=>effect.toObject())},{keepId:true}):actor;
  const slots=Object.entries(baseline.system.spells??{}).filter(([,slot])=>slot.max>0&&slot.level>0);
  const highest=slots.sort((a,b)=>b[1].level-a[1].level)[0];
  const amount=level>=4?2:1;
  if(highest) {
    const targetLevel=Math.min(highest[1].level,5);
    const [key,slot]=slots.find(([,slot])=>slot.level===targetLevel)??[`spell${targetLevel}`,baseline.system.spells?.[`spell${targetLevel}`]??{max:0}];
    return {changes:[{key:`system.spells.${key}.override`,type:'override',value:String((slot.max??0)+amount),phase:'initial'}],grant:{key,amount}};
  }
  const derivedMax=actor._source?.system?.attributes?.hp?.max==null;
  return {changes:[{key:`system.attributes.hp.${derivedMax?'bonuses.overall':'max'}`,type:'add',value:String((baseline.system.details?.level??0)*amount),phase:'initial'}],grant:null};
}
