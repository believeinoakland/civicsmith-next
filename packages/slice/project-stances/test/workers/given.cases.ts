import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, SECOND, TIPS, value } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  askStanceWords,
  barOf,
  bringStances,
  conclude,
  declareBar,
  drawOn,
  expungeStanceWords,
  importReader,
  projectsExpungedUnderHold,
  setStance,
  stanceOf,
  stancesChangedSince,
  stancesEmpty,
  stancesNow,
  stancesTaken,
  stanceWords,
  standOn,
  thinkingOf,
  withdrawConclusion,
} from "../../contract.ts";
import { CLAIM, concludedOn, concluding, expungeVersion, last, on, question } from "./support.ts";
import { aboveOf, joiningOf, stancesOf, world } from "./world.ts";

const reason = "Mrs Vole said so.";
const BAR = { capture: "A", connection: null } as const;

export const Cases = casesObject({
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "every text members wrote is listed, newest first, with whether it still stands": async (state, env) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    assert.equal(stancesEmpty(joining, TIPS), true);
    const { question: its } = await question(w);
    const { act } = await w.done("ann", declareBar, { project: TIPS, bar: BAR, reason: "First.", was: null });
    await w.done("ann", declareBar, { project: TIPS, bar: null, reason: "Second.", was: act });
    const { stance } = await w.done("ann", drawOn, on(its));
    await w.done("ann", standOn, { ...on(its), version: "first", reason: "Third.", was: stance.act });
    const comment = { words: "Fifth.", drafted: null };
    const stated = { falsifier: { stated: "Fourth" }, comment };
    await w.done("ann", conclude, concluding(its, await last(w, its), stated));
    const before = w.clock.now();
    await w.pass(SECOND);
    await w.done("bo", withdrawConclusion, { ...on(its), reason: "Sixth.", was: await last(w, its) });
    const at = (milliseconds: number) => new Date(milliseconds).toISOString() as never;
    assert.deepEqual([stancesEmpty(joining, TIPS), stancesChangedSince(joining, TIPS, at(before))], [false, true]);
    assert.equal(stancesChangedSince(joining, TIPS, at(w.clock.now())), false);

    const bo = await w.as("bo");
    const all = stanceWords(joining, bo, TIPS, null, 50);
    const short = all.words.map(({ on, written, stands }) => `${on} ${written.words} ${stands}`);
    assert.deepEqual(short.toSorted().length, 6);
    assert.deepEqual(short, [
      "conclusion Sixth. true",
      "conclusion Fourth false",
      "conclusion Fifth. false",
      "stance Third. false",
      "bar Second. true",
      "bar First. false",
    ]);
    // Page by page it is the same list, though one act wrote two of them.
    const paged: typeof all.words = [];
    for (let after: string | null = null, i = 0; i < 9; i += 1) {
      const page = stanceWords(joining, bo, TIPS, after, 2);
      (paged as (typeof all.words)[number][]).push(...page.words);
      after = page.next;
      if (after === null) break;
    }
    assert.deepEqual([paged, all.withheld], [all.words, false]);

    const secret = (await opened(w, "Who told Mrs Vole?", { project: MINE })) as string;
    const { stance: drawn } = await w.done("ann", drawOn, on(secret));
    assert.equal(stanceWords(joining, bo, TIPS, null, 50).withheld, false);
    await w.done("ann", setStance, { ...on(secret), to: "deferred", reason, was: drawn.act });
    assert.deepEqual(stanceWords(joining, bo, TIPS, null, 50), { ...all, withheld: true });
  },

  // canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
  // canon:8q1yq0 — A fork does not disclose the original
  "a project begun from another takes its bar and the questions it draws on, and writes over nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its } = await question(w);
    const over = await question(w, "What did the dredging cost?");
    const left = await question(w, "Who dredged it?");
    const secret = (await opened(w, "Who told Mrs Vole?", { project: MINE }, "ann")) as string;
    await w.done("ann", declareBar, { project: TIPS, bar: BAR, reason, was: null });
    await concludedOn(w, its);
    await concludedOn(w, over.question);
    await w.done("ann", drawOn, on(secret));
    const { stance } = await w.done("ann", drawOn, on(left.question));
    await w.done("ann", setStance, { ...on(left.question), to: "left", reason, was: stance.act });
    for (const [text, to] of [
      ["Who paid the dredger?", "deferred"],
      ["Who named the dredger?", "dismissed"],
    ] as const) {
      const { question: aside } = await question(w, text);
      const { stance: drawn } = await w.done("ann", drawOn, on(aside));
      await w.done("ann", setStance, { ...on(aside), to, reason, was: drawn.act });
    }
    await expungeVersion(w, over.question);

    // Bo, who owns another project, may not see one of the questions.
    w.here.projects.get(DUES)?.owners.add("bo");
    const why = "We go on from there.";
    const bo = await w.as("bo");
    assert.equal((await bringStances(joining, await w.as("cy"), DUES, TIPS, why)).ok, false);
    assert.deepEqual(await bringStances(joining, bo, TIPS, DUES, why), { ok: false, code: "not_an_owner" });
    assert.deepEqual(value(await bringStances(joining, bo, DUES, TIPS, why)), {
      ...{ withheld: true, noRoom: false },
      // The version stood on of the second was destroyed since.
      stayed: ["version"],
    });
    const stances = stancesOf(w);
    const now = () =>
      stancesNow(stances, DUES, null).map(({ question, state: stands, stands: version, everConcluded }) => [
        ...[question, stands, version?.version ?? null, everConcluded.length],
      ]);
    const brought = [
      [its, "open", "first", 0],
      [over.question, "open", null, 0],
    ];
    assert.deepEqual(now(), brought);
    const bar = value(barOf(stances, bo, DUES));
    assert.deepEqual([bar?.bar, bar?.by, bar?.why.words], [BAR, "bo", why]);
    assert.deepEqual([...value(stancesTaken(stances, bo, DUES))], [[its, "first"]]);

    // Given again, it leaves what anybody did since.
    await w.done("bo", declareBar, { project: DUES, bar: null, reason, was: bar?.why.act ?? null });
    const [first] = stancesNow(stances, DUES, null);
    await w.done("bo", setStance, { ...on(its, DUES), to: "left", reason, was: first?.act ?? "" });
    value(await bringStances(joining, bo, DUES, TIPS, why));
    assert.equal(value(barOf(stances, bo, DUES)), null);
    assert.deepEqual(now(), [[its, "left", null, 0], brought[1]]);
  },

  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "a start gone on with says nothing stayed behind of a question that came with its version": async (state, env) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its } = await question(w);
    await concludedOn(w, its);
    w.here.projects.get(DUES)?.owners.add("bo");
    const bo = await w.as("bo");
    const all = { withheld: false, noRoom: false, stayed: [] };
    assert.deepEqual(value(await bringStances(joining, bo, DUES, TIPS, "We go on from there.")), all);
    // Nobody may stand on it now, and it stands there all the same.
    await expungeVersion(w, its);
    assert.deepEqual(value(await bringStances(joining, bo, DUES, TIPS, "We go on from there.")), all);
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  "what is opened to the public has nothing that a source or a limit keeps back, and says that something is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const source = await question(w, "Who gave us the ledger?");
    const secret = (await opened(w, "Who told Mrs Vole?", { project: MINE })) as string;
    const drawn = await concludedOn(w, its);
    await w.done("ann", drawOn, on(source.question));
    await w.done("ann", drawOn, on(secret));
    const { stance } = await w.done("ann", withdrawConclusion, { ...on(its), reason, was: drawn.act });
    aboveOf(w).opened.set(TIPS, "public");
    aboveOf(w).tells.add(source.question).add(stance.act);
    const all = thinkingOf(stancesOf(w), TIPS, [], null, 50);
    const short = all.items.map((one) =>
      "withheld" in one ? one.withheld : "did" in one ? one.did : `${one.words} ${one.state} ${one.lookAgain}`,
    );
    assert.deepEqual(short, [
      "Was the lease put to a vote? open null",
      "drawn_on",
      "concluded",
      "source",
      "limited_material",
      "source",
    ]);
    assert.equal(JSON.stringify(all).includes("Vole"), false);
    const page = thinkingOf(stancesOf(w), TIPS, [], null, 2);
    assert.deepEqual([page.items, all.next], [all.items.slice(0, 2), null]);
    assert.deepEqual(thinkingOf(stancesOf(w), TIPS, [], page.next, 50).items, all.items.slice(2));
    // Nobody has judged a project that no case opened, so all of it is kept back.
    aboveOf(w).opened.clear();
  },

  // canon:962bct — An imported finding is shown against the importing team's own bar
  // canon:vat4nm — The bar is a property of a project, and nothing composes across projects
  "a finding set beside another team's is the project's own reading, against its own bar": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const { bar, reading } = importReader(stancesOf(w));
    const ann = await w.as("ann");
    assert.deepEqual([bar(ann, null), bar(ann, TIPS)], [{ capture: "B", connection: null }, null]);
    assert.equal(bar(await w.as("dee"), MINE), "undetermined");
    assert.equal(await reading(ann, TIPS, its as never), null);
    const { stance } = await w.done("ann", drawOn, on(its));
    assert.equal((await reading(ann, TIPS, its as never))?.claim, null);
    await w.done("ann", conclude, concluding(its, stance.act));
    const got = await reading(ann, TIPS, its as never);
    assert.deepEqual([got?.claim, got?.strength.connection.letter], [CLAIM, "D"]);
    const whole = value(await stanceOf(stancesOf(w), ann, TIPS, its));
    assert.deepEqual([whole.stance.conclusion?.claim, whole.reading.strength], [CLAIM, got?.strength]);
    assert.equal((await stanceOf(stancesOf(w), ann, TIPS, 7)).ok, false);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an expunging that went on under a hold is told to the package that keeps the holds, and no other": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const ann = await w.as("ann");
    const { act } = await w.done("ann", declareBar, { project: TIPS, bar: BAR, reason, was: null });
    const { act: second } = await w.done("ann", declareBar, { project: TIPS, bar: null, reason, was: act });
    const expunge = async (one: string, ground: Parameters<typeof askStanceWords>[4]) => {
      const { held } = value(await askStanceWords(joining, ann, TIPS, { acts: [one] }, ground));
      value(await expungeStanceWords(joining, ann, TIPS, held, ground, "It names her."));
    };
    await expunge(act, { ground: "confidential" });
    w.here.hold = true;
    await expunge(second, { ground: "unlawful_to_hold" });
    const { expunged, next } = projectsExpungedUnderHold(stancesOf(w), TIPS, null, 10);
    assert.deepEqual(
      expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
      [[TIPS, "unlawful_to_hold", "ann", "in_place"]],
    );
    assert.deepEqual(projectsExpungedUnderHold(stancesOf(w), TIPS, next, 10), { expunged: [], next });
  },
});
