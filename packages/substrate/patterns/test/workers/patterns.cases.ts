// The machine's patterns: shipped, run in the background, gated by an administrator's measurement and switched per
// project.
import assert from "node:assert/strict";
import { linkUse } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type PatternId,
  patternNoticedBy,
  patternResults,
  patterns,
  recordPatternGate,
  switchPattern,
} from "../../contract.ts";
import {
  act,
  captured,
  day,
  event,
  fireOnce,
  heldUses,
  later,
  looked,
  PROJECT_A,
  page,
  refusedWith,
  value,
  world,
  wrote,
} from "./support.ts";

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
      const { events, power } = await heldUses(w, ["waiver", "discretion"]);
      const found = new Date(w.clock.now()).toISOString();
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
        restsOn: [...events.map(({ id }) => id)].sort().flatMap((id, i) => (i === 0 ? [id, power] : [id])),
        found,
      });
      // canon:m3nb22 — A count is a disclosure
      // A result's number would tell how many were made before it, so it is no position.
      for (const after of ["0", "1"])
        refusedWith(await act(w, patternResults, { ...ask, after }), "position_malformed");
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

  // canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
  "a result over uses of a power only a hidden project may see is withheld from who sees the acts alone": async (s) => {
    const w = await world(s);
    await heldUses(w, ["waiver"], true);
    await fireOnce(w);
    await wrote(w, recordPatternGate, { pattern: "waiver_share", goldSet: "g", falseAlarmRate: "0.1" }, w.ctx.ada);
    const ask = { project: "PRJ-2026-0002", pattern: null, after: null, limit: 10 };
    const counted = async (ctx = w.ctx.ann) => (await looked(w, patternResults, ask, ctx)).items.length;
    assert.deepEqual([await counted(), await counted(w.ctx.bo)], [1, 0]);
  },

  // canon:m3nb22 — A count is a disclosure
  "what one version of a pattern found is read as the project's results are, the latest found first": async (s) => {
    const w = await world(s);
    const { clerk, power } = await heldUses(w, ["waiver", "discretion"], true);
    await wrote(w, recordPatternGate, { pattern: "waiver_share", goldSet: "g", falseAlarmRate: "0.1" }, w.ctx.ada);
    const noticed = (over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
      patternNoticedBy(w.patterns, ctx, {
        project: PROJECT_A,
        pattern: "waiver_share" as PatternId,
        version: 1,
        after: null,
        limit: 10,
        ...over,
      });
    const items = async (ctx = w.ctx.ann) => {
      const read = value(noticed({}, ctx)).items;
      const ask = { project: PROJECT_A, pattern: null, after: null, limit: 10 };
      assert.deepEqual(read, (await looked(w, patternResults, ask, ctx)).items);
      return read;
    };
    const found = new Date(w.clock.now()).toISOString();
    await fireOnce(w);
    const [first] = await items();
    assert.equal(first?.found, found);
    assert.deepEqual(await items(w.ctx.bo), []);
    // A run over the same uses finds nothing anew; one over another use does, and what it replaced is raised no more.
    later(w, 61);
    await fireOnce(w);
    assert.deepEqual(await items(), [first]);
    const third = await event(w, "waiver", "2026-02-20", [clerk]);
    await wrote(w, linkUse, { obligation: power, event: third.id, linked: true, reason: "it cites § 12" });
    later(w, 61);
    await fireOnce(w);
    const [again, ...more] = await items();
    assert.deepEqual([again?.found, more], [new Date(w.clock.now()).toISOString(), []]);
    // The one shipped pattern raises one result at a time, so others are laid beside it as a run would keep them.
    const db = s.storage.sql;
    const [table] = db
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_pattern\\_result' ESCAPE '\\'")
      .toArray();
    if (table === undefined || first === undefined || again === undefined) assert.fail("results are kept");
    const [uses] = db.exec(`SELECT rests_on FROM "${table.name}"`).toArray();
    const kept = (key: string, derivation: string, at: string, restsOn: unknown) => {
      const { found: _, ...result } = { ...first, derivation };
      db.exec(
        `INSERT INTO "${table.name}" (result_key, pattern, version, result, rests_on, made_at) VALUES (?, 'waiver_share', 1, ?, ?, ?)`,
        key,
        JSON.stringify(result),
        restsOn,
        at,
      );
    };
    kept("bb", "earlier, by its key the second", found, uses?.rests_on);
    kept("aa", "earlier, by its key the first", found, uses?.rests_on);
    kept("cc", "withheld", found, String(uses?.rests_on).replaceAll('"waiver"', '"discretion"'));
    const pageAt = (after: string | null) => value(noticed({ after, limit: 1 }));
    const pages = [pageAt(null)];
    for (let next = pages[0]?.next ?? null; next !== null; next = pages.at(-1)?.next ?? null) pages.push(pageAt(next));
    assert.deepEqual(
      pages.map((one) => one.items.map(({ derivation }) => derivation)),
      [[again.derivation], ["earlier, by its key the first"], ["earlier, by its key the second"]],
    );
    refusedWith(noticed({ after: "cc" }), "position_malformed");
    refusedWith(noticed({ after: "aa" }, w.ctx.bo), "position_malformed");
    refusedWith(noticed({ limit: 501 }), "arguments_malformed");
    refusedWith(noticed({ version: 2 }), "pattern_unknown");
    refusedWith(noticed({ pattern: "boilerplate" }), "pattern_unknown");
  },

  // canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  "a result tells nothing of what a hidden document states of an act: neither its kind nor its day": async (s) => {
    const w = await world(s);
    const { events, power } = await heldUses(w, ["waiver", "discretion"]);
    await wrote(w, recordPatternGate, { pattern: "waiver_share", goldSet: "g", falseAlarmRate: "0.1" }, w.ctx.ada);
    const ask = { project: "PRJ-2026-0002", pattern: null, after: null, limit: 10 };
    const items = async (ctx = w.ctx.bo) => (await looked(w, patternResults, ask, ctx)).items;
    await fireOnce(w);
    const before = await items();
    assert.equal(before.length, 1);

    /** An attestation by a document only project A sees, stating a day. */
    const hidden = async (on: string) => {
      const passage = page(captured(w, true));
      const fact = await wrote(w, askForDate, { passage, kind: "signed", value: day(on), method: "read" });
      return { datedFact: fact.id, passage };
    };
    // A hidden document dates the second act before the first: Bo's answer, and when it was found, stay as they were.
    const second = events[1]?.id as string;
    const { attestations } = await wrote(w, attest, { event: second, attestation: await hidden("2026-01-05") });
    const theirs = attestations.find(({ by }) => "datedFact" in by)?.id;
    await wrote(w, chooseGoverning, { event: second, attestation: theirs, reason: "It says so." });
    later(w, 61);
    await fireOnce(w);
    assert.deepEqual(await items(), before);

    // An act that a hidden document states to be a waiver, merged with one Bo reads as discretion, is one use, and what
    // is worked out from it is withheld from him, who reads it otherwise.
    const kept = await wrote(w, holdEvent, {
      kind: "waiver",
      status: "scheduled",
      attestation: await hidden("2026-02-10"),
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, linkUse, { obligation: power, event: kept.id, linked: true, reason: "it cites § 12" });
    await wrote(w, mergeEvents, { keep: kept.id, absorb: second, reason: "One act." });
    later(w, 61);
    await fireOnce(w);
    assert.deepEqual(await items(), []);
    const [told] = await items(w.ctx.ann);
    assert.deepEqual(told?.denominator, { counted: 2, sample: false, whole: 2 });
    assert.deepEqual(told?.value, { figure: { value: "1.000000000000", sign: "+", precision: "exact" } });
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
    const long = { pattern: "waiver_share", goldSet: "g", falseAlarmRate: `0.${"0".repeat(200)}` };
    refusedWith(await act(w, recordPatternGate, long, w.ctx.ada), "gate_malformed");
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
