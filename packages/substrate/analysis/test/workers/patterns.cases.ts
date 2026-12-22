// The machine's patterns: shipped, run in the background, gated by an administrator's measurement and switched per
// project.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { patternResults, patterns, recordPatternGate, switchPattern } from "../../contract.ts";
import { act, fireOnce, heldUses, looked, PROJECT_A, refusedWith, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:tm2vfh — A pattern the machine runs on its own is data-defined, with a denominator and a cited derivation
  "every shipped pattern is answered as data, its recipe in the closed grammar, ungated until measured": async (s) => {
    const w = await world(s);
    const [one] = await looked(w, patterns, {});
    assert.deepEqual([one?.id, one?.version, one?.gate, one?.recipe.method], ["waiver_share", 1, null, "bio-calc/1"]);
  },

  // canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
  // canon:v5ew0a — An administrator records a pattern's false-alarm rate
  // canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
  // canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
  // canon:qeqmja — When a pattern's gathering stops at its bound, its denominator says it is a sample
  // canon:8amwgg — Arithmetic on a figure is exact decimal arithmetic, never floating point
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a pattern's results are answered once its gate is recorded at 20% or less, and not where a project switched it off":
    async (s) => {
      const w = await world(s);
      const { events } = await heldUses(w, ["waiver", "discretion"]);
      await fireOnce(w);
      const ask = { project: PROJECT_A, pattern: null, after: null, limit: 10 };
      assert.deepEqual((await looked(w, patternResults, ask)).items, []);
      refusedWith(
        await act(w, recordPatternGate, { pattern: "waiver_share", goldSet: "2025 audit", falseAlarmRate: "0.1" }),
        "not_an_administrator",
      );
      const gate = (rate: string) =>
        wrote(
          w,
          recordPatternGate,
          { pattern: "waiver_share", goldSet: "2025 audit", falseAlarmRate: rate },
          w.ctx.ada,
        );
      assert.deepEqual(await gate("0.3"), { pattern: "waiver_share", version: 1, open: false });
      // The rate is compared as an exact decimal: one a float would round to 20% is above it.
      assert.deepEqual(await gate("0.20000000000000001"), { pattern: "waiver_share", version: 1, open: false });
      assert.deepEqual((await looked(w, patternResults, ask)).items, []);
      assert.deepEqual(await gate("0.1"), { pattern: "waiver_share", version: 1, open: true });
      const [result] = (await looked(w, patternResults, ask)).items;
      assert.deepEqual(result, {
        pattern: "waiver_share",
        version: 1,
        subject: null,
        value: { figure: { value: "0.500000000000", sign: "+", precision: "exact" } },
        denominator: { counted: 2, sample: false, whole: 2 },
        derivation: "share_of_uses_of_kind_waiver",
        restsOn: events.map((one) => one.id),
      });
      refusedWith(
        await act(w, switchPattern, { pattern: "waiver_share", project: PROJECT_A, on: false }),
        "not_a_contributor",
      );
      w.fakes.contributors.add("ann");
      refusedWith(
        await act(w, switchPattern, { pattern: "waiver_share", project: PROJECT_A, on: false }, w.ctx.bo),
        "not_a_contributor",
      );
      // Custody sees every project and joins none by it, and an invitation not taken up is not taking part.
      // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
      w.fakes.contributors.add("ada");
      for (const position of ["uninvited", "invited"] as const) {
        w.fakes.positions.set(`ada ${PROJECT_A}`, position);
        refusedWith(
          await act(w, switchPattern, { pattern: "waiver_share", project: PROJECT_A, on: false }, w.ctx.ada),
          "not_a_contributor",
        );
      }
      w.fakes.positions.set(`ann ${PROJECT_A}`, "owner");
      assert.deepEqual(await wrote(w, switchPattern, { pattern: "waiver_share", project: PROJECT_A, on: false }), {
        pattern: "waiver_share",
        project: PROJECT_A,
        on: false,
      });
      assert.deepEqual((await looked(w, patternResults, ask)).items, []);
      assert.equal((await looked(w, patternResults, { ...ask, project: "PRJ-2026-0002" })).items.length, 1);
      // To a caller who has not joined the project, its id answers as one that names nothing: no switch of it is told.
      assert.deepEqual(
        await looked(w, patternResults, ask, w.ctx.bo),
        await looked(w, patternResults, { ...ask, project: "PRJ-2026-0002" }, w.ctx.bo),
      );
      await fireOnce(w);
      assert.equal((await looked(w, patterns, {}))[0]?.gate?.falseAlarmRate, "0.1");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
  "a page's position is that of a result the caller sees, and is the same whatever is withheld before it": async (
    s,
  ) => {
    const w = await world(s);
    const { events } = await heldUses(w, ["waiver", "discretion"]);
    await fireOnce(w);
    const gate = { pattern: "waiver_share", goldSet: "2025 audit", falseAlarmRate: "0.1" };
    await wrote(w, recordPatternGate, gate, w.ctx.ada);
    // The one shipped pattern makes one result, so the others a page needs are written beside it.
    const sql = s.storage.sql;
    const [table] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%pattern_result'").toArray();
    const beside = (key: string, seq: number, rest: string) =>
      sql.exec(
        `INSERT INTO "${table?.name}" SELECT ?, ?, pattern, version, result, ?, made_at FROM "${table?.name}" WHERE seq = 1`,
        seq,
        key,
        JSON.stringify([rest]),
      );
    const [seen, unseen] = [events[0]?.id as string, "EVT-2026-nobody"];
    beside("a".repeat(64), 7, seen);
    const page = (after: string | null) =>
      looked(w, patternResults, { project: PROJECT_A, pattern: null, after, limit: 1 });
    const { next } = await page(null);
    assert.ok(next !== null && /^[0-9a-f]{64}$/.test(next));
    beside("b".repeat(64), 3, unseen);
    beside("c".repeat(64), 9, unseen);
    assert.equal((await page(null)).next, next);
    const second = await page(next);
    assert.deepEqual([second.items.length, second.next], [1, null], "nothing is said to follow that is withheld");
    refusedWith(
      await act(w, patternResults, { project: PROJECT_A, pattern: null, after: "b".repeat(64), limit: 1 }),
      "position_malformed",
    );
  },

  "a pattern named, a gate and a page given are judged": async (s) => {
    const w = await world(s);
    refusedWith(
      await act(w, recordPatternGate, { pattern: "boilerplate", goldSet: "g", falseAlarmRate: "0.1" }, w.ctx.ada),
      "pattern_unknown",
    );
    refusedWith(
      await act(w, recordPatternGate, { pattern: "waiver_share", goldSet: "g", falseAlarmRate: "1.5" }, w.ctx.ada),
      "gate_malformed",
    );
    refusedWith(
      await act(w, recordPatternGate, { pattern: "waiver_share", goldSet: " ", falseAlarmRate: "0.1" }, w.ctx.ada),
      "gate_malformed",
    );
    refusedWith(
      await act(w, switchPattern, { pattern: "boilerplate", project: PROJECT_A, on: true }),
      "pattern_unknown",
    );
    const ask = { project: PROJECT_A, pattern: null, after: null, limit: 10 };
    refusedWith(await act(w, patternResults, { ...ask, pattern: "boilerplate" }), "pattern_unknown");
    refusedWith(await act(w, patternResults, { ...ask, after: "x" }), "position_malformed");
    refusedWith(await act(w, patternResults, { ...ask, limit: 0 }), "arguments_malformed");
  },
});
