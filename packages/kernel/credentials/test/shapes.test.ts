// What credentials's ops tell a model of their arguments, held to their parsers.
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

/** An ssh-ed25519 public key's wire form, its 32 key bytes all one: made up. */
const KEY = "AAAAC3NzaC1lZDI1NTE5AAAAIAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEB";

shapesSuite(ops, contract.CREDENTIALS_PACKAGE, contract, { run: "0123456789abcdef", member: "ann", key: KEY });
