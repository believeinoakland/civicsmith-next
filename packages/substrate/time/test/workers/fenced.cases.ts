// That the assistant proposed something in time at all: told to whoever may see all that its run had read, and to anybody else
// once a member took it up. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptTimeProposal,
  datedFactsFor,
  openTimeProposals,
  proposeToTime,
  setAsideTimeProposal,
} from "../../contract.ts";
import { act, document, onPage, refusedWith, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal is as one never made to whoever something is kept from that its run had read, until a member takes it up":
    async (s) => {
      const w = await world(s);
      const { ann, bo, assistant } = w.ctx;
      const doc = document(w);
      const propose = async (page: number) => {
        const proposal = { datedFact: { passage: onPage(doc, page), kind: "published", value: "2026-12-02" } };
        return value(await act(w, proposeToTime, { request: null, proposal }, assistant)).proposal;
      };
      const [first, second] = [await propose(1), await propose(2)];
      const [hers, his] = ["The page is undated.", "It is a draft's."];
      await wrote(w, setAsideTimeProposal, { proposal: second, reason: his }, bo);
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== bo.caller;

      const asked = { request: null, after: null, limit: 9 };
      const told = async (ctx: CallContext) => {
        const open = value(await act(w, openTimeProposals, asked, ctx)).items;
        const aside = value(await act(w, openTimeProposals, { ...asked, aside: true }, ctx)).items;
        return [open.map(({ id }) => id), aside.map((one) => [one.id, one.aside?.reason])];
      };
      // What he set aside himself he goes on reading.
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          [[first], [[second, his]]],
          [[], [[second, his]]],
        ],
      );
      const taking = { proposal: first, taken: { uptake: "as_proposed" } };
      refusedWith(await act(w, acceptTimeProposal, taking, bo), "proposal_unknown");
      refusedWith(await act(w, setAsideTimeProposal, { proposal: first, reason: null }, bo), "proposal_unknown");
      refusedWith(await act(w, openTimeProposals, { ...asked, after: first }, bo), "position_malformed");

      await wrote(w, setAsideTimeProposal, { proposal: first, reason: hers }, ann);
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          [
            [],
            [
              [first, hers],
              [second, his],
            ],
          ],
          [[], [[second, his]]],
        ],
      );

      // Taken up, it is that member's, and everybody is told what the date was drawn for. Why it had been set aside is not
      // told to whoever something is kept from.
      await wrote(w, acceptTimeProposal, taking, ann);
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          [
            [],
            [
              [first, hers],
              [second, his],
            ],
          ],
          [
            [],
            [
              [first, null],
              [second, his],
            ],
          ],
        ],
      );
      const facts = value(await act(w, datedFactsFor, { document: doc }, bo));
      assert.deepEqual(
        facts.map(({ drawnFor }) => drawnFor),
        [[{ proposal: first }]],
      );
    },
});
