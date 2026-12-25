// What calendar's ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.CALENDAR_PACKAGE, contract, { value: "2026-01-02", zone: "America/Los_Angeles" });
