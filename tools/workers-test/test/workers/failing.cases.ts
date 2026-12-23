// Cases that fail, for the test of what a failure says.
import assert from "node:assert/strict";
import { casesObject } from "../../cases.ts";

export const Cases = casesObject({
  "a wrong answer": () => {
    assert.deepEqual({ a: 1 }, { a: 2 });
  },
  "a promise that rejects": async () => {
    await Promise.reject(Object.freeze(new TypeError("gone")));
  },
});
