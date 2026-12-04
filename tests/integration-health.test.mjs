import test from 'node:test';
import assert from 'node:assert/strict';
import {createGameMasterHealth,applyReviewedTriggerRepair,triggerHealthReference} from '../scripts/integration-health.mjs';
function fixture(){
 const table={id:'new',uuid:'RollTable.new',name:'Replacement',documentName:'RollTable'};
 let board={last:{death:{actorIds:['missing','kept'],blind:true}},saved:[{id:'preserved'}],triggers:[{id:'rule',name:'Fixture rule',enabled:true,tableId:'missing',tableUuid:'RollTable.missing',sourceWorld:'dev1',unknown:{keep:1}}]};
 const game={user:{isGM:true},world:{id:'dev1'},tables:[table],actors:new Map(),modules:new Map([['morelord-core',{api:{health:{requireMissing:async()=>{}},sources:{isUuidAllowed:()=>true}}}]]),settings:{get:()=>board}};
 const api=createGameMasterHealth({game,updateBoard:async fn=>{const next=structuredClone(board);fn(next);board=next;},deathActors:()=>[{id:'newActor',uuid:'Actor.newActor',name:'Replacement'}]});
 return {game,api,table,get board(){return board;}};
}
test('trigger repairs preserve fields and enabled state; stale or unknown actions do not apply',async()=>{
 const {game,board,table}=fixture(),trigger=board.triggers[0],payload={target:{uuid:'RollTable.missing'},expected:JSON.stringify(trigger),action:'disable'};
 const options={game,requireMissing:async()=>{},resolveUuid:async()=>table};
 assert.deepEqual(await applyReviewedTriggerRepair(trigger,payload,options),{...trigger,enabled:false});
 const replaced=await applyReviewedTriggerRepair(trigger,{...payload,action:'replace',replacement:table.uuid},options);
 assert.equal(replaced.tableId,table.id);assert.equal(replaced.enabled,true);assert.deepEqual(replaced.unknown,trigger.unknown);
 assert.equal(await applyReviewedTriggerRepair(trigger,{...payload,action:'delete'},options),null);
 await assert.rejects(applyReviewedTriggerRepair({...trigger,name:'Changed'},payload,options),/changed/);
 await assert.rejects(applyReviewedTriggerRepair(trigger,{...payload,action:'other'},options),/Unsupported/);
 game.user.isGM=false;await assert.rejects(applyReviewedTriggerRepair(trigger,payload,options),/Only GMs/);
});
test('remembered character cleanup preserves sent presets and unrelated selections and rejects stale reviews',async()=>{
 const f=fixture(),target={kind:'remembered-death',uuid:'Actor.missing'},review=f.api.prepareRepair(target);
 await f.api.applyRepair({target,expected:review.expected,action:'clear'});
 assert.deepEqual(f.board.last.death,{actorIds:['kept'],blind:true});assert.deepEqual(f.board.saved,[{id:'preserved'}]);
 const g=fixture(),r=g.api.prepareRepair(target);g.board.last.death.blind=false;
 await assert.rejects(g.api.applyRepair({target,expected:r.expected,action:'clear'}),/changed/);assert.deepEqual(g.board.last.death.actorIds,['missing','kept']);
 const h=fixture();await h.api.applyRepair({target,expected:h.api.prepareRepair(target).expected,action:'replace',replacement:'Actor.newActor'});assert.deepEqual(h.board.last.death.actorIds,['newActor','kept']);
});
test('friendly trigger findings deduplicate aliases, suppress legacy history, and honor cross-world name lookup',()=>{
 const {api,board,game,table}=fixture(),describe=path=>api.describeReference({settingKey:'board',data:board,path,uuid:'RollTable.missing'});
 assert.equal(describe('legacyWorldTriggers.0.tableId').ignore,true);
 assert.equal(describe('triggers.0.tableId').dedupeKey,describe('triggers.0.tableUuid').dedupeKey);
 assert.equal(describe('triggers.0.tableId').severity,'error');board.triggers[0].enabled=false;assert.equal(describe('triggers.0.tableId').severity,'info');
 assert.equal(triggerHealthReference({...board.triggers[0],sourceWorld:'other',tableName:table.name},game),table.uuid);
});
