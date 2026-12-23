// Holds what this package's ops tell a model of their arguments to the parsers those ops have.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.DOCKET_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_suggested_responses.after": `proposal-${"0".repeat(32)}`,
});
