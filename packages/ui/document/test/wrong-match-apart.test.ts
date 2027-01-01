// A match that a member says is wrong: whom the one chosen is a match to is told apart from another of the name. It needs
// no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity, Resolution } from "@civicsmith/substrate-entities";
import type { Chosen } from "@civicsmith/ui-apart";
import type { Reading } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import { OPS } from "../src/ops.ts";
import { valueOf } from "../src/parts.ts";
import type { Memory, Reads } from "../src/seen.ts";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const ANA: Entity = {
  id: as("ENT-1"),
  kind: "person",
  label: "Ana Ruiz",
  aliases: [],
  identifiers: [],
  registered: as(AT),
  removed: [],
};
const MATCH: Resolution = {
  reference: {
    passage: { document: as("INFO-1"), extent: { kind: "pdf-page", ref: "page 3", page: 2 } },
    text: "A. Ruiz",
    key: null,
    name: "A. Ruiz",
  },
  entity: ANA.id,
  method: "correspondence",
  grade: { scale: "connection", letter: "C" },
  matched: "A. Ruiz",
  at: as(AT),
  basis: null,
  disputed: null,
};
const NAMES: Reads["names"] = {
  given: [MATCH],
  each: [{ is: "read", value: [{ id: "ENT-1", label: "Ana Ruiz", kind: "person" }] }],
};
const { passage, text, key, name } = MATCH.reference;
const WRONG: Memory["wrong"] = {
  match: valueOf(valueOf(passage.extent, text, key, name), MATCH.entity),
  entity: "ENT-1",
};
const SHARED: Chosen = { entity: ANA, others: { is: "read", value: { shared: true, who: null } } };

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("whom a match is to is told apart once the match is chosen, and that match is what is reported", () => {
  const shown = (wrong: Memory["wrong"], apart: Reading<never> = { is: "waiting" }) =>
    drawn(BROUGHT, { memory: { wrong }, readings: { names: yes(NAMES), "apart:ENT-1": apart } });
  const says = (...given: Parameters<typeof shown>) => {
    const { keys } = shown(...given);
    return ["screen.subject.added-on", "screen.subject.who-waiting", "screen.apart.others-unread"].map(
      (one) => keys.filter((word) => word === one).length,
    );
  };
  assert.deepEqual(says(null), [0, 0, 0]);
  assert.deepEqual(says(WRONG), [0, 1, 0]);
  assert.deepEqual(says(WRONG, yes(SHARED)), [1, 0, 0]);
  assert.deepEqual(says(WRONG, { is: "unreached" }), [0, 0, 1]);

  const sent = (wrong: Memory["wrong"]) =>
    (shown(wrong).acts.get(OPS.reportWrongResolution.name) ?? assert.fail("not offered")).args({ reason: "Not her." });
  assert.deepEqual(sent(null), { missing: "screen.document.wrong-match-needed" });
  assert.deepEqual(sent(WRONG), {
    document: "INFO-1",
    reference: MATCH.reference,
    entity: "ENT-1",
    reason: "Not her.",
  });
});

test("what tells them apart is asked for the match chosen alone", () => {
  const address = { subject: "INFO-1", within: null, secret: null };
  const asked = (wrong: Memory["wrong"]) =>
    Object.keys(document.asks(address, { ...document.memory, wrong }, null, null, () => 0)).filter((one) =>
      one.startsWith("apart:"),
    );
  assert.deepEqual(asked(null), []);
  assert.deepEqual(asked(WRONG), ["apart:ENT-1"]);
});
