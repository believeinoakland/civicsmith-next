// The place of the passage that a date rests on: kept as it was read, under none of the words it was sent with; and refused
// where it lies outside its document.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_PACKAGE,
  type ActionProposal,
  acceptForAction,
  clocks,
  judgeClockBasis,
  openActionProposals,
  proposeForAction,
  setActionProposalAside,
  stateClock,
} from "../../contract.ts";
import { clock, datesOf, day, opened, shown, stated, world } from "./world.ts";

const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a date proposed, taken up or stated names its passage by the place's own form, and never by words that were sent":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office, { project: null });
      const { document } = await bring(w, "The office will answer by 20 January 2027.");
      const resting = (ref: string) =>
        ({
          basis: "commitment",
          date: day("2027-01-20"),
          cites: { document, extent: { kind: "doc-para", ref, para: 0 } },
        }) as const;
      const proposed: ActionProposal = {
        ...{ action, propose: "clock", entry: null, says: "They answer by then", basis: resting(WORDS) },
        ...{ owedBy: "them", law: null },
      };
      const ai = { ai: "ann", over: { kind: "record" } } as const;
      const { proposal } = await w.done(ai, proposeForAction, { request: null, proposal: proposed });
      assert.ok(proposal);
      const [open] = await w.done("ann", openActionProposals, { request: null, after: null, limit: 50 });
      assert.deepEqual(open?.proposal, { ...proposed, basis: resting("¶1") });
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, WORDS), []);

      const { seen } = await shown(w, action);
      const taken = { uptake: "own_words", content: { ...proposed, says: "Their answer is due" } } as const;
      await w.done("ann", acceptForAction, { proposal, taken, seen, reason: null });
      await stated(w, action, { basis: resting(WORDS) });
      const all = { project: null, action, owedBy: null, stands: null, after: null, limit: 50 };
      const { items } = await w.done("ann", clocks, all);
      assert.deepEqual(
        items.map(({ basis }) => basis),
        [resting("¶1"), resting("¶1")],
      );
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, WORDS), []);
    },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a date whose passage lies outside its document is refused as it comes in, and one kept from before can be set aside":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office, { project: null });
      const { document } = await bring(w, "The office will answer by 20 January 2027.");
      const resting = (of: string, para: number) =>
        ({
          ...{ basis: "commitment", date: day("2027-01-20") },
          cites: { document: of, extent: paragraph(para) },
        }) as const;
      const proposing = (para: number) => {
        const proposal = { action, propose: "clock", entry: null, says: "They answer by then" } as const;
        return {
          request: null,
          proposal: { ...proposal, basis: resting(document, para), owedBy: "them", law: null } as ActionProposal,
        };
      };
      const ai = { ai: "ann", over: { kind: "record" } } as const;
      /** How an answer refuses: its code, and the field and the value of what lies outside. */
      const told = (answer: { readonly ok: boolean }) => {
        const { code, outside } = answer as { code?: string; outside?: { field: string; value: unknown } };
        return [code, outside?.field, outside?.value];
      };
      const judged = async (who: "ann" | "cy", of: string, para: number) =>
        judgeClockBasis(datesOf(w), await w.as(who), resting(of, para));
      const isOutside = ["basis_malformed", "para", 9_000];
      assert.deepEqual(told(await judged("ann", document, 9_000)), isOutside);
      const states = clock({ basis: resting(document, 9_000) });
      assert.deepEqual(told(await w.ask("ann", stateClock, { action, entry: null, states })), isOutside);
      assert.deepEqual(told(await w.ask(ai, proposeForAction, proposing(9_000))), isOutside);

      // Whoever may not see the document is told no more than of one that is none; and of one that nobody could read
      // nothing is known.
      const hidden = (await bring(w, "The office answers soon.", { limitedTo: [TIPS] } as never)).document;
      assert.deepEqual(told(await judged("ann", hidden, 9_000)), isOutside);
      assert.deepEqual(told(await judged("cy", hidden, 9_000)), ["basis_malformed", undefined, undefined]);
      const unread = (await bring(w, new Uint8Array([0, 1, 2, 3, 0, 255]))).document;
      assert.equal((await judged("ann", unread, 9_000)).ok, true);

      // As it was kept before its document was read as it is now.
      const { proposal } = await w.done(ai, proposeForAction, proposing(0));
      const { sql } = state.storage;
      const tables = [...sql.exec("SELECT name, sql FROM sqlite_master WHERE type = 'table'")]
        .filter(({ name, sql: made }) => String(name).endsWith("_proposed") && String(made).includes("content TEXT"))
        .map(({ name }) => String(name));
      assert.equal(tables.length, 1);
      sql.exec(`UPDATE "${tables[0]}" SET content = replace(content, '"para":0', '"para":9000')`);
      const open = () => w.done("ann", openActionProposals, { request: null, after: null, limit: 50 });
      const [held, ...more] = await open();
      assert.ok(held?.id === proposal && held.proposal.propose === "clock" && more.length === 0);
      assert.match(JSON.stringify(held.proposal.basis), /"para":9000/);
      const { seen } = await shown(w, action);
      const taken = { proposal, taken: { uptake: "as_proposed" }, seen, reason: null } as const;
      assert.deepEqual(told(await w.ask("ann", acceptForAction, taken)), isOutside);
      await w.done("ann", setActionProposalAside, { proposal, reason: null });
      assert.deepEqual(await open(), []);
    },
});
