import test from 'node:test';
import assert from 'node:assert/strict';
import {validRequest,finishSurge} from '../scripts/requests.mjs';

test('Wild Magic and Volatile Magic keep pending checks and follow-up tables public',async()=>{
  const ID='morelord-game-master';
  for(const surgeName of ['Wild Magic','Volatile Magic']) {
    const req={kind:'surge',surgeName,actorIds:['actor'],triggerId:'rule',tableUuid:'RollTable.table',blind:true};
    const request={author:{isGM:true},getFlag:()=>req,setFlag:async()=>{}};
    assert.equal(validRequest(request).blind,false);
    assert.equal(req.blind,true,'Reading a pending request must not mutate its stored flags.');
    let posted;
    globalThis.game={messages:[]};
    globalThis.ChatMessage={getSpeaker:()=>({actor:'actor'})};
    globalThis.fromUuid=async()=>({roll:async()=>({roll:{total:1},results:[]}),toMessage:async(_results,options)=>{posted=options;}});
    const actor={id:'actor',name:'Caster',getFlag:()=>null,setFlag:async()=>{}};
    const result={id:'result',rolls:[{total:1}],getFlag:()=>null,setFlag:async()=>{},update:async()=>{}};
    await finishSurge(request,actor,result);
    assert.equal(posted.messageData.blind,false);
    assert.deepEqual(posted.messageData.whisper,[]);
    assert.equal(posted.messageOptions.messageMode,'public');
  }
});
