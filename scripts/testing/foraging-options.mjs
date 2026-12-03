import {assert} from '../../../morelord-core/scripts/testing/in-game.js';
import {foragingTerrains} from '../requests.mjs';

export const foragingOptionsCheck = {
  id: 'game-master.foraging-terrain-options',
  async run() {
    assert(game.world.id === 'dev1', 'Run only in Dev1.');
    const api = game.modules.get('morelord-game-master').api;
    const root = document.getElementById('mlgm');
    const wasOpen = document.body.classList.contains('mlgm-open');
    const previousTab = root.querySelector('[role="tab"][aria-selected="true"]')?.dataset.id;
    try {
      api.toggle(true);
      root.querySelector('[data-action="tab"][data-id="rolls"]').click();
      const terrains = await foragingTerrains();
      assert(terrains.length === 6, 'Journeys supplies six terrain choices.');
      const select = root.querySelector('[data-roll-card="foraging"] select[name="terrainIndex"]');
      assert(select?.options.length === terrains.length, 'Foraging dropdown contains all terrain choices.');
      assert([...select.options].every((option, index) => option.textContent === terrains[index].label), 'Terrain labels use configured Journeys DCs.');
      assert(select.selectedIndex >= 0, 'A terrain is selected.');
    } finally {
      if (previousTab) root.querySelector(`[data-action="tab"][data-id="${previousTab}"]`)?.click();
      api.toggle(wasOpen);
    }
  }
};
