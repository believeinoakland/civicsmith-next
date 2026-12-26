// The files of imported cases: put by an act, kept for it, and removed once nothing names them.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { FileUpload } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { ACT, type CasesEnv, HOUR, NEXT, one, value, world } from "./world.ts";

const encoded = (text: string): Uint8Array => new TextEncoder().encode(text);

export const Cases = casesObject({
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a file put and never kept goes after a while, and one that is kept stands until every act has let it go": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const stray = await w.put(ACT, encoded("a file of a run that was stopped"));
    const kept = await w.put(ACT, encoded("a file two acts want"));
    await w.put(NEXT, encoded("a file two acts want"));
    for (const act of [ACT, NEXT])
      w.write((tx) => C.keepCaseFiles(w.writing, tx, act, [{ sha256: kept, path: null, carries: null }]));
    await C.armImportsHeld(w.writing);
    await w.pass(HOUR);
    assert.deepEqual(await w.filesHeld(), [kept]);
    assert.equal(await w.reads(stray), "case_file_gone");

    w.write((tx) => C.letGoCaseFiles(w.writing, tx, ACT, "all"));
    await w.settle();
    assert.equal(await w.reads(kept), "a file two acts want");
    w.write((tx) => C.letGoCaseFiles(w.writing, tx, NEXT, [kept]));
    assert.equal(await w.reads(kept), "case_file_gone");
    await C.armImportsHeld(w.writing);
    await w.settle();
    assert.deepEqual(await w.filesHeld(), []);
  },

  "bytes that are not a digest's are not held, nor one digest's for another that is held already": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const put = async (sha: ReturnType<typeof sha256>, bytes: Uint8Array) =>
      value(await C.putCaseFile(w.writing, ACT, sha, one(bytes), null)).put;
    assert.equal(await put(sha256("other bytes"), encoded("these bytes")), "differs");
    const large = new Uint8Array(9 * 1024 * 1024).fill(65);
    assert.equal(await put(sha256(large), large), "held");
    assert.equal(await put(sha256(large), new Uint8Array(large.length).fill(66)), "differs");
    assert.throws(
      () => w.write((tx) => C.keepCaseFiles(w.writing, tx, ACT, [{ sha256: sha256("other bytes"), path: "a" }])),
      TypeError,
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file broken off is taken up where it was put to, and is said to be as large as it is": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const size = C.IMPORT_LIMITS.pieceBytes;
    const large = new Uint8Array(size + 1000).fill(65);
    const sha = sha256(large);
    let upload: FileUpload | null = null;
    const keep = (now: FileUpload) => {
      upload = now;
    };
    async function* broken(): AsyncGenerator<Uint8Array> {
      yield large.subarray(0, size + 10);
      throw new Error("broken off");
    }
    await assert.rejects(C.putCaseFile(w.writing, ACT, sha, broken(), { from: null, keep }), /broken off/);
    const rest = one(large.subarray(size));
    assert.deepEqual(value(await C.putCaseFile(w.writing, ACT, sha, rest, { from: upload, keep })), {
      put: "held",
      bytes: large.length,
    });
    assert.equal(value(await C.readCaseFile(w.writing, sha, size, 2000)).length, 1000);
  },
});
