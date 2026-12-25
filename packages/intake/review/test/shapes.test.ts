import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.REVIEW_PACKAGE, contract, { capture: "a".repeat(64), member: "ann" });
