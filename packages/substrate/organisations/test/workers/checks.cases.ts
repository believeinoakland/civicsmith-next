// Interest checks: data-defined, versioned, switched per project, gated by a measured false-alarm rate, run by the
// machine over what the record holds, and reaching members only as "Noticed".
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CheckNoticed,
  checkResults,
  declareTie,
  defineCheck,
  type InterestCheck,
  interestChecks,
  recordCheckGate,
  setSector,
  switchCheck,
} from "../../contract.ts";
import {
  act,
  days,
  document,
  entity,
  fireOnce,
  line,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  world,
  wrote,
} from "./support.ts";

/** A revolving door: a post in government, then within two years a post with a body it contracts with. */
const DOOR = {
  from: { line: "holds", sector: "government" },
  to: { line: "holds", sector: null },
  join: ["contracts_with", "oversees"],
  order: { after: true, withinDays: 730 },
  hops: 0,
};

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

export const Cases = casesObject({
  // canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
  // canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
  "a check is data, versioned by each definition, and its condition is refused off its lists or past two hops": async (
    s,
  ) => {
    const w = await world(s);
    const first = await wrote(w, defineCheck, {
      check: null,
      name: "Revolving door",
      condition: DOOR,
      denominator: "people holding a government post",
    });
    assert.equal(first.version, 1);
    const second = await wrote(w, defineCheck, {
      check: first.check,
      name: "Revolving door",
      condition: { ...DOOR, hops: 1 },
      denominator: "the same",
    });
    assert.deepEqual(second, { check: first.check, version: 2 });
    const [current] = await looked<unknown, readonly InterestCheck[], string>(w, interestChecks, {});
    assert.equal(current?.version, 2);
    assert.equal(current?.shipped, false);
    assert.equal(current?.gate, null);
    const define = (fields: Record<string, unknown>) =>
      act(w, defineCheck, { check: null, name: "x", condition: DOOR, denominator: "y", ...fields });
    refusedWith(await define({ condition: { ...DOOR, hops: 3 } }), "condition_refused");
    refusedWith(await define({ condition: { ...DOOR, order: { after: false, withinDays: 10 } } }), "condition_refused");
    refusedWith(await define({ condition: { ...DOOR, from: { line: "knows", sector: null } } }), "vocabulary_unknown");
    refusedWith(await define({ condition: { ...DOOR, to: { eventRole: "payer" } } }), "vocabulary_unknown");
    refusedWith(await define({ condition: { ...DOOR, to: { money: "gift", side: "giver" } } }), "vocabulary_unknown");
    refusedWith(await define({ condition: { ...DOOR, join: ["knows"] } }), "vocabulary_unknown");
    refusedWith(await define({ condition: "holds then holds" }), "arguments_malformed");
    refusedWith(await define({ check: "CHK-2026-9999" }), "check_unknown");
    refusedWith(await define({ name: "" }), "text_malformed");
    refusedWith(await define({ denominator: " " }), "text_malformed");
    w.hypotheses.add("HYP-2026-0003");
    refusedWith(await define({ denominator: "HYP-2026-0003" }), "hypothesis_cited");
  },

  "until the hypothesis test is registered a check is refused hypotheses_unreadable; outside a session not_a_member":
    async (s) => {
      const w = await world(s, { hypothesisTest: false });
      refusedWith(
        await act(w, defineCheck, { check: null, name: "x", condition: DOOR, denominator: "y" }),
        "hypotheses_unreadable",
      );
      refusedWith(
        await act(w, defineCheck, { check: null, name: "x", condition: DOOR, denominator: "y" }, w.ctx.sessionless),
        "not_a_member",
      );
    },

  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "an administrator who sees a project they never joined does not switch its checks, and does once they have joined":
    async (s) => {
      const w = await world(s);
      const defined = { check: null, name: "Door", condition: DOOR, denominator: "posts" };
      const { check } = await wrote(w, defineCheck, defined);
      const off = { check, project: PROJECT_A, on: false };
      w.contributors.add("ada");
      refusedWith(await act(w, switchCheck, off, w.ctx.admin), "not_a_contributor");
      w.positions.set(`ada ${PROJECT_A}`, "owner");
      assert.deepEqual(await wrote(w, switchCheck, off, w.ctx.admin), off);
      const unread = await world(s, { positionReader: false });
      unread.contributors.add("ann");
      const again = await wrote(unread, defineCheck, defined);
      refusedWith(await act(unread, switchCheck, { ...off, check: again.check }), "positions_unreadable");
    },

  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  // canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
  "only a joined participant holding contribute switches a check; only an administrator records a gate": async (s) => {
    const w = await world(s);
    const { check } = await wrote(w, defineCheck, { check: null, name: "Door", condition: DOOR, denominator: "posts" });
    refusedWith(await act(w, switchCheck, { check, project: PROJECT_A, on: false }), "not_a_contributor");
    w.contributors.add("ann");
    refusedWith(await act(w, switchCheck, { check, project: PROJECT_B, on: false }), "not_a_contributor", "not joined");
    refusedWith(await act(w, switchCheck, { check: "CHK-2026-9999", project: PROJECT_A, on: false }), "check_unknown");
    assert.deepEqual(await wrote(w, switchCheck, { check, project: PROJECT_A, on: false }), {
      check,
      project: PROJECT_A,
      on: false,
    });
    w.contributors.add("ivy");
    refusedWith(
      await act(w, switchCheck, { check, project: PROJECT_A, on: true }, w.ctx.invited),
      "not_a_contributor",
      "invited, not joined",
    );
    refusedWith(
      await act(w, recordCheckGate, { check, version: 1, goldSet: "set", falseAlarmRate: 0.1 }),
      "not_an_administrator",
    );
    refusedWith(
      await act(w, recordCheckGate, { check, version: 2, goldSet: "set", falseAlarmRate: 0.1 }, w.ctx.admin),
      "check_unknown",
    );
    refusedWith(
      await act(w, recordCheckGate, { check, version: 1, goldSet: "set", falseAlarmRate: 1.5 }, w.ctx.admin),
      "gate_malformed",
    );
    refusedWith(
      await act(w, recordCheckGate, { check, version: 1, goldSet: "", falseAlarmRate: 0.1 }, w.ctx.admin),
      "gate_malformed",
    );
    await wrote(
      w,
      recordCheckGate,
      { check, version: 1, goldSet: "Known cases, 2026", falseAlarmRate: 0.3 },
      w.ctx.admin,
    );
    await wrote(
      w,
      recordCheckGate,
      { check, version: 1, goldSet: "Known cases, 2026", falseAlarmRate: 0.1 },
      w.ctx.admin,
    );
    const [held] = await looked<unknown, readonly InterestCheck[], string>(w, interestChecks, {});
    assert.deepEqual(held?.gate, { goldSet: "Known cases, 2026", falseAlarmRate: 0.1, by: "ada" });
  },

  // canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
  // canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
  // canon:h98657 — A check's results go to their own table, never stored on the person
  "the machine runs a check over the record, its results shown only past a gate, switched on, to whoever sees every input":
    async (s) => {
      const w = await world(s);
      const hidden = document(w, true);
      const pat = await entity(w, "person", "Pat Lee");
      const town = await entity(w, "body", "Town of Harbor");
      const firm = await entity(w, "institution", "Paving Co");
      await wrote(w, setSector, { entity: town, sector: "government", basis: null });
      const post = await line(w, pat, town, { valid: days("2018-01-01", "2020-12-31") });
      const next = await line(w, pat, firm, { valid: days("2021-06-01", null) });
      const contract = await line(w, town, firm, {
        kind: "contracts_with",
        capacity: null,
        role: null,
        valid: days(null, null),
        basis: { passage: onPage(hidden) },
      });
      await wrote(w, declareTie, {
        entity: firm,
        kind: "holds",
        capacity: "employee",
        note: "Mine.",
        attribution: "team",
      });
      const { check } = await wrote(w, defineCheck, {
        check: null,
        name: "Door",
        condition: DOOR,
        denominator: "posts in government",
      });
      await fireOnce(w);
      const ask = { project: PROJECT_A, after: null, limit: 10 };
      assert.deepEqual(
        (await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, ask)).items,
        [],
        "no gate yet",
      );
      await wrote(w, recordCheckGate, { check, version: 1, goldSet: "Known cases", falseAlarmRate: 0.1 }, w.ctx.admin);
      const shown = await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, ask);
      assert.deepEqual(shown.items, [
        { check, version: 1, derivation: [post, next, contract], denominator: "posts in government", counted: 1 },
      ]);
      const bo = await looked<unknown, Page<CheckNoticed>, string>(
        w,
        checkResults,
        { ...ask, project: PROJECT_B },
        w.ctx.bo,
      );
      assert.deepEqual(bo.items, [], "an input Bo may not see withholds the result");
      w.contributors.add("ann");
      await wrote(w, switchCheck, { check, project: PROJECT_A, on: false });
      assert.deepEqual(
        (await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, ask)).items,
        [],
        "switched off",
      );
      await wrote(w, switchCheck, { check, project: PROJECT_A, on: true });
      await fireOnce(w);
      assert.equal(
        (await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, ask)).items.length,
        1,
        "idempotent",
      );
      refusedWith(await act(w, checkResults, { ...ask, after: "x" }), "position_malformed");
      refusedWith(await act(w, checkResults, { ...ask, limit: 0 }), "arguments_malformed");
      assert.ok(!JSON.stringify(shown).includes("conflict"));
    },

  // canon:m3nb22 — A count is a disclosure
  "how many people a check counted is told as the reader may see them": async (s) => {
    const w = await world(s);
    const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
    await wrote(w, setSector, { entity: town, sector: "government", basis: null });
    await line(w, town, firm, { kind: "contracts_with", capacity: null, valid: days(null, null) });
    const pat = await entity(w, "person", "Pat Lee");
    await line(w, pat, town, { valid: days("2018-01-01", "2020-12-31") });
    await line(w, pat, firm, { valid: days("2021-06-01", null) });
    const basis = { passage: onPage(document(w, true)) };
    await line(w, await entity(w, "person", "Kim Ray"), town, { valid: days("2018-01-01", "2020-12-31"), basis });
    const { check } = await wrote(w, defineCheck, { check: null, name: "Door", condition: DOOR, denominator: "posts" });
    await wrote(w, recordCheckGate, { check, version: 1, goldSet: "Known cases", falseAlarmRate: 0.1 }, w.ctx.admin);
    await fireOnce(w);
    const counted = async (ctx: typeof w.ctx.ann, project: string) =>
      (
        await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, { project, after: null, limit: 10 }, ctx)
      ).items.map((one) => one.counted);
    assert.deepEqual(await counted(w.ctx.ann, PROJECT_A), [2]);
    assert.deepEqual(await counted(w.ctx.bo, PROJECT_B), [1], "a post only a document Bo may not see states");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a result that holds only by a sector read from a document the reader may not see is withheld from them": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const town = await entity(w, "body", "Town of Harbor");
    const firm = await entity(w, "institution", "Paving Co");
    await wrote(w, setSector, { entity: town, sector: "government", basis: onPage(hidden) });
    const post = await line(w, pat, town, { valid: days("2018-01-01", "2020-12-31") });
    const next = await line(w, pat, firm, { valid: days("2021-06-01", null) });
    const contract = await line(w, town, firm, { kind: "contracts_with", capacity: null, valid: days(null, null) });
    const { check } = await wrote(w, defineCheck, { check: null, name: "Door", condition: DOOR, denominator: "posts" });
    await wrote(w, recordCheckGate, { check, version: 1, goldSet: "Known cases", falseAlarmRate: 0.1 }, w.ctx.admin);
    await fireOnce(w);
    const read = async (ctx: typeof w.ctx.ann, project: string) =>
      (await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, { project, after: null, limit: 10 }, ctx))
        .items;
    assert.deepEqual(
      (await read(w.ctx.ann, PROJECT_A)).map((one) => one.derivation),
      [[post, next, contract]],
    );
    assert.deepEqual(await read(w.ctx.bo, PROJECT_B), [], "every line is Bo's to see, the sector's document is not");
    await wrote(w, setSector, { entity: town, sector: "government", basis: null });
    await fireOnce(w);
    assert.equal((await read(w.ctx.bo, PROJECT_B)).length, 1, "on a member's word the sector rests on no document");
  },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
  "the checks work within their budget at each firing, resuming where they stopped, and count once the pass ends":
    async (s) => {
      const w = await world(s);
      const town = await entity(w, "body", "Town of Harbor");
      const firm = await entity(w, "institution", "Paving Co");
      await wrote(w, setSector, { entity: town, sector: "government", basis: null });
      await line(w, town, firm, { kind: "contracts_with", capacity: null, valid: days(null, null) });
      for (const name of ["Pat Lee", "Kim Ray"]) {
        const person = await entity(w, "person", name);
        await line(w, person, town, { valid: days("2018-01-01", "2020-12-31") });
        await line(w, person, firm, { valid: days("2021-06-01", null) });
      }
      const { check } = await wrote(w, defineCheck, {
        check: null,
        name: "Door",
        condition: DOOR,
        denominator: "posts",
      });
      await wrote(w, recordCheckGate, { check, version: 1, goldSet: "Known cases", falseAlarmRate: 0.1 }, w.ctx.admin);
      const read = async () =>
        (
          await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, {
            project: PROJECT_A,
            after: null,
            limit: 10,
          })
        ).items;
      w.clock.tick = 400;
      await fireOnce(w);
      w.clock.tick = 0;
      const partway = await read();
      assert.equal(partway.length, 1, "one person's unit, then the budget was spent");
      assert.equal(partway[0]?.counted, null, "not counted before a pass ends");
      w.clock.advance(1000);
      await fireOnce(w);
      const done = await read();
      assert.equal(done.length, 2, "resumed at the next firing");
      assert.ok(done.every((one) => one.counted === 2));
      w.clock.advance(1000);
      await fireOnce(w);
      assert.deepEqual(await read(), done, "a firing over unchanged inputs changes nothing");
    },
});
