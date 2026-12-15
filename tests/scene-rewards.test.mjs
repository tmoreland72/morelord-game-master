import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSituation,situationItemRewards,initializeSituations,changeSituation,playSceneAssets} from '../scripts/situations.mjs';

test('legacy reward items retain quantity one; quantities and recipients survive saves',()=>{
  assert.deepEqual(situationItemRewards({items:['Item.a']}),[{uuid:'Item.a',quantity:1,actorUuid:''}]);
  const row=normalizeSituation({name:'Rewards',itemRewards:[{uuid:'Item.a',quantity:3,actorUuid:'Actor.a'}],coinMode:'party',rewardPartyUuid:'Actor.party'});
  assert.deepEqual(row.items,['Item.a']);assert.equal(row.itemRewards[0].quantity,3);assert.equal(row.itemRewards[0].actorUuid,'Actor.a');
  for(const quantity of [0,-1,1.5,Infinity,1000000])assert.throws(()=>normalizeSituation({name:'Bad',itemRewards:[{uuid:'Item.a',quantity}]}),/quantity/);
  assert.equal(normalizeSituation({name:'Old combat',combat:true}).combat,false);
});

async function fixture(run){
  let records=[],handler,sequence=0;
  const grants=[],coins=[];
  const a={id:'a',uuid:'Actor.a',name:'A',type:'character'},b={id:'b',uuid:'Actor.b',name:'B',type:'character'},party={id:'party',uuid:'Actor.party',name:'Party',type:'group'};
  const item={documentName:'Item',toObject:()=>({_id:'item',name:'Reward',system:{quantity:1}})};
  const documents=new Map([[a.uuid,a],[b.uuid,b],[party.uuid,party],['Item.reward',item]]);
  const api={socket:{createChannel:()=>({on:(_name,callback)=>{handler=callback;},executeAsGM:(_name,data)=>handler(data,{senderUserId:'gm'})})},sources:{isUuidAllowed:()=>true},ui:{participation:{listGroupCharacterActors:()=>[a,b]}},rolls:{skill:()=>{}},inventory:{addItems:async(actor,items)=>grants.push({actor:actor.uuid,quantity:items[0].system.quantity})},currency:{currencyToCp:()=>0,copperRate:key=>({pp:1000,gp:100,ep:50,sp:10,cp:1}[key]),addCoins:async(actor,amounts)=>coins.push({actor:actor.uuid,amounts})}};
  globalThis.foundry={utils:{randomID:()=>String(++sequence)}};
  globalThis.MorelordCore=api;
  globalThis.game={user:{isGM:true},users:new Map([['gm',{isGM:true}]]),actors:new Map([['a',a],['b',b],['party',party]]),modules:new Map([['morelord-core',{active:true,api}]]),settings:{get:(_id,key)=>key==='board'?{partyActorIds:['a','b']}:structuredClone(records),set:async(_id,_key,value)=>{records=structuredClone(value);}}};
  globalThis.fromUuid=async uuid=>documents.get(uuid);
  try{initializeSituations();await run({a,b,party,api,grants,coins,records:()=>records});}finally{delete globalThis.foundry;delete globalThis.MorelordCore;delete globalThis.game;delete globalThis.fromUuid;}
}

test('Scene items deliver exact quantities to individual recipients and coins to the Party; repeated awards are blocked',()=>fixture(async({a,party,grants,coins,records})=>{
  const row=await changeSituation('save',{name:'Party reward',rewardPartyUuid:party.uuid,coinMode:'party',coins:{gp:11},itemRewards:[{uuid:'Item.reward',quantity:4,actorUuid:a.uuid}]});
  await changeSituation('award',row,{coinRecipient:party.uuid,itemRecipients:{'Item.reward':a.uuid}});
  assert.deepEqual(grants,[{actor:a.uuid,quantity:4}]);assert.equal(coins[0].actor,party.uuid);assert.equal(coins[0].amounts.gp,11);
  await assert.rejects(()=>changeSituation('award',records()[0]),/already been attempted/);assert.equal(grants.length,1);assert.equal(coins.length,1);
}));

test('coin splits conserve the total, and unassigned or excluded items fail before any award is recorded',()=>fixture(async({api,coins,records})=>{
  const row=await changeSituation('save',{name:'Split',coinMode:'split',coins:{gp:1,cp:1}});
  await changeSituation('award',row);
  const total=coins.reduce((sum,row)=>sum+row.amounts.gp*100+row.amounts.sp*10+row.amounts.cp,0);
  assert.equal(total,101);assert.equal(coins.length,2);
  const missing=await changeSituation('save',{name:'Missing recipient',coins:{gp:2},itemRewards:[{uuid:'Item.reward',quantity:2}]});
  await assert.rejects(()=>changeSituation('award',missing),/Assign each/);assert.equal(records().at(-1).awards.length,0);assert.equal(coins.length,2);
  api.sources.isUuidAllowed=()=>false;
  await assert.rejects(()=>changeSituation('award',missing,{itemRecipients:{'Item.reward':'Actor.a'}}),/excluded/);assert.equal(records().at(-1).awards.length,0);
}));
