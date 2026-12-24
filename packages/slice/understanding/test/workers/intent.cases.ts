// What the team is trying to achieve: aspirations and what departs from them, where two meet, goals, what pursuing one
// left, and the order of work they set.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { declareProgression, placeInStage } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type ArgsOf, type CallerName, DUES, MINE, PAGE, say, TIPS, type World, world } from "./support.ts";

type Declared = ArgsOf<typeof C.declareAspiration>;
const declared = async (w: World, scope: Declared["scope"], given: Partial<Declared> = {}, who: CallerName = "ann") =>
  (
    await w.done(who, C.declareAspiration, {
      scope,
      statement: say("Money goes where it was said to go."),
      entities: [],
      progressions: [],
      acknowledged: [],
      ...given,
    })
  ).aspiration;
const TEAM = { of: "team" } as const;
const ME = { of: "me" } as const;
const IN = (project: string) => ({ of: "project", project }) as const;
const inForce = async (w: World, project: string | null, who: CallerName = "ann", given = {}) =>
  w.done(who, C.aspirations, { project, members: false, retired: false, ...PAGE, ...given });
const idsOf = (page: { readonly items: readonly C.Aspiration[] }) => page.items.map((one) => one.aspiration);
const goal = async (w: World, under: string | null, who: CallerName = "ann") =>
  (
    await w.done(who, C.declareGoal, {
      statement: say("Every lease of 2026 is accounted for."),
      bounds: say("When the audit of 2026 is out."),
      under,
      acknowledged: [],
    })
  ).goal;
/** A progression bodies go through, of one stage. */
const flow = (w: World, key: string) => {
  const stage = { key: "notice", name: "notice", after: [], holds: "any", timing: null, required: "always" };
  return w.ask("ann", declareProgression, {
    key,
    name: "How a lease is made",
    follows: ["body"],
    stages: [stage],
    basis: null,
    revises: null,
  } as never);
};

export const Cases = casesObject({
  // canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
  // canon:h0msnz — An aspiration is scoped to the team, a project or a member
  "the team's aspiration is an administrator's, a project's a joined member's and a member's own theirs alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const asking = { statement: say("Every lease is public."), entities: [], progressions: [], acknowledged: [] };
    const refused = (who: CallerName, scope: Declared["scope"]) =>
      w.refused(who, C.declareAspiration, { ...asking, scope });
    w.here.positions.set(`${DUES} ann`, "uninvited");
    assert.deepEqual(
      [await refused("bo", TEAM), await refused("ann", IN(DUES)), await refused("bo", IN(MINE))],
      ["not_an_administrator", "not_a_participant", "project_absent"],
    );
    const team = await declared(w, TEAM);
    const project = await declared(w, IN(TIPS), {}, "bo");
    const own = await declared(w, ME, {}, "bo");
    const hidden = await declared(w, IN(MINE));
    assert.deepEqual([team.scope, project.scope, own.scope], [TEAM, IN(TIPS), { of: "member", member: "bo" }]);
    assert.deepEqual(idsOf(await inForce(w, TIPS, "bo")), [team.aspiration, project.aspiration, own.aspiration]);
    assert.deepEqual(idsOf(await inForce(w, null, "cy", { members: true })), [team.aspiration, own.aspiration]);
    const absent = await w.ask("bo", C.readAspiration, { aspiration: "ASP-2026-aaaaaaaaaaaaaaaa" });
    assert.deepEqual(await w.ask("bo", C.readAspiration, { aspiration: hidden.aspiration }), absent);
    const retiring = { aspiration: own.aspiration, taught: say("It was too wide.") };
    assert.equal(await w.refused("ann", C.retireAspiration, retiring), "not_your_aspiration");

    const revising = { ...asking, aspiration: team.aspiration, reason: say("It said too much.") };
    const { aspiration: now } = await w.done("ann", C.reviseAspiration, { ...revising, was: team.statement.act });
    assert.equal(now.statement.words, "Every lease is public.");
    assert.equal(await w.refused("ann", C.reviseAspiration, { ...revising, was: team.statement.act }), "moved");
    const taught = say("Leases are public only once signed.");
    const gone = await w.done("ann", C.retireAspiration, { aspiration: team.aspiration, taught });
    assert.deepEqual([gone.aspiration.state, gone.aspiration.retired?.taught.words], ["retired", taught.words]);
    assert.equal(
      await w.refused("ann", C.retireAspiration, { aspiration: team.aspiration, taught }),
      "aspiration_retired",
    );
    assert.deepEqual(idsOf(await inForce(w, null, "cy")), []);
  },

  "what an aspiration names is held, and no more than it may name": async (state, env) => {
    const w = await world(state, env);
    const asking = { scope: ME, statement: say("Every lease is public."), acknowledged: [] } as const;
    const unknown = ["ENT-2026-aaaaaaaaaaaaaaaa", "no-such-flow"];
    assert.deepEqual(
      await w.ask("bo", C.declareAspiration, {
        ...asking,
        entities: [unknown[0] ?? ""],
        progressions: ["no-such-flow"],
      }),
      { ok: false, code: "aim_unknown", items: unknown },
    );
    const many = Array.from({ length: C.AIMS_MAX + 1 }, (_, i) => `flow-${i}`);
    assert.equal(
      await w.refused("bo", C.declareAspiration, { ...asking, entities: [], progressions: many }),
      "aims_over",
    );
  },

  "a project departs from an aspiration of the team's and comes back, each with its reason, told to who may learn of it":
    async (state, env) => {
      const w = await world(state, env);
      const { aspiration } = await declared(w, TEAM);
      const asked = { project: MINE, aspiration, departs: true, reason: say("This matter is about safety.") };
      assert.equal(await w.refused("ann", C.departFromAspiration, { ...asked, departs: false }), "departure_unchanged");
      await w.done("ann", C.departFromAspiration, asked);
      const { items, departures } = await inForce(w, MINE);
      assert.deepEqual(
        [items, departures.map((one) => [one.aspiration.aspiration, one.why.words, one.by])],
        [[], [[aspiration, asked.reason.words, "ann"]]],
      );
      assert.deepEqual(idsOf(await inForce(w, null)), [aspiration]);
      const kept = async (who: CallerName) =>
        (await w.done(who, C.wordsKept, { of: aspiration, ...PAGE })).items.length;
      assert.deepEqual([await kept("ann"), await kept("bo")], [2, 1]);
      const mine = await declared(w, ME);
      assert.equal(
        await w.refused("ann", C.departFromAspiration, { ...asked, aspiration: mine.aspiration }),
        "not_the_teams",
      );
      await w.done("ann", C.departFromAspiration, { ...asked, departs: false, reason: say("It is about money too.") });
      assert.deepEqual((await inForce(w, MINE)).departures, []);
    },

  // canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
  // canon:9f1kdg — There is no arbiter and no precedence among aspirations
  "aspirations that aim at one thing, or put different questions first in one project, meet, and members say if they contradict":
    async (state, env) => {
      const w = await world(state, env);
      const [port, council] = [await w.entity("body", "The Port"), await w.entity("body", "The Council")];
      const one = await declared(w, TEAM, { entities: [port] });
      const same = await declared(w, IN(TIPS), { entities: [port] }, "bo");
      const other = await declared(w, IN(TIPS), { entities: [council] }, "bo");
      const met = async (who: CallerName = "bo") =>
        (await w.done(who, C.contacts, { aspiration: null, ...PAGE })).items;
      const [contact, ...none] = await met();
      assert.deepEqual(
        [contact?.a.aspiration, contact?.b.aspiration, contact?.entities, none],
        [one.aspiration, same.aspiration, [port], []],
      );
      const asks = [
        await w.open("Who runs the pier?", { about: [{ entity: port }] }),
        await w.open("Who votes?", { about: [{ entity: council }] }),
      ];
      for (const question of asks) await w.draw(TIPS, question);
      const now = await w.done("bo", C.contacts, { aspiration: other.aspiration, ...PAGE });
      assert.deepEqual(
        now.items.map((each) => [each.a.aspiration, each.entities, each.orderedDifferently]),
        [
          [one.aspiration, [], [TIPS]],
          [same.aspiration, [], [TIPS]],
        ],
      );
      const pair = { a: other.aspiration, b: one.aspiration };
      const judged = await w.done("bo", C.judgeContact, { ...pair, contradict: true, why: say("They pull apart.") });
      assert.deepEqual(
        judged.contact.judged.map((each) => [each.contradict, each.by, each.why?.words]),
        [[true, "bo", "They pull apart."]],
      );
      const back = await w.done("bo", C.judgeContact, { ...pair, contradict: null, why: null });
      assert.deepEqual(back.contact.judged, []);
      const away = await declared(w, ME);
      const apart = { a: away.aspiration, b: one.aspiration, contradict: true, why: null };
      assert.equal(await w.refused("ann", C.judgeContact, apart), "no_contact");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a judgment of two aspirations that meet in a hidden project alone is told to nobody outside, and goes with it":
    async (state, env) => {
      const w = await world(state, env);
      const asked: string[] = [];
      for (const label of ["The Port", "The Council"]) {
        const entity = await w.entity("body", label);
        asked.push((await declared(w, TEAM, { entities: [entity] })).aspiration);
        await w.draw(MINE, await w.open(`What does ${label} do?`, { about: [{ entity }] }));
      }
      const [a, b] = asked as [string, string];
      await w.done("ann", C.judgeContact, { a, b, contradict: true, why: say("They pull apart.") });
      const judged = async (who: CallerName) =>
        (await w.done(who, C.wordsKept, { of: b, ...PAGE })).items.filter(({ on }) => on === "contact").length;
      assert.deepEqual([await judged("ann"), await judged("bo")], [1, 0]);
      w.here.owners.delete(MINE);
      await w.cleared({ form: "bundle", bundle: MINE } as never);
      assert.deepEqual([w.keeps("They pull apart"), w.keeps(MINE)], [[], []]);
    },

  // canon:2ymgp9 — Goal
  // canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
  // canon:m3nb22 — A count is a disclosure
  "a goal is every member's to see, and a hidden project's objective under it changes no answer an outsider gets":
    async (state, env) => {
      const w = await world(state, env);
      const hidden = await declared(w, IN(MINE));
      const made = await goal(w, hidden.aspiration);
      const read = async (who: CallerName) => (await w.done(who, C.readGoal, { goal: made.goal })).goal;
      const before = await read("bo");
      assert.deepEqual([made.under, before.under], [hidden.aspiration, null]);
      const link = { goal: made.goal, project: MINE, serves: true, why: say("It asks who signed.") };
      const { goal: linked } = await w.done("ann", C.linkObjective, link);
      assert.deepEqual(
        linked.objectives.map((one) => [one.project, one.by, one.why?.words]),
        [[MINE, "ann", link.why.words]],
      );
      assert.deepEqual([await read("bo"), linked.changedAt], [before, made.changedAt]);
      assert.equal(await w.refused("ann", C.linkObjective, link), "link_unchanged");
      await w.done("ann", C.linkObjective, { ...link, serves: false, why: null });
      const said = {
        statement: say("Every lease is accounted for."),
        bounds: say("When 2027 ends."),
        acknowledged: [],
      };
      const revising = { ...said, goal: made.goal, reason: say("One year was too short."), was: made.statement.act };
      const { goal: now } = await w.done("bo", C.reviseGoal, revising);
      assert.deepEqual([now.bounds.words, now.changedAt > now.at], ["When 2027 ends.", true]);
      assert.equal(await w.refused("ann", C.reviseGoal, revising), "moved");
      const kept = (await w.done("bo", C.wordsKept, { of: made.goal, ...PAGE })).items;
      assert.deepEqual(kept.map((one) => [one.text, one.stands]).sort(), [
        ["bounds", false],
        ["bounds", true],
        ["statement", false],
        ["statement", true],
        ["why", true],
      ]);
      const { goal: closed } = await w.done("ann", C.closeGoal, { goal: made.goal, reason: say("The audit is out.") });
      assert.deepEqual([closed.state, closed.closed?.why.words], ["closed", "The audit is out."]);
      assert.equal(await w.refused("ann", C.closeGoal, { goal: made.goal, reason: say("Again.") }), "goal_closed");
      const listed = async (stands: C.GoalState) =>
        (await w.done("bo", C.goals, { under: null, state: stands, ...PAGE })).items.length;
      assert.deepEqual([await listed("open"), await listed("closed")], [0, 1]);
    },

  // canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
  // canon:z0917b — Pursuit record
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "the pursuit record keeps what was done, dead ends too, past retirement, each entry whole or not at all": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { aspiration } = await declared(w, TEAM);
    const made = await goal(w, aspiration);
    await w.done("ann", C.linkObjective, { goal: made.goal, project: MINE, serves: true, why: null });
    await w.done("bo", C.linkObjective, { goal: made.goal, project: TIPS, serves: true, why: null });
    const note = say("The clerk holds no such list.");
    const ended = await w.done("ann", C.recordDeadEnd, { aspiration, project: MINE, note });
    assert.ok(ended.entry.what === "dead_end" && ended.entry.note.words === note.words);
    await w.done("bo", C.recordDeadEnd, { aspiration, project: null, note: say("Nobody answered.") });
    await w.pass(1000);
    await w.done("ann", C.retireAspiration, { aspiration, taught: say("Ask earlier.") });
    const whatOf = (entries: readonly C.PursuitEntry[]) =>
      entries.map((one) => `${one.what} ${one.project ?? "-"}`).sort();
    const pursued = async (who: CallerName) => w.done(who, C.pursuit, { aspiration, ...PAGE });
    const shared = ["dead_end -", "declared -", "goal_opened -", `objective_linked ${TIPS}`, "retired -"];
    assert.deepEqual(whatOf((await pursued("bo")).items), shared);
    assert.deepEqual(
      whatOf((await pursued("ann")).items),
      [...shared, `dead_end ${MINE}`, `objective_linked ${MINE}`].sort(),
    );
    assert.equal((await pursued("bo")).items[0]?.what, "retired", "the newest first");

    const at = (await pursued("bo")).items[0]?.at as never;
    const asked: unknown[] = [];
    const told = {
      what: "measured",
      at,
      by: null,
      project: TIPS,
      of: "MEAS-1" as Id<string>,
      source: "projects",
    } as const;
    C.registerPursuitSource(w.understanding, "projects", async (_ctx, one) => {
      asked.push(one.projects);
      return [told];
    });
    C.registerPursuitSource(w.understanding, "requests", async () => null);
    assert.deepEqual(
      C.registerPursuitSource(w.understanding, "requests", async () => null),
      { ok: false, code: "source_taken" },
    );
    const seen: C.PursuitEntry[] = [];
    for (let after: string | null = null; ; ) {
      const page: { items: readonly C.PursuitEntry[]; next: string | null; unread: readonly string[] } = await w.done(
        "bo",
        C.pursuit,
        { aspiration, after, limit: 2 },
      );
      assert.deepEqual(page.unread, ["requests"]);
      seen.push(...page.items);
      after = page.next;
      if (after === null) break;
    }
    assert.deepEqual([whatOf(seen), asked[0]], [[...shared, `measured ${TIPS}`].sort(), [TIPS]]);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:vzyb13 — Aspirations set priority and never filter evidence
  "work serves an open gap first, then an aspiration in force where it is over what that names, and a member's own for them alone":
    async (state, env) => {
      const w = await world(state, env);
      const port = (await w.entity("body", "The Port")) as Id<string>;
      const question = (await w.open("Who runs the pier?", { about: [{ entity: port }] })) as Id<string>;
      const document = await w.read("A notice of the lease.\n");
      const flowed = await flow(w, "leasing");
      assert.ok(flowed.ok, JSON.stringify(flowed));
      await w.done("ann", placeInStage, { progression: "leasing", entity: port, stage: "notice", item: document });
      const serves = (over: Id<string>, project: Id<string> | null = null) =>
        C.workServes(w.understanding, over, project);
      await declared(w, ME, { entities: [port] }, "bo");
      assert.deepEqual([serves(question), serves(document), serves(port)], [null, null, null]);
      const mine = async (who: CallerName) => [...C.servesMine(w.understanding, await w.as(who), [question, document])];
      assert.deepEqual([await mine("bo"), await mine("ann")], [[question], []]);
      const { aspiration } = await declared(w, TEAM, { entities: [port], progressions: ["leasing"] });
      assert.deepEqual(
        [serves(question), serves(document), serves(port, TIPS)],
        ["aspiration", "aspiration", "aspiration"],
      );
      const departing = { project: TIPS, aspiration, departs: true, reason: say("It is another matter.") };
      await w.done("bo", C.departFromAspiration, departing);
      assert.deepEqual([serves(question, TIPS), serves(question, DUES)], [null, "aspiration"]);
      await w.done("ann", C.retireAspiration, { aspiration, taught: say("It was met.") });
      await declared(w, IN(DUES), { entities: [port] }, "cy");
      assert.equal(serves(question), null, "a project's counts only where it draws on the question");
      await w.draw(DUES, question);
      assert.equal(serves(question), "aspiration");
      C.registerOpenGaps(w.understanding, (over, project) => over === question && project !== DUES);
      assert.deepEqual([serves(question), serves(question, DUES)], ["objective_gap", "aspiration"]);
      assert.deepEqual(
        C.registerOpenGaps(w.understanding, () => false),
        { ok: false, code: "open_gaps_registered" },
      );
      const { changes } = C.understandingChangedAfter(w.understanding, null, 100);
      assert.ok(changes.every((one) => one.did === "aspiration_changed" && one.by !== null));
    },
});
