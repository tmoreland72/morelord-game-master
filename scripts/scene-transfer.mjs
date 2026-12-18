import {escapeHTML as e} from './core.mjs';
import {normalizeSituation, changeSituation} from './situations.mjs';
import {openDialog} from './dialog.mjs';
const FORMAT = 'morelord-game-master.scene';
const NOTICE = 'All assets assigned to this Scene must also exist in the world where you import it. Maps, journals, macros, encounters, items, and Sound presets are referenced, not included. Relink any missing references using Edit Scene.';
const gm = () => {if (!game.user.isGM) throw Error('Scenes are GM-only.');};

export function sceneExportData(row) {
  const {id, ...scene} = normalizeSituation(row);
  return {format:FORMAT, version:1, scene};
}
export function parseSceneExport(value) {
  if (!value || value.format !== FORMAT || value.version !== 1 || !value.scene || typeof value.scene !== 'object' || Array.isArray(value.scene)) throw Error('Choose a supported Morelord Game Master Scene JSON file.');
  return {...normalizeSituation(value.scene), id:''};
}
export function exportScene(row) {
  gm();
  const data = sceneExportData(row);
  const name = data.scene.name.replace(/[^a-z0-9_-]+/gi,'-').replace(/^-|-$/g,'').slice(0,80) || 'scene';
  foundry.utils.saveDataToFile(JSON.stringify(data,null,2), 'application/json', `morelord-scene-${name}.json`);
}
export async function importScene(value) {
  gm();
  return changeSituation('save', parseSceneExport(value), {id:undefined,expected:''});
}
export function openSceneImport(target) {
  gm();
  const core=game.modules.get('morelord-core').api;
  return openDialog({title:'Import Scene',id:'ml-game-master-import-scene',width:480,renderOptions:core.ui.hostWindowOptions(target),
    content:`<p>${e(NOTICE)}</p><label class="ml-stack" data-gap="1"><span>Scene File</span><input type="file" name="sceneFile" accept=".json,application/json" required></label>`,
    actions:[['import','Import Scene']],
    validate:data=>!data.get('sceneFile')?.size ? {field:'sceneFile',message:'Choose a Scene JSON file first.'} : data.get('sceneFile').size>2*1024*1024 ? {field:'sceneFile',message:'Scene files must be no larger than 2 MB.'} : null,
    submit:async data=>{
      let value;try{value=JSON.parse(await data.get('sceneFile').text());}catch{throw Error('The selected file does not contain valid JSON.');}
      const row=await importScene(value);
      ui.notifications.info(`Imported Scene: ${row.name}. Review its assigned assets before Play.`);
    }
  });
}
