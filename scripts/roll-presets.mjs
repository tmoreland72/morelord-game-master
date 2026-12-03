export function rollPresetSummary(config, {checkLabel, actorName} = {}) {
  const type = config.checkType === "save" ? "saving throw" : config.checkType === "ability" ? "ability check" : "skill check";
  const who = config.scope === "player" ? `One character: ${actorName || "missing character"}`
    : config.scope === "tokens" ? "Selected tokens" : "Party";
  return [`${checkLabel || config.checkId} ${type} · ${config.dc == null ? "No DC" : `DC ${config.dc}`}`,
    who, config.blind === true ? "Blind roll" : "Public roll"];
}

export function saveRollPreset(saved, {name, config, id}) {
  name = String(name ?? "").trim();
  if (!name || name.length > 100) throw Error("Enter a preset name from 1 to 100 characters.");
  const existing = saved.find(entry => entry.type === "check" && entry.name === name);
  const preset = {id: existing?.id ?? id, type: "check", name, config: structuredClone(config)};
  return existing ? saved.map(entry => entry === existing ? preset : entry) : [...saved, preset];
}
