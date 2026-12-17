import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeGlobalTriggers,saveGlobalTriggers,repairGlobalTrigger} from '../scripts/global-triggers.mjs';

test('global triggers populate new worlds for every GM, repair empty catalogs, and reject player writes',async()=>{
  let file,board={saved:[{id:'local-roll'}],last:{die:8},triggers:[{id:'legacy',kind:'world-clock',enabled:true}]};
  const gm={id:'gm',isGM:true,active:true},player={id:'player',isGM:false};
  const handlers=new Map(),channel={on:(name,fn)=>handlers.set(name,fn),executeAsUser:(name,data)=>handlers.get(name)(data,{senderUserId:game.user.id})};
  globalThis.MorelordCore={socket:{createChannel:()=>channel},ui:{participation:{}},rolls:{skill(){}},users:{list:()=>[gm]}};
  globalThis.game={world:{id:'first'},user:gm,users:new Map([[gm.id,gm],[player.id,player]]),modules:new Map([['morelord-core',{active:true}]]),settings:{get:()=>board,set:async(_id,_key,value)=>{board=structuredClone(value);}}};
  globalThis.foundry={utils:{deepClone:structuredClone,getRoute:p=>p},applications:{apps:{FilePicker:{browse:async()=>({dirs:[]}),createDirectory:async()=>{},upload:async(_source,_path,value)=>{file=JSON.parse(await value.text());return {path:'morelord-game-master/triggers.json'};}}}}};
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async()=>file ? Response.json(file) : new Response('',{status:404});
  try {
    await initializeGlobalTriggers();assert.equal(file.triggers[0].id,'legacy');assert.equal(file.triggers[0].sourceWorld,'first');
    assert.equal(file.macroMigration,6);assert.equal(file.triggers.length,10);assert.equal(file.triggers[0].enabled,true);assert.ok(file.triggers.slice(1).every(t=>!t.enabled));
    assert.equal(board.saved[0].id,'local-roll');assert.equal(board.last.die,8);assert.equal(board.legacyWorldTriggers[0].id,'legacy');
    game.world.id='second';board={saved:[{id:'second-roll'}],triggers:[{id:'second-legacy'}]};
    await initializeGlobalTriggers();assert.equal(board.triggers[0].id,'legacy');assert.equal(board.saved[0].id,'second-roll');assert.equal(board.legacyWorldTriggers[0].id,'second-legacy');
    await saveGlobalTriggers([]);assert.deepEqual(file.triggers,[]);
    await initializeGlobalTriggers();assert.equal(board.triggers.length,10);assert.ok(board.triggers.every(t=>!t.enabled));
    game.user=player;assert.throws(()=>saveGlobalTriggers([{id:'unauthorized'}]),/Only GMs/);assert.equal(file.triggers.length,10);
    game.user=gm;const kept=structuredClone(file.triggers),fixture={id:'repair-fixture',name:'Missing table',kind:'critical-hit',enabled:true,tableUuid:'RollTable.missing',tableId:'missing',sourceWorld:game.world.id,extra:{keep:true}};
    game.modules.get('morelord-core').api={health:{requireMissing:async()=>{}}};await saveGlobalTriggers([...kept,fixture]);
    const payload={target:{recordId:fixture.id,uuid:fixture.tableUuid},expected:JSON.stringify(fixture),action:'disable'};
    await repairGlobalTrigger(payload);assert.equal(file.triggers.find(t=>t.id===fixture.id).enabled,false);assert.deepEqual(board.triggers.find(t=>t.id===fixture.id).extra,{keep:true});assert.equal(file.triggers.length,kept.length+1);
    await assert.rejects(repairGlobalTrigger(payload),/changed/);assert.equal(file.triggers.length,kept.length+1);
    await saveGlobalTriggers(kept);
    const secondGM={id:'second-gm',isGM:true,active:true};game.users.set(secondGM.id,secondGM);game.user=secondGM;board={triggers:[]};
    await initializeGlobalTriggers();assert.equal(board.triggers.length,10);assert.ok(board.triggers.every(t=>!t.enabled));
    game.user=gm;file={version:1,macroMigration:1,triggers:[{id:'volatile-magic',kind:'volatile',enabled:false}]};await initializeGlobalTriggers();assert.equal(file.triggers.length,10);assert.ok(file.triggers.every(t=>!t.enabled));
    file={version:1,macroMigration:2,triggers:[{id:'kept',kind:'sneak',enabled:true}]};
    await initializeGlobalTriggers();assert.deepEqual(file.triggers.map(t=>t.kind),['sneak','hunters-mark','ammo-recovery','critical-hit','critical-fumble','drakkenheim-mutation']);assert.equal(file.triggers[0].enabled,true);assert.equal(file.triggers[1].enabled,false);
    await saveGlobalTriggers(file.triggers.filter(t=>t.kind!=='hunters-mark'));await initializeGlobalTriggers();assert.equal(file.triggers.length,5);
    file={version:1,macroMigration:5,triggers:[{id:'custom',kind:'sneak',enabled:true}]};
    await initializeGlobalTriggers();assert.equal(file.macroMigration,6);assert.equal(file.triggers[0].enabled,true);assert.equal(file.triggers[1].kind,'drakkenheim-mutation');assert.equal(file.triggers[1].enabled,false);
    await saveGlobalTriggers(file.triggers.slice(0,1));await initializeGlobalTriggers();assert.equal(file.triggers.length,1);
    file={version:2,triggers:[]};await assert.rejects(initializeGlobalTriggers,/Invalid global trigger/);
  } finally {globalThis.fetch=originalFetch;}
});
