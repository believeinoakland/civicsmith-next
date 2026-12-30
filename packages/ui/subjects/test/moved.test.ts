// What the page of a rule says of a day on which the rule had been moved to another place in the code, or changed in part.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { forceSaid, whyUntold } from "../src/due-working.ts";
import { standard } from "../src/standard.ts";
import { BEGUN, type Memory, otherRule, type Reads } from "../src/standard-page.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const NAMES = {
  entity: () => ({ label: "the city", kind: "office" }),
  document: () => ({ name: "Ordinance 13700", address: null }),
  event: () => null,
};
const PASSAGE = { document: "INFO-1", extent: { kind: "pdf-page", page: 0, ref: "page 1" } };
const law = (id: string, citation: string) => ({
  ...{ id, kind: "ordinance", citation, issuer: { name: "the city council" } },
  held: { state: "text", text: [PASSAGE] },
  instrument: { key: `/eli/x/council/${id}` },
  copy: { declared: "official", saysOfItself: [], currentThrough: null },
  period: { start: { stated: false, removed: [] }, end: { stated: false, removed: [] } },
  ...{
    removed: [],
    supersedes: null,
    corrects: null,
    supersededBy: null,
    reason: "held for the case",
    notPublic: null,
  },
  ...{ detail: null, passages: [], placeUndetermined: [] },
});
const MOVE = {
  ...{ id: "NRF-1", kind: "law_recodifies", set: "temporal" },
  ...{ from: { norm: "STD-9", path: null }, to: { norm: "STD-1", path: null } },
  ...{ cites: PASSAGE, effective: { date: "2023-01-01" }, detail: null, grade: { scale: "connection", letter: "B" } },
  ...{ proposal: null, by: "ana", at: "2026-10-05T10:00:00.000Z", reason: "the ordinance moves it" },
  ...{ placeUndetermined: [], withdrawn: null },
};
const WHOM = {
  ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
  ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [], outsideRemoved: [] },
};

/** The words of the page on a day by which the rule was moved, or as the reason given says, with the relations read of
 *  it. */
function saidOn(items: readonly object[], path = "", reason: object = { movedBy: "NRF-1" }): readonly string[] {
  const readings = {
    read: yes({
      given: {
        norm: law("STD-1", "OMC 2.20.030"),
        portions: [],
        forces: [],
        overrides: [],
        whom: WHOM,
        knownThrough: [],
      },
      names: NAMES,
    }),
    temporal: yes({ given: { items, next: null }, more: { "STD-9": yes(law("STD-9", "OMC 2.21.010")) } }),
    inForce: yes({ given: { answer: "undetermined", reason, version: null }, more: {} }),
  };
  const view = standard.draw({
    address: { subject: "STD-1", within: null, secret: null },
    ...{ beside: null, me: { member: "ana" }, readings, memory: { ...BEGUN, day: "2024-05-01", path } },
    ...{ remember: () => undefined, offers: () => true, go: () => undefined },
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse("2026-12-24T12:00:00.000Z"),
  } as unknown as ScreenView<Reads, Memory>);
  return keysIn(view);
}

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
test("a rule moved by the day names its new place, or where that is told, and what settles it; and of a provision, that its page has to list it", () => {
  const told = saidOn([MOVE]);
  assert.ok(told.includes("screen.standard.moved-by") && told.includes("screen.standard.moved-text"));
  assert.ok(!told.includes("screen.standard.moved-elsewhere") && !told.includes("screen.standard.moved-provision"));
  const elsewhere = saidOn([], "2.20.030(A)");
  assert.ok(
    elsewhere.includes("screen.standard.moved-elsewhere") && elsewhere.includes("screen.standard.moved-provision"),
  );
  assert.ok(!elsewhere.includes("screen.standard.moved-by") && !elsewhere.includes("screen.standard.after-end"));
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:8ghvb1 — Undetermined is a first-class answer
test("a rule changed in part by the day names the part, and what settles it; a duty under it says so, and so does one whose rule another may displace", () => {
  const repeal = { ...MOVE, kind: "law_repeals", to: { norm: "STD-1", path: "2.20.030(A)" } };
  const told = saidOn([repeal], "", { partChanged: "NRF-1" });
  for (const one of ["screen.standard.part-changed", "screen.standard.part-changed-on", "screen.standard.part-text"])
    assert.ok(told.includes(one), one);
  assert.ok(!saidOn([], "", { partChanged: "NRF-1" }).includes("screen.standard.part-changed-on"));
  assert.equal(whyUntold({ partChanged: "NRF-1" as never }), "screen.due-date.source-changed-in-part");
  const by = { norm: "STD-2" as never, path: "1" as never };
  assert.equal(whyUntold({ overriddenBy: by }), "screen.due-date.source-displaced");
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("the rule that may have displaced another is named where it was read, and else nothing more is said", () => {
  const by = { norm: "STD-2" as never, path: "1" as never };
  const answer = { answer: "undetermined", reason: { overriddenBy: by }, version: null } as const;
  const said = (rule: Reading<never>) =>
    keysIn(
      forceSaid({ source: "norm", answer }, (norm) =>
        otherRule({ is: "read", value: { more: { "STD-2": rule } } }, norm),
      ),
    );
  const unread = said({ is: "waiting" });
  assert.ok(!unread.includes("screen.due-date.other-rule") && unread.includes("screen.due-date.source-displaced"));
  assert.deepEqual(said(yes(law("STD-2", "HSO 4/21"))), [...unread, "screen.due-date.other-rule"]);
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:8ghvb1 — Undetermined is a first-class answer
test("a rule whose enactment a later decision took back says so and names that one; and so does a duty under it", () => {
  const told = saidOn([], "", { takenBackBy: "EVT-1" });
  for (const one of ["screen.standard.taken-back", "screen.explore.an-event"]) assert.ok(told.includes(one), one);
  assert.equal(whyUntold({ takenBackBy: "EVT-1" as never }), "screen.due-date.source-taken-back");
});
