// What members give an account of, who takes it back, and what is removed for good: reports, interviews, shared notes,
// claims, and words a member keeps for themself alone.
import assert from "node:assert/strict";
import { endStep, planStep, startStep } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DRAFTED, MINE, own, PAGE, TIPS, value, type World, world } from "./support.ts";

const WHY = "It may not be held.";
const share = async (w: World, words: string, who: "bo" | "dee" = "bo") => {
  w.here.notes.n1 = { by: who, text: words };
  return (await w.done(who, C.shareNote, { project: TIPS, note: "n1", acknowledged: [] })).shared;
};
const claim = async (w: World, words: string, given: object = {}, who: "ann" | "bo" = "bo") =>
  (
    await w.done(who, C.recordClaim, {
      project: TIPS,
      text: own(words),
      from: null,
      body: null,
      acknowledged: [],
      ...given,
    })
  ).claim;
const accounts = async (w: World, who: "ann" | "bo" | "eve" = "bo", kinds: null | ["claim"] = null) =>
  (await w.done(who, C.accounts, { project: TIPS, kinds, ...PAGE })).items;
const report = async (w: World, words: string, given: object = {}, who: "ann" | "bo" = "bo") =>
  (
    await w.done(who, C.keepReport, {
      project: TIPS,
      question: null,
      text: own(words),
      rests: [],
      corrects: null,
      ...given,
    })
  ).report;
const expunge = (acts: readonly string[], ground: object = { ground: "unlawful_to_hold" }, project: string = TIPS) =>
  ({ project, acts, ground, reason: WHY }) as never;

export const Cases = casesObject({
  // canon:1kymdt — The intake interview asks the same questions with or without the assistant
  // canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
  // canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
  "an interview is kept as recalled, and a claim in it is something to find until a member ties what was found": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const answers = [
      { to: "what_happened", answer: own("The clerk said it was paid in May.") },
      { to: "what_you_want", answer: { words: "The receipt.", drafted: DRAFTED } },
    ] as const;
    const kept = { project: TIPS, answers, step: null, corrects: null, acknowledged: [] };
    assert.equal(
      await w.refused("bo", C.keepInterview, { ...kept, answers: [answers[0], answers[0]] }),
      "text_malformed",
    );
    const { interview } = await w.done("bo", C.keepInterview, kept);
    assert.deepEqual(
      interview.answers.map(({ to, answer }) => [to, answer.words, answer.drafted]),
      [
        ["what_happened", "The clerk said it was paid in May.", null],
        ["what_you_want", "The receipt.", DRAFTED],
      ],
    );
    const from = interview.interview;
    assert.equal(
      await w.refused("bo", C.recordClaim, {
        project: TIPS,
        text: own("It was June."),
        from,
        body: null,
        acknowledged: [],
      }),
      "not_in_account",
    );
    const said = await claim(w, "it was paid in May", { from }, "ann");
    assert.deepEqual(said.stands, { is: "as_recalled", looked: "not_yet" });
    const plan = {
      work: "Find the receipt.",
      place: { on: "project", project: TIPS },
      project: null,
      day: null,
      apart: [],
      start: false,
    } as const;
    const { step } = (await w.done("bo", planStep, plan)).step;
    const tie = async (one: object) =>
      (await w.done("bo", C.tieToClaim, { project: TIPS, claim: said.claim, tie: one as never })).claim.stands;
    await tie({ step });
    await w.done("bo", startStep, { step, takeOver: false });
    assert.deepEqual(
      (await accounts(w, "bo", ["claim"])).map((one) => "stands" in one && one.stands),
      [{ is: "as_recalled", looked: "looking" }],
    );
    await w.done("bo", endStep, { step, note: null });
    const receipt = await w.read("A receipt.");
    assert.deepEqual(await tie({ found: null }), { is: "as_recalled", looked: "looked_not_found" });
    const found = await tie({ found: { record: receipt } });
    assert.deepEqual(found.is === "found" && [found.found, found.by], [{ record: receipt }, "bo"]);
    // The claim stays the member's own words.
    const [one] = await accounts(w, "bo", ["claim"]);
    assert.equal(one !== undefined && "text" in one && one.text.words, "it was paid in May");
  },

  // canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
  // canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
  "its author alone takes a note back, nobody once they have left, and a claim quoted from it goes with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const person = await w.entity("person", "Rosa Lindqvist");
    w.here.notes.n2 = { by: "bo", text: "Rosa Lindqvist told me." };
    assert.equal(await w.refused("dee", C.shareNote, { project: TIPS, note: "n2", acknowledged: [] }), "note_unknown");
    const warned = await w.ask("bo", C.shareNote, { project: TIPS, note: "n2", acknowledged: [] });
    assert.deepEqual(warned, { ok: false, code: "person_unacknowledged", items: [person] });
    const shared = await share(w, "The wharfinger told me in May.");
    const quoted = await claim(w, "told me in May", { from: shared.note }, "ann");
    // A later change of the note never reaches what was shared.
    w.here.notes.n1 = { by: "bo", text: "Nothing." };
    const take = (account: string) => ({ project: TIPS, account });
    for (const who of ["ann", "dee"] as const)
      assert.equal(await w.refused(who, C.withdrawAccount, take(shared.note)), "not_yours_to_withdraw");
    const late = await share(w, "Dee's own word.", "dee");
    w.here.left.add("dee");
    assert.equal(await w.refused("ann", C.withdrawAccount, take(late.note)), "not_yours_to_withdraw");
    await w.done("bo", C.withdrawAccount, take(shared.note));
    assert.equal(await w.refused("bo", C.withdrawAccount, take(shared.note)), "withdrawn_already");
    const all = new Map(
      (await accounts(w, "eve")).map((one) => ["note" in one ? one.note : "claim" in one ? one.claim : "", one]),
    );
    const words = (id: string) => {
      const one = all.get(id);
      return one !== undefined && "text" in one ? [one.text.words, one.text.gone] : [];
    };
    assert.deepEqual(
      [words(shared.note), words(quoted.claim), words(late.note)],
      [
        [null, "withdrawn"],
        [null, "withdrawn"],
        ["Dee's own word.", null],
      ],
    );
    const { withdrawn } = all.get(shared.note) as C.SharedNote;
    assert.equal(withdrawn?.by, "bo");
    // Withdrawing destroys nothing: whoever finds that the words may not be held still has them removed.
    const kept = (await w.done("ann", C.projectWordsKept, { project: TIPS, ...PAGE })).items.find(
      (one) => one.written.act === shared.text.act,
    );
    assert.deepEqual([kept?.written.words, kept?.stands], [null, false]);
    assert.notDeepEqual(w.keeps("wharfinger"), []);
    await w.done("ann", C.expungeFromProject, expunge([shared.text.act]));
    assert.deepEqual([w.keeps("wharfinger told me"), w.keeps("told me in May")], [[], []]);
  },

  // canon:e2q1k0 — Status report
  // canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
  // canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
  "a report's draft tells what the record says since the last, and a report is corrected and never changed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    const draft = async () =>
      (await w.done("bo", C.draftReport, { project: TIPS, question: null, ...PAGE })).lines.items.map(
        ({ says }) => says,
      );
    assert.deepEqual(await draft(), ["leg_added", "question_drawn_on"]);
    const first = await report(w, "We asked for the receipt.", { rests: [asked] });
    assert.deepEqual(await draft(), []);
    await w.conclude(asked, "first");
    assert.deepEqual(await draft(), ["concluded"]);
    const second = await report(w, "We have it.", { corrects: first.report }, "ann");
    const { items } = await w.done("bo", C.reports, { project: TIPS, question: null, ...PAGE });
    assert.deepEqual(
      items.map((one) => [one.text.words, one.correctedBy, one.rests.length]),
      [
        ["We have it.", [], 0],
        ["We asked for the receipt.", [second.report], 1],
      ],
    );
    assert.equal(
      await w.refused("bo", C.withdrawAccount, { project: TIPS, account: first.report }),
      "not_yours_to_withdraw",
    );
    // One on a question is told only to who sees the question.
    const secret = await w.question("Who told us?", { project: MINE });
    await w.draw(secret, "ann");
    await report(w, "She did.", { question: secret }, "ann");
    const seen = await w.done("bo", C.reports, { project: TIPS, question: null, ...PAGE });
    assert.deepEqual([seen.items.length, seen.withheld], [2, true]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "words expunged are gone from every table, and what they were part of stands as it did": async (state, env) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    await w.objective("Whether the wharfinger was paid.");
    const { last } = await w.page();
    await w.objective("Whether it was paid.", { reason: "The wharfinger is nobody's matter.", was: last.objective });
    const made = await w.conclude(asked, "first", { falsifier: { stated: "The wharfinger says so." } });
    const kept = await w.done("bo", C.projectWordsKept, { project: TIPS, ...PAGE });
    const told = kept.items
      .filter(({ written }) => written.words?.includes("wharfinger"))
      .map(({ on, stands, written }) => [on, stands, written.act]);
    assert.deepEqual(
      told.map(([on, stands]) => [on, stands]),
      [
        ["conclusion", true],
        ["objective", true],
        ["objective", false],
      ],
    );
    const acts = told.map(([, , act]) => String(act));
    assert.equal(await w.refused("bo", C.expungeFromProject, expunge([...acts, "act-0"])), "nothing_there");
    const demand = { ground: "lawful_demand", demandKind: "whim", demand: "A letter." };
    assert.equal(await w.refused("bo", C.expungeFromProject, expunge(acts, demand)), "demand_kind_unlisted");
    w.here.hold = true;
    assert.equal(
      await w.refused("bo", C.expungeFromProject, expunge(acts, { ground: "confidential" })),
      "hold_in_place",
    );
    await w.done("bo", C.expungeFromProject, expunge(acts));
    assert.deepEqual(w.keeps("wharfinger"), []);
    const { objective } = await w.page();
    // An act's words go together, the reason with the statement.
    assert.deepEqual([objective?.statement.gone, objective?.why?.gone], ["expunged", "expunged"]);
    const { stance } = await w.stance(asked);
    assert.deepEqual(
      [stance.state, stance.conclusion?.act, stance.conclusion?.falsifier],
      ["concluded", made.conclusion?.act, { stated: null, gone: "expunged" }],
    );
    const { expunged } = C.projectsExpungedUnderHold(w.projects, TIPS, null, 10);
    assert.deepEqual(
      expunged.map(({ ground, by, hold }) => [ground, by, hold]),
      [["unlawful_to_hold", "bo", "in_place"]],
    );
    assert.equal(await w.refused("bo", C.expungeFromProject, expunge(acts)), "nothing_there");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an account that names a document expunged loses its words, at once or, under a hold, once it is released": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [first, second] = [await w.read("One."), await w.read("Two.")];
    await report(w, "The first says aardvark.", { rests: [first] });
    await report(w, "The second says bandicoot.", { rests: [second] });
    const texts = async () =>
      (await w.done("bo", C.reports, { project: TIPS, question: null, ...PAGE })).items.map(({ text, rests }) => [
        text.gone,
        rests[0]?.gone,
      ]);
    await w.expungeDocument(first);
    await w.settle();
    assert.deepEqual(
      [await texts(), w.keeps("aardvark")],
      [
        [
          [null, false],
          ["expunged", true],
        ],
        [],
      ],
    );
    await w.expungeDocument(second, "confidential");
    w.here.hold = true;
    await w.settle();
    assert.deepEqual((await texts())[0], ["expunged", true]);
    assert.notDeepEqual(w.keeps("bandicoot"), []);
    w.here.hold = false;
    w.clock.advance(25 * 60 * 60_000);
    await w.settle();
    assert.deepEqual(w.keeps("bandicoot"), []);
  },

  // canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
  "a member's own words are checked, kept and told to them alone, whoever joins or reads after": async (state, env) => {
    const w = await world(state, env);
    const args = { project: MINE, words: "The port cheated us.", marks: [], language: "en" };
    const keep = (given: object = {}) => w.refused("ann", C.keepOwnWords, { ...args, ...given });
    assert.equal(await keep(), "own_words_unchecked");
    const sentence = {
      words: args.words,
      as: "fact",
      cites: [],
      faults: [{ code: "no_evidence", said: null }],
      stands: "not_supported",
    } as const;
    value(
      C.registerOwnWordsChecker(w.projects, async (_ctx, asked) =>
        asked.language === "xx" ? { ok: false, code: "language_unknown" as never } : { ok: true, value: [sentence] },
      ),
    );
    assert.equal(await keep({ project: TIPS }), "not_own_hidden");
    assert.equal(await keep({ language: "xx" }), "language_unknown");
    const before = await w.page("ann", MINE);
    const { own: kept } = await w.done("ann", C.keepOwnWords, args);
    assert.deepEqual(kept.kept, { words: args.words, language: "en", sentences: [sentence] });
    // No other read, count or feed of the project tells of them.
    assert.deepEqual({ ...(await w.page("ann", MINE)), progress: null }, { ...before, progress: null });
    assert.deepEqual((await w.done("ann", C.projectWordsKept, { project: MINE, ...PAGE })).items, []);
    assert.deepEqual(C.projectChangedAfter(w.projects, MINE, null, 10).changes, []);
    // Somebody joins, and the project is opened to the team: they are still hers alone, and none is added.
    w.here.positions.bo = { ...w.here.positions.bo, [MINE]: "joined" };
    const mine = (who: "ann" | "bo") => w.done(who, C.ownWords, { project: MINE, ...PAGE });
    assert.deepEqual([(await mine("bo")).items, (await mine("ann")).items], [[], [kept]]);
    assert.equal(await keep(), "not_own_hidden");
    assert.equal(await w.refused("bo", C.expungeFromProject, expunge([kept.act], undefined, MINE)), "nothing_there");
    await w.done("ann", C.expungeFromProject, expunge([kept.act], undefined, MINE));
    assert.deepEqual([(await mine("ann")).items, w.keeps("cheated")], [[{ ...kept, kept: null }], []]);
    // Whoever wrote them reads none once they have left.
    w.here.positions.ann = { [TIPS]: "owner" };
    assert.equal(await w.refused("ann", C.ownWords, { project: MINE, ...PAGE }), "project_absent");
  },
});
