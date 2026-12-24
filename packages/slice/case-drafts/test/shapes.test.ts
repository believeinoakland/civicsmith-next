// Holds what case-drafts' ops tell a model of their arguments to the parsers those ops have.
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
shapesSuite(ops, contract.CASE_DRAFTS_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_draftings.after": `proposal-${"0".repeat(32)}`,
  "propose_drafting.capture": "0".repeat(64),
});
