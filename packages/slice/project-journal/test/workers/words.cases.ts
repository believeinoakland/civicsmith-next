import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import type { ExpungeGround, PackageDeclaration } from "@civicsmith/kernel-store";
import { search } from "@civicsmith/slice-find";
import type { ActId } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, MINE, TIPS, type Who } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { bare, change, claim, drawn, expunged, FIRST, interview, milestone, paper } from "./support.ts";
import { joiningOf, journalOf, world } from "./world.ts";

type World = ReturnType<typeof world>;
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const ask = async (
  w: World,
  who: Who,
  words: Parameters<typeof C.askJournalWords>[3],
  ground: ExpungeGround = UNLAWFUL,
  project = TIPS,
) => C.askJournalWords(joiningOf(w), await w.as(who), project, words, ground);
const remove = async (w: World, who: Who, acts: readonly ActId[], ground: ExpungeGround = UNLAWFUL, project = TIPS) =>
  C.expungeJournalWords(joiningOf(w), await w.as(who), project, acts, ground, "It isn't ours to hold.");
const words = async (w: World, who: Who, project = TIPS) =>
  C.journalWords(joiningOf(w), await w.as(who), project, null, 100);

/** A checker that finds every sentence borne out by what it is said to cite. */
const checks = (w: World) => {
  const checker: C.OwnWordsChecker = async (_ctx, { words: said, marks, language }) =>
    language === "xx"
      ? { ok: false, code: "language_malformed" as ForeignCode }
      : {
          ok: true,
          value: said.split("\n").map((sentence) => {
            const mark = marks.find((one) => one.sentence === sentence);
            const { as = "fact" as const, cites = [] } = mark ?? {};
            return { words: sentence, as, cites, faults: [], stands: "supported" as const };
          }),
        };
  assert.equal(C.registerOwnWordsChecker(journalOf(w), checker).ok, true);
  assert.deepEqual(C.registerOwnWordsChecker(journalOf(w), checker), { ok: false, code: "slot_filled" });
};
const keeping = (said: string, cites: readonly JsonValue[] = [], project = MINE, language = "en") => ({
  project,
  words: said,
  marks: [{ sentence: said, as: "fact" as const, cites }],
  language,
});

export const Cases = casesObject({
  // canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
  "a member's own words are given to that member alone, and every other answer is the same with some as with none":
    async (state, env) => {
      const w = world(state, env);
      const [a, h] = [await paper(w, "one"), await paper(w, "two")];
      // Nothing is kept unchecked, nor in a project that isn't the member's own.
      assert.equal(await w.refused("ann", C.keepOwnWords, keeping("Pay them.")), "own_words_unchecked");
      checks(w);
      assert.equal(await w.refused("ann", C.keepOwnWords, keeping("Pay them.", [], TIPS)), "not_own_hidden");
      assert.equal(await w.refused("ann", C.keepOwnWords, keeping("Pay them.", [], MINE, "xx")), "language_malformed");
      const own = { project: MINE, ...FIRST };
      const everything = async () => {
        const [ctx, joining, journal] = [await w.as("ann"), joiningOf(w), journalOf(w)];
        const page = { project: MINE, ...FIRST };
        const answers: Record<string, unknown> = {
          selection: await w.done("ann", C.selection, page),
          history: await w.done("ann", C.selectionHistory, page),
          milestones: await w.done("ann", C.milestones, page),
          reports: await w.done("ann", C.reports, { ...page, question: null }),
          accounts: await w.done("ann", C.accounts, { ...page, kinds: null }),
          leaving: await w.done("ann", C.ifTheyLeave, { project: MINE, member: null }),
          items: await w.items("ann", C.PROJECT_JOURNAL_PACKAGE),
          words: C.journalWords(joining, ctx, MINE, null, 50),
          flags: C.journalFlags(joining, ctx, MINE, null, 50),
          empty: C.journalEmpty(joining, MINE),
          changed: C.journalChangedSince(joining, MINE, "2020-01-01T00:00:00Z" as never),
          feed: C.journalChangedAfter(journal, MINE, null, 50),
          held: C.journalExpungedUnderHold(journal, MINE, null, 50),
          left: C.remindersLeft(journal, MINE, "ann" as never),
        };
        w.here.projects.get(MINE)?.joined.add("bo");
        answers.others = await w.done("bo", C.ownWords, own);
        answers.malformed = await w.refused("bo", C.ownWords, { ...own, after: "none" });
        w.here.projects.get(MINE)?.joined.delete("bo");
        return answers;
      };
      const none = await everything();
      assert.deepEqual([none.empty, none.others], [true, { items: [], next: null }]);
      const cites = [{ finding: { document: a } }, { entry: h }];
      const { own: first } = await w.done("ann", C.keepOwnWords, keeping("They must pay.", cites));
      await w.done("ann", C.keepOwnWords, keeping("Pay them."));
      assert.deepEqual(await everything(), none);
      // It is kept still once somebody else has joined, and nothing more is.
      const mine = w.here.projects.get(MINE);
      w.here.projects.set(MINE, { ...(mine as NonNullable<typeof mine>), joined: new Set(["bo"]), ownMatter: false });
      assert.equal(await w.refused("ann", C.keepOwnWords, keeping("Pay them.")), "not_own_hidden");
      const page = await w.done("ann", C.ownWords, { ...own, limit: 1 });
      assert.equal(page.items[0]?.kept?.words, "Pay them.");
      assert.deepEqual((await w.done("bo", C.ownWords, own)).items, []);
      assert.equal(await w.refused(aiIn(MINE), C.ownWords, own), "class_refused");
      // What a cite names and its writer may see no longer is left out, and said to be.
      const rest = () => w.done("ann", C.ownWords, { ...own, after: page.next });
      assert.deepEqual((await rest()).items, [first]);
      assert.deepEqual([first.kept?.withheld, first.kept?.sentences[0]?.cites], [false, cites]);
      await w.purge(h);
      const now = (await rest()).items[0]?.kept;
      assert.deepEqual([now?.withheld, now?.sentences[0]?.cites], [true, [cites[0]]]);

      // Another member's act names nothing to whoever asks, and the writer's own is removed by the writer.
      const acts = { acts: [first.act] };
      assert.deepEqual(await ask(w, "bo", acts, UNLAWFUL, MINE), { ok: true, value: { held: [], gone: [] } });
      w.here.hold = true;
      const stopped = { ok: false, code: "hold_in_place", facts: [{ name: "act", value: first.act }] };
      assert.deepEqual(await ask(w, "ann", acts, CONFIDENTIAL, MINE), stopped);
      assert.deepEqual(await remove(w, "ann", [first.act], CONFIDENTIAL, MINE), stopped);
      assert.deepEqual(await ask(w, "ann", acts, UNLAWFUL, MINE), { ok: true, value: { held: [first.act], gone: [] } });
      assert.equal((await remove(w, "bo", [first.act], UNLAWFUL, MINE)).ok, true);
      assert.notEqual((await rest()).items[0]?.kept, null);
      assert.equal((await remove(w, "ann", [first.act], UNLAWFUL, MINE)).ok, true);
      assert.deepEqual((await rest()).items, [{ act: first.act, kept: null, at: first.at }]);
      assert.deepEqual(w.keeps(C.PROJECT_JOURNAL_PACKAGE, "They must pay."), []);
      assert.deepEqual(await ask(w, "ann", acts, UNLAWFUL, MINE), { ok: true, value: { held: [], gone: [first.act] } });
      // Whoever placed the hold is owed word of it, and is told nothing of what the words were.
      const { expunged: told } = C.journalExpungedUnderHold(journalOf(w), MINE, null, 10);
      assert.deepEqual(
        told.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[MINE, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.equal(C.journalEmpty(joiningOf(w), MINE), true);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a word is found nowhere once the acts that wrote it are expunged, a quotation before what it is from": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const [a, b] = [await paper(w, "one"), await paper(w, "two")];
    const WORD = "Zanzibar";
    const said = (rest: string) => `${WORD} ${rest}`;
    await change(w, [a], [], said("why"));
    const first = await milestone(
      w,
      [{ question }, { question: await drawn(w, "Who else?") }],
      "2027-02-01",
      said("vote"),
    );
    const off = { project: TIPS, milestone: first.milestone, item: { question }, reason: said("off"), was: first.act };
    await w.done("ann", C.takeOffMilestone, off);
    const report = { project: TIPS, question: null, text: bare(said("report")), rests: [b], corrects: null };
    const { report: kept } = await w.done("bo", C.keepReport, report);
    await expunged(w, b);
    const { flags } = C.journalFlags(joiningOf(w), await w.as("bo"), TIPS, null, 50);
    const flag = flags.find(({ on }) => on === kept.report);
    const look = [kept.report, bare(said("look")), flag?.stamp ?? ""] as const;
    assert.equal(C.lookAtJournalFlag(joiningOf(w), await w.as("bo"), TIPS, ...look).ok, true);
    const { interview: account } = await interview(w, { what_happened: said("told") });
    const { claim: one } = await claim(w, said("told"), { from: account }, "bo");
    await claim(w, WORD, { from: account });
    await claim(w, "It stays.");
    const all = await words(w, "bo");
    assert.deepEqual(
      all.words.map(({ on, stands }) => [on, stands]),
      [
        ["claim", true],
        ["claim", true],
        ["claim", true],
        ["interview", true],
        ["flag", true],
        ["report", true],
        ["milestone", true],
        ["milestone", true],
        ["selection", true],
      ],
    );
    const hits = async () => {
      const asked = {
        query: WORD,
        within: { in: "whole", from: null },
        only: null,
        lanes: ["team"],
        on: null,
        join: null,
      } as const;
      await w.settle();
      const { lanes } = await w.done("bo", search, { ask: asked, after: null, limit: 20 });
      const [team] = lanes;
      return team?.searched && team.of === "team" ? team.hits.length : -1;
    };
    // The milestones, the report, the interview and the two claims.
    assert.equal(await hits(), 5);
    await w.done("ann", C.withdrawAccount, { project: TIPS, account });
    assert.equal(await hits(), 2);

    const acts = [...new Set(all.words.map(({ written }) => written.act))].filter(
      (act) => act !== all.words[0]?.written.act,
    );
    // A hold on one claim stops all of it for confidentiality, before any word has gone.
    w.here.hold = one;
    assert.deepEqual(await ask(w, "bo", { acts }, CONFIDENTIAL), { ok: false, code: "hold_in_place", items: [one] });
    const interviewed = all.words.find(({ on }) => on === "interview")?.written.act as ActId;
    const quotes = all.words.slice(1, 3).map(({ written }) => written.act);
    const named = await ask(w, "bo", { acts: [interviewed] });
    assert.deepEqual(named.ok && new Set(named.value.held), new Set([interviewed, ...quotes]));
    // One that came since stops the removal at its bundle: the quotation without a hold is gone, and the account not.
    const partly = await remove(w, "bo", [interviewed, ...quotes], CONFIDENTIAL);
    assert.deepEqual(partly, { ok: false, code: "hold_in_place", items: [one] });
    const still = await ask(w, "bo", { acts: [interviewed] });
    assert.deepEqual(still.ok && [still.value.held.length, still.value.gone.length], [2, 1]);
    const everywhere = [C.PROJECT_JOURNAL_PACKAGE, RECORD_PACKAGE as PackageDeclaration] as const;
    assert.equal(w.keeps(everywhere[1], WORD).length > 0, true);
    assert.equal((await remove(w, "bo", acts)).ok, true);
    assert.equal((await remove(w, "bo", acts)).ok, true);
    for (const of of everywhere) assert.deepEqual(w.keeps(of, WORD), []);
    assert.equal(await hits(), 0);
    const after = await words(w, "ann");
    assert.deepEqual(
      after.words.map(({ written }) => written.gone),
      [null, ...all.words.slice(1).map(() => "expunged")],
    );
    const asked = await ask(w, "bo", { acts: [...acts, "JA-none"] });
    assert.deepEqual(asked.ok && [asked.value.held.length, asked.value.gone.length], [0, acts.length]);
    const { expunged: told, next } = C.journalExpungedUnderHold(journalOf(w), TIPS, null, 10);
    assert.deepEqual([told.length, told[0]?.hold, next], [1, "in_place", told[0]?.position]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a claim quoted from an account after its words were asked for goes before them all the same": async (state, env) => {
    const w = world(state, env);
    const { interview: account, answers } = await interview(w, { what_happened: "Zanzibar kept the tips." });
    const asked = await ask(w, "ann", { acts: [answers[0]?.answer.act as ActId] });
    const { claim: later } = await claim(w, "Zanzibar kept", { from: account }, "bo");
    const acts = asked.ok ? asked.value.held : [];
    w.here.hold = later;
    assert.deepEqual(await remove(w, "ann", acts, CONFIDENTIAL), {
      ...{ ok: false, code: "hold_in_place" },
      items: [later],
    });
    assert.equal((await remove(w, "ann", acts)).ok, true);
    assert.deepEqual(w.keeps(RECORD_PACKAGE as PackageDeclaration, "Zanzibar"), []);
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "why a milestone was taken off whole is told as `milestones` tells it": async (state, env) => {
    const w = world(state, env);
    const hidden = await drawn(w, "What do we know?", TIPS, MINE);
    const { milestone: key, act: was } = await milestone(w, [{ question: hidden }]);
    const off = { project: TIPS, milestone: key, item: null, reason: "Because of the hidden question.", was };
    await w.done("ann", C.takeOffMilestone, off);
    const told = async (who: Who) => (await words(w, who)).words.map(({ written }) => written.words);
    assert.deepEqual([await told("ann"), await told("bo")], [[off.reason, "Budget vote"], ["Budget vote"]]);
    assert.equal((await words(w, "bo")).withheld, true);
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "words on what is withheld from a member name nothing to them, and those on what was purged are named by it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hidden = await drawn(w, "What do we know?", TIPS, MINE);
    const h = await paper(w, "kept to us", MINE);
    const why = await change(w, [h], [], "It is about us.");
    const report = { project: TIPS, question: hidden, text: bare("Nobody answered."), rests: [], corrects: null };
    const { text } = (await w.done("ann", C.keepReport, report)).report;
    const forBo = await words(w, "bo");
    assert.deepEqual([forBo.words, forBo.withheld], [[], true]);
    const acts = [why?.act ?? "", text.act];
    assert.deepEqual(await ask(w, "bo", { acts }), { ok: true, value: { held: [], gone: [] } });
    assert.deepEqual((await words(w, "ann")).words.length, 2);
    assert.deepEqual(await ask(w, "ann", { purged: h }), { ok: true, value: { held: [], gone: [] } });
    await w.purge(h);
    assert.deepEqual((await words(w, "ann")).words.length, 1);
    assert.deepEqual(await ask(w, "ann", { purged: h }), { ok: true, value: { held: [why?.act], gone: [] } });
  },
});
