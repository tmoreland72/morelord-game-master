import {test} from "node:test";
import assert from "node:assert/strict";
import {pendingRollRequests} from "../scripts/pending-requests.mjs";

test("pending panel derives unresolved characters from existing requests and orders newest first", () => {
  const messages = [
    {id: "older", timestamp: 1, request: {actorIds: ["a", "b", "b"]}, done: ["a"]},
    {id: "finished", timestamp: 4, request: {actorIds: ["a"]}, done: ["a"]},
    {id: "other", timestamp: 3},
    {id: "newer", timestamp: 2, request: {actorIds: ["c"]}, done: []}
  ];
  const options = {getRequest: message => message.request, isComplete: (message, id) => message.done.includes(id)};
  assert.deepEqual(pendingRollRequests(messages, options).map(entry => [entry.message.id, entry.actorIds]), [["newer", ["c"]], ["older", ["b"]]]);
  messages[0].done.push("b");
  assert.equal(pendingRollRequests(messages, options).length, 1);
});
