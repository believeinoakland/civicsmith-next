// A document without a name is called by the address it came from: where its source changed, and where two copies are
// compared. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading, View } from "@civicsmith/ui-shell";
import { type ActsView, AT_NO_ACT, type Named, type Words } from "../src/acting.ts";
import { comparing } from "../src/acts-asked.ts";
import { type Item, itemRow } from "../src/item.ts";
import type { Answer } from "../src/ops.ts";
import { titled } from "../src/parts.ts";

/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
/** The same where a contract gives it as plain data, a mark of its type and no text. */
const asData = <T extends { readonly charAt: unknown }>(text: string): T => text as unknown as T;
const AT = "2026-10-04T16:12:00.000Z";
const ADDRESS = "https://city.example/minutes";
const MOVED: Item = {
  id: as("operations-1:a"),
  kind: as("source_moved"),
  class: "noticed",
  machineWork: false,
  subject: { kind: "document", id: "INFO-1", title: null },
  instances: [],
  case: null,
  homes: { cases: [], installation: false, unknown: [] },
  summary: { code: "removed", values: { address: ADDRESS, changes: 0 } },
  detail: { code: "removed", values: { address: ADDRESS, changes: 0 } },
  basis: {
    rests: [{ kind: "document", id: "INFO-1" }],
    derivation: { shown: true, how: { code: "by_two_looks", values: { first: AT, second: AT } } },
  },
  door: null,
  options: [],
  raised: as(AT),
  raisedUnknown: null,
  deadline: null,
  addressed: "all_who_see",
  whose: null,
  setAside: { may: true, projects: [] },
  new: false,
  snoozed: null,
};
const UNWATCHED_SAYS = { code: "rests_objective", values: { address: ADDRESS, objective: true, finding: false } };
const UNWATCHED: Item = {
  ...MOVED,
  id: as("operations-4:a"),
  kind: as("source_unwatched"),
  class: "to_do",
  summary: UNWATCHED_SAYS,
  detail: UNWATCHED_SAYS,
  basis: { rests: [{ kind: "document", id: "INFO-1" }], derivation: null },
  addressed: [{ to: "owners", project: as("PROJ-1") }],
  whose: "mine",
  setAside: { may: false, why: "class_not_set_aside" },
};
/** Whether what was drawn leads to a document by this name, `null` for one that is only called a document. */
const leads = (drawn: unknown, id: string, title: string | null): boolean =>
  JSON.stringify(drawn).includes(JSON.stringify(titled({ kind: "document", id, title })));

test("an item about a source calls its document by its title, else by its address, and leads to it", () => {
  const row = (item: Item, title: string | null) =>
    itemRow(
      { me: { member: "ana" }, liking: { language: "en" }, now: () => Date.parse(AT) },
      { ...item, subject: { ...item.subject, title } },
      { within: null },
    );
  for (const item of [MOVED, UNWATCHED]) {
    const [unnamed, named] = [row(item, null), row(item, "Minutes")];
    assert.ok(leads(unnamed, "INFO-1", ADDRESS) && !leads(unnamed, "INFO-1", null), item.kind);
    assert.ok(leads(named, "INFO-1", "Minutes") && !leads(named, "INFO-1", ADDRESS), item.kind);
  }
});

const NOT_EARNED = { state: "none", letter: null, bounds: [] } as const;
const QUESTION: Answer<"readQuestion"> = {
  question: as("INQ-1"),
  words: "Was it closed?",
  state: "open",
  origin: { from: "member" },
  askedBy: as("ana"),
  at: as(AT),
  limited: false,
  about: [],
  claim: null,
  published: false,
  seen: as("s"),
  askedIn: null,
  requirement: null,
  drafted: null,
  basis: {
    legs: [
      {
        leg: as("l1"),
        target: { kind: "content", document: asData("INFO-1"), address: asData("a") },
        role: "supports",
        ground: null,
        hunch: false,
        stated: { capture: null, connection: null },
        note: null,
        drafted: null,
        by: { by: "member", member: "ana" },
        at: as(AT),
        capture: NOT_EARNED,
        connection: NOT_EARNED,
        testimony: false,
        through: [],
        inherits: null,
        cited: null,
        applied: [],
        conditions: [],
        readInPart: false,
        wordsWider: false,
        removed: [],
      },
    ],
    grounds: [],
    withheld: false,
  },
  structure: null,
  conclusion: null,
  aside: null,
  dividedInto: [],
  waits: [],
  documentsAside: [],
  publishedIn: [],
  hunches: [],
  hunchesCleared: [],
};
const held = (document: string, name: string | null, address: string | null): Named => ({
  of: "named",
  held: {
    document: as(document),
    capture: null,
    bytes: null,
    uncaptured: null,
    name,
    mediaType: null,
    note: null,
    address,
    addressCut: false,
    entered: as(AT),
    state: "collected",
    setAside: null,
    weighing: { classification: "fact", criticality: "supporting", by: null },
    grade: {
      letter: "B",
      rests: "fetched",
      by: null,
      coAttested: false,
      owed: [],
      lowered: false,
      unprotected: false,
      gap: "no_replayable_archive",
    },
    page: null,
    source: null,
    heldFrom: null,
    limitedTo: null,
    cutFrom: null,
    servedWith: null,
    redactedFrom: null,
    redacted: null,
    repeats: null,
    repeatedBy: 0,
  },
});

// canon:6g50yn — The member decides on newer versions of what they cited: adopt or keep
test("two copies compared are each led to by their name, else by their address, and as a document where neither is read", () => {
  const compared = (...names: readonly Reading<Words | Named>[]): View => {
    const item: Item = { ...MOVED, subject: { kind: "question", id: "INQ-1", title: "Was it closed?" } };
    const place = { kind: "doc-para", ref: "¶2", para: 1 } as const;
    const view: ActsView = {
      liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
      me: null,
      offers: () => true,
      readings: {
        court: { is: "waiting" },
        copies: {
          is: "read",
          value: {
            given: QUESTION,
            each: [
              {
                is: "read",
                value: {
                  given: [{ document: as("INFO-2"), survives: { grade: "C", at: place, likeness: 0.9 } }],
                  // The words of both are still on their way.
                  each: [{ is: "waiting" }, { is: "waiting" }, ...names],
                },
              },
            ],
          },
        },
      },
      memory: {
        ...AT_NO_ACT,
        opened: { is: "compared", item: item.id, question: "INQ-1", documents: ["INFO-1"] },
      },
      remember: () => {},
    };
    return comparing(view, item, "INQ-1") ?? assert.fail("nothing is drawn");
  };
  const named = compared(
    { is: "read", value: held("INFO-1", "Minutes", ADDRESS) },
    { is: "read", value: held("INFO-2", null, ADDRESS) },
  );
  assert.ok(leads(named, "INFO-1", "Minutes") && leads(named, "INFO-2", ADDRESS));
  const blank = compared({ is: "read", value: held("INFO-1", " ", ADDRESS) }, { is: "unreached" });
  assert.ok(leads(blank, "INFO-1", ADDRESS) && leads(blank, "INFO-2", null));
});
