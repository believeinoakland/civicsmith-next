import * as ops from "@civicsmith/kernel-ops";
import { bindWorkPackage, createWork, newRequestId } from "@civicsmith/kernel-work";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

const work = createWork({ fill: (bytes) => void bytes.fill(7) });
const hold = bindWorkPackage(work, contract.PLAN_REPLIES_PACKAGE.name, [contract.PLAN_WORK]);
if (!hold.ok) throw new Error(hold.code);

shapesSuite(ops, contract.PLAN_REPLIES_PACKAGE, contract, { request: newRequestId(hold.value) });
