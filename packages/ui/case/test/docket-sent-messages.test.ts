// What a member is told, beside something sent to a case's docket, of the messages that may take it back, and an owner
// before they sign its entry.
import assert from "node:assert/strict";
import test from "node:test";
import type { EntryPrepared } from "@civicsmith/slice-docket-signing";
import { keysIn, together } from "@civicsmith/ui-shell";
import { docket } from "../src/docket.ts";
import { toldOf } from "../src/docket-sign.ts";
import { AT, drawn, yes } from "./drawn.ts";

const [CASE, SHA] = ["CASE-2026-0001", "a".repeat(64)];
const standing = { newest: 1, withdrawn: false, stamps: [] };
const facts = { title: "The lease", chain: [], materials: [] };
const edition = { case: CASE, edition: 1, project: "PROJ-1", document: { text: `words\n${JSON.stringify(facts)}` } };
const page = yes({
  given: { editions: [{ edition: 1, document: SHA, publishedAt: AT, standing }], laterMissing: null, edition },
  each: [yes({ name: "The Coliseum lease", position: "joined" })],
});
const list = (items: readonly object[]) => yes({ items, next: null });
const sent = (messages: readonly string[]) => ({
  ...{ item: "INBX-1", edition: 1, as: "subject", name: "Somebody", received: AT, document: null, fileStayed: false },
  messages,
});
const shown = (messages: readonly string[]) =>
  drawn(docket, {
    subject: CASE,
    memory: {},
    readings: {
      ...{ page, court: yes({ tell: true, told: [] }), roster: yes([]), claims: list([]), placed: list([]) },
      sent: list([sent(messages)]),
    },
  });

// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
test("messages that give the number of what was sent stand beside it before it is filed, and nothing where there are none", () => {
  assert.ok(shown(["INBX-2"]).says("screen.docket.sent-messages"));
  assert.ok(!shown([]).says("screen.docket.sent-messages"));
});

// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
test("an owner reads of each such message among what they are told before they sign", () => {
  const told = (messages: EntryPrepared["told"]["messages"]): EntryPrepared["told"] => ({
    ...{ stamps: [], final: true, lacksTarget: false, otherLimited: false, senderUntold: false, withdrawnOnce: false },
    ...{
      mayBeListedAs: [],
      notAllNamed: false,
      before: null,
      persons: [],
      truncated: false,
      copy: null,
      otherForms: [],
    },
    ...{ contacts: { found: [], readsStreets: true }, pointsToOriginal: false, messages },
  });
  const reads = (messages: EntryPrepared["told"]["messages"]) => {
    const readings = { filing: { is: "waiting" } } as const;
    const view = toldOf({ address: { subject: CASE, within: null, secret: null }, readings }, { told: told(messages) });
    return (keysIn(together(...view)) as readonly string[]).includes("screen.docket.messages-name");
  };
  const message = "INBX-2" as EntryPrepared["told"]["messages"][number];
  assert.deepEqual([reads([message]), reads([])], [true, false]);
});
