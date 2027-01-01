// Whether a version, or a portion of it, had ended by a day: for certain by a repeal or its stated last day; not known
// from each sign of an end on that doesn't settle it; and not merely because nothing states an end.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  inForceTurns,
  type Norm,
  overridesAt,
  roleKinds,
  type TemporalRole,
  versionInForce,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  captured,
  event,
  norm,
  on,
  page,
  portion,
  refusedWith,
  stated,
  UNSTATED,
  value,
  type World,
  world,
} from "./support.ts";

type Path = NonNullable<Parameters<typeof overridesAt>[2]["path"]>;
type Of = string | null | "rule";
const reason = "The later law says so.";

/** A norm with its first and last day as stated, `null` where that isn't, and the portions given. */
async function held(
  w: World,
  citation: string,
  [start, end]: readonly [string | null, string | null],
  over: Readonly<Record<string, unknown>> = {},
  paths: readonly string[] = [],
) {
  const doc = captured(w);
  const bound = (day: string | null) => (day === null ? UNSTATED : on(day, page(doc, 0)));
  const n = await norm(w, { citation, period: { start: bound(start), end: bound(end) }, ...over }, doc);
  for (const one of paths) await portion(w, n, one);
  return n;
}
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

const done = async (
  w: World,
  by: Norm,
  role: TemporalRole,
  to: Norm,
  effective: Parameters<typeof writeRelation>[2]["effective"],
  at: string | null = null,
) =>
  value(
    await writeRelation(w.layers.law, w.ctx.ann, {
      kind: roleKinds(w.norms)[role] ?? assert.fail("the laws have the role"),
      from: { norm: by.id, path: null },
      to: { norm: to.id, path: at as Path | null },
      cites: textOf(by),
      ...{ effective, detail: null, reason, proposal: null },
    }),
  );

const asked = (n: Norm, of: Of) => ({
  ...{ norm: n.id, path: of === "rule" ? null : (of as Path | null), asRule: of === "rule" },
});
const ended = (w: World, n: Norm, date: string, of: Of = null) =>
  value(versionInForce(w.norms, w.ctx.ann, { ...asked(n, of), date })).ended;
/** What is answered on each of the days. */
const over = (w: World, n: Norm, dates: readonly string[]) => dates.map((date) => ended(w, n, date));

const [YES, OPEN, NO] = ["yes", "not_known", "no"] as const;

export const Cases = casesObject({
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a repeal and a stated last day end a law; an amendment, a move, a move beside a repeal, and an end that may have come leave it not known; and that none is stated is no sign":
    async (s) => {
      const w = await world(s);
      const by = await held(w, "Harbour notice 1", ["2025-03-01", "2030-12-31"]);
      let count = 1;
      const law = (end: string | null = null) => {
        count += 1;
        return held(w, `Harbour notice ${count}`, ["2010-01-01", end]);
      };
      assert.equal(ended(w, await law(), "2029-01-01"), NO, "nothing states an end");
      assert.deepEqual(over(w, await law("2025-06-30"), ["2025-06-30", "2025-07-01"]), [NO, YES], "its last day");

      const DAY = { date: "2025-06-01" };
      const around = ["2025-05-31", "2025-06-01", "2029-01-01"];
      for (const [roles, after] of [
        [["repeals"], YES],
        [["amends"], OPEN],
        [["renumbers"], OPEN],
        [["repeals", "recodifies"], OPEN],
      ] as const) {
        const acted = await law();
        for (const role of roles) await done(w, by, role, acted, DAY);
        assert.deepEqual(over(w, acted, around), [NO, after, after], roles.join(" and "));
      }

      const month = await event(w, { value: "2025-06", precision: "edtf", zone: "America/Halifax" });
      const sometime = await law();
      await done(w, by, "repeals", sometime, { event: month.id });
      const june = ["2025-05-31", "2025-06-01", "2025-06-29", "2025-06-30"];
      assert.deepEqual(over(w, sometime, june), [NO, OPEN, OPEN, YES], "a repeal in a month");

      const meeting = await event(w, "2025-06-01");
      const putOff = await law();
      await done(w, by, "repeals", putOff, { event: meeting.id });
      await stated(w, meeting.id, "postponed");
      assert.deepEqual(over(w, putOff, ["2025-02-28", "2025-03-01"]), [NO, OPEN], "a repeal at an event put off");
      const { days } = value(inForceTurns(w.norms, w.ctx.ann, { norm: putOff.id, path: null }));
      assert.deepEqual(days, ["2010-01-01", "2010-01-02", "2025-03-01"]);
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  "a later version leaves it not known whether the one before had ended, but for a repeal; an earlier one doesn't; and a correction speaks for the one it corrects":
    async (s) => {
      const w = await world(s);
      const [first, second] = [
        await held(w, "P.E.B.L. § 21", ["2010-01-01", "2019-12-31"]),
        await held(w, "P.E.B.L. § 21", ["2020-01-01", null]),
      ];
      assert.deepEqual(over(w, first, ["2019-12-31", "2020-01-01"]), [NO, OPEN], "ended as the next began");
      assert.equal(ended(w, second, "2024-01-01"), NO, "the one before is none of its");

      const gone = await held(w, "P.E.B.L. § 22", ["2010-01-01", null]);
      await held(w, "P.E.B.L. § 22", ["2020-01-01", null]);
      await done(w, second, "repeals", gone, { date: "2020-01-01" });
      assert.deepEqual(over(w, gone, ["2019-12-31", "2020-01-01"]), [NO, YES], "repealed as the next began");

      const wrong = await held(w, "P.E.B.L. § 23", ["2020-01-01", null]);
      const mended = await held(w, "P.E.B.L. § 23", ["2020-01-01", "2024-12-31"], { supersedes: wrong.id });
      const days = ["2023-12-31", "2024-01-01", "2024-12-31", "2025-01-01"];
      assert.deepEqual(over(w, wrong, days), [NO, NO, NO, OPEN], "the two differ");
      assert.deepEqual(over(w, mended, days), [NO, NO, NO, YES], "the wrong one is no doubt of its correction");
      const again = await held(w, "P.E.B.L. § 23", ["2020-01-01", "2023-12-31"], { supersedes: mended.id });
      assert.deepEqual(over(w, wrong, days), [NO, OPEN, OPEN, OPEN]);
      assert.deepEqual(over(w, mended, days), [NO, OPEN, OPEN, YES]);
      assert.deepEqual(over(w, again, days), [NO, YES, YES, YES]);

      const undated = await held(w, "P.E.B.L. § 24", [null, null]);
      assert.equal(ended(w, undated, "2024-01-01"), NO);
      await held(w, "P.E.B.L. § 24", [null, null]);
      assert.equal(ended(w, undated, "2024-01-01"), OPEN, "either may be the later");
    },

  // canon:xhmky6 — Portion, of an instrument
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "a portion had ended by its own repeal and by that of what holds it, and not by that of another; what was done to a part, or displaces it, leaves it not known; and each such day is told":
    async (s) => {
      const w = await world(s);
      const by = await held(w, "Harbour notice 1", ["2020-01-01", "2030-12-31"]);
      const law = await held(w, "Harbour notice 2", ["2010-01-01", null], {}, ["5", "5(a)", "5(b)", "6"]);
      await done(w, by, "repeals", law, { date: "2025-03-01" }, "5(a)");
      await done(w, by, "repeals", law, { date: "2025-06-01" }, "5");
      const order = await held(w, "HSO 4/21", ["2025-07-01", "2030-12-31"], { kind: "policy" }, ["1"]);
      value(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          by: { norm: order.id, path: "1" as Path },
          target: { norm: law.id, path: "6" as Path },
          until: { event: (await event(w, "2025-09-01")).id },
          ...{ cites: textOf(order), reason },
        }),
      );
      for (const [of, turned, last] of [
        ["5(a)", ["2025-03-01"], YES],
        ["5(b)", ["2025-06-01"], YES],
        ["5", ["2025-03-01", "2025-06-01"], YES],
        ["6", ["2025-07-01", "2025-09-01"], NO],
        ["rule", ["2025-03-01"], OPEN],
        [null, [], NO],
      ] as const) {
        const found: string[] = [];
        let before = ended(w, law, "2025-01-01", of);
        assert.equal(before, NO, String(of));
        for (let at = Date.UTC(2025, 0, 2); at <= Date.UTC(2025, 11, 31); at += 86_400_000) {
          const day = new Date(at).toISOString().slice(0, 10);
          const now = ended(w, law, day, of);
          if (now !== before) found.push(day);
          before = now;
        }
        assert.deepEqual([found, before], [turned, last], String(of));
        const { days } = value(inForceTurns(w.norms, w.ctx.ann, asked(law, of)));
        assert.deepEqual(
          found.filter((day) => !days.includes(day)),
          [],
          `${of}: each is told`,
        );
      }
      const unheld = versionInForce(w.norms, w.ctx.ann, { ...asked(law, "7"), date: "2025-01-01" });
      refusedWith(unheld, "portion_unknown");
    },
});
