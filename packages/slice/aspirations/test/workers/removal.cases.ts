// Every text kept, removing what may not be held, a project purged, the feeds, and a team's copy put back.
import assert from "node:assert/strict";
import * as store from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { DAY, DUES, MINE, TIPS, type World } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  ASPIRATIONS_PACKAGE,
  aspirationsChangedAfter,
  aspirationsExpungedUnderHold,
  aspirationsRebuild,
  aspirationWords,
  closeGoal,
  contacts,
  departFromAspiration,
  expungeFromAspirations,
  judgeContact,
  linkObjective,
  pursuit,
  readAspiration,
  readGoal,
  recordDeadEnd,
  retireAspiration,
  reviseAspiration,
  reviseGoal,
} from "../../contract.ts";
import { aimed, aspired, aspiringOf, say, world } from "./world.ts";

/** Ends one storage operation, which the platform allows thirty seconds, as requests in production are apart. */
const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

const TEAM = { of: "team" } as const;
const own = (project: string) => ({ of: "project", project }) as const;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const wordsOf = async (w: World, who: string, of: string) =>
  (await w.done(who, aspirationWords, { of, after: null, limit: 200 })).items;

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "every text written is found by its act and goes for good, and what was done stays": async (state, env) => {
    const w = world(state, env);
    const board = await entity(w, "body", "The Water Board");
    const aims = { entities: [board] };
    const bad = say("Marta's number is unlisted.");
    const team = await aspired(w, TEAM, bad.words, aims);
    const tips = await aspired(w, own(TIPS), "Help the board.", aims, "bo");
    const { aspiration } = team;
    const again = { aspiration, ...aims, progressions: [], acknowledged: [], reason: bad };
    await w.done("ann", reviseAspiration, { ...again, statement: bad, was: team.statement.act });
    const depart = { project: TIPS, aspiration, reason: bad };
    for (const departs of [true, false]) await w.done("bo", departFromAspiration, { ...depart, departs });
    await w.done("bo", judgeContact, { a: aspiration, b: tips.aspiration, contradict: true, why: bad });
    await w.done("bo", recordDeadEnd, { aspiration, project: TIPS, note: bad });
    const { goal, statement } = await aimed(w, bad.words, aspiration, "bo");
    const more = { goal, statement: bad, bounds: bad, reason: bad, acknowledged: [] };
    await w.done("bo", reviseGoal, { ...more, was: statement.act });
    await w.done("bo", linkObjective, { goal, project: TIPS, serves: true, why: bad });
    await w.done("bo", closeGoal, { goal, reason: bad });
    await w.done("ann", retireAspiration, { aspiration, taught: bad });

    const kept = [...(await wordsOf(w, "bo", aspiration)), ...(await wordsOf(w, "bo", goal))];
    assert.deepEqual(
      kept.map((one) => [one.on, one.text, one.stands]),
      [
        ["aspiration", "taught", true],
        ["dead_end", "note", true],
        ["contact", "why", true],
        ["departure", "why", true],
        ["departure", "why", false],
        ["aspiration", "statement", true],
        ["aspiration", "why", true],
        ["aspiration", "statement", false],
        ["goal", "why", true],
        ["objective_link", "why", true],
        ["goal", "statement", true],
        ["goal", "bounds", true],
        ["goal", "why", true],
        ["goal", "statement", false],
        ["goal", "bounds", false],
      ],
    );
    // Whoever may not read the project's thinking is not told that there is more.
    assert.deepEqual([...new Set((await wordsOf(w, "dee", aspiration)).map((one) => one.on))], ["aspiration"]);
    const departed = kept.find((one) => one.on === "departure")?.written.act ?? "";
    const act = { acts: [departed], ground: UNLAWFUL, reason: "It is hers." };
    assert.equal(await w.refused("dee", expungeFromAspirations, act), "nothing_there");
    const acts = [...new Set(kept.map((one) => one.written.act))];
    const all = { ...act, acts };
    assert.equal(await w.refused("bo", expungeFromAspirations, all, { password: null }), "password_required");
    const link = { ...all, reason: "example.org/paid?q=marta" };
    assert.equal(await w.refused("bo", expungeFromAspirations, link), "text_malformed");
    const demand = { ground: "lawful_demand", demandKind: "no_such_kind", demand: "D-1" } as const;
    const unlisted = await w.ask("bo", expungeFromAspirations, { ...all, ground: demand });
    assert.deepEqual(unlisted.ok ? null : [unlisted.code, unlisted.facts], [
      "demand_kind_unlisted",
      [{ name: "kind", value: "no_such_kind" }],
    ]);
    await w.done("bo", expungeFromAspirations, all);
    assert.deepEqual(w.keeps(ASPIRATIONS_PACKAGE, "Marta"), []);
    const gone = [...(await wordsOf(w, "bo", aspiration)), ...(await wordsOf(w, "bo", goal))];
    assert.deepEqual(
      gone.map((one) => [one.on, one.text, one.by, one.written.act, one.written.words]),
      kept.map((one) => [one.on, one.text, one.by, one.written.act, null]),
    );
    const twice = await w.ask("bo", expungeFromAspirations, { ...all, acts: [departed] });
    assert.deepEqual(twice.ok ? null : [twice.code, twice.facts], [
      "nothing_there",
      [{ name: "act", value: departed }],
    ]);
  },

  // canon:343836 — When members change the same thing at once, both changes stand
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "nobody who read words before they were expunged writes them back by the act that wrote them": async (state, env) => {
    const w = world(state, env);
    const { aspiration, statement } = await aspired(w, TEAM, "Marta's number.");
    const { goal, statement: said } = await aimed(w, "Marta's number.");
    const again = { statement: say("Marta's number."), reason: say("Clearer."), acknowledged: [] };
    const both = async (was: string | null, wasGoal: string | null) => [
      await w.refused("ann", reviseAspiration, { ...again, aspiration, entities: [], progressions: [], was }),
      await w.refused("ann", reviseGoal, { ...again, goal, bounds: say("A year."), was: wasGoal }),
    ];
    assert.deepEqual(await both(null, null), ["moved", "moved"]);
    const acts = [statement.act, said.act];
    await w.done("ann", expungeFromAspirations, { acts, ground: UNLAWFUL, reason: "It is hers." });
    assert.equal((await w.done("bo", readAspiration, { aspiration })).aspiration.statement.words, null);
    assert.equal((await w.done("bo", readGoal, { goal })).goal.bounds.words, null);
    assert.deepEqual(await both(statement.act, said.act), ["moved", "moved"]);
    assert.deepEqual(await both(null, null), ["accepted", "accepted"]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold keeps confidential words, over the project they were written in or any in the team, and the rest is told":
    async (state, env) => {
      const w = world(state, env);
      const aspiring = aspiringOf(w);
      const told = () => {
        const { expunged } = aspirationsExpungedUnderHold(aspiring, null, 50);
        return expunged.map((one) => [one.over, one.ground, one.by, one.hold]);
      };
      const ofTips = async () => (await aspired(w, own(TIPS), "A name.", {}, "bo")).statement.act;
      const ofTeam = async () => (await aspired(w, TEAM, "A name.")).statement.act;
      const removed = async (acts: readonly string[], ground: "confidential" | "unlawful_to_hold") =>
        w.refused("ann", expungeFromAspirations, { acts, ground: { ground }, reason: "It names her." });
      w.here.hold = TIPS;
      assert.equal(await removed([await ofTips()], "confidential"), "hold_in_place");
      assert.equal(await removed([await ofTeam()], "confidential"), "hold_in_place");
      assert.equal(await removed([(await aspired(w, own(DUES), "A name.")).statement.act], "confidential"), "accepted");
      assert.deepEqual(told(), []);
      assert.equal(await removed([await ofTips()], "unlawful_to_hold"), "accepted");
      w.here.hold = null;
      assert.equal(await removed([await ofTeam()], "confidential"), "hold_unknown");
      assert.equal(await removed([await ofTips(), await ofTeam()], "unlawful_to_hold"), "accepted");
      assert.deepEqual(told(), [
        [TIPS, "unlawful_to_hold", "ann", "in_place"],
        [null, "unlawful_to_hold", "ann", "unknown"],
      ]);
    },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "what hung on a purged project's aspiration is answered to nobody, and is gone within a day; the feed goes on":
    async (state, env) => {
      const w = world(state, env);
      const aspiring = aspiringOf(w);
      w.here.projects.get(DUES)?.joined.add("bo");
      const board = await entity(w, "body", "The Water Board");
      const team = await aspired(w, TEAM, "Watch the board.", { entities: [board] });
      const tips = await aspired(w, own(TIPS), "Help the board.", { entities: [board] }, "bo");
      const pair = { a: team.aspiration, b: tips.aspiration, contradict: true, why: say("Opposed to the tips.") };
      await w.done("bo", judgeContact, pair);
      await w.done("bo", recordDeadEnd, {
        aspiration: tips.aspiration,
        project: DUES,
        note: say("Nobody at the tips."),
      });
      await w.done("bo", recordDeadEnd, { aspiration: team.aspiration, project: TIPS, note: say("Nor by the tips.") });
      const { goal } = await aimed(w, "Meet the board.", tips.aspiration, "bo");
      await w.done("bo", linkObjective, { goal, project: TIPS, serves: true, why: null });
      const { changes, next } = aspirationsChangedAfter(aspiring, null, 50);
      assert.deepEqual(
        changes.map((one) => [one.did, one.by, one.project]),
        [
          ["aspiration_changed", "ann", null],
          ["aspiration_changed", "bo", TIPS],
          ["contact_judged", "bo", null],
          ["aspiration_changed", "bo", DUES],
          ["aspiration_changed", "bo", TIPS],
          ["goal_changed", "bo", null],
          ["goal_changed", "bo", TIPS],
        ],
      );
      assert.deepEqual(aspirationsChangedAfter(aspiring, changes[4]?.position ?? null, 1).changes, changes.slice(5, 6));

      await w.settle();
      await store.purge(w.store, "oakland-team" as never, { form: "bundle", bundle: TIPS });
      const left = async () => [
        (await w.done("bo", contacts, { aspiration: null, after: null, limit: 50 })).items,
        (await wordsOf(w, "bo", team.aspiration)).map((one) => one.written.words),
        (await w.done("bo", readGoal, { goal })).goal.under,
        (await w.done("bo", readGoal, { goal })).goal.objectives,
      ];
      const nothing = [[], ["Watch the board."], null, []];
      assert.deepEqual(await left(), nothing);
      assert.notDeepEqual(w.keeps(ASPIRATIONS_PACKAGE, "tips"), []);
      await w.pass(2 * DAY);
      assert.deepEqual(w.keeps(ASPIRATIONS_PACKAGE, "tips"), []);
      assert.deepEqual(w.keeps(ASPIRATIONS_PACKAGE, tips.aspiration), []);
      assert.deepEqual(await left(), nothing);
      // The feed's last rows went with the project; what comes next still comes after every position it gave.
      await aspired(w, TEAM, "Watch the port.");
      assert.equal(aspirationsChangedAfter(aspiring, next, 50).changes.length, 1);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a team's copy put back holds all but the feeds, which go on past the last position given": async (state, env) => {
    const w = world(state, env);
    const aspiring = aspiringOf(w);
    const { aspiration } = await aspired(w, TEAM, "Watch the board.");
    await pause();
    await aspired(w, own(MINE), "Find the land deal.");
    w.here.hold = true;
    const { goal, statement } = await aimed(w, "Meet the board.", aspiration, "bo");
    await w.done("bo", linkObjective, { goal, project: TIPS, serves: true, why: null });
    await w.done("ann", expungeFromAspirations, { acts: [statement.act], ground: UNLAWFUL, reason: "It is hers." });
    await pause();
    const [changed, removed] = [
      aspirationsChangedAfter(aspiring, null, 50),
      aspirationsExpungedUnderHold(aspiring, null, 50),
    ];
    assert.deepEqual([changed.changes.length, removed.expunged.length], [4, 1]);
    const asked = { aspiration, after: null, limit: 50 };
    const before = await w.done("bo", pursuit, asked);
    const taken = takeCopy(store as never, state, w.store, ASPIRATIONS_PACKAGE.name);

    await state.storage.deleteAll();
    const again = world(state, env);
    await again.ready();
    await pause();
    putBack(store as never, again.store, ASPIRATIONS_PACKAGE.name, taken);
    rebuilt(aspirationsRebuild(aspiringOf(again)));
    await pause();
    const mine = differing(state, taken).filter((name) => name.includes("slice-aspirations"));
    assert.deepEqual(
      mine,
      ["changed", "under_hold"].map((name) => `meaning/slice-aspirations/${name}`),
    );
    assert.deepEqual(await again.done("bo", pursuit, asked), before);
    await pause();
    // Whoever read either feed before reads on in the copy from where they were, and misses nothing done there.
    again.here.hold = true;
    const { statement: later } = await aspired(again, TEAM, "Watch the port.");
    const more = { acts: [later.act], ground: UNLAWFUL, reason: "It is hers." };
    await again.done("ann", expungeFromAspirations, more);
    assert.equal(aspirationsChangedAfter(aspiringOf(again), changed.next, 50).changes.length, 1);
    assert.equal(aspirationsExpungedUnderHold(aspiringOf(again), removed.next, 50).expunged.length, 1);
  },
});
