// What was done to one portion of a law, asked of another, or of the whole that an act is judged by: a portion within one
// that was repealed is repealed, one beside it stands, and where the record doesn't tell it is undetermined, never firm.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  inForce,
  inForceTurns,
  type Norm,
  overridesAt,
  recordKnownThrough,
  roleKinds,
  type TemporalRole,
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
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

type Path = Parameters<typeof overridesAt>[2]["path"];
const path = (of: string) => of as NonNullable<Path>;

/** A law, or a policy, from 2020 on, with the portions given; its end is stated where one is given. */
async function held(w: World, citation: string, paths: readonly string[], end: string | null, kind = "ordinance") {
  const doc = captured(w);
  const until = end === null ? UNSTATED : on(end, page(doc, 0));
  const n = await norm(w, { citation, kind, period: { start: on("2020-01-01", page(doc, 0)), end: until } }, doc);
  for (const one of paths) await portion(w, n, one);
  return n;
}
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** Does something to a law, or a portion of it, from a day on, by another; and answers the id of the relation. */
const done = async (w: World, by: Norm, role: TemporalRole, to: Norm, at: string | null, date: string) =>
  value(
    await writeRelation(w.layers.law, w.ctx.ann, {
      kind: roleKinds(w.norms)[role] ?? assert.fail("the laws have the role"),
      from: { norm: by.id, path: null },
      to: { norm: to.id, path: at === null ? null : path(at) },
      cites: textOf(by),
      effective: { date },
      detail: null,
      reason: "The later law says so.",
      proposal: null,
    }),
  ).id;

/** What the law answers of a portion, of the whole, or of the whole that something is judged by. */
const asked = (w: World, n: Norm, of: string | null | "rule", date: string, without?: () => boolean) => {
  const { answer, reason, version } = value(
    inForce(w.norms, w.ctx.ann, {
      ...{ norm: n.id, path: of === null || of === "rule" ? null : path(of), date, asRule: of === "rule" },
      ...(without === undefined ? {} : { without }),
    }),
  );
  return { answer, reason, version };
};
const days = (w: World, n: Norm, of: string | null | "rule") =>
  value(
    inForceTurns(w.norms, w.ctx.ann, {
      ...{ norm: n.id, path: of === null || of === "rule" ? null : path(of), asRule: of === "rule" },
    }),
  ).days;
const changedBy = (partChanged: string) => ({ answer: "undetermined", reason: { partChanged }, version: null });

export const Cases = casesObject({
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a repeal of 5 ends 5(a) and gives its day, and leaves 5.1; an amendment of 6 leaves 6(a) unsure; and what is done to 7(a) leaves 7 and the whole unsure, and 7(b) as it was":
    async (s) => {
      const w = await world(s);
      const by = await held(w, "By-law 1", [], "2030-12-31");
      const paths = ["5", "5(a)", "5.1", "6", "6(a)", "7", "7(a)", "7(a)(1)", "7(b)"];
      const law = await held(w, "Harbour notice 1", paths, "2030-12-31");
      const repeal = await done(w, by, "repeals", law, "5", "2024-01-01");
      const amended = await done(w, by, "amends", law, "6", "2024-06-01");
      const within = await done(w, by, "repeals", law, "7(a)", "2024-03-01");
      const answers = (of: string | null, date: string) => asked(w, law, of, date).answer;

      assert.equal(answers("5(a)", "2023-12-31"), "in_force");
      const ended = { answer: "not_in_force", reason: { excludedBy: "end", boundBy: repeal }, version: null };
      for (const of of ["5", "5(a)"]) assert.deepEqual(asked(w, law, of, "2024-01-01"), ended, of);
      assert.equal(answers("5.1", "2029-01-01"), "in_force");
      assert.deepEqual(days(w, law, "5(a)"), ["2020-01-01", "2024-01-01", "2031-01-01"]);
      assert.deepEqual(days(w, law, "5.1"), ["2020-01-01", "2031-01-01"]);

      assert.equal(answers("6(a)", "2024-05-31"), "in_force");
      assert.deepEqual(asked(w, law, "6(a)", "2024-06-01"), changedBy(amended));
      assert.equal(answers("6", "2024-06-01"), "not_in_force");

      assert.equal(answers("7", "2024-02-29"), "in_force");
      assert.deepEqual(asked(w, law, "7", "2024-03-01"), changedBy(within));
      assert.equal(answers("7(a)(1)", "2024-03-01"), "not_in_force");
      assert.equal(answers("7(b)", "2029-01-01"), "in_force");

      assert.equal(answers(null, "2029-01-01"), "in_force", "whether the law is in force is not unsettled by it");
      assert.equal(answers("rule", "2023-12-31"), "in_force");
      assert.deepEqual(asked(w, law, "rule", "2024-01-01"), changedBy(repeal));
      assert.deepEqual(days(w, law, null), ["2020-01-01", "2031-01-01"]);
      const all = ["2020-01-01", "2024-01-01", "2024-03-01", "2024-06-01", "2031-01-01"];
      assert.deepEqual(days(w, law, "rule"), all);
    },

  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a change of a part makes nothing known of the days before it, and a move of a part takes the firmness from an end that may come with it, or that comes to a section it had left":
    async (s) => {
      const w = await world(s);
      const by = await held(w, "By-law 2", [], "2030-12-31");
      const open = await held(w, "Harbour notice 2", ["5", "5(a)"], null);
      const part = await done(w, by, "repeals", open, "5(a)", "2024-01-01");
      assert.deepEqual(asked(w, open, "5", "2023-06-01").reason, { boundNotStated: "end" });
      const known = { norm: open.id, through: "2025-01-01", source: whole(captured(w)), reason: "Checked that day." };
      await wrote(w, recordKnownThrough, known);
      assert.equal(asked(w, open, "5", "2023-06-01").answer, "in_force");
      assert.deepEqual(asked(w, open, "5", "2024-06-01"), changedBy(part));

      const law = await held(w, "Harbour notice 3", ["9", "9(a)", "9(b)"], "2030-12-31");
      await done(w, by, "repeals", law, "9", "2025-01-01");
      assert.equal(asked(w, law, "9", "2025-01-01").answer, "not_in_force");
      const move = await done(w, by, "renumbers", law, "9(a)", "2025-01-01");
      assert.deepEqual(asked(w, law, "9", "2025-01-01"), changedBy(move));
      assert.deepEqual(asked(w, law, "9(a)", "2025-01-01").reason, { movedBy: move });
      assert.equal(asked(w, law, "9(b)", "2025-01-01").answer, "not_in_force");

      const left = await held(w, "Harbour notice 5", ["8", "8(a)", "8(a)(1)", "8(b)"], "2030-12-31");
      const before = await done(w, by, "renumbers", left, "8(a)", "2023-01-01");
      await done(w, by, "repeals", left, "8", "2025-01-01");
      for (const of of ["8(a)", "8(a)(1)"])
        assert.deepEqual(asked(w, left, of, "2026-01-01").reason, { movedBy: before }, `${of} had left 8`);
      for (const of of ["8", "8(b)"]) assert.equal(asked(w, left, of, "2026-01-01").answer, "not_in_force", of);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an override of 3 displaces 3(a), one of 4(b) leaves 4 and the whole unsure, one that counts as none does nothing, and one by 1(a) ends with 1":
    async (s) => {
      const w = await world(s);
      const by = await held(w, "By-law 4", [], "2030-12-31");
      const law = await held(w, "Harbour notice 4", ["3", "3(a)", "4", "4(b)", "4(c)"], "2030-12-31");
      const order = await held(w, "HSO 4/21", ["1", "1(a)"], "2030-12-31", "policy");
      const until = { event: (await event(w, "2029-01-01")).id };
      for (const target of ["3", "4(b)"])
        value(
          await writeOverride(w.layers.policies, w.ctx.ann, {
            ...{ by: { norm: order.id, path: path("1(a)") }, target: { norm: law.id, path: path(target) }, until },
            ...{ cites: textOf(order), reason: "The order displaces it for a while." },
          }),
        );
      const reason = { overriddenBy: { norm: order.id, path: "1(a)" } };
      const DAY = "2024-05-01";
      assert.deepEqual(asked(w, law, "3(a)", DAY), { answer: "overridden", reason, version: law.id });
      const unsure = { answer: "undetermined", reason, version: null };
      for (const of of ["4", "rule"]) assert.deepEqual(asked(w, law, of, DAY), unsure, of);
      for (const of of [null, "4(c)"]) assert.equal(asked(w, law, of, DAY).answer, "in_force");
      const own = (of: Path) =>
        value(overridesAt(w.norms, w.ctx.ann, { norm: law.id, path: of, date: DAY })).map((one) => one.own);
      assert.deepEqual([own(path("3(a)")), own(path("4")), own(path("4(c)"))], [["in_force"], ["undetermined"], []]);
      assert.deepEqual(own(null), ["undetermined", "undetermined"]);
      for (const of of ["3(a)", "4", "rule"]) assert.equal(asked(w, law, of, DAY, () => true).answer, "in_force", of);

      await done(w, by, "repeals", order, "1", "2025-01-01");
      assert.equal(asked(w, law, "3(a)", "2024-12-31").answer, "overridden");
      assert.equal(asked(w, law, "3(a)", "2025-01-01").answer, "in_force");
      assert.ok(days(w, law, "3(a)").includes("2025-01-01"));
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  "a later text recorded as amending the earlier one, whole, settles what a change of a part left unsure": async (
    s,
  ) => {
    const w = await world(s);
    const by = await held(w, "By-law 5", [], "2030-12-31");
    const old = await held(w, "P.E.B.L. § 21", ["7", "7(a)"], "2030-12-31");
    const part = await done(w, by, "amends", old, "7(a)", "2024-03-01");
    assert.deepEqual(asked(w, old, "7", "2024-05-01"), changedBy(part));
    const doc = captured(w);
    const period = { start: on("2024-03-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
    const text = await norm(w, { citation: "P.E.B.L. § 21", period }, doc);
    await portion(w, text, "7");
    await done(w, text, "amends", old, null, "2024-03-01");
    const { answer, version } = asked(w, old, "7", "2024-05-01");
    assert.deepEqual([answer, version], ["in_force", text.id]);
  },
});
