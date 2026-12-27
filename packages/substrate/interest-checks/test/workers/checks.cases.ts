// Interest checks: data-defined, versioned, switched per project, gated by a measured false-alarm rate, run by the
// machine over what the record holds, and reaching members only as "Noticed".
import assert from "node:assert/strict";
import { declareTie, setSector } from "@civicsmith/substrate-organisations";
import {
  addParticipant,
  attest,
  chooseGoverning,
  type Event,
  holdEvent,
  mergeEvents,
  setStatus,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CHECK_EXPORT_CLASSES,
  type CheckId,
  type CheckNoticed,
  checkNoticedBy,
  checkResults,
  defineCheck,
  type InterestCheck,
  interestChecks,
  recordCheckGate,
  registerPositionReader,
  startInterestChecks,
  switchCheck,
} from "../../contract.ts";
import {
  act,
  dated,
  days,
  document,
  entity,
  event,
  fireOnce,
  givesWay,
  line,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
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

type World = Awaited<ReturnType<typeof world>>;

/** Defines a check of the condition with its gate recorded, so that its results are shown; answers its id. */
async function gated(w: World, condition: Record<string, unknown>): Promise<string> {
  const { check } = await wrote(w, defineCheck, {
    check: null,
    name: "Check",
    condition,
    denominator: "people",
    reason: "It is so.",
  });
  await wrote(w, recordCheckGate, { check, version: 1, goldSet: "Known cases", falseAlarmRate: 0.1 }, w.ctx.admin);
  return check;
}

/** What the checks noticed, as the context given reads it. */
const noticed = async (w: World, ctx = w.ctx.ann, project: string = PROJECT_A) =>
  (await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, { project, after: null, limit: 10 }, ctx)).items;

/** A participant's arguments, stated by the event's first attestation. */
const taking = (held: Event, person: string, role: string) => ({
  event: held.id,
  entity: person,
  role,
  attestation: held.attestations[0]?.id,
  vote: null,
});

/** Adds the person to the event as one who voted; answers the event. */
async function voted(w: World, person: string, held: Event): Promise<Event> {
  await wrote(w, addParticipant, taking(held, person, "voted"));
  return held;
}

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
      reason: "It is so.",
    });
    assert.equal(first.version, 1);
    const second = await wrote(w, defineCheck, {
      check: first.check,
      name: "Revolving door",
      condition: { ...DOOR, hops: 1 },
      denominator: "the same",
      reason: "It is so.",
    });
    assert.deepEqual(second, { check: first.check, version: 2 });
    const [current] = await looked<unknown, readonly InterestCheck[], string>(w, interestChecks, {});
    assert.equal(current?.version, 2);
    assert.equal(current?.shipped, false);
    assert.equal(current?.gate, null);
    const define = (fields: Record<string, unknown>) =>
      act(w, defineCheck, {
        check: null,
        name: "x",
        condition: DOOR,
        denominator: "y",
        ...fields,
        reason: "It is so.",
      });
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

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refused check says which text it is about, its size and limit, and which word of its condition is off its list":
    async (s) => {
      const w = await world(s);
      const good = { check: null, name: "x", condition: DOOR, denominator: "y", reason: "It is so." };
      const refusal = async (over: Record<string, unknown>, code: string, field: string, ...more: readonly object[]) =>
        assert.deepEqual(await act(w, defineCheck, { ...good, ...over }), {
          ok: false,
          code,
          facts: [{ name: "field", code: field }, ...more],
        });
      const past = (size: number, bound: number) => [
        { name: "size", value: size },
        { name: "bound", value: bound },
      ];
      await refusal({ name: " " }, "text_malformed", "name");
      await refusal({ name: "x".repeat(401) }, "text_malformed", "name", ...past(401, 400));
      await refusal({ denominator: "" }, "text_malformed", "denominator");
      await refusal({ reason: "x".repeat(2001) }, "text_malformed", "reason", ...past(2001, 2000));
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      await refusal({ reason: "https://db.example.com/?q=jane doe" }, "text_malformed", "reason");
      const off = (over: Record<string, unknown>, field: string) =>
        refusal({ condition: { ...DOOR, ...over } }, "vocabulary_unknown", field);
      await off({ from: { line: "knows", sector: null } }, "from_line");
      await off({ to: { line: "holds", sector: "guild" } }, "to_sector");
      await off({ from: { eventRole: "payer" } }, "from_event_role");
      await off({ to: { money: "bribe", side: "payer" } }, "to_money");
      await off({ to: { money: "gift", side: "giver" } }, "to_side");
      await off({ join: ["contracts_with", "knows"] }, "join");
    },

  "until the hypothesis test is registered a check is refused hypotheses_unreadable; outside a session not_a_member":
    async (s) => {
      const w = await world(s, { hypothesisTest: false });
      refusedWith(
        await act(w, defineCheck, { check: null, name: "x", condition: DOOR, denominator: "y", reason: "It is so." }),
        "hypotheses_unreadable",
      );
      refusedWith(
        await act(
          w,
          defineCheck,
          { check: null, name: "x", condition: DOOR, denominator: "y", reason: "It is so." },
          w.ctx.sessionless,
        ),
        "not_a_member",
      );
    },

  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "an administrator who sees a project they never joined does not switch its checks, and does once they have joined":
    async (s) => {
      const w = await world(s);
      const defined = { check: null, name: "Door", condition: DOOR, denominator: "posts", reason: "It is so." };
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
    const { check } = await wrote(w, defineCheck, {
      check: null,
      name: "Door",
      condition: DOOR,
      denominator: "posts",
      reason: "It is so.",
    });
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
        reason: "It is so.",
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
        {
          check,
          version: 1,
          derivation: [post, next, contract],
          denominator: "posts in government",
          counted: 1,
          found: "2026-12-21T17:30:00.250Z",
          removed: [],
        },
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
    const { check } = await wrote(w, defineCheck, {
      check: null,
      name: "Door",
      condition: DOOR,
      denominator: "posts",
      reason: "It is so.",
    });
    await wrote(w, recordCheckGate, { check, version: 1, goldSet: "Known cases", falseAlarmRate: 0.1 }, w.ctx.admin);
    await fireOnce(w);
    const counted = async (ctx: typeof w.ctx.ann, project: string) =>
      (
        await looked<unknown, Page<CheckNoticed>, string>(w, checkResults, { project, after: null, limit: 10 }, ctx)
      ).items.map((one) => one.counted);
    assert.deepEqual(await counted(w.ctx.ann, PROJECT_A), [2]);
    assert.deepEqual(await counted(w.ctx.bo, PROJECT_B), [1], "a post only a document Bo may not see states");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "however much is held of one person that a reader may not see, what they may see is checked, over as many firings as it takes":
    async (s) => {
      const w = await world(s);
      const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
      const basis = { passage: onPage(document(w, true)) };
      for (let n = 0; n < 501; n += 1) {
        // Each is its own request in production; a timer lets the object commit what it has written.
        if (n % 20 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
        await line(w, pat, firm, { valid: days(null, null), basis });
      }
      const post = await line(w, pat, firm, { valid: days(null, null) });
      const vote = await voted(w, pat, await event(w, "vote", "2021-06-01", [firm]));
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      const check = (await gated(w, { from, to, join: null, order: null, hops: 0 })) as CheckId;
      const all = () =>
        value(checkNoticedBy(w.checks, w.ctx.ann, { project: PROJECT_A, check, version: 1, after: null, limit: 500 }));
      w.clock.tick = 400;
      await fireOnce(w);
      w.clock.tick = 0;
      const partway = all();
      assert.deepEqual([partway.items.length, partway.next, partway.items[0]?.counted], [500, null, null]);
      w.clock.advance(1000);
      await fireOnce(w);
      const done = all();
      assert.equal(done.items[0]?.counted, 1);
      assert.equal(
        value(
          checkNoticedBy(w.checks, w.ctx.ann, { project: PROJECT_A, check, version: 1, after: done.next, limit: 500 }),
        ).items.length,
        2,
      );
      assert.deepEqual(
        (await noticed(w, w.ctx.bo, PROJECT_B)).map((one) => [one.derivation, one.counted]),
        [[[post, vote.id], 1]],
      );

      // The other way about, all of it is one first fact's, which a firing stops within too.
      const turned = (await gated(w, { from: to, to: from, join: null, order: null, hops: 0 })) as CheckId;
      const shown = () =>
        value(
          checkNoticedBy(w.checks, w.ctx.ann, {
            project: PROJECT_A,
            check: turned,
            version: 1,
            after: null,
            limit: 500,
          }),
        );
      w.clock.advance(3_600_000);
      w.clock.tick = 400;
      for (let firing = 0; firing < 3; firing += 1) await fireOnce(w);
      w.clock.tick = 0;
      assert.deepEqual([shown().items.length, shown().next, shown().items[0]?.counted], [500, null, null]);
      w.clock.advance(1000);
      await fireOnce(w);
      assert.notEqual(shown().next, null);
      assert.equal(shown().items[0]?.counted, 1);
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a version that the last run counted nobody in is told as counted, whether or not it counted someone hidden": async (
    s,
  ) => {
    const w = await world(s);
    const holds = { line: "holds", sector: null };
    await gated(w, { from: holds, to: holds, join: null, order: DOOR.order, hops: 0 });
    await fireOnce(w);
    const firm = await entity(w, "institution", "Paving Co");
    for (const name of ["Pat Lee", "Kim Ray"]) {
      const person = await entity(w, "person", name);
      await line(w, person, firm, { valid: days("2018-01-01", "2020-12-31") });
      await line(w, person, firm, { valid: days("2021-06-01", null) });
    }
    w.clock.tick = 400;
    await fireOnce(w);
    w.clock.tick = 0;
    assert.deepEqual(
      (await noticed(w)).map((one) => one.counted),
      [0],
      "raised by a run that has not ended",
    );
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
    const { check } = await wrote(w, defineCheck, {
      check: null,
      name: "Door",
      condition: DOOR,
      denominator: "posts",
      reason: "It is so.",
    });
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

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a sector read in a file that gave way counts no more before any run, and what is noticed by an earlier one says that something went":
    async (s) => {
      const w = await world(s);
      const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
      const letter = document(w);
      await wrote(w, setSector, { entity: firm, sector: "nonprofit", basis: null });
      w.clock.advance(1000);
      await wrote(w, setSector, { entity: firm, sector: "company", basis: onPage(letter) });
      const basis = { passage: onPage(letter) };
      await line(w, pat, firm, { basis, kind: "related_to", capacity: null, valid: days(null, null) });
      const posts = [
        await line(w, pat, firm, { valid: days("2018-01-01", "2019-12-31") }),
        await line(w, pat, firm, { valid: days("2021-01-01", null) }),
      ];
      const names = new Map<string, string>();
      for (const sector of ["nonprofit", "company"]) {
        const [from, to] = [sector, null].map((one) => ({ line: "holds", sector: one }));
        names.set(await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 }), sector);
      }
      await fireOnce(w);
      const told = async (ctx = w.ctx.ann, project: string = PROJECT_A) =>
        (await noticed(w, ctx, project)).map(({ check, derivation, removed }) => [
          ...[names.get(check), derivation, removed.map(({ document: of, on }) => [of, on])],
        ]);
      assert.deepEqual(await told(), [["company", posts, []]]);
      await givesWay(w, letter);
      const after = [["nonprofit", posts, [[letter, "2026-12-21"]]]];
      assert.deepEqual(await told(), after);
      // Who couldn't see what was removed isn't told of it on an organisation.
      const bos = [["nonprofit", posts, []]];
      assert.deepEqual(await told(w.ctx.bo, PROJECT_B), bos);
      w.clock.advance(3_600_000);
      await fireOnce(w);
      assert.deepEqual([await told(), await told(w.ctx.bo, PROJECT_B)], [after, bos]);
    },

  // canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a check with an event at an end matches by whom the event names, and one put off comes after nothing": async (s) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const [firm, other] = [await entity(w, "institution", "Paving Co"), await entity(w, "institution", "Other Co")];
    const post = await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
    const vote = await voted(w, pat, await event(w, "meeting", "2021-06-01", [firm]));
    await voted(w, pat, await event(w, "meeting", "2021-07-01", [other]));
    const holds = { line: "holds", sector: null };
    const votes = { eventRole: "voted" };
    const order = { after: true, withinDays: 730 };
    const after = await gated(w, { from: holds, to: votes, join: null, order, hops: 0 });
    const first = await gated(w, { from: votes, to: holds, join: null, order: null, hops: 0 });
    await fireOnce(w);
    const found = async () =>
      new Map((await noticed(w)).map((one) => [one.check as string, [one.derivation, one.counted]]));
    assert.deepEqual(
      await found(),
      new Map([
        [after, [[post, vote.id], 1]],
        [first, [[vote.id, post], 1]],
      ]),
    );
    await wrote(w, setStatus, {
      event: vote.id,
      status: "postponed",
      attestation: { testimony: { basis: "The notice says so.", date: null } },
    });
    w.clock.advance(3_600_000);
    await fireOnce(w);
    assert.deepEqual(await found(), new Map([[first, [[vote.id, post], 1]]]), "in no order while its day is not known");
  },

  // canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
  "two events are one result however many they both name, and two that name different entities match by a line between them":
    async (s) => {
      const w = await world(s);
      const pat = await entity(w, "person", "Pat Lee");
      const [firm, town, board] = [
        await entity(w, "institution", "Paving Co"),
        await entity(w, "body", "Town of Harbor"),
        await entity(w, "body", "Harbor Board"),
      ];
      const met = await event(w, "meeting", "2021-06-01", [firm, town]);
      await wrote(w, addParticipant, taking(met, pat, "present"));
      const vote = await voted(w, pat, await event(w, "meeting", "2021-07-01", [firm, town]));
      const ends = { from: { eventRole: "present" }, to: { eventRole: "voted" }, order: null, hops: 0 };
      const shared = await gated(w, { ...ends, join: null });
      const contract = await line(w, board, firm, { kind: "contracts_with", capacity: null, valid: days(null, null) });
      const joined = await gated(w, { ...ends, from: { eventRole: "speaker" }, join: ["contracts_with"] });
      const spoke = await event(w, "meeting", "2021-05-01", [board]);
      await wrote(w, addParticipant, taking(spoke, pat, "speaker"));
      await fireOnce(w);
      assert.deepEqual(
        new Map((await noticed(w)).map((one) => [one.check as string, one.derivation])),
        new Map([
          [shared, [met.id, vote.id]],
          [joined, [spoke.id, vote.id, contract]],
        ]),
      );
      assert.equal((await noticed(w)).length, 2);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:vehp3e — Each participant cites the attestation that states it
  // canon:m3nb22 — A count is a disclosure
  "a result resting on who took part in an event is withheld from a reader who may see the event and not that": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const firm = await entity(w, "institution", "Paving Co");
    const post = await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
    const meeting = await event(w, "meeting", "2021-06-01", [firm]);
    const told = await wrote(w, setStatus, {
      event: meeting.id,
      status: "scheduled",
      attestation: { datedFact: (await dated(w, hidden, "2021-06-01")).id, passage: onPage(hidden) },
    });
    const secret = told.attestations.find((one) => "datedFact" in one.by)?.id;
    await wrote(w, addParticipant, { ...taking(meeting, pat, "voted"), attestation: secret });
    const votes = { eventRole: "voted" };
    await gated(w, { from: votes, to: { line: "holds", sector: null }, join: null, order: null, hops: 0 });
    await fireOnce(w);
    assert.deepEqual(
      (await noticed(w)).map((one) => one.derivation),
      [[meeting.id, post]],
    );
    assert.deepEqual(await noticed(w, w.ctx.bo, PROJECT_B), []);
    await voted(w, pat, meeting);
    assert.equal((await noticed(w, w.ctx.bo, PROJECT_B))[0]?.counted, 1, "once testimony he may see says the same");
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
        reason: "It is so.",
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

  // canon:m3nb22 — A count is a disclosure
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position and when a result was found tell a reader only of what they may see, and so does the order by it": async (
    s,
  ) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const ended = { valid: days("2018-01-01", "2020-12-31") };
    const [posted, held] = [await line(w, pat, firm, ended), await line(w, kim, firm, ended)];
    const hidden = document(w, true);
    const limited = { datedFact: (await dated(w, hidden, "2021-06-01")).id, passage: onPage(hidden) };
    const vote = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: limited,
      where: null,
      concerns: [],
      within: null,
    });
    const taken = async (by: string | undefined) => {
      await wrote(w, addParticipant, { ...taking(vote, pat, "voted"), attestation: by });
      await wrote(w, addParticipant, { ...taking(vote, firm, "party"), attestation: by });
    };
    await taken(vote.attestations[0]?.id);
    const open = await voted(w, kim, await event(w, "vote", "2021-07-01", [firm]));
    const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
    const check = (await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 })) as CheckId;
    const first = new Date(w.clock.now()).toISOString();
    await fireOnce(w);
    const [patsOwn, kims] = [
      [posted, vote.id],
      [held, open.id],
    ];
    const told = (items: readonly CheckNoticed[]) => items.map((one) => [one.derivation, one.found]);
    const latest = (ctx: typeof w.ctx.ann, project: typeof PROJECT_A, after: string | null = null, limit = 10) =>
      checkNoticedBy(w.checks, ctx, { project, check, version: 1, after, limit });
    assert.deepEqual(told(await noticed(w, w.ctx.bo, PROJECT_B)), [[kims, first]]);
    const pats = JSON.stringify({ check, derivation: patsOwn, version: 1 });
    assert.ok(latest(w.ctx.ann, PROJECT_A, pats).ok);
    refusedWith(latest(w.ctx.bo, PROJECT_B, pats), "position_malformed");

    w.clock.advance(3_600_000);
    const testimony = { testimony: { basis: "I was there.", date: "2021-06-01" } };
    const known = new Set(vote.attestations.map(({ id }) => id));
    const attested = await wrote(w, attest, { event: vote.id, attestation: testimony });
    const said = attested.attestations.find(({ id }) => !known.has(id))?.id;
    await taken(said);
    await wrote(w, chooseGoverning, { event: vote.id, attestation: said, reason: "It says the day." });
    const second = new Date(w.clock.now()).toISOString();
    await fireOnce(w);
    const inOrder = [
      [patsOwn, second],
      [kims, first],
    ];
    assert.deepEqual(told(value(latest(w.ctx.bo, PROJECT_B)).items), inOrder, "the latest that Bo is told of");
    assert.deepEqual(
      new Map(told(await noticed(w)) as never),
      new Map([
        [patsOwn, first],
        [kims, first],
      ] as never),
    );
    const page = await looked<unknown, Page<CheckNoticed>, string>(
      w,
      checkResults,
      { project: PROJECT_B, after: null, limit: 1 },
      w.ctx.bo,
    );
    const derivation = page.items[0]?.derivation;
    assert.deepEqual(JSON.parse(page.next ?? ""), { check, derivation, version: 1 });
    const begun = value(latest(w.ctx.bo, PROJECT_B, null, 1));
    assert.deepEqual(told(value(latest(w.ctx.bo, PROJECT_B, begun.next, 1)).items), [[kims, first]]);
    refusedWith(
      checkNoticedBy(w.checks, w.ctx.bo, { project: PROJECT_B, check, version: 2, after: null, limit: 1 }),
      "check_unknown",
    );

    w.clock.advance(3_600_000);
    await fireOnce(w);
    assert.deepEqual(told(value(latest(w.ctx.bo, PROJECT_B)).items), inOrder, "it stays while each run raises it");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a result of an event canceled and held again between runs was found, for each reader, by the statuses they see":
    async (s) => {
      const w = await world(s);
      const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
      await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
      const vote = await voted(w, pat, await event(w, "vote", "2021-06-01", [firm]));
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 });
      const hidden = document(w, true);
      const limited = { datedFact: (await dated(w, hidden, "2021-06-01")).id, passage: onPage(hidden) };
      const testimony = (basis: string) => ({ testimony: { basis, date: null } });
      const status = (said: string, attestation: object) =>
        wrote(w, setStatus, { event: vote.id, status: said, attestation });
      const fired = async () => {
        const at = new Date(w.clock.now()).toISOString();
        await fireOnce(w);
        w.clock.advance(3_600_000);
        return at;
      };
      const found = async () => [
        (await noticed(w)).map((one) => one.found),
        (await noticed(w, w.ctx.bo, PROJECT_B)).map((one) => one.found),
      ];
      const first = await fired();
      await status("canceled", testimony("It was called off."));
      await status("scheduled", testimony("It was not."));
      await fired();
      assert.deepEqual(await found(), [[first], [first]], "no run found it canceled");
      await status("canceled", testimony("It was called off after all."));
      await status("scheduled", limited);
      await fired();
      assert.deepEqual(await found(), [[first], []]);
      await status("scheduled", testimony("It was held."));
      const again = await fired();
      assert.deepEqual(await found(), [[first], [again]]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an order judged by the day of an event that bounds a line is shown to whoever reads that day, and to no one else":
    async (s) => {
      const w = await world(s);
      const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
      const hidden = document(w, true);
      const left = await wrote(w, holdEvent, {
        kind: "departure",
        status: "scheduled",
        attestation: { datedFact: (await dated(w, hidden, "2020-12-31")).id, passage: onPage(hidden) },
        where: null,
        concerns: [],
        within: null,
      });
      await wrote(w, attest, { event: left.id, attestation: { testimony: { basis: "I was there.", date: null } } });
      const ended = { from: null, to: { event: left.id, edge: "end" }, precision: "day", zone: "America/Los_Angeles" };
      const post = await line(w, pat, firm, { valid: { valid: ended } });
      const vote = await voted(w, pat, await event(w, "vote", "2021-06-01", [firm]));
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 });
      await fireOnce(w);
      assert.deepEqual(
        (await noticed(w)).map((one) => one.derivation),
        [[post, vote.id]],
      );
      assert.deepEqual(
        await noticed(w, w.ctx.bo, PROJECT_B),
        [],
        "Bo sees the line and that the event was, not its day",
      );
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a match that several lines lead to is told once, by the first a reader sees, whatever is held that they may not see":
    async (s) => {
      const w = await world(s);
      const [pat, kim, xan] = [
        await entity(w, "person", "Pat Lee"),
        await entity(w, "person", "Kim Ray"),
        await entity(w, "person", "Xan Moss"),
      ];
      const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
      const hidden = document(w, true);
      const limited = { basis: { passage: onPage(hidden) } };
      const related = { kind: "related_to", capacity: null, valid: days(null, null) };
      const contracts = { ...related, kind: "contracts_with" };
      await wrote(w, setSector, { entity: town, sector: "government", basis: null });
      const post = await line(w, pat, town, { valid: days("2018-01-01", "2020-12-31") });
      const vote = await voted(w, xan, await event(w, "vote", "2021-06-01", [firm]));
      const early = await line(w, town, firm, { ...contracts, ...limited });
      const contract = await line(w, town, firm, contracts);
      const [one, two] = [await line(w, pat, kim, related), await line(w, kim, xan, related)];
      await gated(w, { from: DOOR.from, to: { eventRole: "voted" }, join: DOOR.join, order: DOOR.order, hops: 2 });
      await fireOnce(w);
      const told = async () => [await noticed(w), await noticed(w, w.ctx.bo, PROJECT_B)];
      const [anns = [], bos = []] = await told();
      assert.deepEqual(
        [anns, bos].map((items) => items.map((item) => item.derivation)),
        [[[post, one, two, vote.id, early]], [[post, one, two, vote.id, contract]]],
      );

      w.clock.advance(3_600_000);
      const direct = await line(w, pat, xan, { ...related, ...limited });
      await fireOnce(w);
      const [shorter, same] = await told();
      assert.deepEqual(
        shorter?.map((item) => item.derivation),
        [[post, direct, vote.id, early]],
      );
      assert.deepEqual(same, bos, "a shorter way that Bo may not see");

      await wrote(w, setSector, { entity: town, sector: "nonprofit", basis: onPage(hidden) });
      w.clock.advance(3_600_000);
      await fireOnce(w);
      assert.deepEqual(await told(), [[], bos], "a sector that Bo may not see set");

      await wrote(w, setSector, { entity: town, sector: "government", basis: onPage(hidden) });
      const datedFact = (await dated(w, hidden, "2021-06-01")).id;
      const attestation = { datedFact, passage: onPage(hidden) };
      await wrote(w, setStatus, { event: vote.id, status: "canceled", attestation });
      w.clock.advance(3_600_000);
      await fireOnce(w);
      assert.deepEqual(await told(), [[], bos], "a cancellation that Bo may not see");
    },

  // canon:m3nb22 — A count is a disclosure
  "a match by more lines than one row holds is told by the last of them to a reader who sees no other": async (s) => {
    const w = await world(s);
    const [pat, kim, xan] = [
      await entity(w, "person", "Pat Lee"),
      await entity(w, "person", "Kim Ray"),
      await entity(w, "person", "Xan Moss"),
    ];
    const firm = await entity(w, "institution", "Paving Co");
    const post = await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
    const vote = await voted(w, xan, await event(w, "vote", "2021-06-01", [firm]));
    const related = { kind: "related_to", capacity: null, valid: days(null, null) };
    // Each but the last rests on a document of its own that Bo may not see: 60 and 50 lines, past the 100 of a row.
    const lines = async (from: string, to: string, count: number) => {
      const made: string[] = [];
      for (let i = 1; i < count; i += 1)
        made.push(await line(w, from, to, { ...related, basis: { passage: onPage(document(w, true)) } }));
      return [...made, await line(w, from, to, related)];
    };
    const [ones, twos] = [await lines(pat, kim, 60), await lines(kim, xan, 50)];
    await gated(w, {
      from: { line: "holds", sector: null },
      to: { eventRole: "voted" },
      join: null,
      order: DOOR.order,
      hops: 2,
    });
    await fireOnce(w);
    const told = async () => [await noticed(w), await noticed(w, w.ctx.bo, PROJECT_B)];
    const first = await told();
    assert.deepEqual(
      first.map((items) => items.map((item) => item.derivation)),
      [[[post, ones[0], twos[0], vote.id]], [[post, ones.at(-1), twos.at(-1), vote.id]]],
    );
    w.clock.advance(3_600_000);
    await fireOnce(w);
    assert.deepEqual(await told(), first, "found as the first run found it");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "after a merge of events, when a result was found is the same whether or not an attestation is hidden from the reader":
    async (s) => {
      const w = await world(s);
      const pat = await entity(w, "person", "Pat Lee");
      const hidden = document(w, true);
      const datedFact = (await dated(w, hidden, "2021-06-01")).id;
      const pairs: (readonly [Event, Event])[] = [];
      for (const name of ["Paving Co", "Other Co"]) {
        const firm = await entity(w, "institution", name);
        await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
        pairs.push([
          await voted(w, pat, await event(w, "vote", "2021-06-01", [firm])),
          await event(w, "vote", "2021-06-01", [firm]),
        ]);
      }
      const [[first], [second]] = pairs as [readonly [Event, Event], readonly [Event, Event]];
      await wrote(w, attest, { event: second.id, attestation: { datedFact, passage: onPage(hidden) } });
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 });
      await fireOnce(w);
      const bos = async () =>
        new Map((await noticed(w, w.ctx.bo, PROJECT_B)).map((one) => [one.derivation[1] as string, one.found]));
      const begun = new Date(w.clock.now()).toISOString();
      assert.deepEqual([(await bos()).get(first.id), (await bos()).get(second.id)], [begun, begun]);
      w.clock.advance(3_600_000);
      for (const [keep, absorb] of pairs)
        await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One vote." });
      const merged = new Date(w.clock.now()).toISOString();
      await fireOnce(w);
      assert.deepEqual([(await bos()).get(first.id), (await bos()).get(second.id)], [merged, merged]);
      // What the call is not told of moves nothing: another event, held by a limited document alone, is merged into one.
      w.clock.advance(3_600_000);
      const attestation = { datedFact, passage: onPage(hidden) };
      const unseen = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [], within: null };
      const { id: absorb } = await wrote(w, holdEvent, unseen);
      await wrote(w, mergeEvents, { keep: first.id, absorb, reason: "One vote." });
      await fireOnce(w);
      assert.deepEqual([(await bos()).get(first.id), (await bos()).get(second.id)], [merged, merged]);
    },

  // canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
  "within so many days is counted on local days": async (s) => {
    const w = await world(s);
    const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
    const post = await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
    const next = await voted(w, pat, await event(w, "vote", "2021-01-01", [firm]));
    await voted(w, pat, await event(w, "vote", "2021-01-02", [firm]));
    const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
    await gated(w, { from, to, join: null, order: { after: true, withinDays: 1 }, hops: 0 });
    await fireOnce(w);
    assert.deepEqual(
      (await noticed(w)).map((one) => one.derivation),
      [[post, next.id]],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a version that another follows while a pass is under way is evaluated whole by that pass": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    for (const name of ["Pat Lee", "Kim Ray", "Xan Moss"]) {
      const person = await entity(w, "person", name);
      await line(w, person, firm, { valid: days("2018-01-01", "2020-12-31") });
      await line(w, person, firm, { valid: days("2021-06-01", null) });
    }
    const holds = { line: "holds", sector: null };
    const condition = { from: holds, to: holds, join: null, order: DOOR.order, hops: 0 };
    const check = await gated(w, condition);
    await fireOnce(w);
    const whole = await noticed(w);
    assert.deepEqual(
      whole.map((one) => one.counted),
      [3, 3, 3],
    );
    w.clock.advance(3_600_000);
    w.clock.tick = 400;
    await fireOnce(w);
    w.clock.tick = 0;
    const defined = { check, name: "Check", condition, denominator: "people", reason: "It is so." };
    await wrote(w, defineCheck, defined);
    w.clock.advance(1000);
    await fireOnce(w);
    assert.deepEqual(await noticed(w), whole);
  },

  // canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
  "a second start over the same holds is refused, the position reader is filled once, and what the checks hold is for administrators":
    async (s) => {
      let again: unknown = null;
      const w = await world(s, {
        before: (_checks, start) => {
          again = startInterestChecks(start);
        },
      });
      assert.deepEqual(again, {
        ok: false,
        code: "registration_refused",
        kernel: "scheduler",
        kernelCode: "consumer_name_taken",
      });
      refusedWith(
        registerPositionReader(w.checks, () => null),
        "slot_closed",
      );
      const late = await world(s, { positionReader: false });
      await looked(late, interestChecks, {});
      refusedWith(
        registerPositionReader(late.checks, () => null),
        "slot_closed",
      );
      assert.deepEqual(CHECK_EXPORT_CLASSES, {
        interest_check: "administrators_only",
        check_result: "administrators_only",
      });
    },
});
