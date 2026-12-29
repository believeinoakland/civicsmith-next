// A duty that states limits for an amount: which events set it running, what is recorded as one comes to lie outside or
// within again, and what each reader is told by the amounts that they see.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { factOf, recordFact, withdrawFact } from "@civicsmith/substrate-money";
import { attest, datedFactOf, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareObligation,
  liveDeadlines,
  matchOccurrence,
  type ObligationId,
  occurrenceAt,
  occurrencesOf,
  overdueNoticed,
  reviseObligation,
  standsOn,
  transitionsOf,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  hiddenFact,
  looked,
  norm,
  page,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const [p, o, d, u, m] = ["pending", "overdue", "discharged", "undetermined", "met"];
const BECAUSE = { kind: "dependency", why: "The board reads it before the money goes." };
const unnamed = { stated: false } as const;

/** Records an amount that was adopted, as an award has it, read from a document of its own. */
async function amount(
  w: World,
  figure: string,
  concerns: readonly string[],
  restricted: boolean | Id<string> = false,
  over: Record<string, unknown> = {},
): Promise<string> {
  const given = {
    ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
    ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null },
    ...{ payer: unnamed, payee: unnamed, balanceClass: null, buys: null, concerns },
    ...{ source: { passage: page(captured(w, restricted)) }, method: "typed", inquiry: null, ...over },
  };
  return (await wrote(w, recordFact, given as never, restricted === false ? w.ctx.ann : w.ctx.ada)).fact;
}
const withdraws = (w: World, fact: string) =>
  wrote(w, withdrawFact, { fact, reason: "It was misread." } as never, w.ctx.ada);

const adopted = { kind: "allocation", phase: "adopted", stage: null };

/** A duty on each award over $50,000 of an office, due on 10 June 2026. */
async function overFifty(w: World, over: Record<string, unknown> = {}) {
  const clerk = await entity(w);
  const limit = await amount(w, "$50,000", []);
  const onlyWhere = { from: { limit, including: false }, upTo: null, of: adopted };
  const trigger = { kind: "event", eventKind: "award", entity: clerk, onlyWhere };
  const due = { basis: "window", date: day("2026-06-10") };
  const given = fields(clerk, await norm(w), { trigger, due, source: BECAUSE, ...over });
  const id = await declared(w, given);
  const awards = (on: string) => event(w, "award", on, [clerk]);
  return { id, clerk, limit, given, trigger, awards };
}

const read = (w: World, obligation: ObligationId, ctx: CallContext = w.ctx.ann) =>
  looked(w, occurrencesOf, { obligation, asOf: "2026-06-21T12:00:00Z", from: "2026-01-01", to: "2026-06-20" }, ctx);
const changes = async (w: World, obligation: ObligationId, ctx: CallContext = w.ctx.ann) =>
  (await looked(w, transitionsOf, { obligation, occurrence: null, knownOn: null, after: null, limit: 50 }, ctx)).items;
/** What the call was told, in turn, how many deadlines it has, and of how many it was noticed, once the consumers ran. */
async function after(w: World, obligation: ObligationId, now: string, ctx: CallContext = w.ctx.ann) {
  at(w, now);
  await firePass(w);
  return told(w, obligation, ctx);
}
async function told(w: World, obligation: ObligationId, ctx: CallContext) {
  const states = (await changes(w, obligation, ctx)).map(({ state }) => state).join(" ");
  const live = value(liveDeadlines(w.obligations)(ctx)).length;
  return [states, live, value(overdueNoticed(w.obligations, ctx, null, 20)).items.length];
}

export const Cases = casesObject({
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "an event sets a duty running only where its amount lies within the limits; one outside is listed apart with the amount, and one whose amount isn't known is undetermined":
    async (s) => {
      const w = await world(s);
      const { id, awards } = await overFifty(w);
      const [big, small, unknown] = [
        await awards("2026-02-01"),
        await awards("2026-02-02"),
        await awards("2026-02-03"),
      ];
      const larger = await amount(w, "$60,000", [big.id]);
      // What was paid of it since is no amount that the duty goes by.
      await amount(w, "$10,000", [big.id], false, { phase: "actual", stage: "paid" });
      // An amount held of an event that was merged into another is that one's.
      const again = await awards("2026-02-02");
      const less = await amount(w, "$40,000", [again.id]);
      await wrote(w, mergeEvents, { keep: small.id, absorb: again.id, reason: "One award." });
      const { occurrences, outside, undated, notOwed } = await read(w, id);
      assert.deepEqual(
        occurrences.map(({ trigger, state, reason, derivation }) => [
          trigger.ref,
          state,
          reason,
          derivation.heldAgainst,
        ]),
        [
          [big.id, o, null, { facts: [larger], lies: "within" }],
          [unknown.id, u, "amount_not_held", { facts: [], lies: u }],
        ],
      );
      assert.deepEqual([undated, notOwed], [[], []]);
      const [one = assert.fail("the small award is told of")] = outside;
      assert.deepEqual([outside.length, one.trigger.ref, one.heldAgainst, one.match], [1, small.id, [less], null]);

      const asked = { obligation: id, occurrence: one.key, asOf: "2026-06-20T12:00:00Z" };
      const at_ = await occurrenceAt(w.obligations, w.ctx.ann, asked);
      assert.deepEqual(at_, { ok: false, code: "occurrence_unknown", outside: one });
      const match = { obligation: id, occurrence: one.key, event: big.id, exception: null, payment: null };
      refusedWith(
        await act(w, matchOccurrence, { ...match, reason: "It answers it." }, w.ctx.ann),
        "occurrence_unknown",
      );
    },

  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  // canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
  "limits by which nothing can be judged are refused with the facts they are of, and a condition left as it stands isn't judged again":
    async (s) => {
      const w = await world(s);
      const { id, limit, given, trigger } = await overFifty(w);
      const [about, less] = [await amount(w, "about $90,000", []), await amount(w, "$40,000", [])];
      const refusal = async (onlyWhere: Record<string, unknown>) => {
        const asked = { ...given, trigger: { ...trigger, onlyWhere: { ...trigger.onlyWhere, ...onlyWhere } } };
        const answer = await act(w, declareObligation, { fields: asked, clause: "§ 12(1)" }, w.ctx.ann);
        return answer.ok ? "declared" : [answer.code, answer.items ?? null];
      };
      assert.deepEqual(await refusal({ upTo: { limit: about, including: true } }), ["condition_refused", [about]]);
      assert.deepEqual(await refusal({ upTo: { limit: less, including: true } }), ["condition_refused", [limit, less]]);
      assert.deepEqual(await refusal({ upTo: { limit, including: true } }), ["condition_refused", [limit]]);
      assert.deepEqual(await refusal({ of: { ...adopted, stage: "paid" } }), ["condition_refused", null]);
      await withdraws(w, limit);
      assert.deepEqual(await refusal({}), ["condition_refused", [limit]]);
      const changed = { performance: { act: "file it", moneyFacts: [], reaches: [] } };
      await wrote(w, reviseObligation, { obligation: id, changes: changed, reason: "It says so." });
    },

  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "one that comes to lie outside is recorded once as owed no more, and anew once it lies within again, with the match it had":
    async (s) => {
      const w = await world(s);
      const { id, awards } = await overFifty(w);
      const award = await awards("2026-02-05");
      const first = await amount(w, "$60,000", [award.id]);
      assert.deepEqual(await after(w, id, "2026-06-01T12:00:00Z"), [p, 1, 0]);
      assert.deepEqual(await after(w, id, "2026-06-20T12:00:00Z"), [`${p} ${o}`, 1, 1]);
      await withdraws(w, first);
      const less = await amount(w, "$40,000", [award.id]);
      const gone = [`${p} ${o} ${d}`, 0, 1];
      assert.deepEqual(await after(w, id, "2026-06-20T14:00:00Z"), gone);
      assert.deepEqual(await after(w, id, "2026-06-20T16:00:00Z"), gone, "it is told once");
      const last = (await changes(w, id)).at(-1);
      assert.deepEqual(
        [last?.cause, last?.derivation.heldAgainst],
        ["source_changed", { facts: [less], lies: "outside" }],
      );
      await withdraws(w, less);
      const more = await amount(w, "$70,000", [award.id]);
      const back = [`${p} ${o} ${d} ${o}`, 1, 2];
      assert.deepEqual(await after(w, id, "2026-06-20T18:00:00Z"), back);

      const [{ key: occurrence } = assert.fail("it is one again")] = (await read(w, id)).occurrences;
      const filed = await event(w, "filing", "2026-06-09");
      const match = { obligation: id, occurrence, event: filed.id, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...match, reason: "They filed it." });
      await withdraws(w, more);
      assert.deepEqual(
        (await read(w, id)).occurrences.map(({ state, reason }) => [state, reason]),
        [[u, "amount_not_held"]],
      );
      const small = await amount(w, "$45,000", [award.id]);
      const [out] = (await read(w, id)).outside;
      assert.deepEqual([out?.match?.event, out?.transitions.length], [filed.id, 4]);
      await withdraws(w, small);
      await amount(w, "$75,000", [award.id]);
      assert.deepEqual(
        (await read(w, id)).occurrences.map(({ state }) => state),
        [m],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "each reader is told a duty's changes by the amounts that they see, whatever the duty comes of, and nothing of an amount kept from them":
    async (s) => {
      const w = await world(s);
      const { id, awards, trigger } = await overFifty(w);
      const award = await awards("2026-02-05");
      const both = async (now: string) => [await after(w, id, now), await told(w, id, w.ctx.bo)];
      const hidden = await amount(w, "$60,000", [award.id], true);
      assert.deepEqual(await both("2026-06-20T12:00:00Z"), [
        [o, 1, 1],
        [u, 1, 0],
      ]);
      const against = async (ctx: CallContext) =>
        (await changes(w, id, ctx)).map(({ derivation }) => derivation.heldAgainst);
      assert.deepEqual(await against(w.ctx.bo), [{ facts: [], lies: u }]);

      // Both come to one state, by one amount and by two, and it is one row.
      const open = await amount(w, "$70,000", [award.id]);
      assert.deepEqual(await both("2026-06-20T14:00:00Z"), [
        [o, 1, 1],
        [`${u} ${o}`, 1, 1],
      ]);
      await withdraws(w, open);
      const small = await amount(w, "$40,000", [award.id]);
      // To Ann two amounts lie on two sides; to Bo the one is outside.
      assert.deepEqual(await both("2026-06-20T16:00:00Z"), [
        [`${o} ${u}`, 1, 1],
        [`${u} ${o} ${d}`, 0, 1],
      ]);
      assert.deepEqual((await against(w.ctx.ann)).at(-1), { facts: [hidden, small].sort(), lies: u });
      await withdraws(w, small);
      const large = await amount(w, "$80,000", [award.id]);
      const other = await awards("2026-02-06");
      await amount(w, "$90,000", [other.id], true);
      await amount(w, "$95,000", [other.id]);
      await both("2026-06-20T18:00:00Z");
      const its = async (ctx: CallContext) =>
        (await changes(w, id, ctx)).filter(({ derivation }) => derivation.triggerDate?.value === "2026-02-06");
      const [[annes], [bos]] = [await its(w.ctx.ann), await its(w.ctx.bo)];
      assert.deepEqual([annes?.state, bos?.state], [o, o]);
      assert.deepEqual(
        [annes?.derivation.heldAgainst?.facts.length, bos?.derivation.heldAgainst?.facts.length],
        [2, 1],
      );
      assert.equal((await against(w.ctx.bo)).flatMap((one) => one?.facts ?? []).includes(hidden as never), false);
      assert.equal((await against(w.ctx.bo)).flatMap((one) => one?.facts ?? []).includes(large as never), true);

      // An amount read from a table is as limited as the document its table was read from.
      const listed = await awards("2026-02-08");
      const [table, binding] = [sha256("a ledger"), sha256("how it was read")];
      w.fakes.tables.set(table, page(captured(w, true)));
      const source = { tableRow: { table, row: "2", binding } };
      await amount(w, "$85,000", [listed.id], true, { source, method: "table_binding" });
      await both("2026-06-20T19:00:00Z");
      const of = async (ctx: CallContext) =>
        (await changes(w, id, ctx))
          .filter(({ derivation }) => derivation.triggerDate?.value === "2026-02-08")
          .map(({ state }) => state);
      assert.deepEqual([await of(w.ctx.ann), await of(w.ctx.bo)], [[o], [u]]);

      // Without limits it is told to those alone who weren't told it before.
      const third = await awards("2026-02-07");
      await amount(w, "$65,000", [third.id], true);
      await both("2026-06-20T20:00:00Z");
      const { onlyWhere: _, ...every } = trigger;
      await wrote(w, reviseObligation, { obligation: id, changes: { trigger: every }, reason: "It names no limit." });
      await both("2026-06-20T22:00:00Z");
      const thirds = async (ctx: CallContext) =>
        (await changes(w, id, ctx))
          .filter(({ derivation }) => derivation.triggerDate?.value === "2026-02-07")
          .map(({ state }) => state);
      assert.deepEqual([await thirds(w.ctx.ann), await thirds(w.ctx.bo)], [[o], [u, o]]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what an occurrence stands by is told whole: the source's answer, its event, the amount and the limit, and what met it":
    async (s) => {
      const w = await world(s);
      const cites = page(captured(w));
      const start = { stated: true, date: day("2020-01-01"), cites };
      const law = await norm(w, { period: { start, end: { stated: false } }, citation: "P.E.B.L. § 14" });
      const { id, limit, awards } = await overFifty(w, { source: { kind: "norm", norm: law.id, path: null } });
      const award = await awards("2026-02-05");
      const figure = await amount(w, "$60,000", [award.id], true);
      const [{ key: occurrence } = assert.fail("it is set running")] = (await read(w, id)).occurrences;
      const [letter, filed] = [await hiddenFact(w, "2026-03-01"), await event(w, "filing", null)];
      await wrote(w, attest, { event: filed.id, attestation: { datedFact: letter, passage: null } });
      const match = { obligation: id, occurrence, event: filed.id, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...match, reason: "They filed it." });
      const readFrom = (fact: string) => {
        const { source } = value(factOf(w.money, w.ctx.ann, fact));
        return "passage" in source ? source.passage.document : assert.fail("it was read from a passage");
      };
      const days = { earliest: "2026-02-05", latest: "2026-02-05" };
      type Asked = Parameters<typeof standsOn>[2];
      const on = (one: Asked["occurrence"], ctx = w.ctx.ann, event: Asked["event"] = null) =>
        standsOn(w.obligations, ctx, { obligation: id, days, occurrence: one, event }).on;
      const answer = [law.id, cites.document].sort();
      assert.deepEqual(on(null), answer);
      const small = await awards("2026-02-05");
      const less = await amount(w, "$40,000", [small.id]);
      const without = [...answer, small.id, readFrom(less), readFrom(limit)].sort();
      assert.deepEqual(on(null, w.ctx.ann, small.id), without, "what puts it outside is told");
      const [met] = (await read(w, id)).occurrences;
      const dated = (datedFactOf(w.time, w.ctx.ann, letter) ?? assert.fail("Ann sees the letter")).passage.document;
      const all = [...answer, award.id, readFrom(figure), readFrom(limit), filed.id, dated];
      assert.deepEqual([met?.state, on(met ?? null)], [m, all.sort()]);
      const against = async (ctx: CallContext) =>
        value(await occurrenceAt(w.obligations, ctx, { obligation: id, occurrence, asOf: "2026-06-21T12:00:00Z" }))
          .amounts.map(({ isLimit, grade, document }) => [isLimit, grade.letter, document])
          .sort();
      const least = [true, "C", readFrom(limit)];
      assert.deepEqual(await against(w.ctx.ann), [[false, "C", readFrom(figure)], least]);
      // To Bo, who sees neither the amount nor when it was filed, it stands by less.
      const [his] = (await read(w, id, w.ctx.bo)).occurrences;
      assert.deepEqual(await against(w.ctx.bo), [least]);
      assert.deepEqual(
        [his?.state, on(his ?? null, w.ctx.bo)],
        [u, [...answer, award.id, readFrom(limit), filed.id].sort()],
      );
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "of one whose amount isn't known nothing is owed once the law ended before it was due, but where it was met in time that stays open":
    async (s) => {
      const w = await world(s);
      const cites = page(captured(w));
      const period = {
        start: { stated: true, date: day("2020-01-01"), cites },
        end: { stated: true, date: day("2026-05-31"), cites },
      };
      // Of a citation of its own, or it would be a version of the other law here, which has no end.
      const law = await norm(w, { period, citation: "P.E.B.L. § 13" });
      const { id, awards } = await overFifty(w, { source: { kind: "norm", norm: law.id, path: null } });
      await awards("2026-02-05");
      await awards("2026-02-06");
      const [, second = assert.fail("two are set running")] = (await read(w, id)).occurrences;
      const filed = await wrote(w, holdEvent, {
        ...{ kind: "filing", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { datedFact: await hiddenFact(w, "2026-03-01"), passage: null },
      });
      const match = { obligation: id, occurrence: second.key, event: filed.id, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...match, reason: "They filed it." });
      const told = (await read(w, id)).occurrences;
      assert.deepEqual(
        told.map(({ state, reason, derivation }) => [state, reason, derivation.sourceEnded?.lastDay ?? null]),
        [
          [d, null, "2026-05-31"],
          [u, "amount_not_held", null],
        ],
      );
      // Whoever can't see what met it isn't told that something keeps it open.
      await after(w, id, "2026-06-20T12:00:00Z");
      const states = async (ctx: CallContext) => (await changes(w, id, ctx)).map(({ state }) => state).sort();
      assert.deepEqual([await states(w.ctx.ann), await states(w.ctx.bo)], [[d, u], [d]]);
    },
});
