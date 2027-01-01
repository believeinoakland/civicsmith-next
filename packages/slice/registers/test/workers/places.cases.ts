// The place of the passage that states a file's standing: kept as it was read, under none of the words it was sent with.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FileSettled, REGISTERS_PACKAGE, settleFile } from "../../contract.ts";
import { ADA, csv, filesOf } from "./support.ts";
import { brought, named, reads, world } from "./world.ts";

const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a standing names the place of its words by the place's own form, and never by words that were sent": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { on: "2024-02-01" });
    const document = await brought(w, "Final results are certified.\n");
    const [file] = await filesOf(w, read);
    assert.ok(file);
    const place = { kind: "document", ref: WORDS } as const;
    const said: FileSettled = {
      covers: file.data.covers,
      date: null,
      standing: { standing: "final", words: "Final results", passage: { in: "document", document, place } },
    };
    const { standing } = await w.done("ann", settleFile, { file: file.file, said, reason: null });
    assert.deepEqual(standing.passage, { in: "document", document, place: { kind: "document", ref: "document" } });
    assert.deepEqual(w.keeps(REGISTERS_PACKAGE, WORDS), []);
  },
});
