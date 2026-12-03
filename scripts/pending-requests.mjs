/** Read the chat records; never keep a second copy of request completion. */
export function pendingRollRequests(messages, {getRequest, isComplete}) {
  return Array.from(messages).flatMap(message => {
    const request = getRequest(message);
    if (!request) return [];
    const actorIds = [...new Set(request.actorIds)].filter(id => !isComplete(message, id));
    return actorIds.length ? [{message, request, actorIds}] : [];
  }).sort((a, b) => b.message.timestamp - a.message.timestamp);
}
