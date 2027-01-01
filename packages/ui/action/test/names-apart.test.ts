// Offices of one name where an action's addressee is chosen: told apart as they are offered and suggested, and beside the
// one chosen, by what whoever reads it may see. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { HolderAt } from "@civicsmith/substrate-organisations";
import type { Chosen, Found, WhoTold } from "@civicsmith/ui-apart";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { action } from "../src/action.ts";
import { startAction } from "../src/start-action.ts";
import { type WhomView, whomTo } from "../src/whom.ts";
import { UNREAD, yes } from "./drawn.ts";

const clerk = (id: string): Entity => ({
  ...{ id: id as Entity["id"], kind: "office", label: "City Clerk", aliases: [], identifiers: [] },
  ...{ registered: "2026-12-30T10:00:00.000Z" as Entity["registered"], removed: [] },
});
const [ONE, OTHER, LIBRARY] = [clerk("ENT-1"), clerk("ENT-2"), { ...clerk("ENT-3"), label: "City Library" }];
const FOUND: Found = { items: [ONE, OTHER, LIBRARY], next: null, who: { [ONE.id]: UNREAD, [OTHER.id]: UNREAD } };
const chosen = (shared: boolean) =>
  yes({ entity: ONE, others: { is: "read", value: { shared, who: null } } } satisfies Chosen);
const WAITING: Reading<never> = { is: "waiting" };
const COURT = yes({ tell: false, told: [] });

const keysOf = (
  memory: Partial<WhomView["memory"]>,
  readings: Readonly<Record<string, Reading<never>>>,
): readonly string[] =>
  keysIn(
    whomTo({
      liking: { language: "en" },
      memory: { whom: "office", to: null, about: null, looking: null, texts: {}, ...memory },
      remember: () => {},
      readings: { court: COURT, ...readings },
    }),
  );
/** How often the page tells an office from another, and how often it says that this couldn't be read. */
const told = (memory: Partial<WhomView["memory"]>, readings: Readonly<Record<string, Reading<never>>>) => {
  const keys = keysOf(memory, readings);
  return ["screen.subject.added-on", "screen.apart.others-unread"].map(
    (key) => keys.filter((one) => one === key).length,
  );
};
const TO = { id: ONE.id, name: ONE.label };
const ABOUT = { id: "ENT-9", name: "The logs" };

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
test("offices of one name are told apart as they are found, and the one chosen after that", () => {
  assert.deepEqual(told({ looking: { for: "whom", words: "city" } }, { subjects: yes(FOUND) }), [2, 0]);
  const after = (apart: Reading<never>) => told({ to: TO }, { "apart:ENT-1": apart });
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  assert.deepEqual([chosen(true), chosen(false), UNREAD].map(after), [
    [1, 0],
    [0, 0],
    [0, 1],
  ]);
});

test("so are the offices that the record suggests for something, and what they are suggested for", () => {
  const given = { offices: [ONE, OTHER].map(({ id }) => ({ office: id, because: "itself", line: null })), removed: [] };
  const labels = yes([ONE, OTHER].map(({ id, label, kind }) => ({ id, label, kind })));
  const readings = {
    suggested: yes({ given, each: [labels] }),
    suggestedApart: yes({ given, each: [chosen(true), UNREAD] }),
    "apart:ENT-9": chosen(true),
  };
  assert.deepEqual(told({ about: ABOUT }, readings), [2, 1]);
  const isComing = (suggestedApart: Reading<never>) =>
    keysOf({ about: ABOUT }, { ...readings, suggestedApart }).filter((key) => key === "screen.subject.who-waiting");
  const coming = yes({ entity: ONE, others: WAITING } satisfies Chosen);
  assert.deepEqual(
    [yes({ given, each: [coming, chosen(false)] }), yes({ given, each: [WAITING, WAITING] }), WAITING].map(
      (reading) => isComing(reading).length,
    ),
    [1, 2, 2],
  );
});

test("who holds the one chosen is said once: with what tells it apart, or else with how the office stands", () => {
  const at: HolderAt = { holder: null, undetermined: "no_line_covers", lines: [], removed: [] };
  const who: WhoTold = { given: { of: "office", at }, names: { entity: () => null, document: () => "unseen" } };
  const holder = yes({ given: {}, more: { holder: yes({ given: at, each: [] }) } });
  const says = (others: Chosen["others"]) =>
    keysOf({ to: TO }, { holder, "apart:ENT-1": yes({ entity: ONE, others } satisfies Chosen) }).filter((key) =>
      ["screen.action.holder-none", "screen.subject.who-holds"].includes(key),
    );
  assert.deepEqual(says(yes({ shared: true, who: yes(who) })), ["screen.subject.who-holds"]);
  for (const others of [yes({ shared: true, who: UNREAD }), yes({ shared: false, who: null }), WAITING])
    assert.deepEqual(says(others), ["screen.action.holder-none"]);
});

test("what tells them apart is asked for whoever is chosen on the page, and for nobody of a form that isn't open", () => {
  const address = { subject: "ACTN-1", within: null, secret: null };
  const apartOf = (asked: object) => Object.keys(asked).filter((name) => /apart/i.test(name));
  const starting = { ...startAction.memory, whom: "office" as const, to: TO, about: ABOUT };
  assert.deepEqual(apartOf(startAction.asks({ ...address, subject: null }, starting, null, null, () => 0)), [
    "suggestedApart",
    "apart:ENT-1",
    "apart:ENT-9",
  ]);
  const [offices, partners] = [[{ id: "ENT-4", name: "Auditor" }], [{ id: "ENT-5", name: "Friends", role: "" }]];
  const on = (part: "copied" | "partners" | "name") =>
    apartOf(action.asks(address, { ...action.memory, part, offices, partners }, null, null, () => 0));
  assert.deepEqual([on("copied"), on("partners"), on("name")], [["apart:ENT-4"], ["apart:ENT-5"], []]);
});
