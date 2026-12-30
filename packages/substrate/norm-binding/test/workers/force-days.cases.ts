// The days of an act known only to a year on which it is asked whether a norm bound an office: that by the force of the
// norm, of each that takes it in and of each law that imposes it, no answer of the year goes unasked.
import assert from "node:assert/strict";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type Norm, recordKnownThrough, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindingTurnsOn, binds, daysToAsk, recordAdoption, recordImposition, recordOutside } from "../../contract.ts";
import {
  attestedEvent,
  captured,
  entity,
  norm,
  on,
  page,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "It says so.";
const YEAR = { first: "2024-01-01", last: "2024-12-31" };

const textOf = ({ held }: Norm) => (held.state === "text" && held.text[0]) || assert.fail("the norm holds text");

/** A harbour board, and what makes norms that stand on the days given and lets something lead to one for the board. */
async function harbour(s: Parameters<typeof world>[0]) {
  const w = await world(s);
  const board = await entity(w);
  const made = (kind: string, citation: string, start: string, end: string | null, over: object = {}) => {
    const doc = captured(w);
    const period = { start: on(start, page(doc, 0)), end: end === null ? UNSTATED : on(end, page(doc, 0)) };
    return norm(w, { kind, citation, period, ...(kind === "standard" ? { detail: {} } : {}), ...over }, doc);
  };
  return {
    w,
    board,
    made,
    code: (citation: string, end = "2030-12-31") => made("standard", citation, "2010-01-01", end),
    imposes: (law: Norm, code: Norm) =>
      wrote(w, recordImposition, {
        takes: { whole: true },
        ...{ norm: code.id, body: board, by: { norm: law.id, path: null } },
        ...{ cites: textOf(law), reason },
      }),
    outside: (code: Norm) =>
      wrote(w, recordOutside, {
        of: { norm: code.id },
        body: board,
        cites: textOf(code),
        from: null,
        to: null,
        reason,
      }),
    adopts: async (code: Norm, date: string) => {
      const doc = captured(w);
      const vote = await attestedEvent(w, doc, "2024-01-10", "vote", [board]);
      const adopting = { norm: code.id, body: board, act: { event: vote.id }, cites: whole(doc), from: { date } };
      return wrote(w, recordAdoption, { takes: { whole: true }, ...adopting, detail: null, reason });
    },
  };
}

/** The answers on the first day and the last; those on the days asked; and those on every day: each once, in order. */
function answersOf(w: World, { id }: Norm, body: EntityId, { first, last } = YEAR) {
  const told = (days: readonly string[]) => {
    const each = days.map((date) => {
      const read = value(binds(w.bindings, w.ctx.ann, { path: null, norm: id, body, date }));
      return read.answer === "undetermined" ? read.why : read.answer;
    });
    return each.filter((one, n) => each.indexOf(one) === n);
  };
  const turns = value(bindingTurnsOn(w.bindings, w.ctx.ann, id, (one) => one === body, []));
  const every: string[] = [];
  for (let at = Date.parse(first); at <= Date.parse(last); at += 86_400_000)
    every.push(new Date(at).toISOString().slice(0, 10));
  return { ends: told([first, last]), asked: told(daysToAsk({ first, last }, turns)), every: told(every) };
}
const same = (ends: readonly string[], all: readonly string[]) => ({ ends, asked: all, every: all });

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "of a rule that laws impose, a gap between two of them, one that imposes it for a while alone and one not known to have gone on are each asked":
    async (s) => {
      const { w, board, made, code, imposes, outside, adopts } = await harbour(s);
      const [early, late, next] = [
        await made("statute", "Harbour Act s. 4", "2000-01-01", "2024-03-31"),
        await made("statute", "Harbour Act s. 5", "2024-07-01", "2030-12-31"),
        await made("statute", "Harbour Act s. 6", "2024-04-01", "2030-12-31"),
      ];
      const apart = await code("MHS 100");
      await imposes(early, apart);
      await imposes(late, apart);
      assert.deepEqual(
        answersOf(w, apart, board),
        same(["binds"], ["binds", "not_recorded"]),
        "a gap between two laws",
      );
      const quarter = { first: "2024-01-01", last: "2024-03-31" };
      assert.deepEqual(answersOf(w, apart, board, quarter), same(["binds"], ["binds"]), "before the gap");

      const joined = await code("MHS 101");
      await imposes(early, joined);
      await imposes(next, joined);
      assert.deepEqual(answersOf(w, joined, board), same(["binds"], ["binds"]), "one law on the heels of the other");

      const between = await code("MHS 102");
      await outside(between);
      await imposes(await made("statute", "Harbour Act s. 7", "2024-04-01", "2024-06-30"), between);
      const awhile = same(["benchmark"], ["benchmark", "binds"]);
      assert.deepEqual(answersOf(w, between, board), awhile, "a law in between, of an office else outside");

      const open = await made("statute", "Harbour Act s. 8", "2000-01-01", null);
      const source = whole(captured(w));
      await wrote(w, recordKnownThrough, { norm: open.id, through: "2024-03-31", source, reason });
      const untold = await code("MHS 103");
      await imposes(open, untold);
      await adopts(untold, "2024-06-01");
      const unknown = same(["binds"], ["binds", "in_force_undetermined"]);
      assert.deepEqual(
        answersOf(w, untold, board),
        unknown,
        "a law known in force through March, an adoption from June",
      );
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "so is a gap between two bylaws that take the rule in, and an adoption on the last day that the rule stood": async (
    s,
  ) => {
    const { w, board, made, code, outside, adopts } = await harbour(s);
    const taken = await code("MHS 100");
    for (const [citation, start, end] of [
      ["P.E.B.L. § 12", "2020-01-01", "2024-03-31"],
      ["P.E.B.L. § 13", "2024-07-01", "2030-12-31"],
    ] as const) {
      const bylaw = await made("ordinance", citation, start, end, { issuer: { entity: board } });
      const written = await writeRelation(w.layers.standards, w.ctx.ann, {
        kind: roleKinds(w.norms).incorporates as never,
        from: { norm: bylaw.id, path: null },
        to: { norm: taken.id, path: null },
        cites: textOf(bylaw),
        effective: null,
        detail: { edition: "2018" },
        reason: "It takes the other in.",
        proposal: null,
      });
      value(written);
    }
    assert.deepEqual(answersOf(w, taken, board), same(["binds"], ["binds", "not_recorded"]));

    const ended = await code("MHS 101", "2024-06-30");
    await outside(ended);
    await adopts(ended, "2024-06-30");
    assert.deepEqual(answersOf(w, ended, board), same(["benchmark"], ["benchmark", "binds"]));
  },
});
