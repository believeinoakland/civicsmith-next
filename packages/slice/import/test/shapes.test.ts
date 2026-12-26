// Holds what import's ops tell a model of their arguments to the parsers those ops have.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

// An op that is passed on here is held to its parser by the package that owns it.
const passedOn = ["importedCheck", "importedGaps", "importedCalculations", "importedMaterials"];
const own = Object.fromEntries(Object.entries(contract).filter(([name]) => !passedOn.includes(name)));

shapesSuite(ops, contract.IMPORT_PACKAGE, own, {});
