import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {ID} from '../core.mjs';
import {renderCriticalActions} from '../critical-effects.mjs';

async function until(read,reason){
  for(let i=0;i<150;i++){
    const result=read();
    if(result)return result;
    await new Promise(resolve=>setTimeout(resolve,40));
  }
  throw Error(reason);
}

export const collideCheck={id:'game-master.collide-counter',async run(){
  assert(game.world.id==='dev1'&&game.user.isGM&&canvas.ready&&!game.user.targets.size,'Dev1 GM with no targets required.');
  const name='Collide fixture '+foundry.utils.randomID();
  const actor=await Actor.create({type:'npc',name});
  const root=document.createElement('div');
  root.innerHTML='<section class="ml-chat-card ml-stack"></section>';
  document.body.append(root);
  let token;
  try{
    const scene=canvas.scene;
    const data=await actor.getTokenDocument({actorLink:false,hidden:true,x:scene.dimensions.sceneX,y:scene.dimensions.sceneY},{parent:scene});
    [token]=await scene.createEmbeddedDocuments('Token',[data.toObject()]);
    const count=()=>token.object?.effects?.children.filter(child=>child instanceof PIXI.Sprite).length;
    await until(()=>token.object?.effects?.renderable,'Missing token');
    const baseline=count();
    const card={name:'Collide',row:8,attackType:'melee',actor:{actorUuid:actor.uuid},targetToken:token.uuid,text:'Unarmed opportunity attack, then Advantage.'};
    const id=foundry.utils.randomID();
    renderCriticalActions({id,uuid:'ChatMessage.'+id,author:game.user,getFlag:(_,key)=>key==='criticalCard'?card:{kind:'critical-fumble'}},root);
    root.querySelector('button').click();
    const dialog=await until(()=>[...document.querySelectorAll('.ml-confirm-dialog')].find(node=>node.textContent.includes(name)),'Missing Collide confirmation');
    dialog.querySelector('[data-action="yes"]').click();
    const find=()=>token.actor.effects.find(effect=>effect.getFlag(ID,'criticalEffect'));
    const effect=await until(find,'No Collide effect on synthetic opponent');
    assert(effect.isTemporary && effect.active && !actor.effects.size,'Temporary effect belongs to opponent only');
    await until(()=>count()===baseline+1,'No Collide token icon');
    const attack=async classification=>{
      const activityId=foundry.utils.randomID();
      const [item]=await token.actor.createEmbeddedDocuments('Item',[{type:'weapon',name:'Collide '+classification,system:{activities:{[activityId]:{_id:activityId,type:'attack',attack:{type:{classification,value:'melee'}}}}}}]);
      const subject=item.system.activities.get(activityId);
      // Only exercise the V2 attack hooks. The hidden fixture would otherwise
      // gain unrelated visibility modifiers from automated condition modules.
      const config={subject,hookNames:[],rolls:[{options:{}}]};
      const dialog={configure:false},message={create:false,data:{system:{targets:[{actor:actor.uuid}]}}};
      Hooks.callAll('dnd5e.preRollAttackV2',config,dialog,message);
      const rolls=await CONFIG.Dice.D20Roll.buildConfigure(config,dialog,message);
      Hooks.callAll('dnd5e.postAttackRollConfiguration',rolls,config,dialog,message);
      await CONFIG.Dice.D20Roll.buildEvaluate(rolls,config,message);
      Hooks.callAll('dnd5e.rollAttackV2',rolls,{subject,ammoUpdate:null});
      return rolls[0].hasAdvantage;
    };
    assert(!await attack('unarmed'),'Immediate Unarmed Strike consumed Collide Advantage.');
    await until(()=>find()?.getFlag(ID,'criticalEffect')?.counterPending===false,'Follow-up not ready.');
    const follow=await attack('weapon');
    await until(()=>!find()&&count()===baseline,'Collide should expire after the follow-up.');
    assert(follow,'Follow-up missing Advantage.');
  }finally{root.remove();try{await token?.delete();}finally{await actor.delete();}}
}};
