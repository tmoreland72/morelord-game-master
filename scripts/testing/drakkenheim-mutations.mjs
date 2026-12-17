import {assert} from '/modules/morelord-core/scripts/testing/in-game.js';
import {installMutationTrigger,applyMutation,finishMutation} from '../drakkenheim-mutations.mjs';
import {createRequest} from '../requests.mjs';
const ID='morelord-game-master';
async function waitFor(check) {const end=Date.now()+10000;while(!check()){if(Date.now()>end)throw Error('Timed out waiting for the active GM to refresh mutation effects.');await new Promise(resolve=>setTimeout(resolve,50));}}

export const mutationCheck={id:'game-master.drakkenheim-contamination-mutation',async run(){
  assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
  let stage='create';
  let actor,scene,table;const handles=[],requests=[],messages=new Set(game.messages.map(message=>message.id));let queue=Promise.resolve();
  try {
    actor=await Actor.create({name:'Mutation regression fixture',type:'character',system:{attributes:{movement:{speeds:{walk:30}}}},flags:{drakkenheim:{contamination:0}}});
    installMutationTrigger({trigger:{id:'mutation-regression'},Hooks:{on(name,fn){const handle=Hooks.on(name,(subject,...args)=>subject.id===actor.id?fn(subject,...args):undefined);handles.push([name,handle]);}},enqueue(fn){queue=queue.then(fn);return queue;}},{coordinator:()=>game.user,request:async config=>{requests.push(await createRequest(config));}});
    await actor.update({'flags.drakkenheim.contamination':2});await queue;
    assert(requests.length===2,'A jump from zero to two creates two player/GM chat requests.');
    const checks=requests.map(message=>message.getFlag(ID,'request'));
    assert(checks.every(req=>req.kind==='surge'&&req.actorIds[0]===actor.id),'Use shared recipient routing for this character.');
    assert(checks[0].mutationLevel===1&&checks[1].mutationLevel===2,'Each gained level has its own threshold.');
    await actor.update({'flags.drakkenheim.contamination':1});await queue;assert(requests.length===2,'Reducing contamination does not request another roll.');
    stage='apply effects';
    const source=await fromUuid(checks[0].tableUuid);
    for(const name of ['Lambent Glow','Spiked Growths','Aquatic Adaptation','Chitinous Skin']) {
      const row=source.results.find(row=>row.name===name);assert(row,`${name} source exists.`);await applyMutation(actor,row,`mutation-regression-${name}`);
    }
    stage='create token';
    scene=await Scene.create({name:'Mutation regression scene',width:1000,height:1000});
    const [token]=await scene.createEmbeddedDocuments('Token',[{name:actor.name,actorId:actor.id,actorLink:true}]);
    assert(actor.system.attributes.movement.speeds.swim>=actor.system.attributes.movement.speeds.walk,`Swimming speed ${actor.system.attributes.movement.speeds.swim} uses walking speed ${actor.system.attributes.movement.speeds.walk}.`);
    assert(token.light.dim>=10,'Lambent Glow applies native token light.');
    const ac=actor.system.attributes.ac.value;
    stage='increase to four';
    await actor.update({'flags.drakkenheim.contamination':4});await queue;await waitFor(()=>token.light.bright>=30&&actor.system.attributes.ac.value===ac+1);
    assert(token.light.bright>=30,'Four levels increases Lambent Glow to bright 30.');
    assert(actor.system.attributes.ac.value===ac+1,'Four levels increases Chitinous Skin from +1 to +2.');
    assert(actor.items.find(item=>item.name==='Spiked Growths').system.activities.some(activity=>activity.type==='damage'),'Spiked Growths has a native damage activity.');
    stage='resolve mutation';
    table=await RollTable.create({name:'Mutation regression deterministic',formula:'1',results:[{type:'text',name:'Rasping',description:'<p>Regression fixture.</p>',range:[1,1],weight:1}]});
    const req={...checks[0],tableUuid:table.uuid};await requests[0].setFlag(ID,'request',req);
    const result=await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),rolls:[await new Roll('1d6').evaluate({minimize:true,allowInteractive:false})]});
    await finishMutation(requests[0],actor,result,req);await finishMutation(requests[0],actor,result,req);
    assert(actor.effects.filter(effect=>effect.name==='Rasping').length===1,'A check equal to contamination applies one mutation, even after retry.');
    assert(game.messages.filter(message=>message.getFlag(ID,'mutationDraw')===`${result.id}:0`).length===1,'Retry does not draw or publish twice.');
    stage='zero cleanup';
    await actor.update({'flags.drakkenheim.contamination':0});await queue;await waitFor(()=>!actor.effects.some(effect=>effect.getFlag(ID,'mutation'))&&!actor.items.some(item=>item.getFlag(ID,'mutation'))&&actor.getFlag(ID,'mutationLoss')?.complete!==false);
    assert(!actor.effects.some(effect=>effect.getFlag(ID,'mutation'))&&!actor.items.some(item=>item.getFlag(ID,'mutation')),'Zero contamination removes owned mutation effects and features.');
  } catch(error) {error.message+=` [${stage}] ${error.stack}`;throw error;} finally {
    for(const [name,handle] of handles)Hooks.off(name,handle);
    await queue.catch(()=>{});
    for(const message of game.messages.filter(message=>!messages.has(message.id)&&(message.speaker?.actor===actor?.id||message.getFlag(ID,'request')?.actorIds?.includes(actor?.id))))await message.delete();
    await scene?.delete();await table?.delete();await actor?.delete();
  }
}};
