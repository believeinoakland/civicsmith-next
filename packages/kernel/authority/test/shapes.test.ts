// What authority's ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.AUTHORITY_PACKAGE, contract, { project: "PROJ-2026-abcdefgh12345678" });
