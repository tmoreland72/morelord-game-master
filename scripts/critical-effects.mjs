import {ID, escapeHTML as e} from './core.mjs';

// The table row, never arbitrary chat data, determines the allowed changes.
const hit = {
  melee: {2:'breach',5:'exposed',6:'setup',7:'against',8:'exchange',9:'wound'},
  ranged: {2:'breach',6:'marked',7:'advantage',8:'prone',9:'cut'},
  magic: {2:'target',7:'spell',9:'attacker',10:'frightened'}
};
const fumble = {
  melee: {1:'counter',2:'counter',3:'counter',4:'slip',5:'exchange',6:'exchange',7:'fear',8:'collide',10:'strength'},
  ranged: {2:'slow',3:'grappled',4:'disadvantage',5:'damaged',6:'slipped',7:'weapon',8:'weapon',9:'attacker',10:'dexterity'},
  magic: {1:'attacker',2:'attacker',3:'attacker',5:'attacker',6:'attacker',7:'spellDisadvantage',8:'attacker',9:'attacker'}
};

const magicDurations={
  1:{value:1,units:'rounds',expiry:'roundEnd'},
  2:{expiry:'targetEnd'},
  3:{expiry:'shortRest'},
  5:{value:1,units:'minutes'},
  6:{value:1,units:'minutes'},
  7:{expiry:'longRest'},
  8:{expiry:'longRest'},
  9:{expiry:'shortRest'}
};

export function criticalActions(kind, card) {
  const hitRoll=kind==='critical-hit';
  const code=(hitRoll?hit:fumble)[card.attackType]?.[card.row];
  const actions=[];
  const add=(role,label,rule={})=>actions.push({role,label,...rule});
  const attacker=(label,rule)=>add('attacker',label,rule);
  const target=(label,rule)=>add('target',label,rule);
  const condition=(role,status,label)=>add(role,label,{status});
  switch(code){
    case 'collide':
      target('Collide · Advantage after Unarmed Strike',{mode:'advantage',against:true,once:true,counterPending:true});
      break;
    case 'breach': target('Half AC vs. Attacker',{breach:true,against:true}); break;
    case 'prone': condition('target','prone','Apply Prone'); break;
    case 'frightened': condition('target','frightened','Success · Frightened'); break;
    case 'fear': condition('attacker','frightened','Failure · Frightened'); break;
    case 'grappled': condition('attacker','grappled','Apply Grappled'); break;
    case 'slip': case 'slipped':
      condition('attacker','prone','Failure · Prone');
      if(code==='slipped')attacker('Success · Half Speed',{slow:true});
      break;
    case 'damaged':
      attacker('Add Reminder',{reminder:true,duration:{expiry:'shortRest'}});
      attacker('Thrown · Reduce Dexterity',{ability:'dex',die:2,combat:true});
      break;
    case 'strength': case 'dexterity':
      attacker(code==='strength'?'Reduce Strength':'Reduce Dexterity',{ability:code==='strength'?'str':'dex',combat:true});
      break;
    case 'exposed': target('Apply Wide Open',{exposed:true}); break;
    case 'slow': attacker('Apply Half Speed',{slow:true}); break;
    case 'setup': target('Next Attack · Disadvantage',{mode:'disadvantage',once:true}); break;
    case 'against': target('Next Attack vs. Attacker · Disadvantage',{mode:'disadvantage',against:true,once:true}); break;
    case 'exchange':
      attacker('Next Attack vs. Target',{mode:hitRoll?'advantage':'disadvantage',against:true,once:true});
      target('Next Attack vs. Attacker',{mode:hitRoll?'disadvantage':'advantage',against:true,once:true});
      break;
    case 'marked': attacker('Advantage vs. Target',{mode:'advantage',against:true,untilSwitch:true}); break;
    case 'advantage': case 'disadvantage':
      attacker(code==='advantage'?'Next Attack · Advantage':'Next Attack · Disadvantage',{mode:code,once:true,combat:hitRoll}); break;
    case 'spell': attacker('Next Spell Attack · Advantage',{mode:'advantage',spell:true,once:true}); break;
    case 'spellDisadvantage': attacker('Spell Attack Disadvantage',{mode:'disadvantage',spell:true,untilHit:true}); break;
    case 'weapon': attacker('Weapon Disadvantage',{mode:'disadvantage',weapon:true,combat:card.row===8}); break;
    case 'wound': case 'cut': target('Apply Bleeding',{bleed:code==='cut'?'1d2':'1d4',combat:true}); break;
    case 'attacker': case 'target': add(code,'Add Reminder',{reminder:true}); break;
  }
  if(!hitRoll && card.attackType==='melee' && ['counter','slip','fear'].includes(code))
    target('Next Attack vs. Attacker · Advantage',{mode:'advantage',against:true,once:true});
  for(const action of actions){
    if(action.combat)action.duration={expiry:'combatEnd'};
    if(action.status==='grappled'||action.slow)action.duration={expiry:card.row===2?'turnEnd':'turnStart'};
    if(!hitRoll && card.attackType==='magic')action.duration=magicDurations[card.row];
    if(hitRoll && card.attackType==='magic' && card.row===9)action.untilDamaged=true;
  }
  return actions;
}

const criticalData=effect=>effect.getFlag(ID,'criticalEffect');
const active=actor=>Array.from(actor?.effects??[]).filter(effect=>effect.active && criticalData(effect));
const rollEffects=new WeakMap();

export function prepareCriticalAttack(config,dialog,message) {
  const activity=config.subject;
  if(!activity?.actor)return;
  const targets=message?.data?.system?.targets;
  const descriptor=targets?.length===1 ? targets[0] : null;
  const target=descriptor?.actor ? fromUuidSync(descriptor.actor) : null;
  const consumed=[];
  for(const effect of active(activity.actor)){
    const rule=criticalData(effect);
    if(!rule.mode)continue;
    if(rule.opponent && rule.opponent!==target?.uuid){
      if(rule.untilSwitch && descriptor?.actor && rule.opponent!==descriptor.actor)consumed.push({effect});
      continue;
    }
    if(rule.spell && activity.item?.type!=='spell')continue;
    if(rule.weapon && rule.itemId!==activity.item?.id)continue;
    // Collide grants the immediate Unarmed Strike before its Advantage.
    const counter=rule.counterPending && activity.attack?.type?.classification==='unarmed';
    if(!counter)config[rule.mode]=true;
    if(rule.once || rule.untilHit)consumed.push({effect,counter,untilHit:rule.untilHit});
  }
  const defenses=active(target).map(criticalData);
  if(defenses.some(rule=>rule.exposed))config.advantage=true;
  if(Number.isFinite(descriptor?.ac) && defenses.some(rule=>rule.breach && rule.opponent===activity.actor.uuid)){
    descriptor.ac=Math.floor(descriptor.ac/2);
    config.target=descriptor.ac;
    for(const roll of config.rolls??[])if(roll.options)roll.options.target=descriptor.ac;
  }
  if(consumed.length)rollEffects.set(config,consumed);
}

// D&D 5e skips automatic expiry for effects carrying its manual temporary flag.
export function temporaryCriticalEffect(data) {
  const timed=Boolean(data.duration?.expiry) || Number.isFinite(data.duration?.value);
  data.flags??={};
  data.flags.dnd5e={...data.flags.dnd5e,isTemporary:!timed};
  data.showIcon=CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS;
  return data;
}

export function createCriticalEffect(actor,data,combat=game.combat) {
  // Foundry validates start before _preCreate can supply its defaults.
  const combatant=combat?.getCombatantsByActor(actor)[0];
  if(combatant){
    data.start={...CONFIG.ActiveEffect.documentClass.getEffectStart(combat),combatant:combatant.id};
  }
  return actor.createEmbeddedDocuments('ActiveEffect',[temporaryCriticalEffect(data)]);
}

function criticalIcon(action) {
  if(action.bleed)return 'blood';
  if(action.slow)return 'wingfoot';
  if(action.exposed || action.breach)return 'shield';
  if(action.ability)return 'degen';
  if(action.mode)return action.mode==='advantage'?'upgrade':'downgrade';
  return 'book';
}

const resolving=new Set();
async function applyAction(message,card,action,index,button) {
  if(!game.user.isGM || !message.author?.isGM)return;
  const attacker=await fromUuid(card.actor.actorUuid);
  const targeted=[...game.user.targets];
  const needsTarget=action.role==='target'||action.against;
  const original=needsTarget && card.targetToken ? (await fromUuid(card.targetToken))?.actor : null;
  const recipient=action.counterPending ? original : null;
  if(needsTarget && !recipient && targeted.length>1)throw Error('Target one token for this effect.');
  const target=needsTarget ? recipient ?? targeted[0]?.actor ?? original : null;
  if(action.counterPending && target && target.uuid===attacker?.uuid)throw Error('Target the opponent who gets the Unarmed Strike, not the attacker.');
  if(needsTarget && !target)throw Error('Target one token for this effect.');
  const actor=action.role==='attacker'?attacker:target;
  const opponent=action.role==='attacker'?target:attacker;
  if(!actor || (action.against&&!opponent))throw Error('The original attacker is unavailable.');
  const key=[message.id,index,actor.uuid].join(':');
  if(resolving.has(key))return;
  resolving.add(key);
  try {
    const duplicate=()=>Array.from(actor.effects).some(effect=>criticalData(effect)?.key===key);
    if(duplicate())throw Error('This effect is already on that actor.');
    const description=action.against ? ' against '+opponent.name : '';
    const confirm=await MorelordCore.ui.confirm({title:card.name,yesLabel:'Apply',noLabel:'Cancel',
      renderOptions:MorelordCore.ui.hostWindowOptions(button),
      content:'<p>'+e(action.label)+' on <strong>'+e(actor.name)+'</strong>'+e(description)+'?</p><p>'+e(card.text)+'</p>'});
    if(!confirm||duplicate())return;
    if(action.status && actor.statuses.has(action.status))throw Error('That condition is already active.');
    if(action.weapon && !actor.items.get(card.itemId))throw Error('The original weapon is unavailable.');
    const rule={...action,key,itemId:card.itemId,opponent:action.against?opponent.uuid:null,combatId:action.combat?game.combat?.id:null};
    const changes=[];
    const change=(key,type,value)=>changes.push({key,type,value:String(value)});
    let name=card.name;
    if(action.ability){
      const amount=Number(button.closest('.ml-chat-card').querySelector('[data-strain]').value);
      if(!Number.isInteger(amount)||amount<1||amount>(action.die??4))throw Error('Enter the rolled 1d'+(action.die??4)+' result.');
      change('system.abilities.'+action.ability+'.value','add',-amount);
      name+=' (−'+amount+' '+action.ability.toUpperCase()+')';
    }
    if(action.exposed){
      const dex=Math.max(0,actor.system.abilities.dex.mod);
      const cap=actor.system.attributes.ac.dex;
      change('system.attributes.ac.bonus','add',-Math.min(dex,Number.isFinite(cap)?Math.max(0,cap):dex));
    }
    if(action.slow)change('system.attributes.movement.multiplier','multiply',0.5);
    const data=action.status ? (await CONFIG.ActiveEffect.documentClass.fromStatusEffect(action.status,{parent:actor})).toObject() : {};
    data.name=action.status ? name+' · '+data.name : name+description;
    data.img??='icons/svg/'+criticalIcon(action)+'.svg';
    data.description='<p>'+e(card.text)+'</p>';
    data.changes=[...(data.changes??[]),...changes];
    data.origin=message.uuid;
    if(action.duration)data.duration={...action.duration};
    data.flags={...data.flags,[ID]:{criticalEffect:rule}};
    const [created]=await createCriticalEffect(actor,data);
    if(!created?.active)throw Error('Could not activate '+card.name+' on '+actor.name+'.');
    if(action.counterPending)button.textContent='Collide applied to '+actor.name;
    ui.notifications.info(data.name+' applied to '+actor.name+'.');
  } finally {resolving.delete(key);}
}

export function renderCriticalActions(message,html) {
  if(!game.user.isGM || !message.author?.isGM)return;
  const card=message.getFlag(ID,'criticalCard');
  const kind=message.getFlag(ID,'triggerResult')?.kind;
  if(!['critical-hit','critical-fumble'].includes(kind))return;
  const root=html.querySelector('.ml-chat-card');
  if(!card?.row || !root || root.querySelector('[data-critical-actions]'))return;
  const actions=criticalActions(kind,card);
  if(!actions.length)return;
  const controls=document.createElement('div');
  controls.className='ml-cluster';
  controls.dataset.criticalActions='';
  const strain=actions.find(action=>action.ability);
  if(strain){
    const die=strain.die??4;
    controls.innerHTML=`<label class="ml-field-auto"><span>Rolled 1d${die}</span><input type="number" min="1" max="${die}" step="1" data-strain required></label>`;
  }
  actions.forEach((action,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='ml-action-auto';
    button.textContent=(action.role==='attacker'?'Attacker · ':'Target · ')+action.label;
    button.addEventListener('click',event=>{
      event.stopPropagation();
      applyAction(message,card,action,index,button).catch(error=>ui.notifications.error(error.message));
    });
    controls.append(button);
  });
  root.append(controls);
}

export function initializeCriticalEffects() {
  Hooks.on('renderChatMessageHTML',renderCriticalActions);
  Hooks.on('dnd5e.preRollAttackV2',prepareCriticalAttack);
  Hooks.on('dnd5e.postAttackRollConfiguration',(rolls,config)=>{
    if(rolls.length && rollEffects.has(config))rollEffects.set(rolls[0],rollEffects.get(config));
  });
  Hooks.on('dnd5e.rollAttackV2',async rolls=>{
    if(!rolls?.length)return;
    const effects=rollEffects.get(rolls[0])??[];
    rollEffects.delete(rolls[0]);
    for(const {effect,counter,untilHit} of effects){
      if(!effect.isOwner)continue;
      if(untilHit && !rolls.some(roll=>roll.isCritical || (!roll.isFumble && roll.isSuccess)))continue;
      if(counter)await effect.update({[`flags.${ID}.criticalEffect.counterPending`]:false});
      else await effect.delete();
    }
  });
  Hooks.on('dnd5e.applyDamage',async (actor,amount,options={})=>{
    if(!(amount>0))return;
    const origin=options.origin??options.originatingMessage;
    const source=origin?.speaker && ChatMessage.getSpeakerActor(origin.speaker);
    const itemId=origin?.system?.item?.id??origin?.getAssociatedActivity?.()?.item?.id;
    for(const effect of active(actor)){
      const rule=criticalData(effect);
      if(effect.isOwner && (rule.untilDamaged || (rule.breach && source && rule.opponent===source.uuid)))await effect.delete();
    }
    if(source && itemId)for(const effect of active(source)){
      const rule=criticalData(effect);
      if(effect.isOwner && rule.weapon && rule.combat && rule.itemId===itemId)await effect.delete();
    }
  });
  Hooks.on('combatTurnChange',async (combat,previous,current)=>{
    if(!game.user.isActiveGM || current.round<previous.round || (current.round===previous.round && current.turn<=previous.turn))return;
    const combatant=combat.combatant;
    for(const effect of active(combatant?.actor)){
      const rule=criticalData(effect);
      if(!['1d2','1d4'].includes(rule.bleed) || (rule.combatId && rule.combatId!==combat.id))continue;
      await new Roll(rule.bleed).toMessage({speaker:ChatMessage.getSpeaker({actor:combatant.actor}),flavor:e(effect.name)+' · Bleeding damage'});
    }
  });
}
