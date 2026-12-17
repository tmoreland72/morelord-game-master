import {temporaryCriticalEffect} from './critical-effects.mjs';
import {CRITICAL_TABLES} from './trigger-catalog.mjs';

const tables=new Map();
for(const [kind,types] of Object.entries(CRITICAL_TABLES)){
  for(const [category,id] of Object.entries(types))tables.set(id,{kind,category});
}
const conditions=['prone','frightened','grappled'];
const allSaves='[[/save str dex con int wis cha]]';

// Also used for worlds that have the earlier tables loaded.
export function linkedCriticalResult(result,kind,category){
  const first=kind==='critical-hit' && ['melee','ranged'].includes(category) && result.range?.[0]===1;
  if(first && result.name==='No Bonus')return {name:'Devastating',description:'<p>Maximum damage applies to this critical hit.</p>'};
  // Foundry escapes the ampersand when it saves table-result HTML.
  let description=(result.description??'').replaceAll('&amp;Reference[','&Reference[');
  if(!description.includes('[[/save ')){
    description=description.replace(/\b(STR|DEX|CHA|CHR) saving throw \(DC 15\)/g,(_,ability)=>
      '[[/save ability='+(ability==='CHR'?'cha':ability.toLowerCase())+' dc=15]]');
    if(description.includes('perform saving throw each round'))description=description.replace('perform saving throw each round','repeat the [[/save ability=cha dc=15]] each round');
    if(/saving throws?/i.test(description))description+='<p>Choose the applicable save: '+allSaves+'</p>';
  }
  if(!description.includes('&Reference['))description=description.replace(/\b(prone|grappled|frightened)\b/gi,
    word=>'&Reference[condition='+word.toLowerCase()+']');
  description=description.replace(/\[\[(?:\/roll )?1?d([246])\]\]/g,'[[/roll 1d$1]]');
  return {name:result.name,description};
}

export async function criticalResultForChat(result,kind,category){
  const changes=linkedCriticalResult(result,kind,category);
  for(const status of conditions){
    const tag='&Reference[condition='+status+']';
    if(!changes.description.includes(tag))continue;
    const uuid=CONFIG.DND5E.conditionTypes[status]?.reference;
    if(!uuid || !MorelordCore.sources.isUuidAllowed(uuid) || !await fromUuid(uuid)){
      changes.description=changes.description.replaceAll(tag,'<span data-critical-status="'+status+'">'+status+'</span>');
    }
  }
  return changes.name===result.name && changes.description===(result.description??'').replaceAll('&amp;Reference[','&Reference[') ? result : result.clone(changes,{keepId:true});
}

// A normal rule link drags a journal page. Give these links Foundry's native
// ActiveEffect payload instead, keeping the click and selected-token actions.
export async function enableConditionDrags(root){
  for(const status of conditions){
    const links=[...root.querySelectorAll('.reference-link [data-action="applyStatus"][data-status="'+status+'"]')]
      .map(button=>button.closest('.reference-link').querySelector('.content-link')).filter(Boolean);
    links.push(...root.querySelectorAll('[data-critical-status="'+status+'"]'));
    if(!links.length)continue;
    const effect=await CONFIG.ActiveEffect.documentClass.fromStatusEffect(status);
    const payload=JSON.stringify({type:'ActiveEffect',data:temporaryCriticalEffect(effect.toObject())});
    for(const link of links){
      link.draggable=true;
      link.dataset.criticalDrag=status;
      link.addEventListener('dragstart',event=>{
        event.stopPropagation();
        event.dataTransfer.setData('text/plain',payload);
      });
    }
  }
}

// Render earlier compendium rows without writing to the installed pack.
async function bindTable(root,id,document){
  const {kind,category}=tables.get(id);
  const collection='morelord-game-master.roll-tables';
  const pack=MorelordCore.sources.getAllowedPack(collection);
  const table=document??(pack && await pack.getDocument(id));
  if(!table)return;
  for(const row of root.querySelectorAll('[data-result-id]')){
    const details=row.querySelector('td.details')??row;
    const result=table.results.get(row.dataset.resultId)??table.results.find(r=>r.name===details.querySelector('.name')?.textContent);
    if(!result)continue;
    const linked=await criticalResultForChat(result,kind,category);
    if(linked===result)continue;
    const content=await linked.getHTML();
    for(const node of details.querySelectorAll(':scope > .name,:scope > .description'))node.remove();
    details.insertAdjacentHTML('beforeend',content);
  }
  await enableConditionDrags(root);
}

export function initializeCriticalLinks(){
  const fail=error=>console.error('Game Master | Critical condition links',error);
  Hooks.on('renderChatMessageHTML',(message,html)=>{
    if(message.getFlag('morelord-game-master','criticalCard'))void enableConditionDrags(html).catch(fail);
    else {
      const id=message.getFlag('core','RollTable');
      if(tables.has(id))void bindTable(html,id).catch(fail);
    }
  });
  Hooks.on('renderRollTableSheet',(sheet,html)=>{
    const table=sheet.document;
    if(tables.has(table.id) && MorelordCore.sources.isUuidAllowed(table.uuid))void bindTable(html,table.id,table).catch(fail);
  });
}
