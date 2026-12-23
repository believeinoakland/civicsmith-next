// Holds what capture's ops tell a model of their arguments to the parsers those ops have.
import { sha256 } from "@civicsmith/kernel-grammar";
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.CAPTURE_PACKAGE, contract, { "held_at.capture": sha256("a file") });
