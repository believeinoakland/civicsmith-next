import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.ACTION_DATES_PACKAGE, contract, {
  draft: `draft-${"a".repeat(32)}`,
  request: `work-${"a".repeat(32)}`,
  "open_action_proposals.after": `proposal-${"a".repeat(32)}`,
  value: "2027-01-04",
  zone: "America/Halifax",
});
