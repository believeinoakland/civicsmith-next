import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.UNDERSTANDING_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_hypothesis_proposals.after": `proposal-${"0".repeat(32)}`,
});
