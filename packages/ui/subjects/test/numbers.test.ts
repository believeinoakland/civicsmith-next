// The published numbers on the page of whatever the record follows, adding one and taking one back. From given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Reading } from "@civicsmith/ui-shell";
import type { Source } from "../src/choosing.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { person } from "../src/person.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const WAITING: Reading<never> = { is: "waiting" };
const PASSAGE = { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Source["passage"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const office = (identifiers: Entity["identifiers"]): Entity => ({
  ...{ id: "ENT-1" as Entity["id"], kind: "office", label: "Town Clerk", aliases: [], identifiers, removed: [] },
  registered: "2026-12-29T10:00:00.000Z" as Entity["registered"],
});
const page = (identifiers: Entity["identifiers"], number?: Partial<(typeof person.memory)["source"]["number"]>) => {
  const given = office(identifiers);
  const more = {
    ...{ lines: WAITING, relations: WAITING, documents: WAITING, count: WAITING, naming: WAITING, events: WAITING },
    ...{ graph: WAITING, removedLines: WAITING, numbers: yes({ given, names: NAMES }) },
  };
  const { source } = person.memory;
  return shown(
    person,
    "ENT-1",
    { page: yes({ given, more }), registers: yes({ items: [], next: null }) },
    {
      source: { ...source, number: { ...source.number, ...number } },
    },
  );
};
const NUMBER: Entity["identifiers"][number] = { space: "office", value: "TC-1", valid: null, basis: PASSAGE };

// canon:27322k — Person
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a number whose document isn't told says so and never that there is none, and is taken back by its kind and value", () => {
  const told = (...all: Entity["identifiers"]) => {
    const { says } = page(all);
    return ["numbers-none", "number-no-document"].map((key) => says(`screen.person.${key}`));
  };
  assert.deepEqual(told(), [1, 0]);
  assert.deepEqual(told(NUMBER), [0, 0]);
  assert.deepEqual(told(NUMBER, { ...NUMBER, value: "TC-2", basis: null }), [0, 1]);
  const [back] = page([NUMBER]).of(OPS.withdrawIdentifier);
  assert.deepEqual(back?.args({ reason: "Misread." }), {
    ...{ entity: "ENT-1", space: "office", value: "TC-1", reason: "Misread." },
  });
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a number is added with its kind and, where one is chosen, its passage, and not while words for a passage stand unused", () => {
  const add = (number?: Parameters<typeof page>[1]) => page([], number).of(OPS.addIdentifier)[0];
  const given = { typed: () => " TC-1 ", chosen: () => "office" };
  const sent = { entity: "ENT-1", space: "office", value: "TC-1", valid: null };
  assert.deepEqual(add()?.args(given), { ...sent, basis: null });
  const chosen: Source = { passage: PASSAGE, document: { name: "Roster", address: null }, excerpt: null };
  assert.deepEqual(add({ chosen })?.args(given), { ...sent, basis: PASSAGE });
  assert.deepEqual(add({ words: "roster" })?.args(given), { missing: "screen.subject.source-needed" });
  assert.deepEqual(add()?.args({ ...given, chosen: () => null }), { missing: "screen.person.number-kind-needed" });
  assert.deepEqual(add()?.args({ ...given, typed: () => " " }), { missing: "screen.person.number-needed" });
});
