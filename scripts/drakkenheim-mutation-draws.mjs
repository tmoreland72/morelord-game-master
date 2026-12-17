import {ID} from './core.mjs';
export function existingMutationKeys(actor) {
  return new Set([...actor.effects??[],...(actor.items??[]).filter(item=>item.type==='feat')].map(document=>document.getFlag?.(ID,'mutation')?.key??String(document.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')));
}
export async function rollNewMutationDraws(table,actor) {
  const seen=existingMutationKeys(actor),draws=[];
  const key=name=>String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const entries=table.results?Array.from(table.results):null;
  const available=()=>!entries||entries.some(row=>key(row.name)!=='rampant-mutation'&&!seen.has(key(row.name)));
  async function next(ignoreRampant) {
    if(!available())return null;
    for(let attempts=0;attempts<1000;attempts++) {
      const draw=await table.roll();
      if(!draw.results.length)throw Error('The Mutations table returned no results. Check its formula and ranges.');
      const selected=new Set();
      if(draw.results.some(row=>{const name=key(row.name);if(name==='rampant-mutation')return ignoreRampant;if(seen.has(name)||selected.has(name))return true;selected.add(name);return false;}))continue;
      for(const name of selected)seen.add(name);
      return draw;
    }
    throw Error('No new mutation was rolled after repeated draws. Check the Mutations table ranges.');
  }
  const first=await next(false);if(!first)return {draws,exhausted:true};draws.push(first);
  if(first.results.some(row=>key(row.name)==='rampant-mutation'))for(let index=0;index<2;index++){const draw=await next(true);if(draw)draws.push(draw);else return {draws,exhausted:true};}
  return {draws,exhausted:false};
}
