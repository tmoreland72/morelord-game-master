import {assert} from '/modules/morelord-core/scripts/testing/in-game.js';
import {reviewHealthFix,waitHealth} from '/modules/morelord-core/scripts/testing/health-repairs.js';
import {saveGlobalTriggers} from '../global-triggers.mjs';
export async function verifyGameMasterHealth(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');const ID='morelord-game-master',health=game.modules.get('morelord-core').api.health,board=()=>game.settings.get(ID,'board');
 const id=foundry.utils.randomID(),missing=`RollTable.${foundry.utils.randomID()}`,trigger={id,name:'Health regression trigger',kind:'critical-hit',enabled:true,tableUuid:missing,tableId:missing.slice(10),sourceWorld:game.world.id,unknown:{preserve:true}};
 const table=await RollTable.create({name:'Health regression replacement',results:[]});
 const catalog=async()=>{const response=await fetch(foundry.utils.getRoute('morelord-game-master/triggers.json'),{cache:'no-store'});assert(response.ok,'Global catalog readable.');return (await response.json()).triggers;};
 try{
   await saveGlobalTriggers([...board().triggers,trigger]);let finding=(await health.scan()).findings.find(f=>f.repair?.target.recordId===id);
   assert(finding&&finding.technicalDetails.length===2,'Table aliases combine into one named finding.');
   await reviewHealthFix(finding.repair,{cancel:true});assert((await catalog()).find(t=>t.id===id).enabled,'Cancelled disable leaves authoritative catalog unchanged.');
   await reviewHealthFix(finding.repair);assert(!board().triggers.find(t=>t.id===id).enabled,'Confirmed repair disables trigger mirror.');assert(!(await catalog()).find(t=>t.id===id).enabled,'Disable persists to shared catalog.');
   finding=(await health.scan()).findings.find(f=>f.repair?.target.recordId===id);assert(finding.severity==='info','Disabled trigger is informational.');
   await reviewHealthFix(finding.repair,{action:'replace',replacement:table.uuid});const replaced=(await catalog()).find(t=>t.id===id);assert(replaced.tableUuid===table.uuid&&!replaced.enabled&&replaced.unknown.preserve,'Replacement preserves disabled state and extra fields.');
   await table.delete();finding=(await health.scan()).findings.find(f=>f.repair?.target.recordId===id);
   await reviewHealthFix(finding.repair,{action:'delete'});assert(!(await catalog()).some(t=>t.id===id),'Explicit deletion removes only trigger definition.');
 }finally{if(board().triggers.some(t=>t.id===id))await saveGlobalTriggers(board().triggers.filter(t=>t.id!==id));if(game.tables.has(table.id))await table.delete();}
}


export async function verifyRememberedCharacterHealth(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');const ID='morelord-game-master',health=game.modules.get('morelord-core').api.health,read=()=>game.settings.get(ID,'board');
 const missing=foundry.utils.randomID(),before=foundry.utils.deepClone(read().last.death),next=foundry.utils.deepClone(read());next.last.death={...before,actorIds:[...(before.actorIds??[]),missing]};await game.settings.set(ID,'board',next);
 try{await new Promise(resolve=>setTimeout(resolve,150));const finding=(await health.scan()).findings.find(f=>f.repair?.target.uuid===`Actor.${missing}`);assert(finding,'Missing remembered selection has a repair.');await reviewHealthFix(finding.repair);await waitHealth(()=>!read().last.death.actorIds.includes(missing),'remembered selection cleared');assert(JSON.stringify(read().last.death)===JSON.stringify(before),'Only the missing remembered character is removed; other roll settings remain.');}
 finally{const current=foundry.utils.deepClone(read());if(current.last.death.actorIds.includes(missing)){current.last.death.actorIds=current.last.death.actorIds.filter(id=>id!==missing);await game.settings.set(ID,'board',current);}}
}
