import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {CRITICAL_TABLES} from '../trigger-catalog.mjs';
import {criticalResultForChat,enableConditionDrags} from '../critical-links.mjs';

export const criticalLinksChecks=[{id:'game-master.critical-links',async run(){
  assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
  const ranged=await game.packs.get('morelord-game-master.roll-tables').getDocument(CRITICAL_TABLES['critical-hit'].ranged);
  const sheet=ranged.sheet;
  assert(!sheet.rendered,'Close the Critical Hit - Ranged sheet before this test.');
  try{
    await sheet.render({force:true});
    const root=sheet.element;
    for(let i=0;i<80&&!root.querySelector('[data-critical-drag]');i++)await new Promise(resolve=>setTimeout(resolve,50));
    assert(root.textContent.includes('Devastating') && root.querySelector('[data-result-id] [data-type="save"]'),'Rendered table must show Devastating and save links.');
    const link=root.querySelector('.reference-link .content-link,[data-critical-status]');
    assert(link?.draggable,'Rendered table has draggable condition links.');
    const dataTransfer=new DataTransfer();
    link.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer}));
    assert(JSON.parse(dataTransfer.getData('text/plain')).type==='ActiveEffect','Dragging from an open table must carry an effect.');
  }finally{await sheet.close();}
  let saves=0,dice=0,conditions=0;
  for(const [kind,types] of Object.entries(CRITICAL_TABLES))for(const [category,id] of Object.entries(types)){
    const table=await game.packs.get('morelord-game-master.roll-tables').getDocument(id);
    for(const result of table.results){
      const row=await criticalResultForChat(result,kind,category);
      const root=document.createElement('section');
      root.innerHTML=await row.getHTML();
      if(row.description.includes('[[/save')){
        const links=root.querySelectorAll('.roll-link-group[data-type="save"] [data-action="roll"]');
        assert(links.length===(row.description.includes('str dex con')?6:(row.description.match(/\[\[\/save/g)??[]).length),row.name+' save links: '+root.innerHTML.slice(0,440));
        saves+=links.length;
      }
      if(row.description.includes('[[/roll')){
        assert(root.querySelector('a.inline-roll'),row.name+' missing dice link');
        dice++;
      }
      const status=row.description.match(/(?:condition=|data-critical-status=")(prone|frightened|grappled)/)?.[1];
      if(!status)continue;
      await enableConditionDrags(root);
      const link=root.querySelector('.reference-link .content-link,[data-critical-status]');
      assert(link?.draggable,row.name+' condition must be draggable: '+root.innerHTML.slice(0,480));
      const dataTransfer=new DataTransfer();
      link.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer}));
      const data=JSON.parse(dataTransfer.getData('text/plain'));
      const effect=await CONFIG.ActiveEffect.documentClass.fromDropData(data);
      assert(data.type==='ActiveEffect'&&effect.statuses.has(status)&&effect.isTemporary&&effect.showIcon===CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS,'Native token drop must resolve '+status);
      conditions++;
    }
  }
  assert(conditions===6&&dice===7&&saves===40,'Counted '+conditions+' conditions, '+dice+' dice links and '+saves+' saves.');
}},{id:'game-master.test-critical-attack-macro',async run(){
  assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
  const input=await fetch('/modules/morelord-game-master/macros/test-critical-attack.js');
  assert(input.ok,'Cannot load script macro');
  const source=await input.text();
  for(const face of [20,1]){
    const macro=new Macro({name:'Test attack',type:'script',command:source.replace('const face = 20;','const face = '+face+';')});
    await macro.execute();
    const config={hookNames:['attack'],rolls:[{parts:['1d4','3'],options:{}}]};
    const rolls=await CONFIG.Dice.D20Roll.buildConfigure(config,{configure:false},{create:false});
    await CONFIG.Dice.D20Roll.buildEvaluate(rolls,config,{create:false});
    const roll=rolls[0];
    assert(roll.d20.total===face && (face===1?roll.isFumble:roll.isCritical),'Unexpected test attack '+roll.formula+' '+roll.d20.total);
    assert(!Object.hasOwn(roll.dice.find(d=>d.faces===4),'roll'),'Bonus dice must be untouched.');
    const [next]=await CONFIG.Dice.D20Roll.buildConfigure({hookNames:['attack'],rolls:[{options:{}}]},{configure:false},{create:false});
    assert(!Object.hasOwn(next.d20,'roll'),'The next attack must be normal.');
  }
}}];
