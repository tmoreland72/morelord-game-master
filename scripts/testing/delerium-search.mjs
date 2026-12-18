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
    game.modules.get("morelord-game-master").api.toggle(true);
    document.querySelector('#mlgm [data-action="tab"][data-id="rolls"]')?.click();
    const searchCard = document.querySelector('[data-roll-card="search"]');
    assert(searchCard?.querySelector('[name="nearCraterEdge"]'), "Game Master must expose the Crater’s Edge option.");
    assert(searchCard.querySelector('[name="zoneId"]').textContent.includes("DC 15") && searchCard.querySelector('[name="zoneId"]').textContent.includes("DC 20"), "The area selector must display DC 15 and DC 20.");

    const originalMessages = new Set(game.messages.map(message => message.id));
    const errors = [], notifyError = ui.notifications.error;
    ui.notifications.error = function(message, ...args) { errors.push(String(message)); return notifyError.call(this, message, ...args); };
    let actor, request, app, chatPopout, resultsApp;
    const extraRequests = [];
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
      assert(app.element.querySelectorAll('[data-action="roll"]').length === 3, "Arcana, Investigation, and Survival are offered.");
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
          assert(config.skill === "arc" && config.target === 15 && dialogOptions.configure === true && messageOptions.create === false, "Use native Arcana with the correct DC and no extra chat message.");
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
      assert(summary.getFlag("morelord-game-master","search").session.successes === (rolledTotal >= 20 ? 2 : rolledTotal >= 15 ? 1 : 0), "The recorded native total determines Outer City successes.");
      await app.close();
      for (const [zoneId, dc, skillId] of [["outer", 15, "inv"], ["inner", 20, "sur"]]) {
        const extra = await createRequest({kind:"delerium", zoneId, actorIds:[actor.id], blind:true, nearCraterEdge:zoneId === "inner"});
        extraRequests.push(extra.id);
        assert(extra.getFlag("morelord-game-master", "request").searchSession.successes === (zoneId === "inner" ? 1 : 0), "The location option must grant exactly one automatic party success.");
        assert(extra.getFlag("morelord-game-master", "request").dc === dc, `${zoneId} request must use DC ${dc}.`);
        app = foundry.applications.instances.get(`morelord-game-master-delerium-search-player-${actor.id}`);
        assert(["arc", "inv", "sur"].every(skill => app.element.querySelector(`[data-skill="${skill}"]`)), "Every search must show all three skill buttons.");
        const native = actor.rollSkill;
        let called = false;
        actor.rollSkill = async (config, dialogOptions, messageOptions) => {
          assert(config.skill === skillId && config.target === dc, "The selected alternative skill must roll against the area's DC.");
          called = true;
          return native.call(actor, config, {...dialogOptions, configure:false}, messageOptions);
        };
        try {
          app.element.querySelector(`[data-skill="${skillId}"]`).click();
          await wait(() => app.searchState?.status === "submitted", `${skillId} submission`);
          assert(called, "Alternative skills must use the native D&D roll.");
        } finally { actor.rollSkill = native; }
        await wait(() => game.messages.some(message => message.getFlag("morelord-game-master", "search")?.requestId === extra.id), "alternative skill summary");
        await app.close();
      }
    } finally {
      ui.notifications.error = notifyError;
      await resultsApp?.close();
      await chatPopout?.close();
      await app?.close();
      if (request) for (const message of game.messages.filter(message => !originalMessages.has(message.id) && ([request.id, ...extraRequests].includes(message.id) || [request.id, ...extraRequests].includes(message.getFlag("morelord-game-master","result")?.requestId) || [request.id, ...extraRequests].includes(message.getFlag("morelord-game-master","search")?.requestId)))) await message.delete();
      await actor?.delete();
    }
  }
};
