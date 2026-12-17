import {journalKey, journalLabel, openJournal, referenceUuid} from './scene-journals.mjs';
import {actionCardHTML, iconizeActionButtons} from '../../morelord-core/scripts/ui/action-card.js';
import {ID, escapeHTML as e} from './core.mjs';
import {changeSituation, SITUATION_COINS, situationItemRewards} from './situations.mjs';
const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;
const core = () => game.modules.get('morelord-core').api;
const empty = () => ({name:'',notes:'',scene:'',music:'',ambience:'',journals:[],macros:[],startOnPlay:[],encounterId:'',encounterMode:'none',encounterDifficulty:'medium',encounterType:'random',items:[],itemRewards:[],coins:Object.fromEntries(SITUATION_COINS.map(key=>[key,0])),gold:0,xp:0,autoStartCombat:false});

export class SituationsApp extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(options={}) {
    if (!game.user.isGM) throw Error('Scenes are GM-only.');
    super(options);this.draft=empty();
    this.sourceHook=Hooks.on('morelordCoreConfigureSourcesChanged',()=>{if(this.rendered){this.capture();void this.render({force:true});}});
  }
  async close(options){Hooks.off('morelordCoreConfigureSourcesChanged',this.sourceHook);return super.close(options);}
  static DEFAULT_OPTIONS={id:'ml-game-master-situations',classes:['ml-window'],position:{width:800,height:800},window:{title:'Scene',resizable:true,icon:'fa-solid fa-clapperboard'},actions:{save:this.save,choose:this.choose,cancel:this.cancel,remove:this.remove,'open-reference':this.openReference,'reward-quantity':this.rewardQuantity}};
  static PARTS={content:{template:'modules/morelord-game-master/templates/situations.hbs'}};
  async _prepareContext(){
    await foundry.applications.handlebars.loadTemplates(['modules/morelord-core/templates/components/cart-item-line.hbs','modules/morelord-core/templates/components/quantity-controls.hbs']);
    const cards=async(key,type,icon)=> (await Promise.all(this.draft[key].map(async uuid=>{
      const document=core().sources.isUuidAllowed(referenceUuid(uuid))?await fromUuid(referenceUuid(uuid)):null;
      const label=journalLabel(document,uuid);
      const footer=key==='macros'?`<label class="ml-check"><input type="checkbox" name="startOnPlay" value="${e(uuid)}" ${(this.draft.startOnPlay??[]).includes(uuid)?'checked':''}><span>Start on Play</span></label>`:'';
      return actionCardHTML({layout:'compact',shape:'square',label,type,action:'open-reference',id:uuid,icon,footer,controls:`<button type="button" class="ml-icon-button" data-variant="flat" data-action="remove" data-field="${key}" data-uuid="${e(uuid)}" aria-label="Remove ${e(label)}" title="Remove ${e(label)}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`});
    }))).join('');
    const choices=kind=>{const entries=game.modules.get(ID).api.sounds.list(kind);if(this.draft[kind]&&!entries.some(entry=>entry.id===this.draft[kind]))entries.push({id:this.draft[kind],name:'Unavailable saved sound'});return entries.map(entry=>({...entry,name:entry.path?(kind==='music'?entry.path:entry.name+' · '+entry.path.split('\n').join(', ')):entry.name,selected:entry.id===this.draft[kind]}));};
    const items=await Promise.all(situationItemRewards(this.draft).map(async entry=>{const item=core().sources.isUuidAllowed(entry.uuid)?await fromUuid(entry.uuid):null;return {...entry,name:item?.name??'Unavailable item',img:item?.img??'icons/svg/item-bag.svg',stockKey:entry.uuid};}));
    const encounterMode=this.draft.encounterMode??(this.draft.encounterId?'saved':'none');
    const encounters=game.modules.get('morelord-encounters');
    const encounterApi=encounters?.active ? encounters.api : null;
    const generation=await encounterApi?.sceneEncounterOptions?.()??{difficulties:[{id:'easy',name:'Easy'},{id:'medium',name:'Standard'},{id:'hard',name:'Hard'},{id:'deadly',name:'Deadly'}],types:[{id:'random',name:'Random'}]};
    const drakkenheimEncounter=encounterMode==='drakkenheim';
    const locations=generation.drakkenheimTables??[];
    const selected=this.draft.drakkenheimTableId || locations[0]?.id;
    const drakkenheimTables=locations.map(table=>({
      id:table.id,
      name:locations.some(other=>other.id!==table.id && other.label===table.label) ? table.name : table.label,
      selected:table.id===selected
    }));
    if(drakkenheimEncounter && !locations.some(table=>table.id===selected) && (selected || !locations.length)){
      drakkenheimTables.unshift({id:selected??'',name:'Unavailable Drakkenheim location',selected:true});
    }
    return {drakkenheimEncounter,showDrakkenheim:drakkenheimEncounter||locations.length>0,drakkenheimTables,noEncounter:encounterMode==='none',savedEncounter:encounterMode==='saved',randomEncounter:encounterMode==='random',difficultyOptions:generation.difficulties.map(option=>({...option,selected:option.id===(this.draft.encounterDifficulty??'medium')})),encounterTypes:generation.types.map(option=>({...option,selected:option.id===(this.draft.encounterType??'random')})),draft:this.draft,title:this.original?'Edit Scene':'New Scene',musicOptions:choices('music'),ambienceOptions:choices('ambience'),journalCards:await cards('journals','Journal','fa-solid fa-book-open'),macroCards:await cards('macros','Macro','fa-solid fa-code'),items,encounterOptions:await this.encounterChoices(),
      xpField:core().ui.numberControl({name:'xp',label:'XP',value:this.draft.xp,min:0,max:Number.MAX_SAFE_INTEGER,layout:'stacked'}),
      rewardFields:[['pp','Platinum'],['gp','Gold'],['ep','Electrum'],['sp','Silver'],['cp','Copper']].map(([key,label])=>`<div class="ml-field-auto">${core().ui.numberControl({name:key,label,value:this.draft.coins[key]??0,min:0,max:Number.MAX_SAFE_INTEGER,layout:'stacked'})}</div>`).join('')};
  }
  capture(){
    for(const key of ['name','notes','music','ambience','xp','drakkenheimTableId','encounterDifficulty','encounterType'])this.draft[key]=this.element.querySelector(`[name="${key}"]`)?.value??this.draft[key];
    this.draft.gold=0;this.draft.encounterId=this.element.querySelector('[name="encounterId"]')?.value??this.draft.encounterId;this.draft.encounterMode=this.element.querySelector('[name="encounterMode"]')?.value??'none';this.draft.combat=Boolean(this.draft.encounterId);this.draft.autoStartCombat=this.element.querySelector('[name="autoStartCombat"]')?.checked===true;
    this.draft.startOnPlay=[...this.element.querySelectorAll('[name="startOnPlay"]:checked')].map(input=>input.value);
    this.draft.coins=Object.fromEntries(SITUATION_COINS.map(key=>[key,Number(this.element.querySelector(`[name="${key}"]`).value)]));
    this.draft.itemRewards=situationItemRewards(this.draft).map(({uuid,quantity})=>({uuid,quantity}));
    this.draft.items=this.draft.itemRewards.map(entry=>entry.uuid);
  }
  async encounterChoices(){const module=game.modules.get('morelord-encounters');const choices=module?.active&&module.api?.savedCombatEncounters?await module.api.savedCombatEncounters():[];if(this.draft.encounterId&&!choices.some(entry=>entry.id===this.draft.encounterId))choices.push({id:this.draft.encounterId,name:'Unavailable saved encounter (choose a replacement)'});return choices.map(entry=>({...entry,selected:entry.id===this.draft.encounterId}));}
  async _onRender(context,options){
    await super._onRender(context,options);
    const scenePlaceholder=this.element.querySelector('[data-situation-scene-reference]');
    if(scenePlaceholder){const document=core().sources.isUuidAllowed(this.draft.scene)?await fromUuid(this.draft.scene):null;scenePlaceholder.replaceWith(core().ui.createDocumentReferenceButton({name:document?.name??'Unavailable Scene',layout:'dropzone',removeLabel:'Remove Scene',thumbnail:document?.thumb??'',onClick:()=>document?.sheet.render({force:true,...core().ui.hostWindowOptions(this.element)}),onRemove:()=>SituationsApp.remove.call(this,null,{dataset:{field:'scene'}})}));}
    for(const placeholder of this.element.querySelectorAll('[data-document-drop]')){
      const key=placeholder.dataset.documentDrop;
      const zone=core().ui.createDocumentDropZone({label:placeholder.dataset.label,documentName:{scene:'Scene',journals:['JournalEntry','JournalEntryPage'],macros:'Macro'}[key],content:placeholder.firstElementChild,onDrop:async (document,data)=>{if(this.busy)return;this.capture();this.draft[key]=key==='scene'?document.uuid:[...new Set([...this.draft[key],key==='journals'?journalKey(document,data):document.uuid])];await this.refresh();}});
      zone.dataset.tone='accent';placeholder.replaceWith(zone);
    }
    this.element.querySelector('[name="encounterMode"]')?.addEventListener('change',()=>{this.capture();void this.refresh();});
    for(const link of this.element.querySelectorAll('[data-link]'))link.addEventListener('click',()=>SituationsApp.openReference.call(this,null,{dataset:{id:link.dataset.uuid}}));
    iconizeActionButtons(this.element);core().ui.applyPageLayout(this);core().ui.activateNumberControls(this.element);
  }
  refresh(){return core().ui.renderPreservingScroll(this,()=>this.render({force:true,focus:true}));}
  static async save(){if(this.busy)return;this.capture();this.busy=true;const button=this.element.querySelector('[data-action="save"]');core().ui.setDisabled(button,'Saving changes.\nPlease wait.');try{await changeSituation('save',this.draft,{id:this.original?.id,expected:this.original?JSON.stringify(this.original):''});await this.close();}catch(error){ui.notifications.error(error.message);}finally{this.busy=false;if(this.rendered)core().ui.setDisabled(button,'');}}
  static async choose(){if(this.busy)return;this.capture();return core().ui.openItemCatalogPicker({sourceElement:this.element,quantityMode:true,selected:situationItemRewards(this.draft),onConfirm:async selected=>{this.capture();this.draft.itemRewards=selected.map(({uuid,quantity})=>({uuid,quantity}));this.draft.items=selected.map(entry=>entry.uuid);await this.refresh();}});}
  static async rewardQuantity(event,target){if(this.busy)return;this.capture();const uuid=target.dataset.stockKey,delta=Number(target.dataset.delta);this.draft.itemRewards=this.draft.itemRewards.flatMap(entry=>{if(entry.uuid!==uuid)return[entry];const quantity=delta===0?0:entry.quantity+delta;return !Number.isSafeInteger(quantity)||quantity>999999?[entry]:quantity>0?[{...entry,quantity}]:[];});this.draft.items=this.draft.itemRewards.map(entry=>entry.uuid);await this.refresh();}
  static remove(event,target){if(this.busy)return;this.capture();const key=target.dataset.field;if(key==='scene')this.draft.scene='';else if(['journals','macros'].includes(key))this.draft[key]=this.draft[key].filter(uuid=>uuid!==target.dataset.uuid);return this.refresh();}
  static async openReference(event,target){const uuid=target.dataset.id;if(this.draft.journals.includes(uuid))return openJournal(uuid,core().ui.hostWindowOptions(this.element));if(!core().sources.isUuidAllowed(uuid))return;const document=await fromUuid(uuid);if(document){if(document.documentName==='Item')return core().ui.openItemPreview(document,core().ui.hostWindowOptions(this.element));await document.sheet.render({force:true,...core().ui.hostWindowOptions(this.element)});document.sheet.bringToFront?.();}}
  static cancel(){if(!this.busy)return this.close();}
}
