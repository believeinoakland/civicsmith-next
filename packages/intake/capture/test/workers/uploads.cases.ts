// The files members bring, by the ops, and the material other packages bring.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { gradeOf } from "../../contract.ts";
import { bring, capturingOf, world } from "./world.ts";

export const Cases = casesObject({
  "a file is brought": async (storage, env) => {
    const w = world(storage, env);
    const { document } = await bring(w, "the minutes");
    assert.partialDeepStrictEqual(value(gradeOf(capturingOf(w), await w.as("bo"), document)), {
      letter: "B",
      by: "ann",
    });
  },
});
