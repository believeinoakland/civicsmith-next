// A case of a kind that the team's places don't list: said to be just that as it is entered, where they list none too, kept
// in a correction, and told in words. Drawn from given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { ProceedingFacet } from "@civicsmith/substrate-judgments";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { proceeding } from "../src/proceeding.ts";
import { BEGUN, type Memory } from "../src/proceeding-page.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const AT = "2026-12-30T10:00:00.000Z" as ProceedingFacet["at"];
const CASE = "ENT-5" as ProceedingFacet["proceeding"];
const COURT = "ENT-1" as ProceedingFacet["forum"];
const NOT_LISTED = "kind_not_listed";
const facet = (kind: string): ProceedingFacet => ({
  ...{ proceeding: CASE, forum: COURT, number: "RG26-114502", kind, description: "a tenant's claim", caption: null },
  ...{ placeUndetermined: [], removed: [], label: "RG26-114502", by: "ann" as ProceedingFacet["by"], at: AT },
});
const names = {
  entity: (one: string) => ({ label: `Name of ${one}`, kind: "proceeding" }),
  document: () => "unseen",
  event: () => "unseen",
};
const entity = { id: CASE, kind: "proceeding", label: "The lease case", aliases: [], identifiers: [], removed: [] };
const WRIT = { kind: "writ", differs: false, label: "petition for a writ", forum: "court", bases: [] };
const LISTED = yes({ places: ["Oakland"], kinds: [WRIT] });
const ABSENT: Reading<never> = { is: "refused", refusal: { code: "proceeding_absent" }, op: null };
/** The page of a case, entered as of that kind, or not entered yet. */
const page = (kind: string | null, kinds: Reading<unknown>, memory: Partial<Memory> = {}) => {
  const parties = { parties: [], undetermined: [], truncated: false, removed: [] };
  const read = kind === null ? ABSENT : yes({ given: { facet: facet(kind), parties, judgments: [] }, names });
  const right = kind === null ? ABSENT : yes({ given: { withdrawn: null, also: [] }, names });
  return shown(proceeding, CASE, { entity: yes(entity), read, right, kinds }, memory);
};
const typing = { reason: null, typed: (name: string) => (name.startsWith("number") ? "RG26-114502" : "a claim") };
const forum: Partial<Memory> = {
  whom: { ...BEGUN.whom, forum: { words: "", chosen: { id: COURT, label: "Superior Court", kind: "institution" } } },
};

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
test("a case is entered as of a kind that the places don't list only where a member says so, where they list none or no place is chosen too", () => {
  const ways = [LISTED, yes({ places: ["Oakland"], kinds: [] }), yes({ places: [], kinds: [] })];
  const told = ["kind-not-listed", "kind-help", "kinds-none", "kinds-no-place"];
  assert.deepEqual(
    ways.map((kinds) => told.map((key) => page(null, kinds).says(`screen.proceeding.${key}`))),
    [
      [1, 1, 0, 0],
      [1, 0, 1, 0],
      [1, 0, 0, 1],
    ],
  );
  // How current a list is says nothing of a member's own word.
  assert.deepEqual(
    ways.map((kinds) => page(null, kinds).says("screen.subject.current-all")),
    [1, 0, 0],
  );
  for (const kinds of ways) {
    const sent = (kind: string | null) =>
      page(null, kinds, { ...forum, kind })
        .of(OPS.registerProceeding)[0]
        ?.args(typing) as Record<string, unknown>;
    assert.deepEqual(sent(null), { missing: "screen.proceeding.kind-needed" });
    assert.equal(sent(NOT_LISTED).kind, NOT_LISTED);
  }
  // While what they list is read, or couldn't be, nobody can say that a kind isn't among it.
  for (const kinds of [{ is: "waiting" }, { is: "unreached" }] as const)
    assert.equal(page(null, kinds).says("screen.proceeding.kind-not-listed"), 0);
});

test("it is told in words and stays so in a correction, and one that the places list no longer is chosen anew", () => {
  const correcting = (kind: string) => {
    const { says, of } = page(kind, LISTED, { form: "correct" });
    const { kind: sent, missing } = of(OPS.correctProceeding)[0]?.args(typing) as Record<string, unknown>;
    const keys = ["kind-entered-unlisted", "kind-stays", "kind-gone"];
    return [sent ?? missing, ...keys.map((key) => says(`screen.proceeding.${key}`))];
  };
  assert.deepEqual(correcting(NOT_LISTED), [NOT_LISTED, 1, 1, 0]);
  assert.deepEqual(correcting("writ"), ["writ", 0, 1, 0]);
  assert.deepEqual(correcting("plea"), ["screen.proceeding.kind-needed", 0, 0, 1]);
  // Nor does it wait on what the places list.
  assert.equal(page(NOT_LISTED, { is: "waiting" }).says("screen.proceeding.kind-entered-unlisted"), 1);
});
