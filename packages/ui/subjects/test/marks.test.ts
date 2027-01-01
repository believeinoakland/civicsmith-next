// What stands beside words and days that a member entered from a document: that its text wasn't found to have them, or that
// this can't be told, and nothing where it has them; drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Adoption, Obligation } from "@civicsmith/substrate-obligations";
import { type Reading, together, type View, type ViewPart } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import type { Source } from "../src/choosing.ts";
import { dueDate } from "../src/due-date.ts";
import { clauseSaid } from "../src/due-working.ts";
import { readAlike } from "../src/money-forms.ts";
import { doubtsOf, entityNamed, type Names } from "../src/parts.ts";
import { standard } from "../src/standard.ts";
import { timeline } from "../src/timeline.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const PASSAGE = {
  document: "INFO-1",
  extent: { kind: "pdf-page", page: 6, ref: "page 7" },
} as Source["passage"];
const DAY = { value: "2026-03-01", precision: "day", zone: "America/Los_Angeles" } as const;
const NAMES: Names = {
  entity: () => ({ label: "Harbor Co", kind: "body" }),
  document: () => "unseen",
  event: () => "unseen",
};
const BY = { by: "ana" as Adoption["by"], at: "2026-10-05T10:00:00.000Z" as Adoption["at"] };
const IN_TEXT = [true, false, null] as const;
const DAY_WORDS = ["day-not-found", "day-untold"];
const TEXT_WORDS = ["words-not-found", "words-untold"];
type Says = { readonly says: (key: string) => number };
/** How often a page says each of some words that the screens of subjects share. */
const counted = ({ says }: Says, words: readonly string[]) => words.map((one) => says(`screen.subject.${one}`));
/** A part of a page by itself. */
const alone = (...part: readonly ViewPart[]): Says =>
  shown({ memory: {}, draw: (): View => together(...part) }, null, {});

// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:8ghvb1 — Undetermined is a first-class answer
test("words that a source's text wasn't found to have are said to be so, and never where there is no paper", () => {
  const over = (source: Obligation["fields"]["source"]) =>
    IN_TEXT.map((inText) =>
      counted(alone(clauseSaid({ adoption: { ...BY, clause: "section 4", inText }, fields: { source } })), TEXT_WORDS),
    );
  const told = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  const practice = { kind: "practice", statement: "Posted each month." } as const;
  assert.deepEqual(over({ kind: "recommendation", cites: PASSAGE, by: null }), told);
  assert.deepEqual(over({ ...practice, cites: [PASSAGE] }), told);
  const none = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  assert.deepEqual(over({ ...practice, cites: [] }), none);
  assert.deepEqual(over({ kind: "dependency", why: "The hearing needs it." }), none);
});

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
test("a day that the words cited weren't found to give is said to be so beside what rests on it, and in the choice of a date", () => {
  const told = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  assert.deepEqual(
    IN_TEXT.map((inText) => counted(alone(...doubtsOf({ inText })), DAY_WORDS)),
    told,
  );
  // What rests on no dated fact has nothing to be held against.
  assert.deepEqual(counted(alone(...doubtsOf({})), DAY_WORDS), [0, 0]);

  const chosen: Source = { passage: PASSAGE, document: { name: "Minutes", address: null }, excerpt: null };
  const line = {
    ...{ over: ["ENT-1"], from: null, to: null, asOf: "", whatTheyDid: [], whatWeDid: [], refused: [], removed: [] },
  };
  const choosing = (...all: readonly (boolean | null)[]) =>
    shown(
      timeline,
      "ENT-1",
      {
        subjects: yes([{ id: "ENT-1", label: "Coliseum lease", kind: "contract" }]),
        line: yes({ given: line, more: {} }),
        dates: yes(
          all.map((inText, nth) => ({ id: `DTF-${nth}`, passage: PASSAGE, kind: "meeting", value: DAY, inText })),
        ),
      },
      { form: "event", says: "document", source: { words: "", chosen } },
    );
  assert.deepEqual(counted(choosing(true, false, null, false), DAY_WORDS), [2, 1]);
});

const TIME = {
  ...{ key: "OCC-1", triggerRemoved: [], matchRemoved: [], state: "overdue", reason: null, met: null, match: null },
  trigger: { kind: "date", ref: DAY.value, when: DAY, label: null },
  due: { due: DAY, basisKind: "rule", lawSet: true, statedBy: "law", trace: {} },
  ...{ evidence: [], derivation: { sourceInForce: { heldAs: "practice" }, level: "meaning" } },
};
/** The page of a duty to answer by a day that a law states, or of the one time it falls due. */
const ofDuty = (inText: boolean | null, time: object = {}, within: string | null = "OCC-1") => {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null },
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "File the report" }, matter: null, reported: [] },
      source: { kind: "practice", statement: "Reports are filed.", cites: [PASSAGE] },
      trigger: { kind: "date", date: DAY },
      due: { basis: "rule", statedBy: "law", norm: null, date: null, cites: PASSAGE },
    },
    adoption: { ...BY, clause: "paragraph 4", inText },
    versions: [
      { version: 1, dueInText: !inText },
      { version: 2, dueInText: inText },
    ],
  };
  const none = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
  const part = {
    memory: dueDate.memory,
    draw: (view: Parameters<typeof dueDate.draw>[0]) => dueDate.draw({ ...view, address: { ...view.address, within } }),
  };
  return shown(part, "DUT-1", {
    facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
    duty: yes({ given, names: NAMES }),
    beside: yes({ given, more: { ahead: yes({ ahead: none }) } }),
    occurrences: yes({ ...none, occurrences: [{ ...TIME, ...time }] }),
  });
};
// canon:9080e6 — The member sees the due date's basis
// canon:8ghvb1 — Undetermined is a first-class answer
test("a due day whose passage wasn't found to give it never stands as the law's own, by the duty's last version", () => {
  // Beside the passage that states it, and beside the day itself.
  assert.deepEqual(
    IN_TEXT.map((inText) => [counted(ofDuty(inText), DAY_WORDS), counted(ofDuty(inText), TEXT_WORDS)]),
    [
      [
        [0, 0],
        [0, 0],
      ],
      [
        [2, 0],
        [1, 0],
      ],
      [
        [0, 2],
        [0, 1],
      ],
    ],
  );
  // Among the times of the duty, once, where why it can't be told how it stands doesn't say it already.
  assert.deepEqual(counted(ofDuty(false, {}, null), DAY_WORDS), [1, 0]);
  const open = (inText: boolean | null) => {
    const page = ofDuty(inText, { state: "undetermined", reason: "due_day_not_found" }, null);
    return [...counted(page, DAY_WORDS), page.says("obligations.due_day_not_found")];
  };
  // The day of an event may be the one not found, and that of this one can still not be told.
  assert.deepEqual(
    [open(false), open(null)],
    [
      [0, 0, 1],
      [0, 1, 1],
    ],
  );
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
test("where no end is stated, the last day on which a rule is known to be in force is said, where one is recorded", () => {
  const unstated = { stated: false, removed: [] };
  const norm = {
    ...{ id: "STD-1", kind: "ordinance", citation: "Lease ordinance", issuer: { entity: "ENT-2" }, detail: null },
    ...{ held: { state: "text", text: [PASSAGE] }, instrument: { key: "MC" }, passages: [], placeUndetermined: [] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: unstated, end: unstated },
    ...{ removed: [], supersedes: null, corrects: null, supersededBy: null, reason: "held", notPublic: null },
  };
  const whom = {
    ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
    ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [] },
    outsideRemoved: [],
  };
  const links = yes({ given: { items: [], next: null }, more: {} });
  const on = (reason: object) => {
    const { says, text } = shown(
      standard,
      "STD-1",
      {
        read: yes({ given: { norm, whom, portions: [], forces: [], overrides: [], knownThrough: [] }, names: NAMES }),
        ...{ temporal: links, referential: links, court: links },
        inForce: yes({ given: { answer: "undetermined", reason, version: null }, more: {} }),
      },
      { day: "2026-10-08" },
    );
    return [says("screen.standard.last-known"), says("screen.standard.end-untold"), text.includes("2026-08-31")];
  };
  assert.deepEqual(on({ boundNotStated: "end" }), [0, 1, false]);
  assert.deepEqual(on({ boundNotStated: "end", lastKnown: { on: "2026-08-31", by: "NRF-1" } }), [1, 0, true]);
});

// canon:0qkhff — That an office stated no reason is a member's word on a document they read
test("an act whose reason or decision was entered and not found in its document says so where the words would stand", () => {
  const columns = ["event", "act", "decider", "subject", "reason_said", "reason", "decision_said", "decision"];
  const key = "f".repeat(64);
  const table = {
    ...{ key, capture: null, extent: null, rows: 1, focus: "PROJ-1", leftOut: null, vintage: null, ...BY },
    ...{ standing: { standing: "undetermined", why: "not_stated", said: null }, standingRemoved: [] },
    ...{ editionsRemoved: [], resolution: { undetermined: "not_stated", said: null }, sourceDate: null },
    frozen: {
      ...{ of: "uses", powers: ["DUT-1"], office: "ENT-2", from: "2025-01-01", to: null, classBy: null },
      ...{ undated: 0, canceled: 0, unlinked: 0 },
    },
    columns: columns.map((name) => ({ name, type: "string", resolves: null })),
    ...{ undetermined: { count: 0, listed: [] }, supersededBy: null, unordered: null },
  };
  const cells = ["EVT-1", "waiver", "ENT-3", "ENT-5", "not_found", null, "not_checked", null];
  const given = { table, rows: { items: [{ row: 1, cells }], next: null, removed: [] } };
  const rows = yes({ given, names: NAMES, rules: new Map() });
  const { says } = shown(calculation, `table-${key}`, { table: yes({ given, more: { rows } }) });
  // In the act's own cell, and in what opens beneath its row.
  assert.deepEqual([says("acts-table.not_found"), says("acts-table.not_checked")], [2, 2]);
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("two of one name read alike, whichever each of them is", () => {
  const two = ["ENT-2", "ENT-3"].map((id) => ({ id, words: entityNamed(NAMES, id) }));
  assert.deepEqual([...readAlike(two)], ["ENT-2", "ENT-3"]);
});
