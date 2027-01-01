// What a member is told of a document that the file of a letter doesn't call by its name.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { keysIn } from "@civicsmith/ui-shell";
import { namesLeftOut } from "../src/outgoing.ts";
import { documentWords, leftOutHere } from "../src/text-parts.ts";
import type { TextView } from "../src/text-seen.ts";
import { page, yes } from "./drawn.ts";

const NAME = "Complaint 412 Elm Street.pdf";
const one = (document: string, name: string | null, leftOut: boolean) => ({
  ...{ document, name, address: null, linkKept: false, leftOut },
});
const more = {
  "document:INFO-1": yes({ name: NAME, address: null, uncaptured: null }),
  "document:INFO-2": yes({ name: "map.txt", address: null, uncaptured: null }),
  "outside:0": yes([one("INFO-1", null, true), one("INFO-2", "map.txt", false)]),
};
const texts = yes({ given: page(), more: { text: yes({ given: { text: {} }, more }) } });
const view = { readings: { texts }, memory: { anew: false } } as unknown as TextView;

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("the member is told which documents a letter's file doesn't name, by the names the team knows, and the file isn't", () => {
  const told = leftOutHere(view, ["INFO-1", "INFO-1", "INFO-2"]);
  assert.ok(told);
  assert.ok((keysIn(told) as readonly string[]).includes("screen.letter.names-left-out"));
  const shown = JSON.stringify(told);
  assert.ok(shown.includes(NAME) && !shown.includes("map.txt"));
  assert.equal(documentWords(view)("INFO-1"), say({ key: "screen.document.a-document" }));
});

test("of a letter that names none of them nothing is said, and a packet tells of all that were asked for", () => {
  assert.equal(leftOutHere(view, ["INFO-2"]), null);
  assert.deepEqual(namesLeftOut(more), ["INFO-1"]);
});
