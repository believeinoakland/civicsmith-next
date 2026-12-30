// What was left out and the account of the bias are given anew for each edition, and may say the same as the last.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { capture } from "@civicsmith/world/intake-capture";
import { composed, drafted, finding, judged, worded, written } from "./support.ts";
import { checksOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
  // canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
  "a statement from before the newest edition is confirmed by a write of the same words, each part by itself": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, bytes } = await capture(w, "https://port.example.gov/minutes", "The Board met in May.");
    const question = await finding(w, [document]);
    const about = { project: TIPS, question, papers: [{ document, bytes }] as const };
    const first = await published(w, about);
    await w.pass(SECOND);
    const draft = await drafted(w, [question], [document], { of: first.case });
    checksOf(w);
    const { left_out: left, acknowledgment } = worded(question);
    const { sentences } = left as { readonly sentences: readonly unknown[] };
    const words = {
      left_out: { sentences, exclusions: [{ key: null, what: "The rent.", why: "It is another matter." }] },
      acknowledgment,
    };
    const waiting = async () => {
      await w.pass(SECOND);
      const { faults } = await judged(w, await composed(w, draft));
      return faults.flatMap(({ check, part }) => (check === "statement_unconfirmed" ? [part] : [])).sort();
    };
    await written(w, draft, words);
    assert.deepEqual(await waiting(), []);
    await w.pass(SECOND);
    await published(w, about, { of: first.case });
    assert.deepEqual(await waiting(), ["acknowledgment", "left_out"]);
    await written(w, draft, { acknowledgment });
    assert.deepEqual(await waiting(), ["left_out"]);
    await written(w, draft, { left_out: words.left_out });
    assert.deepEqual(await waiting(), []);
  },
});
