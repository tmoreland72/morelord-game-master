import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSituation, initializeSituations, changeSituation} from '../scripts/situations.mjs';

test('situations validate rewards and preserve only supported fields', () => {
  assert.equal(normalizeSituation({name: 'Ambush', gold: 0.29, xp: 10}).gold, 0.29);
  assert.throws(() => normalizeSituation({name: '', gold: 1}));
  assert.throws(() => normalizeSituation({name: 'Ambush', gold: -1}));
  assert.throws(() => normalizeSituation({name: 'Ambush', xp: 1.2}));
  assert.deepEqual(normalizeSituation({name: 'Ambush', macros: ['Macro.a', 'Macro.a'], awards: [{status: 'awarded'}]}).macros, ['Macro.a']);
  assert.equal(normalizeSituation({name: 'Ambush', awards: [{}]}).awards, undefined);
});
test('authority rejects players, detects stale saves, and never retries partial rewards', async () => {
  let records = [], handler, grants = 0;
  const actor = {type: 'character', uuid: 'Actor.a', name: 'A', system: {details: {xp: {value: 0}}}, update: async () => {throw Error('XP failed');}};
  const users = new Map([['gm', {isGM: true}], ['player', {isGM: false}]]);
  const channel = {on: (type, callback) => {handler = callback;}, executeAsGM: (type, data) => handler(data, {senderUserId: 'gm'})};
  globalThis.foundry = {utils: {randomID: () => 'one'}};
  globalThis.game = {user: {isGM: true}, users, actors:new Map([['a',actor]]),settings: {get: (_id,key) => key==='board'?{partyActorIds:['a']}:records, set: async (id, key, value) => {records = structuredClone(value);}}, modules: new Map([['morelord-core', {api: {socket: {createChannel: () => channel}, sources: {isUuidAllowed: () => true}, inventory: {}, currency: {copperRate: key => ({pp:1000,gp:100,ep:50,sp:10,cp:1}[key]), addCoins: async () => {grants++;}}}}]])};
  game.modules.get('morelord-core').active=true;
  globalThis.MorelordCore=game.modules.get('morelord-core').api;
  MorelordCore.ui={participation:{}};MorelordCore.rolls={skill:()=>{}};MorelordCore.currency.currencyToCp=()=>100;
  globalThis.fromUuid = async () => actor;
  try {
    initializeSituations();
    await assert.rejects(() => handler({action: 'save', value: {name: 'Bad'}}, {senderUserId: 'player'}), /GM-only/);
    const row = await changeSituation('save', {name: 'Ambush', coins:{gp:1}, xp: 1});
    await assert.rejects(() => changeSituation('save', {...row, name: 'Stale'}), /Another GM/);
    await assert.rejects(() => changeSituation('award', row, {actorUuid: actor.uuid}), /interrupted/);
    assert.equal(records[0].awards[0].status, 'needs-review');
    await assert.rejects(() => changeSituation('award', records[0], {actorUuid: actor.uuid}), /already been attempted/);
    assert.equal(grants, 1);
  } finally { delete globalThis.game; delete globalThis.foundry; delete globalThis.fromUuid; delete globalThis.MorelordCore; }
});

test('all coin denominations require nonnegative whole amounts', () => {
 const coins = {pp:1,gp:2,ep:3,sp:4,cp:5};
 assert.deepEqual(normalizeSituation({name:'Coins',coins}).coins,coins);
 for(const value of [-1,0.5,Infinity]) assert.throws(()=>normalizeSituation({name:'Coins',coins:{cp:value}}));
});
