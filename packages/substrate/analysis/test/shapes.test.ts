// What analysis's ops tell a model of their arguments, held to their parsers.
import assert from "node:assert/strict";
import { test } from "node:test";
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
