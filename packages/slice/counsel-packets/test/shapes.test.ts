import * as ops from "@civicsmith/kernel-ops";
import { bindWorkPackage, createWork, newProposalId, newRequestId } from "@civicsmith/kernel-work";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

// The ids of requests and proposals have a form of their own, which work alone makes.
const work = createWork({ fill: (bytes) => void bytes.fill(7) });
const hold = bindWorkPackage(work, contract.COUNSEL_PACKETS_PACKAGE.name, [contract.THEORIES_WORK as never]);
if (!hold.ok) throw new Error(hold.code);
const ids = { request: newRequestId(hold.value), after: newProposalId(hold.value) };
shapesSuite(ops, contract.COUNSEL_PACKETS_PACKAGE, contract, ids);
