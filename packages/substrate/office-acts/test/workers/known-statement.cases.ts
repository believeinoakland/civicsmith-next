// Of an act whose event was joined to another: by which documents a call knew the event as something was said of it, and by
// which id an AI is asked of it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptOfficeActsProposal,
  askForOfficeActs,
  officeActsWorkStands,
  openOfficeActsProposals,
  proposeToOfficeActs,
  statementKnownBy,
  stateOfAct,
} from "../../contract.ts";
import { act, attested, captured, later, link, looked, page, used, world, wrote } from "./support.ts";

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
      const known = statementKnownBy(w.acts, ann, [before, after]);
      assert.deepEqual([known.get(before), known.get(after)], [[[paper]], [[document], [paper]]]);
      assert.deepEqual([...statementKnownBy(w.acts, bo, [after])], [[after, [[document]]]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what is proposed of a joined event by the id that stands is taken up with an edit, and is told still once it is parted":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const { power, event: open } = await used(w);
      const hidden = (await attested(w, captured(w, true))).id as string;
      await link(w, power, hidden);
      later(w, 1);
      await wrote(w, mergeEvents, { keep: hidden, absorb: open, reason: "One act." });
      later(w, 1);
      const cites = page(captured(w));
      // As app/plane hands over what Bo sends, who knows the open one alone.
      const of = (words: string) => ({
        ...{ act: { power, event: hidden }, says: { part: "reason" }, said: "reported", words, cites },
        why: "It says why.",
      });
      const propose = async (words: string) => {
        const made = await act(w, proposeToOfficeActs, { request: null, proposal: of(words) }, bo);
        return made.ok ? made.value.proposal : assert.fail(made.code);
      };
      const [first, second] = [await propose("The hall is closed."), await propose("The roof leaks.")];
      const taken = { uptake: "edited", content: of("The hall was closed.") };
      await wrote(w, acceptOfficeActsProposal, { proposal: first, taken }, bo);
      later(w, 1);
      await wrote(w, partEvents, { event: open, theirs: [], reason: "They are two acts." });
      const { items } = await looked(w, openOfficeActsProposals, { request: null, after: null, limit: 9 }, bo);
      assert.deepEqual(
        items.map(({ id, proposal }) => [id, "event" in proposal.act && proposal.act.event]),
        [[second, open]],
      );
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
