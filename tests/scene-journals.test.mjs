import test from 'node:test';
import assert from 'node:assert/strict';
import {journalKey, journalLabel} from '../scripts/scene-journals.mjs';
import {normalizeSituation, runSituationAction, playSceneAssets} from '../scripts/situations.mjs';

test('Scene cards and Play retain distinct journal headings and fall back to the page', async () => {
  const calls = [];
  const parent = {documentName:'JournalEntry',sheet:{render:options=>calls.push(options)}};
  const page = {parent, id:'p', name:'Chapter', documentName:'JournalEntryPage',
    uuid:'JournalEntry.j.JournalEntryPage.p', toc:{one:{slug:'one',text:'One'},two:{slug:'two',text:'Two'}}};
  const sources = {isUuidAllowed:uuid=>uuid===page.uuid};
  globalThis.game = {user:{isGM:true}, modules:new Map([
    ['morelord-core',{api:{sources}}],
    ['morelord-game-master',{api:{sounds:{stopAll:async()=>{}}}}]
  ])};
  globalThis.fromUuid = async uuid => { assert.equal(uuid,page.uuid); return page; };
  const keys = ['one','two','one'].map(slug=>journalKey(page,{anchor:{slug}}));
  const row = normalizeSituation({name:'Chapter links',journals:keys});
  assert.deepEqual(row.journals,keys.slice(0,2));
  assert.equal(journalKey(page,{}),page.uuid);
  assert.equal(journalLabel(page,keys[0]),'One');
  await playSceneAssets(row);
  assert.deepEqual(calls.map(o=>[o.pageId,o.anchor]),[['p','one'],['p','two']]);
  await runSituationAction(row,'journal',keys[0]);
  assert.equal(calls.at(-1).anchor,'one');
  delete page.toc.one;
  await runSituationAction(row,'journal',keys[0]);
  assert.equal(calls.at(-1).pageId,'p');
  assert.equal(calls.at(-1).anchor,undefined);
  sources.isUuidAllowed=()=>false;
  await assert.rejects(runSituationAction(row,'journal',keys[1]),/Configure Sources/);
});
