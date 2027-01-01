// What the form that links two events asks: the passage that says so, and no day; of a cause no word of one's own, so
// that there is nothing to choose between; and how a link that rests on a passage reads.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { RelationRead } from "@civicsmith/substrate-time";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import type { Source } from "../src/choosing.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { timeline } from "../src/timeline.ts";
import { type Memory, restsOn, restsOnDocuments } from "../src/timeline-page.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const PASSAGE = {
  document: "INFO-1",
  extent: { kind: "pdf-page", page: 6, ref: "page 7" },
} as Source["passage"];
const from = (passage: Source["passage"]): Memory["source"] => ({
  words: "",
  chosen: { passage, document: { name: "Minutes", address: null }, excerpt: null },
});
const LINE = {
  ...{ over: ["ENT-1"], from: null, to: null, asOf: "", whatTheyDid: [], whatWeDid: [], refused: [], removed: [] },
};
const linking = (memory: Partial<Memory>) =>
  shown(
    timeline,
    "ENT-1",
    {
      subjects: yes([{ id: "ENT-1", label: "Coliseum lease", kind: "contract" }]),
      line: yes({ given: LINE, more: {} }),
      dates: yes([]),
      zone: yes("America/Los_Angeles"),
    },
    { form: "link", event: "EVT-1", relation: "authorizes", ...memory },
  );
/** What the form would send, with EVT-2 or another chosen as the other event, and some words written. */
const sent = (memory: Partial<Memory>, other = "EVT-2") =>
  linking(memory)
    .of(OPS.relateEvents)[0]
    ?.args({
      typed: (name: string) => (name === "basis-0" ? "I was there." : ""),
      chosen: (name: string) => (name === "other-0" ? other : null),
      reason: "why",
    });
const BY_PASSAGE = "screen.timeline.link-by-passage";

// canon:wmnd97 — The member links events: this payment was made under that resolution; this reply answers that request
test("a link by a document asks its passage and no day, and a whole document isn't enough", () => {
  const drawn = linking({ says: "document", source: from(PASSAGE) });
  assert.deepEqual([drawn.says(BY_PASSAGE), drawn.of(OPS.askForDate).length], [1, 0]);
  assert.equal(drawn.says("screen.timeline.no-dates"), 0, "the dates read in it aren't asked for");
  const between = { from: "EVT-1", to: "EVT-2", kind: "authorizes" };
  assert.deepEqual(sent({ says: "document", source: from(PASSAGE) }), {
    ...between,
    attestation: { passage: PASSAGE },
  });
  const needed = { missing: "screen.subject.source-needed" };
  const whole = { ...PASSAGE, extent: { kind: "document", ref: "document" } } as Source["passage"];
  assert.deepEqual([sent({ says: "document" }), sent({ says: "document", source: from(whole) })], [needed, needed]);
  assert.deepEqual(sent({ says: "document", source: from(PASSAGE) }, "EVT-1"), {
    missing: "screen.timeline.two-needed",
  });
  // Their own word has no day either.
  assert.equal(linking({ says: "word" }).says("screen.timeline.when"), 0);
  assert.deepEqual(sent({ says: "word" }), {
    ...between,
    attestation: { testimony: { basis: "I was there.", date: null } },
  });
  assert.deepEqual(sent({}), { missing: "screen.timeline.says-needed" });
});

// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
test("a cause asks for the passage at once, with no choice of one thing", () => {
  const relation = "stated_cause";
  const { says } = linking({ relation });
  const keys = ["screen.timeline.cause-by-document", BY_PASSAGE, "screen.person.says-so", "screen.person.by-document"];
  assert.deepEqual(
    keys.map((key) => says(key)),
    [1, 1, 0, 0],
  );
  assert.deepEqual(sent({ relation, source: from(PASSAGE) }), {
    ...{ from: "EVT-1", to: "EVT-2", kind: relation },
    attestation: { passage: PASSAGE },
  });
});

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("a link that rests on a passage names its document and the place in it", () => {
  const by: RelationRead["attestation"]["by"] = { passage: PASSAGE };
  assert.deepEqual(restsOnDocuments({ attestations: [{ by }] }), ["INFO-1"]);
  const names: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
  const told = restsOn({ by }, names);
  assert.deepEqual(keysIn(told), ["screen.subject.document-unseen"]);
  assert.ok(JSON.stringify(told).includes("page 7"));
});
