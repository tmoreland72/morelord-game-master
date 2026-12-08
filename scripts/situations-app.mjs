import {ID} from './core.mjs';
import {changeSituation, SITUATION_COINS} from './situations.mjs';
const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;
const core = () => game.modules.get('morelord-core').api;
const empty = () => ({name: '', notes: '', scene: '', music: '', ambience: '', journals: [], macros: [], items: [], coins: Object.fromEntries(SITUATION_COINS.map(key => [key, 0])), gold: 0, xp: 0});

export class SituationsApp extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(options = {}) {
    if (!game.user.isGM) throw Error('Situations are GM-only.'); super(options); this.draft = empty();
    this.sourceHook = Hooks.on('morelordCoreConfigureSourcesChanged', () => {if (this.rendered) {this.capture(); void this.render({force: true});}});
  }
  async close(options) { Hooks.off('morelordCoreConfigureSourcesChanged', this.sourceHook); return super.close(options); }
  static DEFAULT_OPTIONS = {id: 'ml-game-master-situations', classes: ['ml-window'], position: {width: 800, height: 800}, window: {title: 'Situation', resizable: true, icon: 'fa-solid fa-clapperboard'}, actions: {save: this.save, choose: this.choose, documentation: this.documentation, cancel: this.cancel, remove: this.remove}};
  static PARTS = {content: {template: 'modules/morelord-game-master/templates/situations.hbs'}};
  async _prepareContext() {
    const assigned = async values => Promise.all(values.map(async uuid => ({uuid, name: core().sources.isUuidAllowed(uuid) ? (await fromUuid(uuid))?.name ?? 'Unavailable document' : 'Excluded source'})));
    const choices = kind => {
      const entries = game.modules.get(ID).api.sounds.list(kind);
      if (this.draft[kind] && !entries.some(entry => entry.id === this.draft[kind])) entries.push({id: this.draft[kind], name: `Unavailable saved ${kind} (choose a replacement)`});
      return entries;
    };
    return {draft: this.draft, title: this.original ? 'Edit Situation' : 'New Situation', sceneName: game.scenes.get(this.draft.scene.split('.').at(-1))?.name ?? 'None', musicOptions: choices('music'), ambienceOptions: choices('ambience'),
      journals: await assigned(this.draft.journals), macros: await assigned(this.draft.macros), items: await assigned(this.draft.items),
      rewardFields: [['pp','Platinum'],['gp','Gold'],['ep','Electrum'],['sp','Silver'],['cp','Copper'],['xp','XP']].map(([key,label]) => core().ui.numberControl({name:key,label,value:key === 'xp' ? this.draft.xp : this.draft.coins[key] ?? 0,min:0,max:Number.MAX_SAFE_INTEGER,layout:'stacked'})).join('')};
  }
  capture() {
    for (const key of ['name', 'notes', 'music', 'ambience', 'xp']) this.draft[key] = this.element.querySelector(`[name="${key}"]`).value;
    this.draft.gold = 0;
    this.draft.coins = Object.fromEntries(SITUATION_COINS.map(key => [key, Number(this.element.querySelector(`[name="${key}"]`).value)]));
  }
  async _onRender(context, options) {
    await super._onRender(context, options);
    for (const template of this.element.querySelectorAll('template[data-situation-section]')) {
      const section = core().ui.createCollapsibleSection({key:`game-master.situation-form.${template.dataset.situationSection}`,title:template.dataset.title,description:'',content:[template.content.cloneNode(true)]});
      template.replaceWith(section);
    }
    const sceneReference=this.element.querySelector('[data-situation-scene-reference]');
    if(sceneReference) {sceneReference.dataset.situationReference='scene';sceneReference.dataset.uuid=this.draft.scene;}
    for(const placeholder of this.element.querySelectorAll('[data-situation-reference]')) {
      const key=placeholder.dataset.situationReference,uuid=placeholder.dataset.uuid;
      const document=core().sources.isUuidAllowed(uuid) ? await fromUuid(uuid) : null;
      const reference=core().ui.createDocumentReferenceButton({name:document?.name ?? 'Unavailable document',
        layout:'dropzone',removeLabel:key==='scene' ? 'Remove Scene' : undefined,thumbnail:key==='scene' ? document?.thumb ?? '' : '',icon:key==='macros' ? document?.img ?? 'icons/svg/dice-target.svg' : '',iconClass:key==='journals' ? 'fa-solid fa-book-open' : '',
        onClick:()=>document?.sheet.render({force:true,...core().ui.hostWindowOptions(this.element)}),onRemove:()=>SituationsApp.remove.call(this,null,{dataset:{field:key,uuid}})});
      reference.dataset.situationReference=key;reference.dataset.uuid=uuid;placeholder.replaceWith(reference);
    }
    for (const placeholder of this.element.querySelectorAll('[data-document-drop]')) {
      const key=placeholder.dataset.documentDrop;
      const documentName={scene:'Scene',journals:'JournalEntry',macros:'Macro'}[key];
      placeholder.replaceWith(core().ui.createDocumentDropZone({label:placeholder.dataset.label,documentName,content:placeholder.firstElementChild,onDrop:async document => {
        if (!this.rendered || this.busy) return;
        this.capture();
        this.draft[key] = key === 'scene' ? document.uuid : [...new Set([...this.draft[key],document.uuid])];
        await core().ui.renderPreservingScroll(this,()=>this.render({force:true,focus:true}));
      }}));
    }
    core().ui.activateCollapsibleSections(this);
    core().ui.applyPageLayout(this); core().ui.activateNumberControls(this.element);
    for (const key of ['music', 'ambience']) this.element.querySelector(`[name="${key}"]`).value = this.draft[key];
  }
  static async save() {
    if (this.busy) return; this.busy = true;
    const button = this.element.querySelector('[data-action="save"]'); core().ui.setDisabled(button, 'Saving changes.\nPlease wait.');
    try {this.capture(); await changeSituation('save', this.draft, {id:this.original?.id, expected:this.original ? JSON.stringify(this.original) : ''}); await this.close();}
    catch (error) {ui.notifications.error(error.message);}
    finally {this.busy = false; if (this.rendered) core().ui.setDisabled(button, '');}
  }
  static async choose(event, target) {
    if (this.busy) return; this.capture(); const key = target.dataset.field;
    if (key !== 'items') return;
    return core().ui.openItemCatalogPicker({sourceElement:this.element,selected:this.draft.items,
      onConfirm:selected=>{this.capture();this.draft.items=selected;void core().ui.renderPreservingScroll(this,()=>this.render({force:true,focus:true}));}});
  }
  static remove(event,target) {
    if(this.busy)return;
    this.capture(); const key=target.dataset.field;
    if(key==='scene')this.draft.scene='';
    else if(['journals','macros'].includes(key))this.draft[key]=this.draft[key].filter(uuid=>uuid!==target.dataset.uuid);
    return core().ui.renderPreservingScroll(this,()=>this.render({force:true,focus:true}));
  }

  static documentation() {return core().ui.documentation.open(ID, 'situations');}
  static cancel() {if (!this.busy) return this.close();}
}
