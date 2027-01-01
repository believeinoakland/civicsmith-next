// What the assistant proposes for work in analysis that a member asked for themselves, while their suggestions are off:
// theirs alone to see, set aside and take up, and labeled as any other.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptAnalysisProposal,
  askForAnalysis,
  openAnalysisProposals,
  proposeToAnalysis,
  registerSuggestionsReader,
  setAsideAnalysisProposal,
} from "../../contract.ts";
import { act, column, looked, refusedWith, requestId, table, value, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  // canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  "what came of their own request is told to whoever asked alone, and is taken up by their act; nothing else is":
    async (state) => {
      const w = await world(state, { suggestionsReader: false });
      const askers = new Map<string, string>();
      // As the composition root has it: Ann's are off, and Bo's on.
      value(
        registerSuggestionsReader(w.proposals, (member, request) => {
          const asker = request === null ? undefined : askers.get(request);
          return asker === member || (String(member) === "bo" && (asker === undefined || asker === "bo"));
        }),
      );
      const { key } = value(
        await table(w, "office,closed\r\nClerk,yes\r\n", [column("office"), column("closed")]),
      ).written;
      const { request } = await wrote(w, askForAnalysis, { project: null, ask: { types: { table: key } } });
      askers.set(request, "ann");
      const types = { types: { table: key, columns: [column("office"), column("closed", "boolean")] } };
      const sent = async (of: string | null) =>
        (await looked(w, proposeToAnalysis, { request: of, proposal: types }, w.ctx.assistant)).proposal;
      const [asked, again, unasked, others] = [
        await sent(request),
        await sent(request),
        await sent(null),
        requestId(7),
      ];
      askers.set(others, "bo");
      const theirs = await sent(others);

      const open = async (who: "ann" | "bo", after: string | null = null) =>
        (await looked(w, openAnalysisProposals, { request: null, after, limit: 9 }, w.ctx[who])).items;
      const mine = await open("ann");
      assert.deepEqual(
        mine.map(({ id, machine }) => [id, machine]),
        [asked, again].map((id) => [id, true]),
      );
      assert.deepEqual(
        (await open("ann", asked)).map(({ id }) => id),
        [again],
      );
      assert.deepEqual(
        (await open("bo")).map(({ id }) => id),
        [unasked, theirs],
      );

      const taking = (proposal: string) => ({
        proposal,
        taken: { uptake: "as_proposed" as const },
        reason: "It is so.",
      });
      for (const other of [unasked, theirs]) {
        refusedWith(await act(w, acceptAnalysisProposal, taking(other)), "proposal_unknown");
        refusedWith(await act(w, setAsideAnalysisProposal, { proposal: other, reason: null }), "proposal_unknown");
      }
      refusedWith(await act(w, acceptAnalysisProposal, taking(asked), w.ctx.bo), "proposal_unknown");
      await wrote(w, setAsideAnalysisProposal, { proposal: again, reason: null });
      assert.ok((await wrote(w, acceptAnalysisProposal, taking(asked))).made !== null);
      assert.deepEqual(await open("ann"), []);
      // What a member sends themselves goes by their switch, whatever request they name.
      refusedWith(await act(w, proposeToAnalysis, { request, proposal: types }), "suggestions_off");
    },
});
