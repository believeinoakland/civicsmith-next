// Whether a decision still stands on a date: not standing on a treatment that ends it, a stay in effect or (for a
// portion) a modification; standing on an affirmance; undetermined where a deciding date is not stated, a stay's end is
// not stated, a rehearing is pending, or the later history is not read; read as the viewer may see the treatments.
import assert from "node:assert/strict";
import type { PortionPath } from "@civicsmith/found-passages";
import { acceptNormsProposal, proposeToNorms } from "@civicsmith/substrate-norm-binding";
import { type Norm, withdrawFact } from "@civicsmith/substrate-norms";
import { setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type JudgmentRead,
  readJudgment,
  recordTreatment,
  type StandingAnswer,
  standing,
  stillStanding,
} from "../../contract.ts";
import {
  act,
  captured,
  decision,
  event,
  expunged,
  givesWay,
  hiddenEvent,
  law,
  looked,
  norm,
  page,
  portion,
  refusedWith,
  UNSTATED,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const REASON = "The appellate court's disposition says so.";

/** Records a treatment of the whole earlier decision by the later one, citing the later one's second page. */
async function treat(
  w: World,
  treatment: string,
  earlier: Norm,
  later: Norm,
  over: Record<string, unknown> = {},
): Promise<string> {
  const cites = later.held.state === "text" ? later.held.text[1] : undefined;
  return (
    await wrote(w, recordTreatment, {
      treatment,
      decision: { norm: earlier.id, path: null },
      by: later.id,
      cites,
      until: null,
      reason: REASON,
      ...over,
    })
  ).id;
}

/** Asks whether the decision stands on the date, as the context given (Bo's by default, who did not record it). */
const ask = async (w: World, decided: Norm, date: string, path: string | null = null, ctx = w.ctx.bo) =>
  looked<unknown, StandingAnswer, string>(w, stillStanding, { decision: decided.id, path, date }, ctx);

/** An agency's decision whose stated start is the day given, made in the proceeding its first page names. */
async function agencyDecision(w: World, start: string): Promise<Norm> {
  const doc = captured(w);
  return decision(
    w,
    start,
    {
      kind: "agency",
      citation: "MHC Decision 21-07",
      detail: { form: "decision", madeIn: { statedBy: page(doc, 0) }, reporters: [], approves: null },
    },
    doc,
  );
}

export const Cases = casesObject({
  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  // canon:8ghvb1 — Undetermined is a first-class answer
  "with no later history held the answer is undetermined, never standing by default": async (s) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    const none = await ask(w, lower, "2020-01-01");
    assert.deepEqual(none, {
      decision: lower.id,
      path: null,
      date: "2020-01-01",
      answer: { state: "undetermined", why: "history_unread", by: [] },
      treatments: [],
      changed: [],
      removed: [],
    });
    assert.deepEqual(value(standing(w.judgments, w.ctx.bo, lower.id, null, "2020-01-01")), none);
  },

  // canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
  "an affirmance makes it stand from the later decision's stated start; an ending treatment ends it from its own":
    async (s) => {
      const w = await world(s);
      const lower = await decision(w, "2010-05-01");
      const affirm = await decision(w, "2011-01-01");
      const appeal = await decision(w, "2012-03-01");
      const aff = await treat(w, "affirmed", lower, affirm);
      const states = async (dates: readonly string[]) =>
        Promise.all(dates.map(async (date) => (await ask(w, lower, date)).answer.state));
      assert.deepEqual(await states(["2010-12-31", "2011-01-01", "2011-06-01"]), [
        "undetermined",
        "standing",
        "standing",
      ]);
      const rev = await treat(w, "reversed", lower, appeal);
      const after = await ask(w, lower, "2013-01-01");
      const ids = (answer: StandingAnswer) => answer.answer.by.map((one) => one.id);
      assert.deepEqual([after.answer.state, after.answer.why, ids(after)], ["not_standing", "ended", [rev]]);
      assert.deepEqual(
        after.treatments.map((one) => [one.treatment.id, one.effective]),
        [
          [aff, "2011-01-01"],
          [rev, "2012-03-01"],
        ],
      );
      const before = await ask(w, lower, "2012-02-29");
      assert.deepEqual([before.answer.state, ids(before)], ["standing", [aff]], "before the reversal took effect");
      // A withdrawn treatment is read no longer.
      await wrote(w, withdrawFact, { fact: aff, reason: "Recorded against the wrong decision." });
      assert.equal((await ask(w, lower, "2011-06-01")).answer.state, "undetermined");
    },

  "each ending treatment ends a decision from its effective date": async (s) => {
    const w = await world(s);
    for (const treatment of ["reversed", "vacated", "depublished", "overruled", "annulled", "set_aside"]) {
      const lower = await agencyDecision(w, "2010-05-01");
      const later = await decision(w, "2012-03-01");
      await treat(w, treatment, lower, later);
      assert.deepEqual(
        [(await ask(w, lower, "2012-02-29")).answer.state, (await ask(w, lower, "2012-03-01")).answer],
        ["undetermined", { state: "not_standing", why: "ended", by: (await ask(w, lower, "2012-03-01")).answer.by }],
        treatment,
      );
      assert.equal((await ask(w, lower, "2012-03-01")).answer.by[0]?.kind, `court_${treatment}`);
    }
  },

  "a deciding treatment whose later decision states no start, or an event with no date, is undetermined": async (s) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    const undated = await decision(w, null);
    const vac = await treat(w, "vacated", lower, undated);
    const u = await ask(w, lower, "2030-01-01");
    assert.deepEqual(
      [u.answer.state, u.answer.why, u.answer.by.map((one) => one.id), u.treatments[0]?.effective],
      ["undetermined", "start_unstated", [vac], null],
    );
    // A start resting on an event is the event's day; an event with no date leaves it undetermined.
    const doc = captured(w);
    const dated = await norm(
      w,
      { period: { start: { stated: true, event: (await event(w, "2015-04-01")).id }, end: UNSTATED } },
      doc,
    );
    const other = await decision(w, "2010-05-01");
    await treat(w, "affirmed", other, dated);
    assert.deepEqual(
      [(await ask(w, other, "2015-03-31")).answer.state, (await ask(w, other, "2015-04-01")).answer.state],
      ["undetermined", "standing"],
    );
    const eventless = await norm(w, {
      period: { start: { stated: true, event: (await event(w, null)).id }, end: UNSTATED },
    });
    const third = await decision(w, "2010-05-01");
    await treat(w, "affirmed", third, eventless);
    assert.equal((await ask(w, third, "2030-01-01")).answer.why, "start_unstated");
    // A not-standing answer is never held back by an undetermined treatment beside it.
    const appeal = await decision(w, "2012-03-01");
    await treat(w, "overruled", lower, appeal);
    assert.deepEqual((await ask(w, lower, "2013-01-01")).answer.state, "not_standing");
  },

  // canon:t24bx4 — Treatment, of a decision
  "a stay holds from its effective date to the day before its end, a court's decision's pending appeal included":
    async (s) => {
      const w = await world(s);
      const lower = await decision(w, "2010-05-01");
      const affirm = await decision(w, "2011-01-01");
      await treat(w, "affirmed", lower, affirm);
      const stayOrder = await decision(w, "2012-03-01");
      const cites = stayOrder.held.state === "text" ? stayOrder.held.text[2] : undefined;
      await treat(w, "stayed", lower, stayOrder, { until: { date: "2012-06-01", cites } });
      const states = async (date: string) => {
        const read = await ask(w, lower, date);
        return [read.answer.state, read.answer.why];
      };
      assert.deepEqual(await states("2012-02-29"), ["standing", "affirmed"]);
      assert.deepEqual(await states("2012-03-01"), ["not_standing", "stayed"]);
      assert.deepEqual(await states("2012-05-31"), ["not_standing", "stayed"]);
      assert.deepEqual(await states("2012-06-01"), ["standing", "affirmed"]);
      // A stay until an event ends on the event's day; one whose event has no date, or not stated, is undetermined.
      const second = await decision(w, "2010-05-01");
      await treat(w, "stayed", second, stayOrder, { until: { event: (await event(w, "2013-01-01")).id } });
      assert.deepEqual(
        [(await ask(w, second, "2012-12-31")).answer.why, (await ask(w, second, "2013-01-01")).answer.why],
        ["stayed", "history_unread"],
      );
      const third = await decision(w, "2010-05-01");
      await treat(w, "stayed", third, stayOrder, { until: { event: (await event(w, null)).id } });
      assert.deepEqual(
        [(await ask(w, third, "2020-01-01")).answer.why, (await ask(w, third, "2011-01-01")).answer.why],
        ["stay_end_unstated", "history_unread"],
      );
      const fourth = await decision(w, "2010-05-01");
      await treat(w, "stayed", fourth, stayOrder, { until: { stated: false } });
      assert.equal((await ask(w, fourth, "2020-01-01")).answer.why, "stay_end_unstated");
    },

  // canon:t24bx4 — Treatment, of a decision
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a treatment that starts, or a stay that ends, at an event put off or canceled is undetermined until its day is held":
    async (s) => {
      const w = await world(s);
      const starts = await event(w, "2015-04-01");
      const ends = await event(w, "2013-01-01");
      const vacated = await decision(w, "2010-05-01");
      const later = await norm(w, { period: { start: { stated: true, event: starts.id }, end: UNSTATED } });
      await treat(w, "vacated", vacated, later);
      const stayed = await decision(w, "2010-05-01");
      await treat(w, "stayed", stayed, await decision(w, "2012-03-01"), { until: { event: ends.id } });
      const why = async (decided: Norm, date: string) => (await ask(w, decided, date)).answer.why;
      assert.deepEqual([await why(vacated, "2016-01-01"), await why(stayed, "2012-06-01")], ["ended", "stayed"]);
      const attestation = { testimony: { basis: "The notice says so.", date: null } };
      for (const status of ["postponed", "canceled"]) {
        for (const { id } of [starts, ends]) await wrote(w, setStatus, { event: id, status, attestation });
        assert.deepEqual(
          [await why(vacated, "2016-01-01"), await why(stayed, "2012-06-01"), await why(stayed, "2014-01-01")],
          ["start_unstated", "stay_end_unstated", "stay_end_unstated"],
          status,
        );
      }
    },

  "a rehearing granted is pending until a later treatment is held": async (s) => {
    const w = await world(s);
    const order = await agencyDecision(w, "2010-05-01");
    const rehearing = await decision(w, "2011-01-01");
    const reheard = await decision(w, "2012-01-01");
    const granted = await treat(w, "rehearing_granted", order, rehearing);
    const pending = await ask(w, order, "2011-06-01");
    assert.deepEqual(
      [pending.answer.state, pending.answer.why, pending.answer.by.map((one) => one.id)],
      ["undetermined", "rehearing_pending", [granted]],
    );
    await treat(w, "affirmed", order, reheard);
    assert.equal((await ask(w, order, "2011-06-01")).answer.why, "rehearing_pending");
    assert.deepEqual((await ask(w, order, "2012-01-01")).answer.state, "standing");
  },

  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  "a stay, a modification or a second grant after a rehearing granted is no outcome of it, so it stays pending": async (
    s,
  ) => {
    const w = await world(s);
    const order = await agencyDecision(w, "2010-05-01");
    await portion(w, order, "3");
    await treat(w, "affirmed", order, await decision(w, "2010-06-01"));
    const granted = await treat(w, "rehearing_granted", order, await decision(w, "2011-01-01"));
    const stayOrder = await decision(w, "2011-02-01");
    const cites = stayOrder.held.state === "text" ? stayOrder.held.text[2] : undefined;
    await treat(w, "stayed", order, stayOrder, { until: { date: "2011-03-01", cites } });
    await treat(w, "modified", order, await decision(w, "2011-04-01"), { decision: { norm: order.id, path: "3" } });
    const again = await treat(w, "rehearing_granted", order, await decision(w, "2011-05-01"));
    const read = await ask(w, order, "2011-06-01");
    assert.deepEqual(
      [read.answer.state, read.answer.why, read.answer.by.map((one) => one.id)],
      ["undetermined", "rehearing_pending", [granted, again]],
    );
    // An ending treatment is an outcome: the decision no longer stands.
    await treat(w, "annulled", order, await decision(w, "2011-07-01"));
    assert.deepEqual((await ask(w, order, "2011-07-01")).answer.state, "not_standing");
  },

  // canon:qzdqd7 — Whether a decision still stands depends on the viewer
  "a stay until an event one viewer may not see is answered to each as each may read it": async (s) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    await treat(w, "affirmed", lower, await decision(w, "2011-01-01"));
    const lifted = await hiddenEvent(w, "2013-01-01");
    await treat(w, "stayed", lower, await decision(w, "2012-03-01"), { until: { event: lifted.id } });
    const as = async (date: string, ctx: World["ctx"][keyof World["ctx"]]) => {
      const read = await ask(w, lower, date, null, ctx);
      return [read.answer.state, read.answer.why];
    };
    assert.deepEqual(await as("2012-06-01", w.ctx.ann), ["not_standing", "stayed"]);
    assert.deepEqual(await as("2013-01-01", w.ctx.ann), ["standing", "affirmed"]);
    // Bo may not see the event, so the stay's end is not stated to him: never standing.
    assert.deepEqual(await as("2012-06-01", w.ctx.bo), ["undetermined", "stay_end_unstated"]);
    assert.deepEqual(await as("2013-01-01", w.ctx.bo), ["undetermined", "stay_end_unstated"]);
  },

  // canon:qzdqd7 — Whether a decision still stands depends on the viewer
  "a stay's ending event is named to no viewer who may not see it, in the standing read or the judgment's": async (
    s,
  ) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    const lifted = await hiddenEvent(w, "2013-01-01");
    const later = await decision(w, "2012-03-01");
    const stay = await treat(w, "stayed", lower, later, { until: { event: lifted.id } });
    const details = async (ctx: World["ctx"][keyof World["ctx"]]) => {
      const asked = await ask(w, lower, "2012-06-01", null, ctx);
      const read = await looked<unknown, JudgmentRead, string>(w, readJudgment, { norm: lower.id }, ctx);
      const given = await looked<unknown, JudgmentRead, string>(w, readJudgment, { norm: later.id }, ctx);
      return [
        asked.treatments.map((one) => [one.treatment.id, one.treatment.detail]),
        read.treatedBy.map((one) => [one.id, one.detail]),
        given.treats.map((one) => [one.id, one.detail]),
      ];
    };
    const named = [[stay, { event: lifted.id }]];
    assert.deepEqual(await details(w.ctx.ann), [named, named, named]);
    const withheld = [[stay, { event: null }]];
    assert.deepEqual(await details(w.ctx.bo), [withheld, withheld, withheld]);
  },

  // canon:qzdqd7 — Whether a decision still stands depends on the viewer
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a stay's end by date, taken up from a proposal, is held to the later judgment's text and told to each viewer who may see the treatment":
    async (s) => {
      const w = await world(s);
      const lower = await decision(w, "2010-05-01");
      await treat(w, "affirmed", lower, await decision(w, "2011-01-01"));
      const hidden = captured(w, true);
      const later = await decision(w, "2012-03-01");
      const second = later.held.state === "text" ? later.held.text[1] : null;
      // A stay taken up from a proposal is held to the later judgment's text, as recordTreatment holds it: a passage
      // in a document Bo may not see is refused, and one in the text is his to read whenever the judgment is.
      const write = (until: unknown) => ({
        kind: "court_stayed",
        from: { norm: later.id, path: null },
        to: { norm: lower.id, path: null },
        cites: second,
        effective: null,
        detail: until,
        reason: REASON,
        proposal: null,
      });
      const outside = { date: "2013-01-01", cites: page(hidden, 0) };
      const refused = `work-${"1".padStart(32, "0")}`;
      const proposed = { relation: { write: write(outside), why: REASON } };
      refusedWith(await act(w, proposeToNorms, { request: refused, proposal: proposed }, w.ctx.ann), "detail_refused");
      const until = { date: "2013-01-01", cites: second };
      const request = `work-${"2".padStart(32, "0")}`;
      const { proposal } = value(
        await act(
          w,
          proposeToNorms,
          { request, proposal: { relation: { write: write(until), why: REASON } } },
          w.ctx.ann,
        ),
      );
      const taken = { proposal, taken: { uptake: "as_proposed" }, declaration: null, reason: REASON };
      const stay = (await wrote(w, acceptNormsProposal, taken)).made;
      const details = async (ctx: World["ctx"][keyof World["ctx"]]) => {
        const asked = await ask(w, lower, "2012-06-01", null, ctx);
        const read = await looked<unknown, JudgmentRead, string>(w, readJudgment, { norm: lower.id }, ctx);
        const given = await looked<unknown, JudgmentRead, string>(w, readJudgment, { norm: later.id }, ctx);
        return [
          asked.treatments
            .filter((one) => one.treatment.id === stay)
            .map((one) => [one.treatment.id, one.treatment.detail]),
          read.treatedBy.filter((one) => one.id === stay).map((one) => [one.id, one.detail]),
          given.treats.map((one) => [one.id, one.detail]),
        ];
      };
      const named = [[stay, until]];
      assert.deepEqual(await details(w.ctx.ann), [named, named, named]);
      assert.deepEqual(await details(w.ctx.bo), [named, named, named]);
      const as = async (date: string, ctx: World["ctx"][keyof World["ctx"]]) => {
        const read = await ask(w, lower, date, null, ctx);
        return [read.answer.state, read.answer.why];
      };
      for (const ctx of [w.ctx.ann, w.ctx.bo]) {
        assert.deepEqual(await as("2012-06-01", ctx), ["not_standing", "stayed"]);
        assert.deepEqual(await as("2013-01-01", ctx), ["standing", "affirmed"]);
      }
    },

  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  "a modification makes the portion it changed not stand; asked of the whole, the changed portions are listed": async (
    s,
  ) => {
    const w = await world(s);
    const order = await agencyDecision(w, "2010-05-01");
    await portion(w, order, "3");
    await portion(w, order, "4");
    const petition = await decision(w, "2011-01-01");
    const mod = await treat(w, "modified", order, petition, { decision: { norm: order.id, path: "3" } });
    const asked = await ask(w, order, "2012-01-01", "3");
    assert.deepEqual(
      [asked.path, asked.answer.state, asked.answer.why, asked.answer.by.map((one) => one.id), asked.changed],
      ["3", "not_standing", "modified", [mod], []],
    );
    assert.equal((await ask(w, order, "2010-12-31", "3")).answer.why, "history_unread");
    assert.equal((await ask(w, order, "2012-01-01", "4")).answer.why, "history_unread");
    const whole = await ask(w, order, "2012-01-01");
    assert.deepEqual([whole.answer.why, whole.changed], ["history_unread", ["3" as PortionPath]]);
    assert.deepEqual((await ask(w, order, "2010-12-31")).changed, []);
  },

  "each refusal of the standing read": async (s) => {
    const w = await world(s);
    const lower = await decision(w, "2010-05-01");
    const ordinance = await law(w);
    for (const date of ["x", "2021-02-30", "2021-1-1"])
      refusedWith(await act(w, stillStanding, { decision: lower.id, path: null, date }), "date_malformed", date);
    refusedWith(await act(w, stillStanding, { decision: lower.id, path: null, date: null }), "arguments_malformed");
    refusedWith(
      await act(w, stillStanding, { decision: lower.id, path: "", date: "2020-01-01" }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, stillStanding, { decision: "STD-2026-9999", path: null, date: "2020-01-01" }),
      "norm_unknown",
    );
    refusedWith(
      await act(w, stillStanding, { decision: ordinance.id, path: null, date: "2020-01-01" }),
      "not_a_judgment",
    );
    refusedWith(await act(w, stillStanding, { decision: lower.id, path: "9", date: "2020-01-01" }), "portion_unknown");
    refusedWith(standing(w.judgments, w.ctx.ann, lower.id, null, "2020-13-01"), "date_malformed");
    refusedWith(standing(w.judgments, w.ctx.ann, ordinance.id, null, "2020-01-01"), "not_a_judgment");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "where a reversal that a letter's old file told of went, the decision reads as affirmed again, and whoever sees the letter is told in the answer that something went":
    async (s) => {
      const w = await world(s);
      const [letter, confidence] = [captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const [lower, affirmed] = [await decision(w, "2010-05-01"), await decision(w, "2011-01-01")];
      const own = captured(w);
      const held = { state: "text", text: [page(own, 0), page(letter, 3)] };
      const appeal = await decision(w, "2012-03-01", { held }, own);
      await treat(w, "affirmed", lower, affirmed);
      await treat(w, "reversed", lower, appeal);
      const read = async (ctx = w.ctx.ann) => {
        const { answer, removed } = await ask(w, lower, "2013-01-01", null, ctx);
        return [answer.why, removed.map((one) => one.document)];
      };
      assert.deepEqual(
        [await read(), await read(w.ctx.bo)],
        [
          ["ended", []],
          ["ended", []],
        ],
      );
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      assert.deepEqual(
        [await read(), await read(w.ctx.bo)],
        [
          ["affirmed", [letter]],
          ["affirmed", [letter]],
        ],
      );
    },
});
