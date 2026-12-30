// Whether a source was in force over days of which any may have set a duty off: asked on each on which its answer may
// turn, so that nothing between the first and the last is passed over; and the last day of one whose versions were
// recorded in another order than they stood.
import assert from "node:assert/strict";
import { type Norm, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindingReader, normEnded, type Occurrence, occurrencesOf, standsOn } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  looked,
  norm,
  page,
  portion,
  value,
  type World,
  world,
  ZONE,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";
/** A due date that is the day of what sets it off. */
const OWN_DAY = { basis: "window", date: null };
const MARCH = { earliest: "2026-03-01", latest: "2026-03-31" };
const band = (of: string) => ({ value: of, precision: "edtf", zone: ZONE }) as const;

/** A norm in force from one day through another, as a document of its own states it, with a portion 2. */
async function law(w: World, citation: string, from: string, to: string, more = {}): Promise<Norm> {
  const doc = captured(w);
  const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
  const over = { citation, held: { state: "text", text: [page(doc)] }, ...more };
  const held = await norm(w, { ...over, period: { start: stated(from), end: stated(to) } });
  await portion(w, held, "2");
  return held;
}
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** Displaces the norm's portion 2, from now until a vote that is far off, by an order of the office in force for the days
 *  given, which binds that office. */
async function displaced(
  w: World,
  target: Norm,
  office: string,
  [citation, from, to]: readonly [string, string, string],
) {
  const order = await law(w, citation, from, to, { kind: "policy", issuer: { entity: office } });
  const vote = await event(w, "vote", "2030-01-01");
  value(
    await writeOverride(w.policies, w.ctx.ann, {
      by: { norm: order.id, path: textPath(order) },
      target: { norm: target.id, path: textPath(target) },
      until: { event: vote.id },
      cites: textOf(order),
      reason: "It displaces the notice for a while.",
    }),
  );
  return order;
}
/** The path of the portion that every norm here has. */
const textPath = (_: Norm) => "2" as Parameters<typeof writeOverride>[2]["by"]["path"];

/** The one occurrence, if any, that a meeting on the days given sets off under the norm, or its portion 2. */
async function setOff(w: World, source: Norm, path: "2" | null, days: string, office: string | null = null) {
  const clerk = office ?? (await entity(w));
  const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
  const of = { kind: "norm", norm: source.id, path };
  const id = await declared(w, fields(clerk, source, { source: of, trigger, due: OWN_DAY }));
  await event(w, "meeting", band(days), [clerk]);
  const read = await looked(w, occurrencesOf, { obligation: id, asOf: NOW, from: "2023-01-01", to: "2027-06-01" });
  return { id, one: read.occurrences[0] };
}
const saidOf = (one: Occurrence | undefined) => {
  const { sourceInForce } = one?.derivation ?? assert.fail("it stands");
  return "answer" in sourceInForce ? sourceInForce.answer : assert.fail("a norm is asked");
};

export const Cases = casesObject({
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "of a month, a source was in force only where it was on each of its days, and what it answers between its ends is told with what that rests on":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      // In force at both ends, with a second version that covers a week between.
      const first = await law(w, "P.E.B.L. § 201", "2020-01-01", "2030-12-31");
      const week = await law(w, "P.E.B.L. § 201", "2026-03-10", "2026-03-16");
      const twice = await setOff(w, first, null, "2026-03");
      assert.equal(twice.one?.state, "overdue");
      const { answer, reason } = saidOf(twice.one);
      assert.equal(answer, "undetermined");
      assert.deepEqual("versionsCover" in reason && [...reason.versionsCover].sort(), [first.id, week.id].sort());
      const { on } = standsOn(w.obligations, w.ctx.ann, {
        obligation: twice.id,
        days: MARCH,
        occurrence: twice.one ?? null,
      });
      for (const one of [first.id, week.id, textOf(week).document])
        assert.ok(
          on.some((id) => id === one),
          one,
        );

      // Its portion displaced for that week.
      const moved = await law(w, "P.E.B.L. § 202", "2020-01-01", "2030-12-31");
      const mover = await entity(w);
      await displaced(w, moved, mover, ["HSO 7/26", "2026-03-10", "2026-03-16"]);
      const apart = await setOff(w, moved, "2", "2026-03", mover);
      assert.deepEqual([apart.one?.state, saidOf(apart.one).answer], ["overdue", "undetermined"]);

      // In force on neither end, and in force between: it isn't dropped.
      const brief = await setOff(w, await law(w, "P.E.B.L. § 203", "2026-03-10", "2026-03-16"), null, "2026-03");
      assert.deepEqual([brief.one?.state, saidOf(brief.one).answer], ["overdue", "undetermined"]);

      // Two years, in force throughout.
      const long = await setOff(w, await law(w, "P.E.B.L. § 204", "2020-01-01", "2030-12-31"), "2", "2024/2025");
      assert.equal(saidOf(long.one).answer, "in_force");
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a source displaced on the first days of a month and repealed for the rest sets off nothing, and that rests on both":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const target = await law(w, "P.E.B.L. § 205", "2020-01-01", "2030-12-31");
      const office = await entity(w);
      const order = await displaced(w, target, office, ["HSO 8/26", "2026-02-01", "2026-03-10"]);
      const repeal = await law(w, "By-law 12", "2020-01-01", "2030-12-31");
      value(
        await writeRelation(w.laws, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals ?? assert.fail("the laws have a repeal"),
          from: { norm: repeal.id, path: null },
          to: { norm: target.id, path: textPath(target) },
          cites: textOf(repeal),
          effective: { date: "2026-03-11" },
          detail: null,
          reason: "As the by-law says.",
          proposal: null,
        }),
      );
      const { id, one } = await setOff(w, target, "2", "2026-03", office);
      assert.equal(one, undefined);
      const { on } = standsOn(w.obligations, w.ctx.ann, { obligation: id, days: MARCH, occurrence: null });
      for (const text of [order, repeal].map((by) => textOf(by).document)) assert.ok(on.some((id) => id === text));
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "the last day of a source is told though the version that stood last was recorded first, and stood for days alone":
    async (s) => {
      const w = await world(s);
      const last = await law(w, "P.E.B.L. § 206", "2024-03-01", "2024-03-20");
      await law(w, "P.E.B.L. § 206", "2015-01-01", "2020-12-31");
      const ended = normEnded(w.obligations, w.ctx.ann, last.id, "2026-04-20", "2026-06-01");
      assert.deepEqual(ended, { lastDay: "2024-03-20", exact: true });
    },

  // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
  "a duty is among those that bind a person in a month where its law began within it, and in none before": async (
    s,
  ) => {
    const w = await world(s);
    const filer = await entity(w, "person", "A Filer");
    const begun = await law(w, "P.E.B.L. § 207", "2026-03-15", "2030-12-31");
    const owedTo = await declared(w, fields(await entity(w), begun, { obligee: filer }));
    const read = (month: string) => value(bindingReader(w.obligations)(w.ctx.ann, filer, band(month)));
    assert.deepEqual(read("2026-03"), [{ obligation: owedTo, as: "obligee" }]);
    assert.deepEqual(read("2026-02"), []);
  },
});
