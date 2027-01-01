// Who a member says gave them a file, from the upload's beginning to its receipt.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type Arrival, beginUpload, type FileStated, finishUpload, putUploadPart } from "../../contract.ts";
import { bytesOf, DAY, world } from "./world.ts";

const stated = (bytes: Uint8Array, arrival: Arrival): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "certificate.txt",
  mediaType: null,
  arrival,
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question: null, project: null },
  limitedTo: null,
});

export const Cases = casesObject({
  // canon:170x29 — An upload requires the member's statement of where the file came from
  "that an office gave it is kept with an upload gone on with later, and only a line can be an office's name": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = bytesOf("No vote was taken.");
    const from = "the Town Clerk's office";
    const arrival: Arrival = { came: "given", from, where: { custody: "only me" }, gave: "office" };
    const over = { ...arrival, from: `${from}\nRoom 2` };
    assert.equal(await w.refused("ann", beginUpload, stated(bytes, over)), "words_malformed");
    const { upload } = await w.done("ann", beginUpload, stated(bytes, arrival));
    await w.pass(DAY);
    await w.done("ann", putUploadPart, { upload, index: 0, bytes });
    await w.done("ann", finishUpload, { upload });
    const [receipt] = receiptsOf(w.provenance, await w.as("ann"), sha256(bytes));
    assert.deepEqual(receipt?.source, { source: "stated", giver: from, gave: "office" });
  },
});
