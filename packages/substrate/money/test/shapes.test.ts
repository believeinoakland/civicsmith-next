// What money's ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.MONEY_PACKAGE, contract, {
  request: `work-${"0".repeat(32)}`,
  "open_money_proposals.after": `proposal-${"0".repeat(32)}`,
  value: "2026-01-02",
  zone: "America/Los_Angeles",
});
