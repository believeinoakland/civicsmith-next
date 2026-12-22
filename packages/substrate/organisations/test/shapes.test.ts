// What organisations's ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.ORGANISATIONS_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_organisations_proposals.after": `proposal-${"0".repeat(32)}`,
});
