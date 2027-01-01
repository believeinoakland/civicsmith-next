// What a look at a prepared case tells of an act on what a finding of it rests on, where that is a paper limited to another
// project: no cause, for which an owner would look and find nothing, and that the case is to be judged again.
import assert from "node:assert/strict";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { cited } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { lookedAt } from "./judged-act.ts";
import { composed, drafted, finding, kept, pause, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a paper of another project that is put on a finding's question voids no case, which is to be judged again, and takes no copy away; an open one voids it":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", "The Board met.\n\nNo vote was taken.");
      const question = await finding(w, [document]);
      const draft = await drafted(w, [question], [document]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      await pause();
      await w.pass(SECOND);
      const prepared = kept(await composed(w, draft, { as }, "ann", worded(question)));
      assert.deepEqual(lookedAt(w, prepared), [[], false]);
      const composer = composerOf(checksOf(w) as unknown as State);
      const copy = value(await composer.compose(await w.as("ann"), (await composed(w, draft)).asked.draft));
      await pause();

      const { document: hidden } = await bring(w, "He told me that they voted.", { limitedTo: [DUES] });
      await w.pass(SECOND);
      assert.deepEqual(lookedAt(w, prepared), [[], false], "nothing rests on it yet");
      await cited(w, question, { document: hidden, place: null }, { limited: true });
      await w.settle();
      assert.deepEqual(lookedAt(w, prepared), [[], true]);
      assert.equal(composer.stands(copy.rests), true, "nothing that the copy states was removed");

      await pause();
      const { document: open } = await capture(w, "https://port.example.gov/agenda", "A vote is on the agenda.");
      await w.pass(SECOND);
      await cited(w, question, { document: open, place: null });
      await w.settle();
      const [causes] = lookedAt(w, prepared);
      assert.deepEqual(causes, ["finding_moved"]);
    },
});
