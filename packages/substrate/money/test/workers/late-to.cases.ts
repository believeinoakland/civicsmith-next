// What was done with a figure of a table's row before somebody could read that, by a paper that they don't see: to them it
// is as if not done, whatever it is told by, and what they then do stands for everybody.
import assert from "node:assert/strict";
import { type FindAsk, findIn } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  actInSet,
  createSet,
  factSeenSince,
  factsAttributed,
  type MoneyFactId,
  openMoneyProposals,
  proposeToMoney,
  readFact,
  readSet,
  sayWhetherSame,
  setsIncluding,
  standingFactsOn,
  stateStanding,
  statesOf,
  withdrawFact,
  writeFactsFromTable,
} from "../../contract.ts";
import {
  act,
  day,
  document,
  entity,
  event,
  expungeDocument,
  fact,
  hex,
  looked,
  pkg,
  refusedWith,
  requestId,
  supplier,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";
import { part, tie } from "./ties.ts";

const [TABLE, BINDING] = [hex("a"), hex("b")];
const KEY = `${TABLE}:${BINDING}`;
const EVERY: FindAsk = {
  ...{ types: null, terms: null, entities: null, documents: null, fields: [] },
  ...{ on: null, order: null, after: null, limit: 50 },
};

/** A table that Ann alone sees, and the assistant for her, until Bo `opens` it with a paper of his own an hour later. */
async function town(s: DurableObjectState) {
  const w = await world(s);
  const [payer, payee] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Acme Paving")];
  await supplier(w, payer, "V-999");
  await supplier(w, payee, "V-100");
  w.bindings.set(KEY, { by: "ann", seenBy: ["ann", "ai-1"] });
  const writes = async (rows: readonly string[], ctx: CallContext = w.ctx.ann) => {
    const fields = {
      ...{ amount: "1500.00", currency: "usd", kind: "payment", phase: "actual", stage: "paid", basis: "cash" },
      ...{ period: "2026-03-15", payer: "V-999", payerSpace: "vendor", payee: "V-100", payeeSpace: "vendor" },
    };
    const args = { table: TABLE, binding: BINDING, rows: rows.map((row) => ({ row, fields })) };
    return wrote(w, writeFactsFromTable, args, ctx);
  };
  const written = async (row: string) => {
    const [one] = await writes([row]);
    return one !== undefined && "written" in one ? one.written : assert.fail("the row was written");
  };
  const opens = (): Instant => {
    w.clock.advance(3_600_000);
    const since = new Date(w.clock.now()).toISOString() as Instant;
    w.bindings.set(KEY, { by: "ann", seenBy: "all", since: { bo: since } });
    return since;
  };
  return { w, writes, written, opens };
}
const searched = (w: World, ctx: CallContext, ask: Partial<FindAsk> = {}) =>
  value(findIn(w.reader, ctx, pkg("substrate-money"), { ...EVERY, ...ask }));
const trail = async (w: World, purpose = "trail", concerns: string | null = null) =>
  (await wrote(w, createSet, { purpose, label: "Paving", concerns, focus: null, reason: "To follow it." })).set;
const include = (set: string, of: string) => ({ set, fact: of, act: "include", reason: "It is of the same job." });
const same = (...facts: readonly string[]) => ({ facts, same: true, reason: "It is the same check." });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m6svhy — A money fact follows its source's visibility
  "what was done with a row's figure before somebody could read it is as if not done to them, and their own act stands for all":
    async (s) => {
      const { w, writes, written, opens } = await town(s);
      const { ann, bo } = w.ctx;
      const [taken, read, row] = [await written("1"), await written("2"), await written("3")];
      const open = await fact(w, document(w), { period: day("2026-03-15") });
      await wrote(w, withdrawFact, { fact: taken, reason: "It was misread." });
      const from = await fact(w, "", { source: { fact: read } });
      const ofRow = { tableRow: { table: TABLE, row: "9", binding: BINDING } };
      const typed = await fact(w, "", { source: ofRow, method: "table_binding" });
      await wrote(w, stateStanding, { fact: row, standing: { standing: "final", words: "as filed", passage: null } });
      const [paid, parted] = [
        (await event(w, "payment", "2026-03-15")).id,
        (await event(w, "payment", "2026-03-16")).id,
      ];
      await tie(w, row, parted);
      await tie(w, row, paid);
      await wrote(w, sayWhetherSame, same(row, open));
      const contract = await entity(w, "contract", "Paving contract");
      const sets = [await trail(w), await trail(w, "attribution", contract)];
      for (const set of sets) await wrote(w, actInSet, include(set, row));

      const since = opens();
      await part(w, row, parted);
      const onward = await fact(w, "", { source: { fact: from } });
      const fresh = await fact(w, "", { source: { fact: read } });
      for (const id of [taken, from, typed, onward]) {
        refusedWith(await act(w, readFact, { fact: id }, bo), "fact_unknown");
        assert.equal(factSeenSince(w.money, bo, id), null);
        value(await act(w, readFact, { fact: id }, ann));
      }
      const first = "2026-12-01T00:00:00.000Z";
      assert.deepEqual(
        [factSeenSince(w.money, ann, row), ...[row, fresh, open].map((id) => factSeenSince(w.money, bo, id))],
        [{ since: first }, { since }, { since }, { since: null }],
      );

      /** What a call is told of the row's figure, and of what members did with it. */
      const told = async (ctx: CallContext) => {
        const { fact: held, standings, ties, states } = await looked(w, readFact, { fact: row }, ctx);
        const items = searched(w, ctx).items;
        const found = items.find((one) => one.record === row)?.shown.find((one) => one.part === "recorded")?.value;
        const on = standingFactsOn(w.money, ctx, { concerning: [paid], phase: null, stage: null });
        const counted = factsAttributed(w.money, ctx, contract);
        const acts = [];
        for (const set of sets) acts.push((await looked(w, readSet, { set, at: null }, ctx)).acts.map(({ by }) => by));
        return {
          at: [held.at, found],
          standing: [held.standing.standing, standings.length],
          ties: ties.map((one) => [one.event === paid, one.tied, one.by]),
          concerns: held.concerns.length,
          states: [states.states.length, states.said.map(({ by }) => by)],
          on: [on.facts.map(({ id }) => id), on.unseen],
          counted: [counted.facts.map(({ id }) => id), counted.unseen],
          including: setsIncluding(w.money, ctx, [row]).length,
          acts,
          beside: statesOf(w.money, ctx, [open]).unseen,
        };
      };
      const MADE = "2026-12-21T17:30:00.250Z";
      const hers = {
        ...{ at: [MADE, MADE], standing: ["final", 1], concerns: 1, states: [2, ["ann"]] },
        ties: [
          [false, false, "ann"],
          [true, true, "ann"],
        ],
        ...{ on: [[row], false], counted: [[row], false], including: 2, acts: [["ann"], ["ann"]], beside: false },
      };
      const his = {
        ...{ at: [since, since], standing: ["undetermined", 0], concerns: 0, states: [1, []], ties: [] },
        ...{ on: [[], false], counted: [[], false], including: 0, acts: [[], []], beside: true },
      };
      assert.deepEqual([await told(ann), await told(bo)], [hers, his]);

      // Where a search goes on from says no earlier day either, and passes nothing over.
      const pages: string[] = [];
      for (let after: FindAsk["after"] = null; ; ) {
        const got = searched(w, bo, { after, limit: 1 });
        pages.push(...got.items.map((one) => one.record));
        if (got.next === null) break;
        const [at, last] = JSON.parse(got.next) as readonly [string, string];
        assert.equal(at, last === open ? MADE : since);
        after = got.next;
      }
      assert.deepEqual(pages.toSorted(), [read, row, open, fresh].toSorted());

      // He does the same, which is refused to nobody as done already, and has the row that was withdrawn written anew.
      await tie(w, row, paid, bo);
      await wrote(w, sayWhetherSame, same(row, open), bo);
      for (const set of sets) await wrote(w, actInSet, include(set, row), bo);
      refusedWith(await act(w, actInSet, include(sets[0] ?? "", row), bo), "act_standing");
      const [anew, held] = await writes(["1", "3"], bo);
      assert.ok(anew !== undefined && "written" in anew && anew.written !== taken);
      assert.deepEqual(held, { row: "3", alreadyWritten: row });
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          {
            ...hers,
            ties: [
              [true, true, "bo"],
              [false, false, "ann"],
            ],
            states: [2, ["ann", "bo"]],
            acts: [
              ["ann", "bo"],
              ["ann", "bo"],
            ],
          },
          {
            ...his,
            ...{ ties: [[true, true, "bo"]], concerns: 1, states: [2, ["bo"]], on: [[row], false] },
            ...{ counted: [[row], false], including: 2, acts: [["bo"], ["bo"]] },
          },
        ],
      );
    },

  // canon:g27nkw — The machine may propose trail inclusions, labeled
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a proposal made, or a word said, of a row's figure before somebody could read it isn't told to them, nor what went of it":
    async (s) => {
      const { w, written, opens } = await town(s);
      const { ann, bo } = w.ctx;
      const [row, letter] = [await written("1"), document(w)];
      const other: MoneyFactId = await fact(w, letter, { period: day("2026-03-15") });
      await wrote(w, sayWhetherSame, same(row, other));
      const set = await trail(w);
      const proposes = async (n: number) => {
        const inclusion = { set, fact: row, reason: "It is the same paving job." };
        return looked(w, proposeToMoney, { request: requestId(n), proposal: { inclusion } }, w.ctx.assistant);
      };
      const told = async (ctx: CallContext) => [
        (await looked(w, readSet, { set, at: null }, ctx)).proposed.length,
        (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9 }, ctx)).items.length,
      ];
      const { proposal } = await proposes(1);
      opens();
      assert.deepEqual([...(await told(ann)), ...(await told(bo))], [1, 1, 0, 0]);
      const takes = { proposal, taken: { uptake: "as_proposed" }, reason: "It names the same work." };
      refusedWith(await act(w, acceptMoneyProposal, takes, bo), "proposal_unknown");
      await proposes(2);
      assert.deepEqual([...(await told(ann)), ...(await told(bo))], [2, 2, 1, 1]);

      await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
      const gone = async (ctx: CallContext) =>
        (await looked(w, readFact, { fact: row }, ctx)).states.removed.map(({ document }): Id<string> => document);
      assert.deepEqual([await gone(ann), await gone(bo)], [[letter], []]);
    },
});
