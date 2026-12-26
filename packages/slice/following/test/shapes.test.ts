import * as ops from "@civicsmith/kernel-ops";
import * as work from "@civicsmith/kernel-work";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
const kernel = work.createWork(randomness);
const bound = work.bindWorkPackage(kernel, contract.FOLLOWING_PACKAGE.name, [contract.FOLLOW_WORK]);
if (!bound.ok) throw new Error(bound.code);
const request = work.newRequestId(bound.value);
shapesSuite(ops, contract.FOLLOWING_PACKAGE, contract, {
  request,
  "open_follow_proposals.after": work.newProposalId(bound.value),
});
