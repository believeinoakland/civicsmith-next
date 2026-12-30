// What the page of a rule says of a day on which the rule had been moved to another place in the code.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { standard } from "../src/standard.ts";
import { BEGUN, type Memory, type Reads } from "../src/standard-page.ts";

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

/** The words of the page on a day by which the rule was moved, with the relations read of it. */
function saidOn(items: readonly object[], path = ""): readonly string[] {
  const readings = {
    read: yes({
      given: { norm: law("STD-1", "OMC 2.20.030"), portions: [], forces: [], whom: WHOM, knownThrough: [] },
      names: NAMES,
    }),
    temporal: yes({ given: { items, next: null }, more: { "STD-9": yes(law("STD-9", "OMC 2.21.010")) } }),
    inForce: yes({ given: { answer: "undetermined", reason: { movedBy: "NRF-1" }, version: null }, more: {} }),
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
test("a rule moved by the day names its new place, or where that is told, and what settles it; and of a provision, that no page can add one", () => {
  const told = saidOn([MOVE]);
  assert.ok(told.includes("screen.standard.moved-by") && told.includes("screen.standard.moved-text"));
  assert.ok(!told.includes("screen.standard.moved-elsewhere") && !told.includes("screen.standard.moved-provision"));
  const elsewhere = saidOn([], "2.20.030(A)");
  assert.ok(
    elsewhere.includes("screen.standard.moved-elsewhere") && elsewhere.includes("screen.standard.moved-provision"),
  );
  assert.ok(!elsewhere.includes("screen.standard.moved-by") && !elsewhere.includes("screen.standard.after-end"));
});
