export function saveRollPreset(saved, {name, config, id}) {
  name = String(name ?? "").trim();
  if (!name || name.length > 100) throw Error("Enter a preset name from 1 to 100 characters.");
  const existing = saved.find(entry => entry.type === "check" && entry.name === name);
  const preset = {id: existing?.id ?? id, type: "check", name, config: structuredClone(config)};
  return existing ? saved.map(entry => entry === existing ? preset : entry) : [...saved, preset];
}
