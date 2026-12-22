// What bias' ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.BIAS_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_statement_proposals.after": `proposal-${"0".repeat(32)}`,
});
