// That the assistant proposed statements of an outside policy at all: told to whoever may see all that its run had read, and to
// anybody else once a member took them up. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptStatements, openStatementProposals, proposeStatements, setAsideStatements } from "../../contract.ts";
import { act, refusedWith, value, world, wrote } from "./support.ts";

const STATEMENT = { kind: "scrutiny", effect: null, text: "Weigh a source's motive." };
const POLICY = {
  title: "What the Press Council asks",
  project: null,
  source: {
    name: "The Press Council",
    address: "https://press.example.org/code",
    retrieved: "2026-12-01",
    sha256: null,
  },
  statements: [{ ...STATEMENT, subject: null, justification: null }],
  bars: [],
  doesNotEnforce: null,
};
const WRITTEN = { ...STATEMENT, from: 0, subject: "ENT-2026-0900", justification: "It has served others." };

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "statements proposed are as never proposed to whoever something is kept from that the run had read, until a member takes them up":
    async (state) => {
      const w = await world(state);
      const { ann, bo, assistant } = w.ctx;
      const propose = async () =>
        value(await act(w, proposeStatements, { request: null, proposal: POLICY }, assistant)).proposal;
      const [first, second] = [await propose(), await propose()];
      const [hers, his] = ["We hold to our own.", "We wrote our own."];
      await wrote(w, setAsideStatements, { proposal: second, reason: his }, bo);
      const aside = (reason: string | null, proposal: unknown = first) => [proposal, POLICY.title, reason];
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== bo.caller;

      const asked = { request: null, after: null, limit: 9 };
      const told = async (ctx: CallContext) => {
        const open = value(await act(w, openStatementProposals, asked, ctx)).items;
        const aside = value(await act(w, openStatementProposals, { ...asked, aside: true }, ctx)).items;
        return [open.map(({ id }) => id), aside.map((one) => [one.id, one.proposal.title, one.aside?.reason])];
      };
      // What he set aside himself he goes on reading.
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          [[first], [aside(his, second)]],
          [[], [aside(his, second)]],
        ],
      );
      const taking = {
        proposal: first,
        taken: { uptake: "edited", content: { ...POLICY, statements: [WRITTEN] } },
        reason: "We hold to the Council's.",
      };
      refusedWith(await act(w, acceptStatements, taking, bo), "proposal_unknown");
      refusedWith(await act(w, setAsideStatements, { proposal: first, reason: null }, bo), "proposal_unknown");
      refusedWith(await act(w, openStatementProposals, { ...asked, after: first }, bo), "position_malformed");

      await wrote(w, setAsideStatements, { proposal: first, reason: hers }, ann);
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          [[], [aside(hers), aside(his, second)]],
          [[], [aside(his, second)]],
        ],
      );
      // Taken up, everybody sees it. Why it had been set aside is not told to whoever something is kept from.
      await wrote(w, acceptStatements, taking, ann);
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          [[], [aside(hers), aside(his, second)]],
          [[], [aside(null), aside(his, second)]],
        ],
      );
    },
});
