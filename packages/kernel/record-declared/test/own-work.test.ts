// What a bundle type says of a limit of its bundles, and the kinds of which the record is told that a limit says whose
// work a bundle is: one that says nothing confides, and so does a kind that any of its types says nothing of.
import assert from "node:assert/strict";
import { test } from "node:test";
import { declareIdKind, type IdKind, type ObjectTypeName, type Outcome } from "@civicsmith/kernel-grammar";
import { parsePackageName } from "@civicsmith/kernel-store";
import { declareBundleType, declaredIn, declarePackage, openDeclarations } from "../contract.ts";

function value<T, C extends string>(outcome: Outcome<T, C>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}
const name = (words: string) => value(parsePackageName(`@civicsmith/${words}`));
const kindOf = (prefix: string): IdKind<string> => value(declareIdKind(prefix, "sequential", null, false));
const machine = { states: ["draft"], legacyStates: [], transitions: [], retired: [], lowest: "draft" };
const typeOf = (type: string, kind: IdKind<string>, limit?: "own_work") =>
  value(declareBundleType(type as ObjectTypeName, kind, [{ version: 1, headings: [], machine }], limit));

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("a limit is a confidence unless each type of the bundle's kind says that it tells whose work the bundle is", () => {
  const [deeds, papers, acts] = [kindOf("DEED"), kindOf("PAPER"), kindOf("ACT")];
  const [deed, paper] = [typeOf("deed", deeds, "own_work"), typeOf("paper", papers)];
  assert.deepEqual([deed.limit, paper.limit], ["own_work", "in_confidence"]);

  const record = openDeclarations(name("kernel-record"));
  const types = [
    ...[deed, typeOf("plan", deeds, "own_work"), paper],
    ...[typeOf("watch", acts, "own_work"), typeOf("request", acts)],
  ];
  const idKinds = [deeds, papers, acts];
  value(declarePackage(record, { name: name("slice-deeds"), scope: "meaning", idKinds }, types));
  assert.deepEqual(declaredIn(record).ownWork, ["DEED"]);
});
