// The days on which it may turn whether a norm, or a portion of it, was in force: that none is left out, over every day
// of a stretch in which each kind of bound begins or ends; the exact days of a bound known to a band; and that what the
// call may not see gives none.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type InForceAnswer,
  inForce,
  inForceTurns,
  type Norm,
  overridesAt,
  recordKnownThrough,
  roleKinds,
  versionInForce,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  captured,
  event,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  stated,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const period = (doc: string, start: string | null, end: string | null) => ({
  start: start === null ? UNSTATED : on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

/** A date known only to a band. */
const band = (at: string) => ({ value: at, precision: "edtf", zone: "America/Halifax" }) as const;

const days = (w: World, n: Norm, path: string | null = null, ctx = w.ctx.ann) =>
  value(inForceTurns(w.norms, ctx, { norm: n.id, path: path as never })).days;

/** Displaces the target's portion by the first portion of a policy, until the event given or the policy's revision. */
const displaced = async (w: World, target: Norm, path: string, by: Norm, until: string | null) =>
  value(
    await writeOverride(w.layers.policies, w.ctx.ann, {
      by: { norm: by.id, path: "1" as never },
      target: { norm: target.id, path: path as never },
      until: until === null ? { revision: true } : { event: until as never },
      cites: by.held.state === "text" ? (by.held.text[0] as never) : assert.fail("the policy holds text"),
      reason: "The order displaces it for a while.",
    }),
  );

export const Cases = casesObject({
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "no answer turns on a day that is not told, over every day of fourteen months": async (s) => {
    const w = await world(s);
    const [doc, orders] = [captured(w), captured(w)];
    // A portion repealed alone in a November, displaced by one order until an event and by another until its revision,
    // and a second version that starts in a December.
    const first = await norm(w, { period: period(doc, "2024-01-10", "2026-12-31") }, doc);
    await portion(w, first, "2");
    const december = { stated: true, date: band("2024-12"), cites: page(doc, 0) };
    const second = await norm(w, { period: { start: december, end: UNSTATED } }, doc);
    const order = async (citation: string, start: string) => {
      const n = await norm(w, { kind: "policy", citation, period: period(orders, start, "2030-12-31") }, orders);
      await portion(w, n, "1");
      return n;
    };
    const ends = await event(w, "2024-06-15");
    await displaced(w, first, "2", await order("HSO 5/21", "2024-03-05"), ends.id);
    await displaced(w, first, "2", await order("HSO 4/21", "2024-05-01"), null);
    await order("HSO 4/21", "2024-08-20");
    const november = await event(w, band("2024-11") as never);
    value(
      await writeRelation(w.layers.law, w.ctx.ann, {
        kind: roleKinds(w.norms).repeals as never,
        from: { norm: second.id, path: null },
        to: { norm: first.id, path: "2" as never },
        cites: whole(doc),
        effective: { event: november.id },
        detail: null,
        reason: "Paragraph 2 was repealed in November.",
        proposal: null,
      }),
    );
    // A version with no stated end, known in force through two days.
    const open = await norm(w, { citation: "Harbour notice 2", period: period(doc, "2023-01-01", null) }, doc);
    const source = whole(captured(w));
    for (const through of ["2024-04-30", "2024-07-31"])
      await wrote(w, recordKnownThrough, { norm: open.id, through, source, reason: "Checked that day." });
    // A codifier's copy, and a later version that rests on two captures.
    const copy = { declared: "codifier", saysOfItself: [], currentThrough: { date: "2024-05-31", cites: whole(doc) } };
    const codified = await norm(
      w,
      { citation: "P.E.B.L. § 13", copy, period: period(doc, "2020-01-01", "2030-12-31") },
      doc,
    );
    const captures = [Date.UTC(2024, 7, 5, 15), Date.UTC(2024, 9, 7, 15)].map((receivedAt) =>
      whole(captured(w, { receivedAt })),
    );
    const recaptured = await norm(w, { citation: "P.E.B.L. § 13", basis: { captures } }, doc);

    const ctx = w.ctx.ann;
    const answersOn = (n: Norm, path: string | null, date: string) =>
      JSON.stringify([
        inForce(w.norms, ctx, { norm: n.id, path: path as never, date }),
        versionInForce(w.norms, ctx, { norm: n.id, date }),
        path === null ? null : overridesAt(w.norms, ctx, { norm: n.id, path: path as never, date }),
      ]);
    for (const [n, path, turned] of [
      [
        first,
        "2",
        [
          "2024-01-10",
          "2024-03-05",
          "2024-05-01",
          "2024-06-15",
          "2024-08-20",
          "2024-11-01",
          "2024-11-30",
          "2024-12-01",
        ],
      ],
      [second, null, ["2024-01-10", "2024-12-01", "2024-12-31"]],
      [open, null, ["2024-05-01", "2024-08-01"]],
      [codified, null, ["2024-06-01", "2024-08-06"]],
      [recaptured, null, ["2024-08-06", "2024-10-07"]],
    ] as const) {
      const found: string[] = [];
      let before = answersOn(n, path, "2024-01-01");
      for (let at = Date.UTC(2024, 0, 2); at <= Date.UTC(2025, 1, 28); at += 86_400_000) {
        const day = new Date(at).toISOString().slice(0, 10);
        const now = answersOn(n, path, day);
        if (now !== before) found.push(day);
        before = now;
        if (day.endsWith("-01")) await new Promise((resolve) => setTimeout(resolve, 0));
      }
      assert.deepEqual(found, turned, `${n.citation} ${path}: the days on which the answers turn`);
      const told = days(w, n, path);
      assert.deepEqual(
        found.filter((day) => !told.includes(day)),
        [],
        `${n.citation} ${path}: each is told`,
      );
    }
    assert.deepEqual(
      days(w, open),
      ["2023-01-01", "2023-01-02", "2024-05-01", "2024-08-01"],
      "the day it starts, told apart from those after it, and both known-through records, in order",
    );
  },

  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a band gives both its ends, a side left open, an event put off and the day after the last calendar day none": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const dated = (at: string) => ({ stated: true, date: band(at), cites: page(doc, 0) });
    const years = await norm(w, { citation: "Harbour notice 3", period: { start: dated("2024"), end: dated("2025") } });
    assert.deepEqual(days(w, years), ["2024-01-01", "2024-12-31", "2025-01-02", "2026-01-01"]);
    const start = on("2020-01-01", page(doc, 0));
    const by = { start, end: dated("../2026-06-30") };
    assert.deepEqual(days(w, await norm(w, { citation: "Harbour notice 4", period: by }, doc)), [
      "2020-01-01",
      "2026-07-01",
    ]);
    const meeting = await event(w, "2024-05-01");
    const until = { start, end: { stated: true, event: meeting.id } };
    const ended = await norm(w, { citation: "Harbour notice 5", period: until }, doc);
    assert.deepEqual(days(w, ended), ["2020-01-01", "2024-05-02"]);
    await stated(w, meeting.id, "postponed");
    assert.deepEqual(days(w, ended), ["2020-01-01"]);
    const last = await norm(w, { citation: "Harbour notice 6", period: period(doc, "2020-01-01", "9999-12-31") }, doc);
    assert.deepEqual(days(w, last), ["2020-01-01"]);
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an override by a policy the call may not see gives it no day, and a norm or portion unknown to it is refused":
    async (s) => {
      const w = await world(s);
      const [doc, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const target = await norm(
        w,
        { citation: "Harbour notice 7", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      await portion(w, target, "2");
      const policy = await norm(
        w,
        {
          kind: "policy",
          citation: "HSO 6/21",
          restrictedTo: [PROJECT_A],
          period: period(hidden, "2024-04-01", "2024-06-30"),
        },
        hidden,
      );
      await portion(w, policy, "1");
      const ends = await event(w, "2029-01-01");
      await displaced(w, target, "2", policy, ends.id);
      const own = ["2020-01-01", "2031-01-01"];
      assert.deepEqual(days(w, target, "2"), ["2020-01-01", "2024-04-01", "2024-07-01", "2029-01-01", "2031-01-01"]);
      assert.deepEqual(days(w, target, "2", w.ctx.bo), own);
      assert.deepEqual(days(w, target), own, "an override is a portion's");
      const ask = (n: Norm, path: string | null) =>
        inForceTurns(w.norms, w.ctx.bo, { norm: n.id, path: path as never });
      refusedWith(ask(policy, null), "norm_unknown");
      refusedWith(ask(target, "9"), "portion_unknown");
      const on = inForce(w.norms, w.ctx.bo, { norm: target.id, path: "2" as never, date: "2024-05-01" });
      assert.equal((value(on) satisfies InForceAnswer).answer, "in_force");
    },
});
