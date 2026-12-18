import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {applyMutation,mutationTable} from '../drakkenheim-mutations.mjs';
const ID='morelord-game-master';
export const mutationClearEyelessCheck={id:'game-master.clear-five-contamination-one-eyeless-sight',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 let actor,token,sheet,hook,timer;const messages=new Set(game.messages.map(message=>message.id));let writes=0,ticks=0,maxLag=0,last=performance.now();
 const until=async read=>{const end=performance.now()+15000;while(!read()){assert(performance.now()<end,'Eyeless Sight cleanup timed out.');await new Promise(resolve=>setTimeout(resolve,25));}};
 try{
  const table=await mutationTable(),row=table.results.find(row=>row.name==='Eyeless Sight');assert(row,'Eyeless Sight source required.');
  actor=await Actor.create({name:'Eyeless Sight cleanup regression',type:'character',flags:{drakkenheim:{contamination:5}},prototypeToken:{actorLink:true}});
  await applyMutation(actor,row,'eyeless-cleanup-regression');
  assert(actor.effects.filter(effect=>effect.getFlag(ID,'mutation')).length===1,'Exactly one mutation required.');
  const [placed]=await canvas.scene.createEmbeddedDocuments('Token',[{...(await actor.getTokenDocument({x:-1000,y:-1000})).toObject(),actorLink:true}]);token=placed;
  sheet=actor.sheet;await sheet.render({force:true});await new Promise(resolve=>setTimeout(resolve,250));
  hook=Hooks.on('updateActor',updated=>{if(updated.id===actor.id)writes++;});
  last=performance.now();timer=setInterval(()=>{const now=performance.now();maxLag=Math.max(maxLag,now-last-25);last=now;ticks++;},25);
  const start=performance.now();
  await actor.update({'flags.drakkenheim.contamination':0});
  await until(()=>actor.getFlag(ID,'mutationLoss')?.complete&&!actor.effects.some(effect=>effect.getFlag(ID,'mutation'))&&!actor.items.some(item=>item.getFlag(ID,'mutation')));
  const elapsedMs=Math.round(performance.now()-start);await new Promise(resolve=>setTimeout(resolve,500));
  assert(writes<=8,'One mutation cleanup must not cause repeated actor-update churn.');
  assert(game.messages.filter(message=>message.getFlag(ID,'mutationLossChange')===actor.getFlag(ID,'mutationLoss').id).length===1,'Clear contamination must announce one loss.');
  assert(!actor.system.attributes.senses.ranges?.blindsight,'Eyeless Sight blindsight must be removed.');
  globalThis.eyelessCleanupMetrics={elapsedMs,actorUpdates:writes,eventLoopTicks:ticks,maxEventLoopLagMs:Math.round(maxLag)};
 }finally{
  if(timer)clearInterval(timer);if(hook)Hooks.off('updateActor',hook);await sheet?.close();await token?.delete();
  if(actor){for(const message of game.messages.filter(message=>!messages.has(message.id)&&(message.speaker?.actor===actor.id||message.getFlag(ID,'request')?.actorIds?.includes(actor.id))))await message.delete();await actor.delete();}
 }
}};
