const ID='morelord-game-master';
export function triggerHealthReference(trigger,game=globalThis.game){
 if(trigger.tableUuid?.startsWith('Compendium.'))return trigger.tableUuid;
 if(trigger.sourceWorld&&trigger.sourceWorld!==game.world.id)return game.tables.find(table=>table.name===trigger.tableName)?.uuid??trigger.tableUuid??(trigger.tableId?`RollTable.${trigger.tableId}`:null);
 return trigger.tableUuid??(trigger.tableId?`RollTable.${trigger.tableId}`:null);
}
export async function applyReviewedTriggerRepair(trigger,payload,{game=globalThis.game,requireMissing=uuid=>game.modules.get('morelord-core').api.health.requireMissing(uuid),resolveUuid=globalThis.fromUuid}={}){
 if(!game.user?.isGM)throw Error('Only GMs can repair global triggers.');
 if(!trigger||JSON.stringify(trigger)!==payload.expected)throw Error('The trigger changed since this review. Scan again.');
 const uuid=triggerHealthReference(trigger,game);if(!uuid||uuid!==payload.target.uuid)throw Error('This trigger reference changed. Scan again.');
 await requireMissing(uuid);
 if(payload.action==='delete')return null;
 if(payload.action==='disable')return {...trigger,enabled:false};
 if(payload.action==='replace'){
   const table=game.tables.find(table=>table.uuid===payload.replacement);if(!table||table.documentName!=='RollTable')throw Error('Choose an available world RollTable.');
   if(game.modules.get('morelord-core').api.sources?.isUuidAllowed&&!game.modules.get('morelord-core').api.sources.isUuidAllowed(table.uuid))throw Error('The replacement source is disabled.');
   const resolved=await resolveUuid(table.uuid);if(!resolved)throw Error('The replacement table is no longer available.');
   return {...trigger,tableUuid:table.uuid,tableId:table.id,tableName:table.name,sourceWorld:game.world.id};
 }
 throw Error('Unsupported trigger repair.');
}
export function createGameMasterHealth({game=globalThis.game,updateBoard,repairTrigger,openRequests,openTriggers,deathActors=()=>[...game.actors].filter(actor=>actor.type==='character')}={}){
 const board=()=>game.settings.get(ID,'board');
 const gm=()=>{if(!game.user?.isGM)throw Error('Only GMs can repair roll-request settings.');};
 const load=target=>{gm();if(target?.kind==='remembered-death'){
   if(!/^Actor\.[\w-]+$/.test(target.uuid??'')||!board().last?.death?.actorIds?.includes(target.uuid.slice(6)))throw Error('This remembered selection changed. Scan again.');return board().last.death;
 }if(target?.kind==='trigger-table'){const trigger=board().triggers?.find(trigger=>trigger.id===target.recordId);if(!trigger||triggerHealthReference(trigger,game)!==target.uuid)throw Error('This trigger changed. Scan again.');return trigger;}throw Error('Unsupported Game Master repair.');};
 return Object.freeze({
   describeReference({settingKey,data,path,uuid}){
     if(settingKey!=='board')return {};
     if(path.startsWith('legacyWorldTriggers.'))return {ignore:true};
     if(path.startsWith('last.death.actorIds.'))return {recordLabel:'Remembered Death Save character',severity:'warning',missingTitle:'Remembered Death Save character is unavailable',detail:'The previous Death Save selection refers to a character that is no longer available.',remedy:'Clear the remembered selection or choose another character. Existing requests and results are preserved.',dedupeKey:`remembered-death:${uuid}`,repair:{kind:'remembered-death',uuid},openAction:{label:'Open Roll Requests',target:{kind:'requests'}}};
     const match=/^triggers\.(\d+)\.(.+)$/.exec(path),trigger=match&&data.triggers?.[Number(match[1])];if(!trigger)return {};
     if(trigger.kind==='item'&&trigger.sourceWorld&&trigger.sourceWorld!==game.world.id&&!game.actors.get(trigger.actorId)?.items?.get(trigger.itemId))return {ignore:true};
     const table=match[2]==='tableId'||match[2]==='tableUuid';
     return {recordLabel:`Global trigger “${trigger.name??'Unnamed trigger'}”`,severity:trigger.enabled?'error':'info',missingTitle:`${trigger.enabled?'Enabled':'Disabled'} trigger “${trigger.name??'Unnamed trigger'}”: ${table?'table unavailable':'reference needs review'}`,detail:trigger.enabled?'An enabled global trigger refers to unavailable content.': 'This trigger is disabled; its unavailable reference is not an active failure.',remedy:table?'Replace the RollTable, disable the trigger, or explicitly delete its definition. The shared catalog is used by other worlds.':'Review this trigger’s character, item, or macro binding manually.',dedupeKey:`trigger:${trigger.id}:${table?'table':uuid}`,lookupUuid:table?triggerHealthReference(trigger,game)??uuid:uuid,
       openAction:{label:'Open Trigger',target:{kind:'trigger',recordId:trigger.id}},...(table?{repair:{kind:'trigger-table',recordId:trigger.id,uuid:triggerHealthReference(trigger,game)??uuid}}:{})};
   },
   prepareRepair(target){const record=load(target);
     if(target.kind==='remembered-death'){const replacements=deathActors().filter(Boolean).map(actor=>({id:actor.uuid,name:actor.name}));return {recordLabel:'Remembered Death Save character',referenceUuid:target.uuid,expected:JSON.stringify(record),warning:'Existing characters, sent requests, chat results, and other saved roll settings are preserved.',choices:[{id:'clear',label:'Clear missing character selection',effect:'Remove only the unavailable character from the remembered Death Save selection.'},...(replacements.length?[{id:'replace',label:'Choose another character',replacement:true,effect:'Replace the unavailable remembered character with the selected character.'}]:[])],replacements};}
     return {recordLabel:`Global trigger “${record.name}”`,referenceUuid:target.uuid,expected:JSON.stringify(record),warning:'This shared trigger catalog is used by other worlds. Changes to this definition affect every world that uses it. RollTables, Actors, counters, and previous chat results are preserved.',choices:[...(record.enabled?[{id:'disable',label:'Disable global trigger',effect:`Set “${record.name}” to disabled. Its definition is retained.`}]:[]),{id:'replace',label:'Replace RollTable',replacement:true,effect:`Change the RollTable binding for “${record.name}” to the selected world table. Its current enabled/disabled state is retained.`},{id:'delete',label:'Delete global trigger definition',effect:`Permanently remove the global trigger definition “${record.name}” from the shared catalog.`}],replacements:[...game.tables].map(table=>({id:table.uuid,name:table.name}))};
   },
   async applyRepair(payload){load(payload.target);
     if(payload.target.kind==='trigger-table')return repairTrigger(payload);
     if(!['clear','replace'].includes(payload.action))throw Error('Unsupported remembered-character repair.');
     await game.modules.get('morelord-core').api.health.requireMissing(payload.target.uuid);
     return updateBoard(next=>{if(JSON.stringify(next.last?.death)!==payload.expected)throw Error('The remembered selection changed. Scan again.');const missing=payload.target.uuid.slice(6);
       if(payload.action==='replace'){const actor=deathActors().find(actor=>actor?.uuid===payload.replacement);if(!actor)throw Error('Choose a character currently available in Player Settings.');next.last.death.actorIds=[...new Set(next.last.death.actorIds.map(id=>id===missing?actor.id:id))];}
       else next.last.death.actorIds=next.last.death.actorIds.filter(id=>id!==missing);
     });
   },
   open(target){gm();if(target.kind==='requests')return openRequests();if(!board().triggers?.some(trigger=>trigger.id===target.recordId))throw Error('This trigger no longer exists. Scan again.');return openTriggers(target.recordId);}
 });
}
