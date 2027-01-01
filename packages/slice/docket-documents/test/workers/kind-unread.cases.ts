// A file that the storage doesn't give for a while: that its kind couldn't be read is said then, and never passes for one
// whose bytes don't tell; and the entry goes as soon as the file can be had again.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an entry whose file can't be read now waits, and goes with its kind once the file can be had": async (
    state,
    env,
  ) => {
    let isLost = false;
    const FILES = new Proxy(env.FILES, {
      get: (target, name) => {
        const own = Reflect.get(target, name);
        return (...given: unknown[]) =>
          isLost && name === "get" ? Promise.reject(new Error("the files are out of reach")) : own.apply(target, given);
      },
    });
    const w = await world(state, { ...env, FILES });
    // What was public by the record is not looked through for anybody's home, so that nothing else waits for its bytes.
    const answer = await w.fetched("answer", "We answer the case.\n");
    isLost = true;
    assert.deepEqual(await w.whyNot(answer, "response"), ["kind_not_read"]);
    isLost = false;
    assert.equal((await w.goes(answer, "response")).captured.kind, "txt");
  },
});
