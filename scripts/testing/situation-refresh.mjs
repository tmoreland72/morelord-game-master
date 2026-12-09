import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {situationList, changeSituation} from '../situations.mjs';

export const situationRefreshCheck = {id: 'game-master.situation-refresh', async run() {
  assert(game.world.id === 'dev1' && game.user.isGM, 'Dev1 GM required.');
  const id = 'morelord-game-master', key = `refreshRegression${foundry.utils.randomID()}`;
  const api = game.modules.get(id).api;
  const original = game.settings.settings.get(`${id}.situations`);
  const name = `Situation refresh ${foundry.utils.randomID()}`;
  const list = () => document.querySelector('#mlgm [data-ml-game-master-situations-list]');
  const until = async (read, message) => {
    for (let attempt = 0; attempt < 150; attempt++) {
      if (read()) return;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    throw Error(message);
  };
  let app, row;
  try {
    api.openSituations();
    const before = list();
    // A disposable key exercises Foundry's first-write creation lifecycle with the production callback.
    game.settings.register(id, key, {...original, config: false, default: []});
    await game.settings.set(id, key, [{name: 'Disposable first-write probe'}]);
    assert(list() !== before, 'Creating a world setting with the Situation registration refreshes the visible list.');

    app = await api.editSituation();
    app.element.querySelector('[name="name"]').value = name;
    app.element.querySelector('[data-action="save"]').click();
    await until(() => !app.rendered, 'New Situation did not finish saving.');
    row = situationList().find(entry => entry.name === name);
    assert(row && list().querySelector(`[data-situation-id="${row.id}"]`), 'A newly saved Situation appears immediately without reopening the tray or refreshing Foundry.');

    app = await api.editSituation(row.id);
    app.element.querySelector('[name="name"]').value = `${name} edited`;
    app.element.querySelector('[data-action="save"]').click();
    await until(() => !app.rendered, 'Situation edit did not finish saving.');
    assert(list().querySelector(`[data-situation-id="${row.id}"] summary`).textContent.includes(`${name} edited`), 'Edited Situation names update immediately.');

    list().querySelector(`[data-action="situation-delete"][data-id="${row.id}"]`).click();
    const dialog = () => [...foundry.applications.instances.values()].find(app => app.options.window?.title === 'Delete Situation');
    await until(() => dialog()?.element.querySelector('[data-action="yes"]'), 'Delete confirmation did not open.');
    dialog().element.querySelector('[data-action="yes"]').click();
    await until(() => !situationList().some(entry => entry.id === row.id), 'Situation was not deleted.');
    assert(!list().querySelector(`[data-situation-id="${row.id}"]`), 'Deleting a Situation removes its card immediately.');
  } finally {
    await app?.close();
    const fixture = situationList().find(entry => entry.name === name || entry.name === `${name} edited`);
    if (fixture) await changeSituation('delete', fixture);
    const document = game.settings.storage.get('world').find(setting => setting.key === `${id}.${key}`);
    await document?.delete();
    game.settings.settings.delete(`${id}.${key}`);
  }
}};
