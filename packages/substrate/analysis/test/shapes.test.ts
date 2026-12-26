// What analysis's ops tell a model of their arguments, held to their parsers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, contactCutter, get, profileId } from "@civicsmith/found-jurisdictions";
import {
  bindOpsPackage,
  createOps,
  describeOp,
  provideOp,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  serve,
} from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";
import { modelUses } from "../src/model-uses.ts";
import { formulaHeld, renamingOf } from "../src/sheet-names.ts";

const ops = {
  bindOpsPackage,
  createOps,
  describeOp,
  provideOp,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  serve,
};
shapesSuite(ops, contract.ANALYSIS_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_analysis_proposals.after": `proposal-${"0".repeat(32)}`,
});

// canon:mm1ddk — The assistant produces no figure from its own knowledge
test("the assistant is told of no figure among the inputs of a recipe it proposes, since one is refused", () => {
  const none = { columnRoles: [], figureLocales: [], lintKinds: [], standings: [], combinings: [], periodUnits: [] };
  const uses = modelUses({ calculationKinds: ["count"], ...none });
  const [proposing, trying] = [uses.propose_to_analysis, uses.trial_evaluation].map((one) => JSON.stringify(one?.args));
  assert.match(trying ?? "", /"cites"/);
  assert.doesNotMatch(proposing ?? "", /"cites"/);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
test("a formula is held without a telephone number in whatever it names, and a number in it stays", () => {
  const id = profileId("test-port-ellery");
  const profile = id === null ? null : get(id);
  assert.ok(profile);
  const place = combine([profile]);
  assert.ok(place.ok);
  const { cut } = contactCutter(place.view);
  const names = ["Lee_510.555.0100", "left_out_1", "\\Lee.510.555.0147"].map((name) => ({ name }));
  const renaming = renamingOf({ sheets: [], names } as never, [], cut);
  for (const [written, held] of [
    ["SUM(T[510-555-0123])", "SUM(T['[telephone number left out']])"],
    ["T[[#This Row],[Lee 510.555.0100]]", "T[[#This Row],[Lee '[telephone number left out']]]"],
    ["LEE_510.555.0100+left_out_1", "left_out_2+left_out_1"],
    ["\\Lee.510.555.0147*2", "left_out_3*2"],
    ["Pat_510.555.0188[Paid]", "left_out_4[Paid]"],
    ["5105550100*2+A1", "5105550100*2+A1"],
  ] as const)
    assert.equal(formulaHeld(written, cut, renaming), held);
});
