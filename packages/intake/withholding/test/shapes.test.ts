// What this package's op for the assistant tells a model of its arguments, held to that op's parser.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.WITHHOLDING_PACKAGE, contract, {});
