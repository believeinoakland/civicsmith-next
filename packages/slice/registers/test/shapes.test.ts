// Holds what registers' ops tell a model of their arguments to the parsers those ops have.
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
const WORK = "a".repeat(32);
shapesSuite(ops, contract.REGISTERS_PACKAGE, contract, {
  request: `work-${WORK}`,
  "open_register_proposals.after": `proposal-${WORK}`,
});
