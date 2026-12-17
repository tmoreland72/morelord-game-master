import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {createCriticalEffect,criticalActions} from '../critical-effects.mjs';

export const snaggedCheck={id:'game-master.snagged-combat-start',async run(){
  assert(game.world.id==='dev1' && game.user.isGM && canvas.ready,'Dev1 GM and canvas required.');
  const scene=canvas.scene;
  const actor=await Actor.create({type:'npc',name:'Snagged fixture '+foundry.utils.randomID()});
  let token;
  try{
    const data=await actor.getTokenDocument({actorLink:false,hidden:true,x:scene.dimensions.sceneX,y:scene.dimensions.sceneY},{parent:scene});
    [token]=await scene.createEmbeddedDocuments('Token',[data.toObject()]);
    const id=foundry.utils.randomID();
    // Keep the encounter in memory so the GM's combat and world time are untouched.
    const combat=new Combat({_id:foundry.utils.randomID(),scene:scene.id,round:2,turn:0,combatants:[
      {_id:id,sceneId:scene.id,tokenId:token.id,actorId:actor.id,initiative:12}
    ]});
    const subject=token.actor;
    assert(subject.isToken && combat.getCombatantsByActor(subject)[0]?.id===id,'Missing synthetic combatant.');
    const [rule]=criticalActions('critical-fumble',{attackType:'ranged',row:3});
    const Effect=CONFIG.ActiveEffect.documentClass;
    const status=(await Effect.fromStatusEffect(rule.status,{parent:subject})).toObject();
    status.duration=rule.duration;
    let reproduced=false;
    try{new Effect({...status,start:{combatant:id}},{parent:subject});}
    catch(error){reproduced=/time.*undefined/i.test(error.message);}
    assert(reproduced,'Expected a missing time error with the former partial start.');
    const [effect]=await createCriticalEffect(subject,status,combat);
    assert(effect?.active && subject.statuses.has('grappled'),'Snagged must apply Grappled to the token.');
    assert(Number.isFinite(effect.start.time) && effect.start.combatant===id,'Missing native start data.');
    assert(effect.isTemporary && effect.isExpiryTrackable && effect.isExpiryEvent('turnStart',{combat}),'Grappled must expire at the combatant’s next turn start.');
    await effect.delete();
    assert(!subject.statuses.has('grappled'),'Grappled must clear on removal.');
    const [inspired]=criticalActions('critical-hit',{attackType:'magic',row:7});
    const [bonus]=await createCriticalEffect(subject,{name:'Inspired',flags:{'morelord-game-master':{criticalEffect:inspired}}},combat);
    assert(bonus?.isTemporary && bonus.active && Number.isFinite(bonus.start.time),'Inspired must be active and temporary.');
    for(const type of ['weapon','spell']){
      const activityId=foundry.utils.randomID();
      const [item]=await subject.createEmbeddedDocuments('Item',[{type,name:'Inspired '+type,system:{activities:{[activityId]:{_id:activityId,type:'attack',attack:{type:{classification:type,value:'melee'}}}}}}]);
      const config={subject:item.system.activities.get(activityId),hookNames:[],rolls:[{options:{}}]};
      const dialog={configure:false},message={create:false};
      Hooks.callAll('dnd5e.preRollAttackV2',config,dialog,message);
      const rolls=await CONFIG.Dice.D20Roll.buildConfigure(config,dialog,message);
      Hooks.callAll('dnd5e.postAttackRollConfiguration',rolls,config,message);
      await CONFIG.Dice.D20Roll.buildEvaluate(rolls,config,message);
      assert(rolls[0].hasAdvantage===(type==='spell'),'Inspired only affects spell attacks.');
      Hooks.callAll('dnd5e.rollAttackV2',rolls,{subject:config.subject,ammoUpdate:null});
      if(type==='weapon')assert(subject.effects.has(bonus.id),'Weapon attacks must preserve Inspired.');
    }
    for(let i=0;i<80&&subject.effects.has(bonus.id);i++)await new Promise(resolve=>setTimeout(resolve,50));
    assert(!subject.effects.has(bonus.id),'Inspired must end after a spell attack.');
    const reminders=[];
    for(const row of [3,8]){
      const [action]=criticalActions('critical-fumble',{attackType:'magic',row});
      const [reminder]=await createCriticalEffect(actor,{name:'Rest fixture '+row,duration:action.duration},null);
      reminders.push(reminder.id);
    }
    const rest=type=>actor.initiateRest({type,dialog:false,chat:false,advanceTime:false,advanceBastionTurn:false,autoHD:false});
    await rest('short');
    assert(!actor.effects.has(reminders[0])&&actor.effects.has(reminders[1]),'Short Rest must clear Short Circuit and preserve Unstable.');
    await rest('long');
    assert(!actor.effects.has(reminders[1]),'Long Rest must clear Unstable.');
  }finally{try{await token?.delete();}finally{await actor.delete();}}
}};
