// Holds what operations' ops tell a model of their arguments to the parsers those ops have.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

const WORK = "a".repeat(32);
shapesSuite(ops, contract.OPERATIONS_PACKAGE, contract, {
  request: `work-${WORK}`,
  "open_standing_proposals.after": `proposal-${WORK}`,
});
