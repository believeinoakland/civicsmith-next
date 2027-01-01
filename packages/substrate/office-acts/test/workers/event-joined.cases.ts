// What was said of an act, and proposed, once its event was joined to another, and once the two are parted.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  openOfficeActsProposals,
  proposeToOfficeActs,
  readOfficeActs,
  stateOfAct,
  withdrawStatement,
} from "../../contract.ts";
import { act, attested, captured, later, link, looked, page, refusedWith, used, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what was said of an act, or proposed, is told to who knew its event by then, and bars nobody else from saying it":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const { power, event: open } = await used(w);
      const hidden = (await attested(w, captured(w, true))).id as string;
      await link(w, power, hidden);
      const says = {
        says: { part: "reason" },
        said: "reported",
        words: "The hall is closed.",
        cites: page(captured(w)),
      };
      const of = (event: string) => ({ act: { power, event }, ...says });
      const statements = async (event: string, ctx?: CallContext) => {
        const [one] = (await looked(w, readOfficeActs, { acts: [{ power, event }] }, ctx)).acts;
        assert.ok(one && !("unread" in one), "the act is there");
        return one.reason.is === "stated" ? one.reason.statements.map(({ id }) => id) : [];
      };
      const proposed = async (ctx?: CallContext) =>
        (await looked(w, openOfficeActsProposals, { request: null, after: null, limit: 9 }, ctx)).items.map(
          ({ proposal }) => "event" in proposal.act && proposal.act.event,
        );
      const propose = async () => {
        const proposal = { ...of(hidden), why: "It says why." };
        assert.ok((await act(w, proposeToOfficeActs, { request: null, proposal })).ok);
      };
      const { id: hers } = await wrote(w, stateOfAct, of(hidden));
      await propose();

      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "One act." });
      later(w, 1);
      assert.deepEqual([await statements(open), await statements(open, bo)], [[hers], []]);
      assert.deepEqual([await proposed(), await proposed(bo)], [[hidden], []]);
      refusedWith(
        await act(w, withdrawStatement, { statement: hers, reason: "It is of another." }, bo),
        "statement_unknown",
      );
      const { id: his } = await wrote(w, stateOfAct, of(open), bo);
      assert.deepEqual([await statements(open), await statements(open, bo)], [[hers, his], [his]]);
      await propose();
      assert.deepEqual(await proposed(bo), [open], "by the id that he knows");

      await wrote(w, partEvents, { event: hidden, theirs: [], reason: "They are two acts." });
      assert.deepEqual([await statements(hidden), await statements(open)], [[hers], [his]]);
    },
});
