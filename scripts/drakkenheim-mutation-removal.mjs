import {refreshMutationLight} from './drakkenheim-mutation-light.mjs';
import {ID,escapeHTML as e} from './core.mjs';
import {refreshTentacledReach} from './drakkenheim-mutation-reach.mjs';

export function mutationGroups(actor) {
  const groups=new Map();
  for(const document of [...actor.effects,...actor.items]) {
    const data=document.getFlag(ID,'mutation');if(!data?.key)continue;
    const existing=groups.get(data.key);
    if(!existing||existing.derived&&!data.derived)groups.set(data.key,{key:data.key,name:document.name,derived:Boolean(data.derived)});
  }
  return [...groups.values()].sort((a,b)=>a.key.localeCompare(b.key));
}

export async function removeMutationKeys(actor,keys,{restoreGrants=true}={}) {
  const selected=new Set(keys);
  if(selected.has('lambent-glow'))await refreshMutationLight(actor,{remove:true});
  if(selected.has('tentacled-limb'))await refreshTentacledReach(actor,{remove:true});
  const grants=actor.effects.filter(effect=>selected.has(effect.getFlag(ID,'mutation')?.key)).map(effect=>effect.flags?.[ID]?.arcaneGrant).filter(Boolean);
  const items=actor.items.filter(item=>selected.has(item.getFlag(ID,'mutation')?.key)).map(item=>item.id);
  if(items.length)await actor.deleteEmbeddedDocuments('Item',items);
  const effects=actor.effects.filter(effect=>selected.has(effect.getFlag(ID,'mutation')?.key)).map(effect=>effect.id);
  if(effects.length)await actor.deleteEmbeddedDocuments('ActiveEffect',effects);
  if(restoreGrants)for(const grant of grants)await actor.update({[`system.spells.${grant.key}.value`]:Math.max(0,(actor._source.system.spells[grant.key]?.value??0)-grant.amount)});
}

export async function selectLostMutations(groups,count,{roll=async faces=>new Roll(`1d${faces}`).evaluate({allowInteractive:false})}={}) {
  const remaining=[...groups],selected=[],rolls=[];
  for(let index=0;index<count&&remaining.length;index++) {
    const die=remaining.length>1?await roll(remaining.length):null;
    if(die)rolls.push(die.toJSON());
    const selectedIndex=die?die.total-1:0;
    if(!Number.isInteger(selectedIndex)||selectedIndex<0||selectedIndex>=remaining.length)throw Error('Invalid random mutation removal roll.');
    selected.push(...remaining.splice(selectedIndex,1));
  }
  return {selected,rolls};
}

async function completeMutationLoss(actor,loss) {
  await removeMutationKeys(actor,loss.selected.map(row=>row.key),{restoreGrants:false});
  if(loss.grants?.length&&!actor.getFlag(ID,'mutationLoss')?.resourcesRestored) {
    const totals={};for(const grant of loss.grants)totals[grant.key]=(totals[grant.key]??0)+grant.amount;
    const updates={[`flags.${ID}.mutationLoss.resourcesRestored`]:true};
    for(const [key,amount]of Object.entries(totals))updates[`system.spells.${key}.value`]=Math.max(0,(actor._source.system.spells[key]?.value??0)-amount);
    await actor.update(updates);
  }
  if(loss.selected.length&&!game.messages.some(message=>message.author?.isGM&&message.getFlag(ID,'mutationLossChange')===loss.id)) {
    await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),blind:false,whisper:[],rolls:loss.rolls.map(data=>Roll.fromData(data)),content:`<section class="ml-chat-card ml-stack"><h3>${e(actor.name)} · ${loss.after===0?'Contamination cleared':'Mutation lost'}</h3><p>Contamination ${loss.before} → ${loss.after}.</p><p>${loss.selected.map(row=>e(row.name)).join(', ')}</p></section>`,flags:{[ID]:{mutationLossChange:loss.id}}},{messageMode:'public'});
  }
  await actor.setFlag(ID,'mutationLoss',{...loss,resourcesRestored:true,complete:true});
}

export async function resolveMutationLoss(actor,{before,after,id},options) {
  if(!Number.isInteger(before)||!Number.isInteger(after)||before<=after||after<0||before>6)return;
  const existing=actor.getFlag(ID,'mutationLoss');
  if(existing&&!existing.complete)await completeMutationLoss(actor,existing);
  if(existing?.id===id)return;
  const groups=mutationGroups(actor);
  const picked=after===0?{selected:groups,rolls:[]}:await selectLostMutations(groups,before-after,options);
  const selectedKeys=new Set(picked.selected.map(row=>row.key));
  const grants=actor.effects.filter(effect=>selectedKeys.has(effect.getFlag(ID,'mutation')?.key)).map(effect=>effect.flags?.[ID]?.arcaneGrant).filter(Boolean);
  const loss={id,before,after,...picked,grants,resourcesRestored:false,complete:false};
  await actor.setFlag(ID,'mutationLoss',loss);
  await completeMutationLoss(actor,loss);
}
