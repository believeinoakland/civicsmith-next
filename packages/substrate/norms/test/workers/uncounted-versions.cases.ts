// What counts for nothing for whoever asks (`uncounted`): a later version, a correction and an override are as not
// recorded, and whether an override by such a norm holds isn't known; what alone gives the day of one that counts leaves it open on any day; and which versions stand beside a norm.
import assert from "node:assert/strict";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  inForce,
  type Norm,
  type VersionInForce,
  versionInForce,
  versionsBeside,
  writeOverride,
} from "../../contract.ts";
import {
  captured,
  declaration,
  event,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

type Path = NonNullable<Parameters<typeof versionInForce>[2]["path"]>;
const [NO, OPEN, YES] = ["no", "not_known", "yes"] as const;
const DAY = "2024-01-01";

/** A norm with its first and last day as stated, `null` where that isn't; its first day by a document of its own, where
 *  one is given. */
async function held(
  w: World,
  citation: string,
  [start, end]: readonly [string | null, string | null],
  over: Readonly<Record<string, unknown>> = {},
  startsBy: string | null = null,
) {
  const doc = captured(w);
  const bound = (day: string | null, by: string) => (day === null ? UNSTATED : on(day, page(by, 0)));
  return norm(w, { citation, period: { start: bound(start, startsBy ?? doc), end: bound(end, doc) }, ...over }, doc);
}
const alone = (
  w: World,
  { id }: Norm,
  uncounted: readonly string[] = [],
  date = DAY,
  path: string | null = null,
): VersionInForce =>
  value(
    versionInForce(w.norms, w.ctx.ann, { norm: id, path: path as Path | null, date, uncounted: new Set(uncounted) }),
  );
const ended = (...of: Parameters<typeof alone>) => alone(...of).ended;
/** From 2010 to 2030. */
const LONG = ["2010-01-01", "2030-12-31"] as const;

export const Cases = casesObject({
  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
  // canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
  "a later version that counts for nothing is as not recorded, and takes no entry's place": async (s) => {
    const w = await world(s);
    const law = await held(w, "P.E.B.L. § 31", LONG);
    const next = await held(w, "P.E.B.L. § 31", ["2020-01-01", "2030-12-31"]);
    assert.deepEqual([ended(w, law), ended(w, law, [next.id])], [OPEN, NO]);
    const both = (uncounted: readonly string[]) =>
      value(inForce(w.norms, w.ctx.ann, { norm: law.id, path: null, date: DAY, uncounted: new Set(uncounted) }));
    assert.deepEqual([both([]).answer, both([next.id]).version], ["undetermined", law.id]);

    const doc = captured(w);
    const said = captured(w);
    const currentThrough = { date: "2025-06-30", cites: whole(said) };
    const copy = await norm(
      w,
      {
        citation: "P.E.B.L. § 32",
        copy: { declared: "codifier", saysOfItself: [], currentThrough },
        period: { start: on(LONG[0], page(doc, 0)), end: on(LONG[1], page(doc, 0)) },
      },
      doc,
    );
    const dayAlone = captured(w);
    const later = await held(w, "P.E.B.L. § 32", ["2026-01-01", null], {}, dayAlone);
    const past = (uncounted: readonly string[]) => alone(w, copy, uncounted, "2025-07-01").answer;
    assert.equal(past([]).answer, "in_force");
    for (const one of [later.id, dayAlone])
      assert.deepEqual(past([one]).reason, { pastCurrentThrough: "2025-06-30" }, one);
    assert.equal(past([later.id, said]).answer, "in_force", "nor does what alone gives the copy's date");

    const third = await held(w, "P.E.B.L. § 33", LONG);
    const entry = { citation: "P.E.B.L. § 33", held: { state: "cited", citedBy: whole(doc) } };
    const cited = await wrote(w, declareNorm, declaration([], entry));
    const found = await held(w, "P.E.B.L. § 33", ["2025-01-01", null], { supersedes: cited.id });
    assert.deepEqual([ended(w, third), ended(w, third, [found.id])], [NO, OPEN], "the entry may be a later version");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "a version that counts, and whose day counts for nothing, may have begun on any day": async (s) => {
    const w = await world(s);
    const [vote, paper] = [await event(w, "2026-06-01", "vote"), captured(w)];
    const start = { stated: true, event: vote.id };
    const byVote = { period: { start, end: UNSTATED }, basis: null };
    for (const [citation, by, over] of [
      ["P.E.B.L. § 34", paper, {}],
      ["P.E.B.L. § 35", vote.id, byVote],
    ] as const) {
      const law = await held(w, citation, LONG);
      await held(w, citation, ["2026-06-01", null], over, paper);
      assert.deepEqual([ended(w, law), ended(w, law, [by])], [NO, OPEN], citation);
    }
    // One whose start isn't stated is no later one by its end alone.
    const [law, doc] = [await held(w, "P.E.B.L. § 36", LONG), captured(w)];
    await norm(
      w,
      { citation: "P.E.B.L. § 36", period: { start: UNSTATED, end: on("2005-12-31", page(paper, 0)) } },
      doc,
    );
    assert.deepEqual([ended(w, law), ended(w, law, [paper])], [NO, OPEN]);
  },

  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:3nfd2b — Norms that share an instrument key are its versions
  "a correction that counts for nothing is as not recorded, and the next after it corrects the first only by its key and its day":
    async (s) => {
      const w = await world(s);
      const SHORT = ["2010-01-01", "2019-12-31"] as const;
      const LATER = ["2020-01-01", "2030-12-31"] as const;
      const chain = async (citations: readonly string[], days: readonly (readonly [string, string])[]) => {
        const all: Norm[] = [];
        for (const [n, citation] of citations.entries())
          all.push(await held(w, citation, days[n] ?? LONG, { supersedes: all.at(-1)?.id ?? null }));
        const [first = assert.fail("the first"), second = assert.fail("the second")] = all;
        return [ended(w, first), ended(w, first, [second.id])];
      };
      const same = (n: number) => Array.from({ length: 3 }, () => `P.E.B.L. § ${n}`);
      assert.deepEqual(await chain(same(41).slice(1), [LONG, SHORT]), [OPEN, NO], "one that says otherwise");
      assert.deepEqual(await chain(same(42), [LONG, SHORT, SHORT]), [OPEN, OPEN], "the next says so too");
      assert.deepEqual(await chain(same(43), [LONG, SHORT, LONG]), [OPEN, NO], "the next says what the first does");
      const apart = ["Harbour notice 41", "Harbour notice 42", "Harbour notice 43"];
      assert.deepEqual(await chain(apart, [LONG, LONG, SHORT]), [OPEN, NO], "nothing that counts links it");
      assert.deepEqual(
        await chain(same(44), [LONG, LATER, LATER]),
        [OPEN, OPEN],
        "a later version, though it corrects one",
      );
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an override that counts for nothing is as not recorded; its norm that does, or what alone gives its first or its last day, leaves it open":
    async (s) => {
      const w = await world(s);
      const [from, until] = [await event(w, "2020-01-01", "vote"), await event(w, "2022-01-01", "vote")];
      const law = await held(w, "Harbour notice 51", LONG);
      for (const path of ["2", "3", "4"]) await portion(w, law, path);
      const doc = captured(w);
      const period = { start: { stated: true, event: from.id }, end: on("2030-12-31", page(doc, 0)) };
      const order = await norm(w, { kind: "policy", citation: "HSO 1/21", period }, doc);
      await portion(w, order, "1");
      type Ends = { readonly event: typeof until.id } | { readonly revision: true };
      const displaces = async (path: string, ends: Ends, over = order, by = doc) =>
        value(
          await writeOverride(w.layers.policies, w.ctx.ann, {
            by: { norm: over.id, path: "1" as Path },
            target: { norm: law.id, path: path as Path },
            ...{ until: ends, cites: whole(by), reason: "The order says so." },
          }),
        );
      const override = await displaces("2", { revision: true });
      await displaces("3", { event: until.id });
      const told = (path: string, uncounted: readonly string[] = [], date = DAY) => {
        const read = alone(w, law, uncounted, date, path);
        return [read.answer.answer, read.ended];
      };
      const [stands, open] = [
        ["in_force", NO],
        ["undetermined", OPEN],
      ];
      assert.deepEqual(told("2"), ["overridden", OPEN]);
      assert.deepEqual([told("2", [override.id]), told("2", [order.id])], [stands, open]);
      assert.deepEqual([told("2", [], "2015-01-01"), told("2", [from.id], "2015-01-01")], [stands, open]);
      assert.deepEqual([told("3"), told("3", [until.id])], [stands, open]);
      const revised = await held(w, "HSO 1/21", ["2022-01-01", "2030-12-31"], { kind: "policy" });
      assert.deepEqual([told("2"), told("2", [revised.id])], [stands, ["overridden", OPEN]]);
      assert.deepEqual(told("2", [order.id]), open, "nothing that counts says of what that one is a version");

      // Its own last day, by a document that counts, shows it over; that it hadn't begun, by an event, doesn't.
      assert.deepEqual(told("2", [order.id], "2015-01-01"), open);
      const letter = captured(w);
      const old = { start: on("2010-01-01", page(letter, 0)), end: on("2015-12-31", page(letter, 0)) };
      const past = await norm(w, { kind: "policy", citation: "HSO 2/21", period: old }, letter);
      await portion(w, past, "1");
      await displaces("4", { revision: true }, past, letter);
      assert.deepEqual([told("4", [past.id]), told("4", [past.id, letter])], [stands, open]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a later version enacted by the vote that took an end back tells nothing where its first day counts for nothing":
    async (s) => {
      const w = await world(s);
      const [ending, back] = [await event(w, "2024-06-01", "vote"), await event(w, "2025-01-01", "vote")];
      const doc = captured(w);
      const period = { start: on("2020-01-01", page(doc, 0)), end: { stated: true, event: ending.id } };
      const old = await norm(w, { citation: "P.E.B.L. § 61", period }, doc);
      const attestation = { testimony: { basis: "The minutes say so.", date: null } };
      await wrote(w, relateEvents, { from: back.id, to: ending.id, kind: "reverses", attestation });
      const [paper, basis] = [captured(w), { enactment: { event: back.id } }];
      await held(w, "P.E.B.L. § 61", ["2025-03-01", null], { basis, supersedes: old.id }, paper);
      const on2 = (uncounted: readonly string[]) => alone(w, old, uncounted, "2025-03-01");
      assert.equal(on2([]).answer.answer, "not_in_force");
      assert.deepEqual([on2([paper]).answer.reason, on2([paper]).ended], [{ takenBackBy: back.id }, OPEN]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a version between, which the vote that ended the one before enacted, doesn't say that this one is over still where it counts for nothing, once the vote that enacted the next was taken back too":
    async (s) => {
      const w = await world(s);
      const [ending, back, again] = [
        await event(w, "2024-06-01", "vote"),
        await event(w, "2025-01-01", "vote"),
        await event(w, "2025-06-01", "vote"),
      ];
      const doc = captured(w);
      const period = { start: on("2020-01-01", page(doc, 0)), end: { stated: true, event: ending.id } };
      const old = await norm(w, { citation: "P.E.B.L. § 62", period }, doc);
      const follows = (before: Norm, from: string, by: typeof ending) =>
        held(w, "P.E.B.L. § 62", [from, null], { basis: { enactment: { event: by.id } }, supersedes: before.id });
      const between = await follows(old, "2024-06-01", ending);
      await follows(between, "2025-03-01", back);
      const reverses = (from: typeof ending, to: typeof ending) => {
        const attestation = { testimony: { basis: "The minutes say so.", date: null } };
        return wrote(w, relateEvents, { from: from.id, to: to.id, kind: "reverses", attestation });
      };
      await reverses(back, ending);
      const { id } = await reverses(again, back);
      const told = (uncounted: readonly string[]) => alone(w, old, uncounted, "2026-01-01").answer;
      assert.equal(told([]).answer, "not_in_force");
      assert.deepEqual(told([between.id]).reason, { takenBackBy: again.id });
      assert.equal(told([between.id, id]).answer, "not_in_force", "by the letter that counts, the next tells");
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the versions beside a norm are those of its key and those it is linked to, and none that only a hidden one leads to":
    async (s) => {
      const w = await world(s);
      const order = (citation: string, supersedes: string | null) =>
        held(w, citation, [null, null], { kind: "policy", supersedes });
      const first = await order("HSO 6/21", null);
      const second = await order("HSO 6/21", null);
      const restricted = { kind: "policy", citation: "HSO 7/21", supersedes: second.id, restrictedTo: [PROJECT_A] };
      const hidden = await norm(w, restricted, captured(w, { restrictedTo: [PROJECT_A] }));
      const last = await order("HSO 8/21", hidden.id);
      const beside = (ctx: typeof w.ctx.ann) =>
        [first, second, last].map(({ id }) => value(versionsBeside(w.norms, ctx, id)));
      assert.deepEqual(beside(w.ctx.ann), [[second.id], [first.id, hidden.id, last.id], [second.id, hidden.id]]);
      assert.deepEqual(beside(w.ctx.bo), [[second.id], [first.id], []]);
    },
});
