// Small things on a docket: what is said of a sender once something is listed; that a later entry took a listing back; what
// an owner is told of the one before; what a form asks where it asks it; and words that were refused, still in their field.
import assert from "node:assert/strict";
import test from "node:test";
import type { EntryTold } from "@civicsmith/slice-docket-signing";
import { keysIn, together } from "@civicsmith/ui-shell";
import { docket } from "../src/docket.ts";
import { toldOf } from "../src/docket-sign.ts";
import { AT, drawn, yes } from "./drawn.ts";

const CASE = "CASE-2026-2k7m2p9qa3xtn6bw";
const facts = JSON.stringify({ title: "The lease", chain: [], materials: [] });
const edition = { case: CASE, edition: 1, project: "PROJ-1", document: { text: `words\n${facts}` } };
const own = yes({ name: "The lease", position: "owner" });
const key = (name: string): string => `screen.docket.${name}`;

const states = {
  ...{ case: CASE, edition: 1, kind: "disclosure", says: "The mayor is a cousin of ours.", drafted: null },
  ...{ origin: null, printed: null, reason: "It was found since." },
};
const filed = (some: object = {}, memory: object = {}) => {
  const filing = {
    ...{ filing: "DFIL-1", kind: "disclosure", case: CASE, edition: 1, states, removed: null, kept: null },
    ...{ document: null, item: null, grade: null, archived: null, found: "member", by: "dev", at: AT },
    ...{ stands: { is: "to_place" }, withdrawn: null, senderUntold: false, withdrawnOnce: false, owed: true },
    ...{ lookWith: [], lookLacking: null, lookTold: [], pressure: null, project: "PROJ-1", seen: "s", history: [] },
    ...{ bars: [], contacts: null, ...some },
  };
  return drawn(docket, {
    ...{ subject: "DFIL-1", memory },
    readings: { filing: yes({ given: filing, each: [] }), filingStanding: yes({ given: null, each: [own] }) },
  });
};
const listed = (takenBackBy: number | null) => ({ stands: { is: "placed", entry: 4, takenBackBy } });

// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
test("whom to ask before something is listed is said only while it isn't, and that nobody knows the sender goes on being said", () => {
  const [before, after] = [key("sender-untold"), key("sender-untold-listed")];
  for (const [some, says, not] of [
    [{}, before, after],
    [listed(7), before, after],
    [listed(null), after, before],
  ] as const) {
    const shown = filed({ ...some, senderUntold: true });
    assert.ok(shown.says(says) && !shown.says(not), says);
  }
  assert.ok(!filed().says(before) && !filed().says(after));
});

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("what was done with a filing ends with the entry that took its listing back", () => {
  assert.ok(filed(listed(7)).says(key("history-back")));
  assert.ok(!filed(listed(null)).says(key("history-back")) && !filed().says(key("history-back")));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("where a filing is stated anew both reasons say at their fields that they are wanted", () => {
  const restating = { form: "restate-s", begins: { chosen: {}, starts: { says: states.says } }, edition: 1, seen: "s" };
  const open = filed({}, { open: "restate", restating });
  for (const name of ["why-help", "why-anew", "restate-why-help"]) assert.ok(open.says(key(name)), name);
  assert.ok(!filed().says(key("why-anew")));
});

// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
test("an owner is told before they sign what the entry before it said otherwise of contesting", () => {
  const told = (before: EntryTold["before"]): readonly string[] => {
    const its: EntryTold = {
      ...{ stamps: [], final: false, lacksTarget: false, otherLimited: false, senderUntold: false },
      ...{ withdrawnOnce: false, messages: [], mayBeListedAs: [], notAllNamed: false, before, persons: [] },
      ...{ truncated: false, contacts: { found: [], readsStreets: true }, copy: null, pointsToOriginal: false },
      otherForms: [],
    };
    const view = { address: { subject: CASE, within: null, secret: null }, readings: { filing: undefined } };
    return keysIn(together(...toldOf(view as never, { told: its }))).filter((one) => one.includes("told-before"));
  };
  assert.deepEqual(told({ entry: 4, contests: true }), [key("told-before-contested")]);
  assert.deepEqual(told({ entry: 4, contests: false }), [key("told-before-not-contested")]);
  assert.deepEqual(told(null), []);
});

const entry = {
  ...{ entry: 3, date: "2026-10-02", kind: "disclosure", takenBack: null, copyDeleted: null, publishedAt: AT },
  says: { entry: { edition: 1, body: { kind: "disclosure", shelf: "listed", says: states.says, captured: null } } },
};
const owing = (at: string, asked: object, prepared: object) =>
  drawn(docket, {
    ...{ subject: CASE, memory: { open: at, doing: { at, asked } } },
    readings: {
      page: yes({ given: { editions: [], laterMissing: null, edition }, each: [own] }),
      docket: yes({ given: { entries: [entry], editions: [], next: null }, each: [] }),
      owes: yes({ items: [], next: null, untold: [] }),
      prepared: prepared as never,
    },
  });
const refusedFor = (code: string, told: readonly object[] = []) => ({
  ...{ is: "refused", op: null, refusal: { code, facts: told } },
});

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("a public reason that was refused stands in its field still, and is prepared again from there", () => {
  const asked = { place: "take_back", case: CASE, entry: 3, reason: "The Clerk lied." };
  const refused = owing("back-3", asked, refusedFor("words_accuse"));
  for (const name of ["reason", "prepare", "leave"]) assert.ok(refused.says(key(name)), name);
  assert.ok(!owing("back-3", asked, { is: "waiting" }).says(key("reason")));
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("one refused for an address in its document asks for a word on that, and for nothing else anew", () => {
  const document = { document: "INFO-1", origin: null, printed: null };
  const asked = {
    place: "disclosure",
    case: CASE,
    edition: 1,
    says: states.says,
    drafted: null,
    answers: null,
    document,
  };
  const contact = refusedFor("document_barred", [{ name: "contact", value: "412 Elm Street" }]);
  const shown = owing("disclose", asked, contact);
  assert.ok(shown.says(key("contacts-why")) && !shown.says(key("disclose-says")));
  assert.ok(owing("disclose", asked, refusedFor("words_accuse")).says(key("disclose-says")));
});
