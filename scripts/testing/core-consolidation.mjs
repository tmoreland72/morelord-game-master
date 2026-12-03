import { assert } from '../../../morelord-core/scripts/testing/in-game.js';

export const consolidatedTrayLayoutCheck = {
  id: 'game-master.consolidated-tray-layout',
  async run() {
    const api = game.modules.get('morelord-game-master').api;
    const root = document.getElementById('mlgm');
    assert(root, 'Game Master tray is available');
    const width = root.style.width;
    const wasOpen = document.body.classList.contains('mlgm-open');
    try {
      api.toggle(true);
      root.querySelector('[role="tab"][data-tab="rolls"]')?.click();
      for (const size of [520, 936]) {
        root.style.width = `${size}px`;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        for (const card of root.querySelectorAll('.gm-specialty-card')) {
          if (!card.getClientRects().length) continue;
          const bounds = card.getBoundingClientRect();
          for (const control of card.querySelectorAll('input, select, button')) {
            if (!control.getClientRects().length) continue;
            const rect = control.getBoundingClientRect();
            assert(rect.right <= bounds.right + 1 && rect.left >= bounds.left - 1,
              `Specialty control stays inside its card at ${size}px`);
          }
        }
      }
    } finally { root.style.width = width; api.toggle(wasOpen); }
  }
};
