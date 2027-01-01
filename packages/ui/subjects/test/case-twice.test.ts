// A case that was entered twice, on the page of a proceeding: saying so and which of the two stays, what stands at the top
// of the one withdrawn, and what the one that stays says of it. Drawn from given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity, Page } from "@civicsmith/substrate-entities";
import type { ProceedingFacet, ProceedingPutRight, ProceedingRead } from "@civicsmith/substrate-judgments";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { proceeding } from "../src/proceeding.ts";
import { BEGUN, type Memory } from "../src/proceeding-page.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-30T10:00:00.000Z" as ProceedingFacet["at"];
const ANN = "ann" as ProceedingFacet["by"];
const id = (given: string): Entity["id"] => given as Entity["id"];
const held = (given: string, label: string): Entity => ({
  ...{ id: id(given), kind: "proceeding", label, aliases: [], identifiers: [], registered: AT, removed: [] },
});
const [CASE, OTHER] = [held("ENT-5", "The lease rent case"), held("ENT-6", "Harbor v. Pier 7")];
const facet: ProceedingFacet = {
  ...{ proceeding: CASE.id, forum: id("ENT-1"), number: "RG26-114502", kind: "writ", description: "", caption: null },
  ...{ placeUndetermined: [], removed: [], label: "RG26-114502", by: ANN, at: AT },
};
const NAMES: Names = {
  entity: (one) => ({ label: `Name of ${one}`, kind: "proceeding" }),
  document: () => "unseen",
  event: () => "unseen",
};
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const READ = yes<Named<ProceedingRead>>({
  given: { facet, parties: { parties: [], undetermined: [], truncated: false, removed: [] }, judgments: [] },
  names: NAMES,
});
const putRight = (given: Partial<ProceedingPutRight> = {}) =>
  yes<Named<ProceedingPutRight>>({ given: { withdrawn: null, also: [], ...given }, names: NAMES });
const page = (right: Reading<unknown> = putRight(), memory: Partial<Memory> = {}, more: object = {}) =>
  shown(proceeding, CASE.id, { entity: yes(CASE), read: READ, right, ...more }, memory);
const stands = (words: string, chosen: Memory["whom"]["stands"]["chosen"] = null): Partial<Memory> => ({
  ...{ form: "stands", whom: { ...BEGUN.whom, stands: { words, chosen } } },
});

// canon:ss9p66 — Proceeding
test("a case entered twice is withdrawn for the one that stays, which is another case, chosen first", () => {
  const closed = page();
  assert.deepEqual([closed.says("screen.proceeding.twice"), closed.of(OPS.withdrawProceeding).length], [1, 0]);
  const open = page(putRight(), { form: "stands" });
  assert.equal(open.says("screen.proceeding.twice-says"), 1);
  const given = { reason: "why" };
  assert.deepEqual(open.of(OPS.withdrawProceeding)[0]?.args(given), { missing: "screen.proceeding.twice-needed" });

  const asked = asksOf(proceeding, CASE.id, stands("lease"));
  assert.ok(asked["whom-stands"]?.includes('"kinds":["proceeding"]'), asked["whom-stands"]);
  const found = yes<Page<Entity>>({ items: [CASE, OTHER], next: null });
  const { text } = page(putRight(), stands("lease"), { "whom-stands": found });
  assert.deepEqual([text.includes('"value":"ENT-6"'), text.includes('"value":"ENT-5"')], [true, false]);

  const chosen = page(putRight(), stands("lease", { id: OTHER.id, label: OTHER.label, kind: "proceeding" }));
  const [withdraw] = chosen.of(OPS.withdrawProceeding);
  assert.deepEqual(withdraw?.args(given), { proceeding: "ENT-5", stands: "ENT-6", reason: "why" });
  withdraw?.then?.({});
  const after = chosen.remembered[0] ?? {};
  assert.deepEqual([after.form, after.whom?.stands], ["", BEGUN.whom.stands]);
});

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
test("one withdrawn says so with who, why and which stays, and isn't withdrawn again; the one that stays names it", () => {
  const told = ["withdrawn-by", "stands-instead", "stands-again", "also", "twice", "correct"];
  const of = ({ says }: ReturnType<typeof page>) => told.map((one) => says(`screen.proceeding.${one}`));
  const withdrawn = { stands: OTHER.id, by: ANN, at: AT, reason: "One number, two entries." };
  const out = page(putRight({ withdrawn }), { form: "stands" });
  assert.deepEqual(of(out), [1, 1, 1, 0, 0, 1]);
  assert.equal(out.of(OPS.withdrawProceeding).length, 0);
  assert.ok(out.text.includes("One number, two entries.") && out.text.includes('"/app/proceeding/ENT-6"'));
  const kept = page(putRight({ also: [id("ENT-7"), id("ENT-8")] }));
  assert.deepEqual(of(kept), [0, 0, 0, 1, 1, 1]);
  assert.ok(["ENT-7", "ENT-8"].every((one) => kept.text.includes(`"/app/proceeding/${one}"`)));
  assert.deepEqual(of(page()), [0, 0, 0, 0, 1, 1]);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("whether it was withdrawn is told as unread or still loading, and not at all of one with no court yet", () => {
  const of = ({ says }: ReturnType<typeof page>) => [
    says("screen.proceeding.put-right-unread"),
    says("screen.shell.loading"),
  ];
  const [read, unread, waiting] = [of(page()), of(page({ is: "unreached" })), of(page({ is: "waiting" }))];
  assert.deepEqual([read[0], unread[0], waiting[0]], [0, 1, 0]);
  assert.equal((waiting[1] ?? 0) - (read[1] ?? 0), 1);
  const absent = { is: "refused", refusal: { code: "proceeding_absent" }, op: null };
  const kinds = yes({ places: ["Oakland"], kinds: [] });
  const entering = shown(proceeding, CASE.id, { entity: yes(CASE), read: absent, right: absent, kinds });
  assert.equal(entering.of(OPS.registerProceeding).length, 1);
  assert.equal(of(entering)[0], 0);
});
