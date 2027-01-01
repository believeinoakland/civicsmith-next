// Of an act whose event was joined to another: by which documents a call knew the event as something was said of it, and by
// which id an AI is asked of it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForOfficeActs, officeActsWorkStands, statementKnownBy, stateOfAct } from "../../contract.ts";
import { attested, captured, later, link, page, used, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what was said of a joined event tells by which documents the call knew that event then, and of no other tells none":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const { power, event: open, document } = await used(w);
      const paper = captured(w, true);
      const hidden = (await attested(w, paper)).id as string;
      await link(w, power, hidden);
      const cites = page(captured(w));
      const of = (event: string, words: string) => ({
        ...{ act: { power, event }, says: { part: "reason" }, said: "reported", words, cites },
      });
      const { id: before } = await wrote(w, stateOfAct, of(hidden, "The hall is closed."));
      assert.equal(statementKnownBy(w.acts, ann, [before]).size, 0, "none was joined to another");
      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "One act." });
      later(w, 1);
      const { id: after } = await wrote(w, stateOfAct, of(open, "The roof leaks."), bo);
      assert.deepEqual(
        [...statementKnownBy(w.acts, ann, [before, after])],
        [
          [before, [[paper]]],
          [after, [[document], [paper]]],
        ],
      );
      assert.deepEqual([...statementKnownBy(w.acts, bo, [after])], [[after, [[document]]]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "an AI is asked of an act by the id that its run knows the event by, and of one act once": async (s) => {
    const w = await world(s);
    const { power, event: open } = await used(w);
    const hidden = (await attested(w, captured(w, true))).id as string;
    await link(w, power, hidden);
    later(w, 1);
    await wrote(w, mergeEvents, { keep: hidden, absorb: open, reason: "One act." });
    later(w, 1);
    const document = captured(w);
    const acts = [hidden, open].map((event) => ({ power, event }));
    await wrote(w, askForOfficeActs, { project: null, document, acts });
    const ask = w.requests.at(-1)?.ask;
    assert.deepEqual(ask, { document, acts: [{ power, event: open }] });
    assert.equal(await officeActsWorkStands(w.acts, w.ctx.ann, null as Id<string> | null, ask), true);
  },
});
