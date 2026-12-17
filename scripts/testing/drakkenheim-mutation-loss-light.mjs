import {assert} from '/modules/morelord-core/scripts/testing/in-game.js';
import {applyMutation,mutationTable} from '../drakkenheim-mutations.mjs';
import {resolveMutationLoss} from '../drakkenheim-mutation-removal.mjs';
const ID='morelord-game-master';
const managed=actor=>actor.effects.filter(effect=>effect.getFlag(ID,'mutation'));
async function until(check){const end=Date.now()+20000;while(!check()){if(Date.now()>end)throw Error('Timed out waiting for mutation loss/light synchronization.');await new Promise(resolve=>setTimeout(resolve,50));}}
async function cleanup(actor,scene,messages){if(!actor)return;await actor.update({'flags.drakkenheim.contamination':0});try{await until(()=>!managed(actor).length&&actor.getFlag(ID,'mutationLoss')?.complete!==false&&!actor.prototypeToken.getFlag(ID,'mutationLight'));}catch(error){console.warn('Fixture cleanup timeout',actor.id,error.message);}await scene?.delete();for(const message of game.messages.filter(message=>!messages.has(message.id)&&(message.speaker?.actor===actor.id||message.getFlag(ID,'request')?.actorIds?.includes(actor.id))))await message.delete();await actor.delete();}

export const mutationLossCheck={id:'game-master.random-mutation-loss',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');let actor,stage='setup';const messages=new Set(game.messages.map(message=>message.id));
 try{
  actor=await Actor.create({name:'Random mutation loss fixture',type:'character',flags:{drakkenheim:{contamination:5}},items:[{name:'Unrelated fixture feature',type:'feat'}],effects:[{name:'Unrelated fixture effect',type:'base'}]});
  const table=await mutationTable();for(const name of ['Rasping','Rotting','Shedding'])await applyMutation(actor,table.results.find(row=>row.name===name),'loss-regression');assert(managed(actor).length===3,'Three distinct mutation reminders exist.');
  stage='one level';await actor.update({'flags.drakkenheim.contamination':4});await until(()=>actor.getFlag(ID,'mutationLoss')?.after===4&&actor.getFlag(ID,'mutationLoss')?.complete);
  const first=actor.getFlag(ID,'mutationLoss');assert(first.selected.length===1&&managed(actor).length===2,'Losing one level removes one random mutation.');assert(actor.items.filter(item=>item.getFlag(ID,'mutation')).length===2,'The selected mutation feature is removed too.');
  await resolveMutationLoss(actor,{id:first.id,before:5,after:4});assert(managed(actor).length===2,'Replaying an update cannot remove another mutation.');assert(game.messages.filter(message=>message.getFlag(ID,'mutationLossChange')===first.id).length===1,'The loss is announced once.');
  stage='two levels';await actor.update({'flags.drakkenheim.contamination':2});await until(()=>actor.getFlag(ID,'mutationLoss')?.after===2&&actor.getFlag(ID,'mutationLoss')?.complete);
  const second=actor.getFlag(ID,'mutationLoss');assert(second.selected.length===2&&new Set(second.selected.map(row=>row.key)).size===2&&!managed(actor).length,'Losing two levels removes two distinct mutations.');assert(actor.items.some(item=>item.name==='Unrelated fixture feature')&&actor.effects.some(effect=>effect.name==='Unrelated fixture effect'),'Unrelated character documents remain.');
 }catch(error){error.message+=' ['+stage+'] '+JSON.stringify({level:actor?.flags.drakkenheim.contamination,loss:actor?.getFlag(ID,'mutationLoss'),mutations:actor&&managed(actor).map(effect=>effect.name)});throw error;}finally{await cleanup(actor,null,messages);}
}};

export const mutationLightCheck={id:'game-master.lambent-glow-visible-light-fields',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');let actor,scene;const messages=new Set(game.messages.map(message=>message.id));
 try{
  actor=await Actor.create({name:'Lambent light regression fixture',type:'character',flags:{drakkenheim:{contamination:3}},prototypeToken:{actorLink:true,light:{dim:2,bright:1}}});
  scene=await Scene.create({name:'Lambent light regression scene',width:1000,height:1000});const [existing]=await scene.createEmbeddedDocuments('Token',[{name:actor.name,actorId:actor.id,actorLink:true,light:{dim:4,bright:2}}]);
  const table=await mutationTable();await applyMutation(actor,table.results.find(row=>row.name==='Lambent Glow'),'light-regression');
  await until(()=>actor.prototypeToken._source.light.dim===10&&existing._source.light.dim===10);assert(existing.light.dim>=10,'Existing tokens emit the effect light.');assert(existing._source.light.bright===2,'Existing brighter light is preserved.');
  const config=new foundry.applications.sheets.TokenConfig({document:existing});
  try{await config.render({force:true});config.changeTab('light','sheet');await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));assert(Number(config.element.querySelector('[name="light.dim"]').value)===10&&Number(config.element.querySelector('[name="light.bright"]').value)===2,'Rendered Token Configuration shows the actual glow radii.');assert(config.element.querySelector('[data-tab="light"].active'),'The light tab is visible.');}finally{await config.close();}
  const document=await actor.getTokenDocument({x:200,y:200});const [placed]=await scene.createEmbeddedDocuments('Token',[document.toObject()]);await until(()=>placed._source.light.dim===10);assert(placed.light.dim>=10,'Newly placed tokens inherit the visible glow.');
  await existing.update({'light.dim':60,'light.bright':30});await until(()=>existing.getFlag(ID,'mutationLight')?.prior.dim===60);
  const effect=managed(actor).find(effect=>effect.name==='Lambent Glow');await effect.update({disabled:true});await until(()=>actor.prototypeToken._source.light.dim===2&&placed._source.light.dim===2);assert(existing._source.light.dim===60&&existing._source.light.bright===30,'Disabling the glow preserves manual lighting edits.');
  await effect.update({disabled:false});await until(()=>actor.prototypeToken._source.light.dim===10&&placed._source.light.dim===10);
  await actor.update({'flags.drakkenheim.contamination':4});await until(()=>actor.prototypeToken._source.light.bright===30&&placed._source.light.bright===30);assert(placed.light.bright>=30,'Four levels emits bright 30 feet.');
  await actor.update({'flags.drakkenheim.contamination':3});await until(()=>!managed(actor).length&&actor.getFlag(ID,'mutationLoss')?.complete&&actor.prototypeToken._source.light.dim===2&&placed._source.light.dim===2);
  assert(!actor.items.some(item=>item.getFlag(ID,'mutation')),'Losing the sole mutation removes its feature.');assert(existing._source.light.dim===60&&existing._source.light.bright===30,'Mutation loss preserves the edited torch/light radii.');assert(!placed.getFlag(ID,'mutationLight')&&!actor.prototypeToken.getFlag(ID,'mutationLight'),'Managed-light flags are cleaned up.');
 }finally{await cleanup(actor,scene,messages);}
}};
