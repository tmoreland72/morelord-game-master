export const referenceUuid = key => key.split('#', 1)[0];

export function journalKey(document, data) {
  const slug = data?.anchor?.slug;
  return document.documentName === 'JournalEntryPage' && typeof slug === 'string' && slug
    ? document.uuid + '#' + slug : document.uuid;
}

function heading(page, key) {
  const slug = key.slice(referenceUuid(key).length + 1);
  return slug && Object.hasOwn(page.toc ?? {}, slug) ? page.toc[slug] : null;
}

export function journalLabel(document, key) {
  if (document?.documentName !== 'JournalEntryPage') return document?.name ?? 'Unavailable document';
  return heading(document, key)?.text || document.name;
}

export async function resolveJournal(key) {
  const uuid = referenceUuid(key);
  const sources = game.modules.get('morelord-core').api.sources;
  if (!sources.isUuidAllowed(uuid)) throw Error('An assigned journal is excluded by Configure Sources.');
  const document = await fromUuid(uuid);
  const page = document?.documentName === 'JournalEntryPage' ? document : null;
  const entry = page ? page.parent : document;
  if (entry?.documentName !== 'JournalEntry') throw Error('The assigned journal or page is unavailable.');
  const target = page ? {pageId: page.id, anchor: heading(page, key)?.slug} : {};
  return {open: options => entry.sheet.render({...options, force: true, focus: true, ...target})};
}

export async function openJournal(key, options) {
  return (await resolveJournal(key)).open(options);
}
