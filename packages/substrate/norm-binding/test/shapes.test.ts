// What norm-binding's ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.NORM_BINDING_PACKAGE, contract, { request: `work-${"0".repeat(32)}` });
