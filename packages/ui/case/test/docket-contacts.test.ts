// What a machine found in a filing's document, as the filing's page tells it.
import assert from "node:assert/strict";
import test from "node:test";
import { docket } from "../src/docket.ts";
import { AT, drawn, yes } from "./drawn.ts";

const states = {
  ...{ case: "CASE-2026-0001", edition: 1, kind: "response", inPlaceOf: null, homeDetails: "none" },
  ...{ from: { who: "subject", name: "The mayor" }, origin: null, contests: true, namesPrivatePerson: false },
  ...{ where: { on: "public" }, reason: "It came by letter.", received: "2026-10-01" },
};
const filing = (some: object) => ({
  ...{ filing: "DFIL-1", kind: "response", case: "CASE-2026-0001", edition: 1, states, removed: null, kept: null },
  ...{ document: "DOC-1", item: null, grade: "B", archived: null, found: "member", by: "dev", at: AT },
  ...{ stands: { is: "to_place" }, withdrawn: null, senderUntold: false, withdrawnOnce: false, owed: true },
  ...{ lookWith: [], lookLacking: null, lookTold: [], pressure: null, project: "PROJ-1", seen: "s", history: [] },
  ...some,
});
const find = (why: string | null) => ({ key: "k", what: "phone_number", words: "555 0142", why });
const page = (bars: readonly string[], contacts: object | null, more: object = {}, named?: object) =>
  drawn(docket, {
    subject: "DFIL-1",
    readings: {
      filing: yes({ given: filing({ bars, contacts, ...more }), each: [] }),
      filingStanding: yes({ given: null, each: [yes({ name: "The lease", position: "joined" })] }),
      ...(named !== undefined && { filingNamed: yes({ given: null, each: [named] }) }),
    },
  });

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
test("what is said of a find can be taken back, and what couldn't be looked for is never said to be absent", () => {
  const open = page(["contact_unsaid"], { found: [find(null)], unread: null, readsStreets: true });
  assert.ok(open.says("screen.docket.contacts-unsaid") && open.says("screen.docket.contacts-why"));
  assert.ok(open.says("screen.docket.bars") && !open.says("screen.docket.contacts-back"));
  const said = page([], { found: [find("The harbour office's.")], unread: null, readsStreets: true });
  assert.ok(said.says("screen.docket.contacts-back") && !said.says("screen.docket.contacts-why"));

  const placed = { stands: { is: "placed", entry: 3, takenBackBy: null }, owed: false };
  const listed = page(["contact_unsaid"], { found: [find(null)], unread: null, readsStreets: true }, placed);
  assert.ok(listed.says("screen.docket.contacts-unsaid"));
  assert.ok(!listed.says("screen.docket.bars") && !listed.says("screen.docket.contacts-say"));

  const numbers = page([], { found: [], unread: "part", readsStreets: false });
  assert.ok(numbers.says("screen.docket.contacts-none-numbers") && !numbers.says("screen.docket.contacts-none"));
  const later = page(["contacts_not_looked"], { found: [], unread: "not_now", readsStreets: false });
  assert.ok(!later.says("screen.docket.contacts-none") && !later.says("screen.docket.contacts-none-numbers"));
});

// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a message that gives a response's number is told beside it, and so is that none could be looked for", () => {
  const item = { item: "INBX-1" };
  const told = page([], null, item, yes({ messages: ["INBX-2"] }));
  assert.ok(told.says("screen.docket.messages-name"));
  const none = page([], null, item, yes({ messages: [] }));
  assert.ok(!none.says("screen.docket.messages-name") && !none.says("screen.docket.messages-unread"));
  assert.ok(page([], null, item, { is: "unreached" }).says("screen.docket.messages-unread"));
});
