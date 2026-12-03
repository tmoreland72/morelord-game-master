import {test} from "node:test";
import assert from "node:assert/strict";
import {saveRollPreset, rollPresetSummary} from "../scripts/roll-presets.mjs";

test("card summaries show saved checks, DC, scope, and visibility without losing zero DC", () => {
  assert.deepEqual(rollPresetSummary({checkType:"save",checkId:"wis",dc:0,scope:"player",blind:true}, {checkLabel:"Wisdom",actorName:"Joeb"}),
    ["Wisdom saving throw · DC 0", "One character: Joeb", "Blind roll"]);
  assert.deepEqual(rollPresetSummary({checkType:"skill",checkId:"prc",dc:null,scope:"party",blind:false}, {checkLabel:"Perception"}),
    ["Perception skill check · No DC", "Party", "Public roll"]);
  assert.equal(rollPresetSummary({checkType:"ability",checkId:"str",scope:"tokens"}, {checkLabel:"Strength"})[1], "Selected tokens");
  assert.equal(rollPresetSummary({scope:"player"})[1], "One character: missing character");
});

test("presets retain the builder configuration without freezing dynamic participants", () => {
  const sound = {id: "music", type: "playlist", name: "Watch", config: {playlist: "p"}};
  const config = {checkType: "save", checkId: "con", dc: 14, scope: "tokens", actorId: "", blind: true};
  const saved = saveRollPreset([sound], {name: " Watch ", config, id: "preset"});
  assert.equal(saved[0], sound);
  assert.deepEqual(saved[1], {id: "preset", type: "check", name: "Watch", config});
  config.dc = 20;
  assert.equal(saved[1].config.dc, 14);
  assert.equal(saved[1].config.actorIds, undefined);
  const updated = saveRollPreset(saved, {name: "Watch", config, id: "unused"});
  assert.equal(updated.length, 2);
  assert.equal(updated[1].id, "preset");
  assert.equal(updated[1].config.dc, 20);
  assert.equal(saved[1].config.dc, 14);
});

test("preset names must be nonblank and no more than 100 characters", () => {
  for (const name of ["", "   ", "x".repeat(101)]) assert.throws(() => saveRollPreset([], {name, config: {}, id: "a"}));
});
