import { assert, inGameTestSkipReason } from "../../../morelord-core/scripts/testing/in-game.js";
import { checkDeleriumRules } from "../../../morelord-core/scripts/testing/delerium-search.js";
import { createRequest } from "../requests.mjs";
import { deleriumSearchSummary } from "../../../morelord-core/scripts/ui/delerium-search-summary.js";

export const deleriumRollWindowCheck = {
  id: "game-master.delerium-shared-roll-window",
  async run() {
    const reason = inGameTestSkipReason();
    assert(!reason, reason);
    assert(game.user.isGM, "Run as a GM in Dev1.");
    const offlinePlayer = MorelordCore.users.list().find(user => !user.isGM && !user.active);
    assert(offlinePlayer, "An eligible offline player is required for the GM fallback fixture.");
    checkDeleriumRules(MorelordCore.deleriumSearch);
    const originalMessages = new Set(game.messages.map(message => message.id));
    const errors = [], notifyError = ui.notifications.error;
    ui.notifications.error = function(message, ...args) { errors.push(String(message)); return notifyError.call(this, message, ...args); };
    let actor, request, app, chatPopout, resultsApp;
    const wait = async (predicate, label) => {
      const end = Date.now() + 15000;
      while (!predicate()) {
        assert(Date.now() < end, `Delerium regression timed out: ${label}. ${errors.join("; ")}`);
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    };
    try {
      actor = await Actor.create({name:"Delerium roll regression",type:"character",ownership:{[offlinePlayer.id]:CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER}});
      request = await createRequest({kind:"delerium",zoneId:"outer",actorIds:[actor.id],blind:true});
      assert(!request.getFlag("morelord-core","rollRequest") && !/data-ml-core-roll|data-mlgm-actor|data-ml-roll-choice/.test(request.content), "Search uses character windows without a duplicate chat roll request.");
      assert(request.whisper.length && request.whisper.every(id => game.users.get(id)?.isGM), "The progress record is GM-only.");
      app = foundry.applications.instances.get(`morelord-game-master-delerium-search-player-${actor.id}`);
      assert(app?.rendered, "An offline character opens its search window for the GM.");
      assert(app.constructor.PARTS.content.template === "modules/morelord-core/templates/delerium-search-player.hbs", "Game Master uses the same character window as Craftworks.");
      assert(app.element.querySelectorAll('[data-action="roll"]').length === 1, "Only Arcana is offered.");
      const before = new Set(foundry.applications.instances.keys());
      app.element.querySelector('[data-skill="arc"]').click();
      await wait(() => [...foundry.applications.instances.values()].some(window => !before.has(window.id) && window.rendered), "native roll dialog");
      const dialog = [...foundry.applications.instances.values()].find(window => !before.has(window.id) && window.rendered);
      await dialog.close();
      await wait(() => !app.rolling, "cancelled dialog");
      assert(!app.searchState && !request.getFlag("morelord-game-master","request").completed.length, "Cancelling leaves the character pending.");
      let calls = 0, rolledTotal;
      const nativeRoll = actor.rollSkill;
      try {
        actor.rollSkill = async (config, dialogOptions, messageOptions) => {
          calls++;
          assert(config.skill === "arc" && config.target === 10 && dialogOptions.configure === true && messageOptions.create === false, "Use native Arcana with the correct DC and no extra chat message.");
          const rolls = await nativeRoll.call(actor, config, { ...dialogOptions, configure:false }, messageOptions);
          rolledTotal = rolls[0].total;
          return rolls;
        };
        app.element.querySelector('[data-skill="arc"]').click();
        await wait(() => app.searchState?.status === "submitted", "submitted roll");
      } finally { actor.rollSkill = nativeRoll; }
      const results = game.messages.filter(message => message.getFlag("morelord-game-master","result")?.requestId === request.id);
      assert(calls === 1 && results.length === 1 && results[0].rolls[0].total === rolledTotal, "Record one native roll without rerolling on the GM.");
      assert(results[0].blind && results[0].whisper.every(id => game.users.get(id)?.isGM), "Blind results stay GM-only.");
      await wait(() => game.messages.some(message => message.getFlag("morelord-game-master","search")?.requestId === request.id), "search summary");
      const summary = game.messages.find(message => message.getFlag("morelord-game-master","search")?.requestId === request.id);
      assert(summary.content === deleriumSearchSummary(summary.getFlag("morelord-game-master","search").session), "Game Master uses Core's exact shared chat results presentation.");
      chatPopout = await MorelordCore.ui.openChatMessage(summary);
      chatPopout.element.querySelector('[data-ml-core-delerium-results]').click();
      await wait(() => foundry.applications.instances.get('morelord-core-delerium-search-results')?.rendered, "shared results action");
      resultsApp = foundry.applications.instances.get('morelord-core-delerium-search-results');
      assert(!errors.length, `Only Game Master handles its own summary action: ${errors.join('; ')}`);
      assert(summary.getFlag("morelord-game-master","search").session.successes === (rolledTotal >= 15 ? 2 : rolledTotal >= 10 ? 1 : 0), "The recorded native total determines Outer City successes.");
    } finally {
      ui.notifications.error = notifyError;
      await resultsApp?.close();
      await chatPopout?.close();
      await app?.close();
      if (request) for (const message of game.messages.filter(message => !originalMessages.has(message.id) && (message.id === request.id || message.getFlag("morelord-game-master","result")?.requestId === request.id || message.getFlag("morelord-game-master","search")?.requestId === request.id))) await message.delete();
      await actor?.delete();
    }
  }
};
