// What the public reads tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.PUBLIC_READ_PACKAGE, contract, {
  case: "CASE-2026-abcdefgh12345678",
  question: "INQ-2026-0001-harbor-lease",
  sha256: "0123456789ABCDEF".repeat(4),
});
