import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {huntersMarkHit,executeTrigger} from '../triggers.mjs';
export const huntersMarkOriginCheck={id:'game-master.hunters-mark-native-origin',async run(){
  assert(game.world.id==='dev1','Dev1 required.');
  // Read existing native documents; never reroll or alter the reported attack.
  const actor=game.actors.find(a=>a.items.some(i=>i.system.identifier==='hunters-mark') && a.concentration.items.size);
  assert(actor,'A character concentrating on Hunter\'s Mark is required.');
  const attack=game.messages.filter(m=>m.type==='attack' && m.speaker.actor===actor.id).reverse().find(m=>m.system.targets?.some(t=>fromUuidSync(t.token)?.actor?.appliedEffects.some(e=>e.active && e.system?.origin?.activity)));
  assert(attack,'A native attack against a marked target is required.');
  const hit=huntersMarkHit(attack,actor,actor.items.get(attack.system.item.id));
  assert(hit?.feature.system.identifier==='hunters-mark','Native casting provenance must resolve the attacker\'s mark.');
  const activity=hit.feature.system.activities.find(a=>a.type==='damage');
  for(const critical of [false,true]){
    const config=activity.getDamageConfig({isCritical:critical});config.subject=activity;config.hookNames=['damage'];
    const rolls=await CONFIG.Dice.DamageRoll.build(config,{configure:false},{create:false,data:{}});
    assert(rolls?.length && rolls[0].options.type==='force','Native mark damage retains Force type.');
    assert(rolls[0].dice.reduce((n,d)=>n+d.number,0)===(critical?2:1),'Normal mark rolls 1d6; critical mark rolls 2d6.');
  }
}};

// Disposable native documents keep this repeatable without existing campaign attacks.
export const huntersMarkVisibilityCheck={id:'game-master.hunters-mark-public-damage',async run(){
  assert(game.world.id==='dev1' && game.user.isGM,'Dev1 GM required.');
  const fixtures=[],ids=[];
  try {
    const actor=await Actor.create({name:'Mark visibility regression',type:'character',items:[
      {name:'Test bow',type:'weapon',system:{type:{value:'martialR'},damage:{base:{number:1,denomination:6,types:['piercing']}}}},
      {name:"Hunter's Mark",type:'spell',system:{identifier:'hunters-mark',source:{rules:'2024'},activities:{markdamage000001:{_id:'markdamage000001',type:'damage',damage:{parts:[{number:1,denomination:6,types:['force']}]}}}}}
    ]});fixtures.push(actor);
    const defender=await Actor.create({name:'Marked visibility target',type:'npc'});fixtures.push(defender);
    const scene=await Scene.create({name:'Mark visibility fixture',active:false,tokens:[{name:defender.name,actorId:defender.id,actorLink:true}]});fixtures.push(scene);
    const mark=actor.items.find(i=>i.system.identifier==='hunters-mark'),weapon=actor.items.find(i=>i.type==='weapon');
    await actor.createEmbeddedDocuments('ActiveEffect',[{name:'Concentrating fixture',statuses:[CONFIG.specialStatusEffects.CONCENTRATING],flags:{dnd5e:{item:{id:mark.id}}}}]);
    await defender.createEmbeddedDocuments('ActiveEffect',[{name:'Marked fixture',origin:mark.uuid,system:{origin:{item:mark.uuid}}}]);
    assert(actor.concentration.items.has(mark),'Native concentration must include the spell.');
    for(const [blind,whisper] of [[false,[]],[false,[game.user.id]],[true,[game.user.id]]]) {
      const sourceId=foundry.utils.randomID();
      const attack={id:sourceId,type:'attack',author:game.user,speaker:ChatMessage.getSpeaker({actor}),system:{item:{id:weapon.id},targets:[{ac:10,token:scene.tokens.contents[0].uuid}]},rolls:[await new CONFIG.Dice.D20Roll('1d20').evaluate({maximize:true,allowInteractive:false})],getFlag:()=>null,setFlag:async()=>{}};
      const event={type:'damage',rolls:[{}],speaker:attack.speaker,system:attack.system,blind,whisper,getFlag:()=>null,getOriginatingMessage:()=>attack};
      assert(await executeTrigger({id:'visibility-regression',kind:'hunters-mark'},event),'Bonus damage must resolve.');
      const result=game.messages.find(m=>m.getFlag('morelord-game-master','triggerResult')?.sourceId===sourceId);
      assert(result,'Native damage chat message must exist.');ids.push(result.id);
      assert(!result.blind && !result.whisper.length,'Triggered bonus damage must be public for public, whispered, and blind sources.');
      assert(result.rolls[0].options.type==='force','Mark damage retains Force type.');
      await result.delete();ids.pop();
    }
  } finally {
    if(ids.length)await ChatMessage.deleteDocuments(ids);
    for(const fixture of fixtures.reverse())await fixture.delete();
  }
}};
