// What was in force on a date: the four answers and their reasons, a version's period and what bounds it, a
// known-through record, a codifier's current-through date, an instrument's versions read together, an override of a
// portion, a version resting on two captures, the op's refusals, and the read registered in calendar's slot.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  inForce,
  inForceAt,
  inForceResolver,
  type Norm,
  normHeld,
  overridesAt,
  recordKnownThrough,
  roleKinds,
  versionInForce,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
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
  whole,
  world,
  wrote,
} from "./support.ts";

/** Asks the in-force read of a norm, as Ann. */
const at = (w: World, n: Norm | string, date: string, path: string | null = null) =>
  value(inForce(w.norms, w.ctx.ann, { norm: (typeof n === "string" ? n : n.id) as never, path: path as never, date }));

/** One version's own answer, with what it rests on, as Ann. */
const alone = (w: World, n: Norm, date: string) => value(versionInForce(w.norms, w.ctx.ann, { norm: n.id, date }));

const period = (doc: string, start: string | null, end: string | null) => ({
  start: start === null ? UNSTATED : on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

export const Cases = casesObject({
  // canon:z17m3g — "In force on this date?" has four answers, each with its reason
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a version is in force within its stated period, not in force where a stated bound excludes the date": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, { citation: "Harbour notice 1", period: period(doc, "2020-01-01", "2024-12-31") }, doc);
    assert.deepEqual(at(w, n, "2022-06-01"), { answer: "in_force", reason: { covered: n.period }, version: n.id });
    assert.deepEqual(at(w, n, "2020-01-01").answer, "in_force");
    assert.deepEqual(at(w, n, "2024-12-31").answer, "in_force");
    assert.deepEqual(at(w, n, "2019-12-31"), {
      answer: "not_in_force",
      reason: { excludedBy: "start", boundBy: null },
      version: null,
    });
    assert.deepEqual(at(w, n, "2025-01-01").reason, { excludedBy: "end", boundBy: null });
  },

  // canon:wa4gnv — Period, of a version
  "a bound not stated reads not stated, never always; a stated bound still excludes": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const open = await norm(w, { citation: "Harbour notice 2", period: period(doc, null, "2024-12-31") }, doc);
    assert.deepEqual(at(w, open, "2022-01-01").reason, { boundNotStated: "start" });
    assert.equal(at(w, open, "2025-01-01").answer, "not_in_force");
    const ended = await norm(w, { citation: "Harbour notice 3", period: period(doc, "2020-01-01", null) }, doc);
    assert.deepEqual(at(w, ended, "2022-01-01"), {
      answer: "undetermined",
      reason: { boundNotStated: "end" },
      version: null,
    });
    assert.equal(at(w, ended, "2019-01-01").answer, "not_in_force");
  },

  // canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "a bound resting on an event reads the event's date; an event with no date, or a band holding the date, is undetermined":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const enacted = await event(w, "2021-03-01");
      const undated = await event(w, null);
      const n = await norm(
        w,
        {
          citation: "Harbour notice 4",
          period: { start: { stated: true, event: enacted.id }, end: on("2030-01-01", whole(doc)) },
        },
        doc,
      );
      assert.equal(at(w, n, "2021-02-28").answer, "not_in_force");
      assert.equal(at(w, n, "2021-03-01").answer, "in_force");
      const blind = await norm(
        w,
        {
          citation: "Harbour notice 5",
          period: { start: { stated: true, event: undated.id }, end: on("2030-01-01", whole(doc)) },
        },
        doc,
      );
      assert.deepEqual(at(w, blind, "2025-01-01").reason, { eventUndated: undated.id });
      const band = await norm(
        w,
        {
          citation: "Harbour notice 6",
          period: {
            start: {
              stated: true,
              date: { value: "2021-03", precision: "edtf", zone: "America/Halifax" },
              cites: whole(doc),
            },
            end: UNSTATED,
          },
        },
        doc,
      );
      assert.equal(at(w, band, "2021-02-28").answer, "not_in_force");
      assert.deepEqual(at(w, band, "2021-03-15").reason, { boundNotStated: "start" });
    },

  // canon:7fzqj5 — A cited or not-found entry is never a measure, and its in-force answer is undetermined
  "a cited or not-found entry is undetermined, its text not held": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const cited = await wrote(
      w,
      declareNorm,
      declaration([], { citation: "Harbour notice 7", held: { state: "cited", citedBy: whole(doc) } }),
    );
    assert.deepEqual(at(w, cited, "2025-01-01"), {
      answer: "undetermined",
      reason: { textNotHeld: "cited" },
      version: null,
    });
  },

  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  "a version with no stated end, known in force through a date, is in force through it and undetermined after": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, { citation: "Harbour notice 8", period: period(doc, "2020-01-01", null) }, doc);
    const known = await wrote(w, recordKnownThrough, {
      norm: n.id,
      through: "2026-06-30",
      source: whole(captured(w)),
      reason: "Checked the codifier.",
    });
    assert.deepEqual(at(w, n, "2026-06-30"), { answer: "in_force", reason: { knownThrough: known.id }, version: n.id });
    assert.deepEqual(alone(w, n, "2026-06-30").knownThrough, [known]);
    assert.deepEqual(at(w, n, "2026-07-01").reason, {
      boundNotStated: "end",
      lastKnown: { on: "2026-06-30", by: known.id },
    });
    assert.equal(at(w, n, "2019-01-01").answer, "not_in_force");
    await wrote(w, withdrawFact, { fact: known.id, reason: "The check was of another code." });
    assert.deepEqual(at(w, n, "2026-06-30").reason, { boundNotStated: "end" });
  },

  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
  "a temporal relation ends the version it acts on the day before its effective date; withdrawn, it bounds nothing":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const amendingDoc = captured(w);
      const n = await norm(w, { citation: "Harbour notice 9", period: period(doc, "2020-01-01", null) }, doc);
      const repealer = await norm(w, { citation: "Harbour notice 10" }, amendingDoc);
      const repeal = value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals as never,
          from: { norm: repealer.id, path: null },
          to: { norm: n.id, path: null },
          cites: whole(amendingDoc),
          effective: { date: "2024-07-01" },
          detail: null,
          reason: "Repealed by the later notice.",
          proposal: null,
        }),
      );
      assert.deepEqual(at(w, n, "2024-07-01"), {
        answer: "not_in_force",
        reason: { excludedBy: "end", boundBy: repeal.id },
        version: null,
      });
      assert.equal(at(w, n, "2024-06-30").answer, "in_force");
      await wrote(w, withdrawFact, { fact: repeal.id, reason: "Repeal was struck down." });
      assert.deepEqual(at(w, n, "2024-07-01").reason, { boundNotStated: "end" });
      const later = await event(w, null);
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).amends as never,
          from: { norm: repealer.id, path: null },
          to: { norm: n.id, path: null },
          cites: whole(amendingDoc),
          effective: { event: later.id },
          detail: null,
          reason: "Amended on a day not yet known.",
          proposal: null,
        }),
      );
      assert.deepEqual(at(w, n, "2022-01-01").reason, { eventUndated: later.id });
    },

  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  "an end at an event known only by its latest day is undetermined until that day, and not in force once it has passed":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const by = await event(w, { value: "../2026-06-30", precision: "edtf", zone: "America/Halifax" } as never);
      const until = { start: on("2020-01-01", page(doc, 0)), end: { stated: true, event: by.id } };
      const lapsed = await norm(w, { citation: "Harbour notice 21", period: until }, doc);
      const repealed = await norm(
        w,
        { citation: "Harbour notice 22", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      const repeal = value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals as never,
          from: { norm: lapsed.id, path: null },
          to: { norm: repealed.id, path: null },
          cites: whole(doc),
          effective: { event: by.id },
          detail: null,
          reason: "Repealed by the end of June.",
          proposal: null,
        }),
      );
      const source = whole(captured(w));
      for (const [n, lastDay, after, boundBy] of [
        [lapsed, "2026-06-30", "2026-07-01", null],
        [repealed, "2026-06-29", "2026-06-30", repeal.id],
      ] as const) {
        await wrote(w, recordKnownThrough, { norm: n.id, through: "2026-06-30", source, reason: "Checked." });
        for (const date of ["2022-01-01", lastDay])
          assert.deepEqual(at(w, n, date), {
            answer: "undetermined",
            reason: { boundNotStated: "end" },
            version: null,
          });
        assert.deepEqual(at(w, n, after).reason, { excludedBy: "end", boundBy });
        assert.deepEqual(
          [lastDay, after].map((date) => normHeld(w.norms, n.id, date)?.ended),
          [false, true],
        );
      }
    },

  // canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
  "a date past a codifier copy's current-through date is undetermined while no later version is held": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const copy = { declared: "codifier", saysOfItself: [], currentThrough: { date: "2025-06-30", cites: whole(doc) } };
    const n = await norm(w, { copy, period: period(doc, "2020-01-01", "2030-12-31") }, doc);
    assert.equal(at(w, n, "2025-06-30").answer, "in_force");
    assert.deepEqual(at(w, n, "2025-07-01"), {
      answer: "undetermined",
      reason: { pastCurrentThrough: "2025-06-30" },
      version: null,
    });
    const later = await norm(w, { period: period(doc, "2026-01-01", null) }, doc);
    assert.deepEqual(
      alone(w, n, "2025-07-01").laterVersions.map((one) => one.id),
      [later.id],
    );
    const after = value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date: "2025-07-01" }));
    assert.equal(after.answer, "in_force");
    const enacted = await event(w, "2027-01-01");
    const byEvent = await norm(w, { period: { start: { stated: true, event: enacted.id }, end: UNSTATED } }, doc);
    const captures = [Date.UTC(2025, 6, 10, 15), Date.UTC(2025, 7, 10, 15)].map((receivedAt) =>
      whole(captured(w, { receivedAt })),
    );
    const byCaptures = await norm(w, { basis: { captures } }, doc);
    assert.deepEqual(
      alone(w, n, "2025-07-01").laterVersions.map((one) => one.id),
      [later.id, byEvent.id, byCaptures.id],
      "a start may rest on an enactment's day, or on two captures",
    );
  },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "an instrument's versions: the one covering the date answers; two covering it are undetermined, naming both": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const first = await norm(w, { period: period(doc, "2010-01-01", "2019-12-31") }, doc);
    const second = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
    assert.ok("key" in first.instrument);
    const key = "key" in first.instrument ? first.instrument.key : "";
    const byKey = (date: string) => value(inForce(w.norms, w.ctx.ann, { instrument: key as never, path: null, date }));
    assert.deepEqual(byKey("2015-01-01"), { answer: "in_force", reason: { covered: first.period }, version: first.id });
    assert.equal(byKey("2025-01-01").version, second.id);
    assert.equal(at(w, first, "2025-01-01").version, second.id);
    assert.equal(byKey("2005-01-01").answer, "not_in_force");
    const third = await norm(w, { period: period(doc, "2024-01-01", "2026-12-31") }, doc);
    assert.deepEqual(byKey("2025-01-01"), {
      answer: "undetermined",
      reason: { versionsCover: [second.id, third.id] },
      version: null,
    });
    assert.equal(alone(w, second, "2025-01-01").answer.answer, "in_force");
    await norm(w, { period: period(doc, null, null) }, doc);
    assert.equal(byKey("2015-01-01").answer, "undetermined");
    assert.ok("noVersionDecides" in byKey("2015-01-01").reason);
  },

  // canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
  "a cited entry its text's norm supersedes no longer competes with the versions": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
    assert.equal(at(w, cited, "2025-01-01").answer, "undetermined");
    const found = await norm(w, { supersedes: cited.id, period: period(doc, "2020-01-01", "2030-12-31") }, doc);
    assert.equal(at(w, cited, "2025-01-01").version, found.id);
    const held = { state: "cited", citedBy: whole(doc) };
    const other = await wrote(w, declareNorm, declaration([], { citation: "Harbour notice 7", held }));
    await norm(w, { citation: "Harbour notice 8", supersedes: other.id }, doc);
    assert.deepEqual(at(w, other, "2025-01-01").reason, { textNotHeld: "cited" }, "found as another instrument's");
  },

  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a portion is not decided by its version alone where another that holds no such portion was in force": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const first = await norm(w, { period: period(doc, "2010-01-01", "2025-12-31") }, doc);
    await portion(w, first, "2");
    assert.equal(at(w, first, "2022-01-01", "2").answer, "in_force");
    const second = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
    assert.equal(at(w, first, "2015-01-01", "2").version, first.id);
    assert.deepEqual(at(w, first, "2022-01-01", "2").reason, { versionsCover: [first.id, second.id] });
    assert.deepEqual(at(w, first, "2028-01-01", "2").reason, { noVersionDecides: [second.id] });
  },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a portion another norm overrides is overridden until the event; the whole norm never is": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const policyDoc = captured(w);
    const target = await norm(
      w,
      { citation: "Harbour notice 11", period: period(doc, "2020-01-01", "2030-12-31") },
      doc,
    );
    await portion(w, target, "2");
    const policy = await norm(
      w,
      { kind: "policy", citation: "HSO 4/21", period: period(policyDoc, "2021-01-01", "2030-12-31") },
      policyDoc,
    );
    await portion(w, policy, "1");
    const ends = await event(w, "2023-01-01");
    const held = value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { event: ends.id },
        cites: whole(policyDoc),
        reason: "The standing order displaces the notice's paragraph 2.",
      }),
    );
    assert.deepEqual(held.until, { event: ends.id });
    assert.deepEqual(at(w, target, "2022-01-01", "2"), {
      answer: "overridden",
      reason: { overriddenBy: { norm: policy.id, path: "1" } },
      version: target.id,
    });
    assert.equal(at(w, target, "2023-01-01", "2").answer, "in_force");
    assert.equal(at(w, target, "2020-06-01", "2").answer, "in_force");
    assert.equal(at(w, target, "2022-01-01").answer, "in_force");
    const unsure = await norm(
      w,
      { kind: "policy", citation: "HSO 5/21", period: period(policyDoc, "2021-01-01", null) },
      policyDoc,
    );
    await portion(w, unsure, "1");
    await portion(w, target, "3");
    value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: unsure.id, path: "1" as never },
        target: { norm: target.id, path: "3" as never },
        until: { event: ends.id },
        cites: whole(policyDoc),
        reason: "A second order displaces paragraph 3.",
      }),
    );
    assert.deepEqual(at(w, target, "2022-01-01", "3"), {
      answer: "undetermined",
      reason: { overriddenBy: { norm: unsure.id, path: "1" } },
      version: null,
    });
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "an override that ends at a meeting put off is undetermined until the meeting's new day is known": async (s) => {
    const w = await world(s);
    const [doc, policyDoc] = [captured(w), captured(w)];
    const target = await norm(
      w,
      { citation: "Harbour notice 14", period: period(doc, "2020-01-01", "2030-12-31") },
      doc,
    );
    await portion(w, target, "2");
    const policy = await norm(
      w,
      { kind: "policy", citation: "HSO 6/21", period: period(policyDoc, "2021-01-01", "2030-12-31") },
      policyDoc,
    );
    await portion(w, policy, "1");
    const ends = await event(w, "2023-01-01");
    value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { event: ends.id },
        cites: whole(policyDoc),
        reason: "Displaced until the meeting.",
      }),
    );
    const answers = () => ["2022-01-01", "2023-06-01"].map((day) => at(w, target, day, "2"));
    const before = answers();
    assert.deepEqual(
      before.map((one) => one.answer),
      ["overridden", "in_force"],
    );
    await stated(w, ends.id, "postponed");
    const unsure = {
      answer: "undetermined",
      reason: { overriddenBy: { norm: policy.id, path: "1" } },
      version: null,
    };
    assert.deepEqual(answers(), [unsure, unsure]);
    await stated(w, ends.id, "scheduled");
    assert.deepEqual(answers(), before);
  },

  "an override until its own key's next revision lasts until that revision starts; an undated end is undetermined":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const policyDoc = captured(w);
      const target = await norm(
        w,
        { citation: "Harbour notice 12", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      await portion(w, target, "2");
      const policy = await norm(
        w,
        { kind: "policy", citation: "HSO 4/21", period: period(policyDoc, "2021-01-01", "2030-12-31") },
        policyDoc,
      );
      await portion(w, policy, "1");
      value(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          by: { norm: policy.id, path: "1" as never },
          target: { norm: target.id, path: "2" as never },
          until: { revision: true },
          cites: whole(policyDoc),
          reason: "Displaced until the order is revised.",
        }),
      );
      assert.equal(at(w, target, "2027-01-01", "2").answer, "overridden");
      const order = (over: Record<string, unknown>) =>
        norm(w, { kind: "policy", citation: "HSO 4/21", ...over }, policyDoc);
      const earlier = await order({ period: period(policyDoc, "2010-01-01", "2020-12-31") });
      assert.equal(at(w, target, "2027-01-01", "2").answer, "overridden", "an earlier version is no later revision");
      await norm(
        w,
        { kind: "policy", citation: "HSO 4/21", supersedes: policy.id, period: period(policyDoc, "2026-01-01", null) },
        policyDoc,
      );
      assert.equal(at(w, target, "2027-01-01", "2").answer, "in_force");
      assert.equal(at(w, target, "2025-01-01", "2").answer, "overridden");
      const last = await order({ period: period(policyDoc, "2024-01-01", null) });
      assert.equal(at(w, target, "2025-01-01", "2").answer, "in_force", "a version need not say that it supersedes");
      const on = { norm: target.id, path: "2" as never, date: "2025-01-01" };
      const [one] = value(overridesAt(w.norms, w.ctx.ann, on));
      assert.deepEqual([one?.override.by, one?.own], [{ norm: policy.id, path: "1" }, "in_force"]);
      const ends = new Map(one?.ends.map(({ by, ended }) => [by, ended]));
      assert.deepEqual([ends.size, ends.get(earlier.id), ends.get(last.id)], [3, "no", "yes"]);
      assert.equal(at(w, target, "2023-12-31", "2").answer, "overridden");
    },

  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:3nfd2b — Norms that share an instrument key are its versions
  "an override until its own key's next revision is not ended by a correction, nor by a successor of another key":
    async (s) => {
      const w = await world(s);
      const [doc, policyDoc] = [captured(w), captured(w)];
      const span = period(policyDoc, "2021-01-01", "2030-12-31");
      const order = async (supersedes: string | null, citation: string, over: Record<string, unknown> = {}) => {
        const n = await norm(w, { kind: "policy", citation, supersedes, period: span, ...over }, policyDoc);
        if (supersedes === null) await portion(w, n, "1");
        return n;
      };
      for (const [n, successor, later] of [
        [1, "HSO 1/21", span],
        [2, "HSO 9/26", period(policyDoc, "2022-01-01", null)],
      ] as const) {
        const target = await norm(
          w,
          { citation: `Harbour notice 5${n}`, period: period(doc, "2020-01-01", null) },
          doc,
        );
        await portion(w, target, "2");
        const by = await order(null, `HSO ${n}/21`);
        value(
          await writeOverride(w.layers.policies, w.ctx.ann, {
            by: { norm: by.id, path: "1" as never },
            target: { norm: target.id, path: "2" as never },
            until: { revision: true },
            cites: whole(policyDoc),
            reason: "Displaced until the order is revised.",
          }),
        );
        await order(by.id, successor, { period: later });
        assert.equal(at(w, target, "2025-01-01", "2").answer, "overridden", successor);
      }
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "an override whose end may have come is undetermined, whatever else overrides the portion decides, and a repealed portion overrides nothing":
    async (s) => {
      const w = await world(s);
      const [doc, policyDoc] = [captured(w), captured(w)];
      const target = await norm(
        w,
        { citation: "Harbour notice 60", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      await portion(w, target, "2");
      const policy = await norm(
        w,
        { kind: "policy", citation: "HSO 7/21", period: period(policyDoc, "2021-01-01", "2030-12-31") },
        policyDoc,
      );
      const until = async (path: string, date: unknown) => {
        await portion(w, policy, path);
        const ends = await event(w, date as never);
        return value(
          await writeOverride(w.layers.policies, w.ctx.ann, {
            by: { norm: policy.id, path: path as never },
            target: { norm: target.id, path: "2" as never },
            until: { event: ends.id },
            cites: whole(policyDoc),
            reason: "Displaced until then.",
          }),
        );
      };
      await until("1", { value: "2026-03", precision: "edtf", zone: "America/Halifax" });
      const answers = () => ["2026-02-28", "2026-03-15", "2026-03-31"].map((day) => at(w, target, day, "2").answer);
      assert.deepEqual(answers(), ["overridden", "undetermined", "in_force"]);
      await until("3", "2027-01-01");
      assert.deepEqual(at(w, target, "2026-03-15", "2"), {
        answer: "overridden",
        reason: { overriddenBy: { norm: policy.id, path: "3" } },
        version: target.id,
      });
      const repealing = await norm(w, { citation: "Harbour notice 61" });
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals as never,
          from: { norm: repealing.id, path: null },
          to: { norm: policy.id, path: "3" as never },
          cites: whole(repealing.held.state === "text" ? (repealing.held.text[0]?.document ?? "") : ""),
          effective: { date: "2026-03-10" },
          detail: null,
          reason: "Paragraph 3 of the order was repealed.",
          proposal: null,
        }),
      );
      assert.deepEqual(answers(), ["overridden", "undetermined", "in_force"]);
    },

  // canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
  // canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
  "a version resting on two captures starts in the band between their retrievals": async (s) => {
    const w = await world(s);
    const before = captured(w, { receivedAt: Date.UTC(2025, 0, 10, 15) });
    const after = captured(w, { receivedAt: Date.UTC(2025, 2, 10, 15) });
    const n = await norm(
      w,
      {
        citation: "Harbour notice 13",
        basis: { captures: [whole(before), whole(after)] },
        period: period(after, null, null),
      },
      after,
    );
    assert.equal(at(w, n, "2025-01-10").answer, "not_in_force");
    assert.deepEqual(at(w, n, "2025-02-01").reason, { boundNotStated: "start" });
  },

  // canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a version resting on two captures is in force from the later capture's retrieval day, its start settled by them":
    async (s) => {
      const w = await world(s);
      const before = captured(w, { receivedAt: Date.UTC(2025, 0, 10, 15) });
      const after = captured(w, { receivedAt: Date.UTC(2025, 2, 10, 15) });
      const n = await norm(
        w,
        {
          citation: "Harbour notice 13",
          basis: { captures: [whole(before), whole(after)] },
          period: period(after, null, "2030-12-31"),
        },
        after,
      );
      assert.equal(at(w, n, "2025-01-10").answer, "not_in_force");
      assert.deepEqual(at(w, n, "2025-03-09").reason, { boundNotStated: "start" });
      assert.deepEqual(at(w, n, "2025-03-10"), { answer: "in_force", reason: { covered: n.period }, version: n.id });
      assert.deepEqual(at(w, n, "2025-06-01"), { answer: "in_force", reason: { covered: n.period }, version: n.id });
      assert.equal(at(w, n, "2031-01-01").answer, "not_in_force");
    },

  // canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "the receipts say which of a version's two captures came first, and a retrieval's day is not guessed without a zone":
    async (s) => {
      const w = await world(s);
      const before = captured(w, { receivedAt: Date.UTC(2025, 0, 10, 15) });
      const after = captured(w, { receivedAt: Date.UTC(2025, 2, 10, 15) });
      const over = {
        citation: "Harbour notice 13",
        basis: { captures: [whole(after), whole(before)] },
        period: period(after, null, "2030-12-31"),
      };
      const n = await norm(w, over, after);
      const days = ["2025-01-09", "2025-01-10", "2025-02-01", "2025-03-10", "2025-03-11"];
      const answers = () => days.map((day) => at(w, n, day).answer);
      assert.deepEqual(answers(), ["not_in_force", "not_in_force", "undetermined", "in_force", "in_force"]);
      const ask = (through: string) =>
        act(w, recordKnownThrough, { norm: n.id, through, source: whole(after), reason: "Checked that day." });
      w.setJurisdiction({ view: { profiles: [] }, conflicts: [] } as never);
      assert.deepEqual(answers(), ["not_in_force", "not_in_force", "undetermined", "undetermined", "in_force"]);
      refusedWith(await ask("2025-03-11"), "through_past_retrieval");
      value(await ask("2025-03-10"));
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a version bounded by a meeting that was put off or canceled is undetermined until the meeting's day is known":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const meeting = await event(w, "2026-03-01");
      const starts = await norm(
        w,
        {
          citation: "Harbour notice 40",
          period: { start: { stated: true, event: meeting.id }, end: on("2030-12-31", page(doc, 1)) },
        },
        doc,
      );
      const ended = await norm(
        w,
        { citation: "Harbour notice 41", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      const amending = await norm(w, { citation: "Harbour notice 42" });
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).amends as never,
          from: { norm: amending.id, path: null },
          to: { norm: ended.id, path: null },
          cites: whole(amending.held.state === "text" ? (amending.held.text[0]?.document ?? "") : ""),
          effective: { event: meeting.id },
          detail: null,
          reason: "Amended at the meeting.",
          proposal: null,
        }),
      );
      const answers = () => [starts, ended].map((one) => at(w, one, "2026-04-01").answer);
      assert.deepEqual(answers(), ["in_force", "not_in_force"]);
      const undated = { answer: "undetermined", reason: { eventUndated: meeting.id }, version: null };
      for (const status of ["postponed", "canceled"] as const) {
        await stated(w, meeting.id, status);
        assert.deepEqual([at(w, starts, "2026-04-01"), at(w, ended, "2026-04-01")], [undated, undated], status);
      }
      await stated(w, meeting.id, "scheduled");
      assert.deepEqual(answers(), ["in_force", "not_in_force"], "a status corrected brings its day back");
    },

  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "an amendment effective at an event dated as a band leaves the version undetermined within the band": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const month = await event(w, { value: "2026-03", precision: "edtf", zone: "America/Halifax" } as never);
    const n = await norm(w, { citation: "Harbour notice 30", period: period(doc, "2020-01-01", "2040-12-31") }, doc);
    const amending = await norm(w, { citation: "Harbour notice 31" });
    const amendment = value(
      await writeRelation(w.layers.law, w.ctx.ann, {
        kind: roleKinds(w.norms).amends as never,
        from: { norm: amending.id, path: null },
        to: { norm: n.id, path: null },
        cites: whole(amending.held.state === "text" ? (amending.held.text[0]?.document ?? "") : ""),
        effective: { event: month.id },
        detail: null,
        reason: "Amended in March.",
        proposal: null,
      }),
    );
    assert.equal(at(w, n, "2026-02-28").answer, "in_force");
    assert.deepEqual(at(w, n, "2026-03-01"), {
      answer: "undetermined",
      reason: { boundNotStated: "end" },
      version: null,
    });
    assert.equal(at(w, n, "2026-03-15").answer, "undetermined");
    assert.equal(at(w, n, "2026-03-30").answer, "undetermined");
    assert.deepEqual(at(w, n, "2026-03-31"), {
      answer: "not_in_force",
      reason: { excludedBy: "end", boundBy: amendment.id },
      version: null,
    });
  },

  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  // canon:wa4gnv — Period, of a version
  "an end resting on an event with no date stays undetermined when a later dated amendment also ends the version":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const undated = await event(w, null);
      const n = await norm(
        w,
        {
          citation: "Harbour notice 20",
          period: { start: on("2020-01-01", page(doc, 0)), end: { stated: true, event: undated.id } },
        },
        doc,
      );
      const amending = await norm(w, { citation: "Harbour notice 21" });
      const amendment = value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).amends as never,
          from: { norm: amending.id, path: null },
          to: { norm: n.id, path: null },
          cites: whole(amending.held.state === "text" ? (amending.held.text[0]?.document ?? "") : ""),
          effective: { date: "2030-01-01" },
          detail: null,
          reason: "Amended in 2030.",
          proposal: null,
        }),
      );
      assert.deepEqual(at(w, n, "2025-06-01"), {
        answer: "undetermined",
        reason: { eventUndated: undated.id },
        version: null,
      });
      assert.deepEqual(at(w, n, "2030-01-01"), {
        answer: "not_in_force",
        reason: { excludedBy: "end", boundBy: amendment.id },
        version: null,
      });
    },

  "the op takes a norm or a key, a path and a date, and refuses each malformed ask": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
    const ask = { norm: n.id, instrument: null, path: null, date: "2025-01-01" };
    assert.equal(value(await act(w, inForceAt, ask, w.ctx.assistant)).answer, "in_force");
    refusedWith(await act(w, inForceAt, { ...ask, instrument: "/eli/x" }), "arguments_malformed");
    refusedWith(await act(w, inForceAt, { ...ask, norm: null }), "arguments_malformed");
    refusedWith(await act(w, inForceAt, { ...ask, path: " " }), "arguments_malformed");
    refusedWith(await act(w, inForceAt, { ...ask, date: "2025-02-30" }), "date_malformed");
    refusedWith(await act(w, inForceAt, { ...ask, norm: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, inForceAt, { ...ask, path: "9" }), "portion_unknown");
    refusedWith(await act(w, inForceAt, { ...ask, norm: null, instrument: "/eli/none", path: "9" }), "portion_unknown");
    assert.deepEqual(value(await act(w, inForceAt, { ...ask, norm: null, instrument: "/eli/none" })), {
      answer: "undetermined",
      reason: { noVersionDecides: [] },
      version: null,
    });
  },

  // canon:7twzkr — The in-force read writes nothing
  "the read registered with time answers in, out or undetermined, with the version, and null for a norm not seen":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const n = await norm(w, { period: period(doc, "2020-01-01", "2024-12-31") }, doc);
      const read = inForceResolver(w.norms);
      const day = (value: string) => ({ value, precision: "day" as const, zone: "America/Halifax" });
      assert.deepEqual(value(read(w.ctx.ann, n.id, day("2022-01-01"))), { inForce: "in", version: n.id, removed: [] });
      assert.deepEqual(value(read(w.ctx.ann, n.id, day("2025-01-01"))), { inForce: "out", version: null, removed: [] });
      assert.deepEqual(value(read(w.ctx.ann, n.id, { value: "2024", precision: "edtf", zone: "UTC" })), {
        inForce: "undetermined",
        version: null,
        removed: [],
      });
      assert.equal(value(read(w.ctx.ann, "STD-2026-9999" as Id<string>, day("2022-01-01"))), null);
    },
});
