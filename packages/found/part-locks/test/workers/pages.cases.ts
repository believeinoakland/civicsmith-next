// The program's half, on the cryptography of the Workers runtime.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { casesObject } from "@civicsmith/workers-test/cases";
import { partLocks } from "../../contract.ts";
import { ANN, BO, BOUND, PAGE, SEALED } from "./known.ts";

const locks = partLocks({ fill: (bytes) => void bytes.fill(7) });
const sealed = (): Uint8Array => new Uint8Array(Buffer.from(SEALED, "base64url"));

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a page is sealed under a lock as another implementation seals it, and its opener opens it": async () => {
    const lock = locks.lockOf(ANN.lock);
    assert.ok(lock !== null);
    assert.equal(await locks.matches(ANN.opener), lock);
    const made = await locks.seal(lock, BOUND, new TextEncoder().encode(PAGE));
    assert.equal(Buffer.from(made).toString("base64url"), SEALED);
    const opened = await locks.open(ANN.opener, BOUND, sealed());
    assert.ok(opened !== null);
    assert.equal(new TextDecoder().decode(opened), PAGE);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a page opens in no other's place, by no other's opener, and not once any part of it was changed": async () => {
    assert.equal(await locks.open(ANN.opener, "part 1 page 0", sealed()), null);
    assert.equal(await locks.open(BO.opener, BOUND, sealed()), null);
    for (const at of [0, 1, 33, sealed().length - 1]) {
      const changed = sealed();
      changed[at] = (changed[at] ?? 0) ^ 1;
      assert.equal(await locks.open(ANN.opener, BOUND, changed), null, `byte ${at}`);
    }
  },
});
