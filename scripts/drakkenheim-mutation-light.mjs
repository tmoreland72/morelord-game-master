import {ID} from './core.mjs';
const radii=token=>({dim:Number(token._source.light.dim)||0,bright:Number(token._source.light.bright)||0});
export function mutationLightUpdate(token,{enabled,level,effectId}) {
  const state=token.getFlag(ID,'mutationLight'),current=radii(token);
  if(!enabled) {
    if(!state)return null;
    const update={[`flags.${ID}.-=mutationLight`]:null};
    for(const field of ['dim','bright'])if(current[field]===state.applied[field]&&current[field]!==state.prior[field])update[`light.${field}`]=state.prior[field];
    return update;
  }
  const prior={...(state?.prior??current)};
  if(state)for(const field of ['dim','bright'])if(current[field]!==state.applied[field])prior[field]=current[field];
  const bright=Math.max(prior.bright,level>=4?30:0),dim=Math.max(prior.dim,level>=4?30:10,bright);
  const next={effectId,prior,applied:{dim,bright}},update={};
  if(JSON.stringify(state)!==JSON.stringify(next))update[`flags.${ID}.mutationLight`]=next;
  if(current.dim!==dim)update['light.dim']=dim;
  if(current.bright!==bright)update['light.bright']=bright;
  return Object.keys(update).length?update:null;
}
export async function refreshMutationLight(actor,{remove=false}={}) {
  if(actor.isToken)return;
  const level=Number(actor.flags?.drakkenheim?.contamination??0);
  const effect=!remove&&level>0&&actor.effects.find(effect=>effect.active&&effect.getFlag(ID,'mutation')?.key==='lambent-glow');
  const config={enabled:Boolean(effect),level,effectId:effect?.uuid};
  const prototype=actor.prototypeToken;
  if(prototype) {
    const update=mutationLightUpdate(prototype,config);
    if(update)await actor.update(Object.fromEntries(Object.entries(update).map(([key,value])=>['prototypeToken.'+key,value])),{[ID]:{mutationLightSync:true}});
  }
  for(const scene of game.scenes?.values?.()??[])for(const token of scene.tokens) {
    if(!token.actorLink||token.actorId!==actor.id)continue;
    const update=mutationLightUpdate(token,config);
    if(update)await token.update(update,{[ID]:{mutationLightSync:true}});
  }
}
