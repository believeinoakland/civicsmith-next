// The name by which a reader saves the file that a docket entry carries: the case, the entry's number and the ending of the
// kind that the signed entry says, and nothing that whoever sent it called it.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { EntryBody, FileKind } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { captured, caseOf, file, newCase, place, publish, response, world } from "./support.ts";

const replying = (text: string, kind?: FileKind): EntryBody => ({
  ...(response(text) as Extract<EntryBody, { kind: "response" }>),
  captured: { ...captured(text), ...(kind === undefined ? {} : { kind }) },
});

export const Cases = casesObject({
  // canon:gpxv9c — The public reads need no credential and are answered from the published record only
  // canon:3tzrdt — A file's name is not evidence of a document's kind
  "an entry's file is saved by the entry's number and the ending of its kind, and is only ever downloaded": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const [letter, untold] = ["We answer the case.", "We answer it again."];
    const numbers = [
      await place(w, of, replying(letter, "docx")),
      await place(w, of, replying(untold)),
      // The same bytes once more: the first entry that carries them names them.
      await place(w, of, replying(letter, "docx")),
    ];
    assert.deepEqual(numbers, [1, 2, 3]);
    const saved = async (text: string) => {
      const { name, show, media } = await file(w, { at: "file", sha256: sha256(text) });
      return [name, show, media];
    };
    const bytes = ["download", "application/octet-stream"];
    assert.deepEqual(await saved(letter), [`${of}-docket-1.docx`, ...bytes]);
    assert.deepEqual(await saved(untold), [`${of}-docket-2`, ...bytes]);
  },
});
