import assert from "node:assert/strict";
import { reactivateProject } from "@civicsmith/kernel-authority";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { FIND_PACKAGE } from "@civicsmith/slice-find";
import { keepReport, PROJECT_JOURNAL_PACKAGE, recordClaim, setMilestone } from "@civicsmith/slice-project-journal";
import { declareBar, PROJECT_STANCES_PACKAGE, setStance, stancesNow } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, MINUTE, TIPS, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { cited } from "@civicsmith/world/slice-inquiry";
import { stancesOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { bare, condition, drawn, evidence, FIRST, stated, why } from "./support.ts";
import { projectsOf, stopAt, world } from "./world.ts";

const WORD = "Kestrel";
const HOLDING = [
  PROJECT_STANCES_PACKAGE,
  PROJECT_JOURNAL_PACKAGE,
  C.PROJECTS_PACKAGE,
  RECORD_PACKAGE as never,
  FIND_PACKAGE,
];
/** Where the word stands, in any table of whoever keeps or finds what a project's members write. */
const left = (w: World) => HOLDING.flatMap((of) => w.keeps(of, WORD));
/** Every text of the project, read three at a time. */
async function words(w: World, who = "bo") {
  const all: C.WordsKept[] = [];
  let after: string | null = null;
  do {
    const page: { readonly items: readonly C.WordsKept[]; readonly next: string | null } = await w.done(
      who,
      C.wordsKept,
      { project: TIPS, after, limit: 3 },
    );
    all.push(...page.items);
    after = page.next;
  } while (after !== null);
  return all;
}
const naming = (all: readonly C.WordsKept[]) =>
  all.flatMap(({ written }) => (written.words?.includes(WORD) ? [written.act] : []));
const asked = (over: {
  readonly what: { readonly acts: readonly string[] } | { readonly purged: string };
  readonly ground?: "confidential" | "unlawful_to_hold";
}) => ({
  project: TIPS,
  ground: { ground: over.ground ?? "confidential" },
  reason: "Told in confidence.",
  what: over.what,
});

/** A project with the word wherever a member can write one in the three packages. */
async function written(w: World) {
  const question = await drawn(w, "Who took the tips?");
  const { document } = await capture(w, "https://harbor.example.gov/roll.txt", "The roll.");
  await cited(w, question, { document, place: null });
  await w.pass(MINUTE);
  const first = await stated(w, `Whether ${WORD} shared the tips.`);
  await stated(w, "Whether the tips were shared.", { reason: `${WORD} asked.`, was: first.statement.act });
  await w.pass(MINUTE);
  await w.done("ann", C.setCondition, condition([evidence(question)], { reason: `As ${WORD} said.` }));
  await w.done("ann", C.watchWork, { project: TIPS, watched: true, reason: `For ${WORD}.` });
  const was = String(stancesNow(stancesOf(w), TIPS, [question as never])[0]?.act);
  await w.done("ann", setStance, { project: TIPS, question, to: "deferred", reason: `${WORD} is away.`, was });
  const bar = { capture: "B", connection: null } as never;
  await w.done("ann", declareBar, { project: TIPS, bar, reason: `${WORD} wants it.`, was: null });
  await w.pass(MINUTE);
  const day = { milestone: null, day: "2027-02-01", waitsFor: [{ question }], reason: null, was: null };
  await w.done("bo", setMilestone, { project: TIPS, name: bare(`${WORD}'s day`), ...day });
  const report = { project: TIPS, question: null, text: bare(`${WORD} told us.`), rests: [], corrects: null };
  await w.done("bo", keepReport, report);
  const claim = { project: TIPS, text: bare(`That ${WORD} knew.`), from: null, body: null, acknowledged: [] };
  await w.done("bo", recordClaim, claim);
  await w.done("ann", C.closeProject, { project: TIPS, as: "resolved", why: `${WORD} left.`, supersededBy: null });
  await w.done("ann", C.reopenProject, { project: TIPS, reason: `${WORD} is back.` });
  await w.settle();
  return question;
}

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "one word is found in every text of a project, and one act removes it from all three packages for good": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await written(w);
    const all = await words(w);
    const acts = naming(all);
    assert.deepEqual([...new Set(all.map(({ on }) => on))].sort(), [
      ...["bar", "claim", "condition", "life", "milestone", "objective", "report", "stance", "watch"],
    ]);
    assert.equal(acts.length, 11);
    const whole = await w.done("bo", C.wordsKept, { project: TIPS, ...FIRST });
    assert.deepEqual(all, whole.items);
    const instants = all.map(({ at }) => at);
    assert.deepEqual(instants, [...instants].sort().reverse());
    assert.deepEqual(
      all.filter(({ on }) => on === "objective").map(({ written: { words: said }, stands }) => [said, stands]),
      [
        ["Whether the tips were shared.", true],
        [`${WORD} asked.`, true],
        [`Whether ${WORD} shared the tips.`, false],
      ],
    );
    assert.deepEqual(await why(w.ask("bo", C.expungeFromProject, asked({ what: { acts: [...acts, "pw-none"] } }))), [
      "nothing_there",
      [{ name: "act", value: "pw-none" }],
    ]);
    const address = { ...asked({ what: { acts } }), reason: "https://harbor.example.gov/paid" };
    assert.equal(await w.refused("bo", C.expungeFromProject, address), "text_malformed");
    assert.equal(
      await w.refused("bo", C.expungeFromProject, asked({ what: { acts } }), { password: null }),
      "password_required",
    );
    assert.equal(await w.refused("dee", C.expungeFromProject, asked({ what: { acts } })), "not_a_participant");
    const demanded = { ground: "lawful_demand", demandKind: "a_letter", demand: "No. 4" } as const;
    const demand = { ...asked({ what: { acts } }), ground: demanded };
    assert.equal(await w.refused("bo", C.expungeFromProject, demand), "demand_kind_unlisted");
    assert.notDeepEqual(left(w), []);

    // canon:5mwm51 — Recovery from interruption, and overlapping runs
    stopAt(w, 1);
    await assert.rejects(w.ask("bo", C.expungeFromProject, asked({ what: { acts } })));
    const { objective } = await w.done("bo", C.readProject, { project: TIPS });
    assert.equal(objective?.statement.words, "Whether the tips were shared.");
    assert.deepEqual(await w.done("bo", C.expungeFromProject, asked({ what: { acts } })), { expunged: true });
    await w.settle();
    assert.deepEqual(left(w), []);
    const after = await words(w);
    assert.equal(after.length, all.length);
    assert.equal(after.filter(({ written: { gone } }) => gone === "expunged").length, acts.length + 1);
    // Whatever the words were part of stands as it did.
    const page = await w.done("bo", C.readProject, { project: TIPS });
    assert.deepEqual([page.condition?.why.words, page.condition?.needs.length], [null, 1]);
    assert.equal(page.last.objective, objective?.statement.act);
    assert.deepEqual(await w.done("bo", C.expungeFromProject, asked({ what: { acts } })), { expunged: true });
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a hold keeps confidential words in all three packages, lets the unlawful go, and is not told of what was purged":
    async (state, env) => {
      const w = world(state, env);
      const question = await written(w);
      const acts = naming(await words(w));
      const before = left(w);
      const told = (after: C.ProjectWorkPosition | null) =>
        C.projectWorkExpungedUnderHold(projectsOf(w), TIPS, after, 10);
      for (const [hold, code] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        w.here.hold = hold;
        assert.equal(await w.refused("bo", C.expungeFromProject, asked({ what: { acts } })), code);
        assert.deepEqual(left(w), before);
      }
      assert.deepEqual(told(null).expunged, []);
      const purged = asked({ what: { purged: question } });
      assert.deepEqual(await w.done("bo", C.expungeFromProject, purged), { expunged: "not_said" });
      w.here.hold = true;
      const unlawful = asked({ what: { acts }, ground: "unlawful_to_hold" });
      assert.deepEqual(await w.done("bo", C.expungeFromProject, unlawful), { expunged: true });
      await w.settle();
      assert.deepEqual(left(w), []);
      const { expunged, next } = told(null);
      assert.deepEqual(
        expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[TIPS, "unlawful_to_hold", "bo", "in_place"]],
      );
      assert.deepEqual(told(next), { expunged: [], next });
      // The act itself says it, so a copy put back tells it too.
      const { rebuild } = C.projectsRebuild(projectsOf(w));
      for (let from = rebuild(null); from !== null; from = rebuild(from));
      assert.deepEqual(told(null), { expunged, next });
      const none = asked({ what: { purged: MINE } });
      assert.deepEqual(await w.done("bo", C.expungeFromProject, none), { expunged: "not_said" });
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "the words of a look at what was purged since are shown to nobody, and go by the id of what was purged": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    await stated(w, "Whether the tips were shared.");
    await w.done("ann", C.setCondition, condition([evidence(question)]));
    await w.pass(MINUTE);
    const { document } = await capture(w, "https://harbor.example.gov/roll.txt", "The roll.");
    await cited(w, question, { document, place: null });
    await w.settle();
    const [flag] = (await w.done("ann", C.flagsOn, { project: TIPS, ...FIRST })).items;
    assert.equal(flag?.on, "work");
    const look = { project: TIPS, on: "work", note: bare(`${WORD} wrote it.`), seen: String(flag?.stamp) };
    await w.done("ann", C.lookedAtFlag, look);
    assert.equal(naming(await words(w)).length, 1);
    await w.purge(document as never);
    assert.equal(naming(await words(w)).length, 0);
    assert.notDeepEqual(left(w), []);
    const purged = asked({ what: { purged: document } });
    assert.deepEqual(await w.done("bo", C.expungeFromProject, purged), { expunged: "not_said" });
    await w.settle();
    assert.deepEqual(left(w), []);
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "why the work is watched stands while it is, and why a project was closed until it is open again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    await stated(w, "Whether the tips were shared.");
    const set = await w.done("ann", C.setCondition, condition([evidence(question)]));
    await w.done("ann", C.watchWork, { project: TIPS, watched: true, reason: "It isn't settled." });
    // The watches are made to fit by an act that has no words.
    await w.done("ann", C.setCondition, condition([evidence(question, { capture: "A" })], { was: set.act }));
    const standing = async (on: C.WordsKept["on"]) =>
      (await words(w)).filter((one) => one.on === on).map(({ stands }) => stands);
    assert.deepEqual(await standing("watch"), [true]);
    await w.done("ann", C.closeProject, { project: TIPS, as: "abandoned", why: "No time.", supersededBy: null });
    assert.deepEqual([await standing("watch"), await standing("life")], [[false], [true]]);
    await w.pass(MINUTE);
    await w.done("ann", reactivateProject, { project: TIPS as never });
    assert.deepEqual(await standing("life"), [false]);
  },
});
