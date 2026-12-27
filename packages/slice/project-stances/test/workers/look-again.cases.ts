import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { flagOn, onProject, RECORD_PACKAGE } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { moveVersion } from "@civicsmith/slice-citing";
import { contentNamed } from "@civicsmith/slice-content";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { contentsOf, passage } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import {
  askStanceWords,
  conclude,
  drawOn,
  expungeStanceWords,
  lookAtStanceFlag,
  lookedAgain,
  PROJECT_STANCES_PACKAGE,
  projectStancesRebuild,
  readStance,
  setStance,
  stanceFlags,
  stanceOf,
  stancesChangedSince,
  stancesNow,
  stanceWords,
  withdrawConclusion,
} from "../../contract.ts";
import {
  asideForAll,
  citedLimited,
  concludedOn,
  concluding,
  expungeVersion,
  last,
  limitedPaper,
  on,
  PAGE,
  question,
  resting,
  reworded,
} from "./support.ts";
import { aboveOf, joiningOf, stancesOf, world } from "./world.ts";

const RECORD = RECORD_PACKAGE as unknown as PackageDeclaration;
const note = { words: "Mrs Vole found the minutes; it holds.", drafted: null };
const read = async (w: World, question: string, who = "bo") => w.done(who, readStance, { ...on(question), ...PAGE });
const codes = async (w: World, question: string) =>
  (await read(w, question)).lookAgain.causes.map((one) => (one.is === "finding" ? one.cause.why : one.is)).toSorted();
/** Has the record flag every stance on a question that the team rewords, by a replay of what that set off. */
async function flag(w: World, question: string): Promise<void> {
  await reworded(w, question);
  await w.settle();
  await w.pass(SECOND);
}

export const Cases = casesObject({
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  "a cause stands until a member who was shown it looks again, and one that moves again is another": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question: beneath } = await question(w);
    const { question: its } = await resting(w, beneath);
    await concludedOn(w, its);
    assert.deepEqual((await read(w, its)).lookAgain, { causes: [], unread: [], withheld: false, stamp: "look" });
    const { stamp: empty } = (await read(w, its)).lookAgain;

    await asideForAll(w, beneath, true);
    const { stance, lookAgain } = await read(w, its);
    assert.deepEqual([await codes(w, its), stance.lookAgain, stance.state], [["set_aside"], true, "concluded"]);
    const look = async (seen: string, who = "bo") => {
      const got = await w.ask(who, lookedAgain, { ...on(its), note, seen, was: await last(w, its) });
      return got.ok ? "accepted" : got.code;
    };
    // What they weren't shown closes nothing.
    assert.equal(await look(empty), "moved");
    assert.equal(await look("look.0123456789abcdef"), "moved");
    assert.equal(await look(lookAgain.stamp), "accepted");
    assert.deepEqual([await codes(w, its), (await read(w, its)).stance.lookAgain], [[], false]);

    await asideForAll(w, beneath, false);
    await asideForAll(w, beneath, true);
    assert.deepEqual(await codes(w, its), ["set_aside"]);
    assert.equal(await look(lookAgain.stamp), "moved");
    // Concluding again settles what they were shown, and leaves what they weren't.
    await w.done("ann", conclude, concluding(its, await last(w, its)));
    assert.deepEqual(await codes(w, its), ["set_aside"]);
    const { stamp: seen } = (await read(w, its)).lookAgain;
    await w.done("ann", conclude, concluding(its, await last(w, its), { seen }));
    assert.deepEqual(await codes(w, its), []);
  },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  "what a member settled is settled for them while they are away, until it moves again": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const { question: other } = await question(w, "Who signed the lease?");
    for (const one of [its, other]) await concludedOn(w, one);
    const away = async (one: string) => {
      const got = value(await stanceOf(stancesOf(w), await w.as({ away: "bo" }), TIPS, one)).lookAgain;
      assert.deepEqual(got, (await read(w, one)).lookAgain);
      return got.causes.map(({ is }) => is).filter((is) => is !== "flagged");
    };
    const look = async (one: string) => {
      const { stance, lookAgain } = await read(w, one);
      await w.done("bo", lookedAgain, { ...on(one), note, seen: lookAgain.stamp, was: stance.act });
    };
    await asideForAll(w, its, true);
    const move = async (to: "accepted" | "rejected") => {
      await w.done("ann", moveVersion, { question: other, version: "first", to, reason: "Another lease." });
      await w.pass(SECOND);
    };
    await move("rejected");
    assert.deepEqual([await away(its), await away(other)], [["question_set_aside"], ["version_not_accepted"]]);
    for (const one of [its, other]) await look(one);
    assert.deepEqual([await away(its), await away(other)], [[], []]);
    await move("accepted");
    await move("rejected");
    assert.deepEqual(await away(other), ["version_not_accepted"]);
  },

  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "a version that is accepted no longer, or was expunged, is a cause and is never read as nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    await concludedOn(w, its);
    await w.done("ann", moveVersion, {
      question: its,
      version: "first",
      to: "rejected",
      reason: "It is another lease.",
    });
    const { stance, lookAgain, reading } = await read(w, its);
    assert.deepEqual([await codes(w, its), lookAgain.unread], [["version_not_accepted"], ["version"]]);
    assert.deepEqual([stance.stands?.holds, stance.conclusion?.claim === null, reading.whole], [false, false, true]);
    await w.done("ann", lookedAgain, { ...on(its), note, seen: lookAgain.stamp, was: stance.act });
    // Looked at, it is no cause; and since what moves under it isn't watched for, that isn't told as nothing.
    assert.deepEqual([await codes(w, its), (await read(w, its)).stance.lookAgain], [[], null]);

    await expungeVersion(w, its);
    const after = await read(w, its);
    assert.deepEqual(await codes(w, its), ["version_expunged"]);
    assert.deepEqual([after.stance.conclusion?.claim, after.stance.stands?.holds], [null, false]);
    assert.deepEqual([after.reading.whole, after.reading.strength.connection.state], [false, "undetermined"]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "the record's flag is a conclusion's to look at again, and any other stance's by itself": async (state, env) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its } = await question(w);
    const other = (await opened(w, "What did the dredging cost?")) as string;
    await concludedOn(w, its);
    const { stance } = await w.done("ann", drawOn, on(other));
    await flag(w, its);
    await flag(w, other);
    const flags = async (who = "bo") => stanceFlags(joining, await w.as(who), TIPS, null, 10);
    const [one, ...more] = (await flags()).flags;
    assert.deepEqual([one?.on, one?.moved.map(({ source }) => source), more], [stance.stance, [other], []]);
    assert.deepEqual(await codes(w, its), ["flagged"]);

    const bo = await w.as("bo");
    const held = (await read(w, its)).stance.stance;
    const look = (on: typeof held, seen: string) => {
      const got = lookAtStanceFlag(joining, bo, TIPS, on, note, seen);
      return got.ok ? "accepted" : got.code;
    };
    assert.equal(look(stance.stance, one?.last ?? ""), "moved");
    assert.equal(look(held, one?.stamp ?? ""), "stance_concluded");
    assert.equal(look(stance.stance, one?.stamp ?? ""), "accepted");
    assert.equal(look(stance.stance, one?.stamp ?? ""), "not_flagged_here");

    // Another event is another cause, and one act on the conclusion clears the flag for good.
    const { stamp } = (await read(w, its)).lookAgain;
    await flag(w, its);
    const act = { ...on(its), note, was: await last(w, its) };
    assert.equal(await w.refused("bo", lookedAgain, { ...act, seen: stamp }), "moved");
    const { stamp: seen } = (await read(w, its)).lookAgain;
    await w.done("bo", lookedAgain, { ...act, seen });
    assert.deepEqual(await codes(w, its), []);
    await w.done("ann", withdrawConclusion, { ...on(its), reason: "We were wrong.", was: await last(w, its) });
    assert.deepEqual((await flags()).flags, []);
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "an act on a leg some may not see is told to the others alone, and stands until one of them looked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its } = await question(w);
    const { question: other } = await question(w, "Who signed the lease?");
    await concludedOn(w, its);
    // Bringing one lets what waits be told, so both are there before either is cited.
    const [paper, later] = [await limitedPaper(w), await limitedPaper(w, "What she gave us later.")];
    const { stance: drawn } = await w.done("ann", drawOn, on(other));
    await w.settle();
    await w.pass(SECOND);
    const items = async (who: string) => (await w.items(who, PROJECT_STANCES_PACKAGE)).map(({ raised }) => raised);
    /** What the conclusion, its item and the flag on the other stance tell a member. */
    const told = async (who: string) => {
      const { stance, lookAgain } = await read(w, its, who);
      const { flags, ...kept } = stanceFlags(joining, await w.as(who), TIPS, null, 10);
      const moved = flags.flatMap((one) => one.moved.map(({ at }) => at));
      return {
        said: stance.lookAgain,
        lookAgain,
        items: await items(who),
        last: flags[0]?.last ?? null,
        stamp: flags[0]?.stamp ?? null,
        moved,
        kept,
      };
    };
    const look = async (who: string, seen: string) =>
      void (await w.done(who, lookedAgain, { ...on(its), note, seen, was: await last(w, its) }));
    const lookAtFlag = async (who: string, seen: string) =>
      lookAtStanceFlag(joining, await w.as(who), TIPS, drawn.stance, note, seen);
    const nothing = await told("bo");
    assert.deepEqual(nothing, await told("ann"));
    assert.deepEqual([nothing.said, nothing.lookAgain.stamp, nothing.items], [false, "look", []]);

    // Nothing at all of bo's answers moves with an act that he may not see, and his look settles it for nobody.
    for (const one of [its, other]) await citedLimited(w, one, paper);
    await w.settle();
    assert.deepEqual(await told("bo"), nothing);
    const first = await told("ann");
    const flagged = { is: "flagged", at: first.last } as const;
    assert.deepEqual(
      [first.lookAgain.causes, first.items, first.moved],
      [[flagged], [{ at: first.last }], [first.last]],
    );
    await look("bo", nothing.lookAgain.stamp);
    assert.deepEqual(await lookAtFlag("bo", first.stamp ?? ""), { ok: false, code: "not_flagged_here" });
    assert.deepEqual((await told("ann")).lookAgain, first.lookAgain);

    // Two replayed at one instant: he is told of the one, and she of both.
    await w.pass(SECOND);
    for (const one of [its, other]) await citedLimited(w, one, later);
    w.clock.advance(SECOND);
    for (const one of [its, other]) await reworded(w, one);
    await w.settle();
    const [bos, anns] = [await told("bo"), await told("ann")];
    const now = { is: "flagged", at: bos.last };
    assert.deepEqual([bos.lookAgain.causes, bos.items, bos.moved], [[now], [{ at: bos.last }], [bos.last]]);
    assert.deepEqual([anns.lookAgain.causes, anns.moved], [[now], [first.last, bos.last]]);
    assert.deepEqual([bos.said, bos.lookAgain.withheld, bos.kept], [true, false, nothing.kept]);

    // He settles what he was shown, and is told nothing of what stands on for her.
    await look("bo", bos.lookAgain.stamp);
    assert.deepEqual(await lookAtFlag("bo", bos.stamp ?? ""), { ok: true, value: { cleared: true } });
    assert.deepEqual(await told("bo"), nothing);
    const left = await told("ann");
    assert.deepEqual([left.lookAgain.causes, left.moved], [[now], [first.last, bos.last]]);
    // So it does in a copy put back, for which no cascade is replayed twice.
    const { rebuild } = projectStancesRebuild(stancesOf(w));
    for (let after = rebuild(null); after !== null; ) after = rebuild(after);
    await w.settle();
    assert.deepEqual([await told("ann"), await told("bo")], [left, nothing]);

    await look("ann", left.lookAgain.stamp);
    assert.deepEqual(await lookAtFlag("ann", left.stamp ?? ""), { ok: true, value: { cleared: true } });
    assert.deepEqual(await told("ann"), nothing);
    await w.done("ann", withdrawConclusion, { ...on(its), reason: "We were wrong.", was: await last(w, its) });
    assert.deepEqual((await told("ann")).last, null);
    const { record } = w.holds(PROJECT_STANCES_PACKAGE);
    for (const one of [(await read(w, its)).stance.stance, drawn.stance])
      assert.equal(value(flagOn(onProject(record(), TIPS), w.whole(), one)), null);
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a member who looks at a flag settles nothing that came to be told to them since they read it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its } = await question(w);
    const paper = await limitedPaper(w);
    const { stance } = await w.done("ann", drawOn, on(its));
    await w.settle();
    await w.pass(SECOND);
    await citedLimited(w, its, paper);
    await w.settle();
    await w.pass(SECOND);
    await reworded(w, its);
    await w.settle();
    const bo = await w.as("bo");
    const read = () => stanceFlags(joining, bo, TIPS, null, 10).flags[0];
    const look = (seen: string) => {
      const got = lookAtStanceFlag(joining, bo, TIPS, stance.stance, note, seen);
      return got.ok ? "accepted" : got.code;
    };
    const before = read();
    await w.done("ann", openToTeam, { documents: [paper], reason: "She said we may." });
    const now = read();
    // What he is told of now came before the last he had seen.
    assert.deepEqual([before?.moved.length, now?.moved.length, now?.last], [1, 2, before?.last]);
    assert.equal(look(before?.stamp ?? ""), "moved");
    assert.equal(look(now?.stamp ?? ""), "accepted");
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a look at what some may not see is told to the others alone, a flag that nobody can be told of goes, and the words of a look at it are found by the document purged":
    async (state, env) => {
      const w = world(state, env);
      const joining = joiningOf(w);
      const { question: its } = await question(w);
      const [paper, later] = [await limitedPaper(w), await limitedPaper(w, "What she gave us later.")];
      const { stance } = await w.done("ann", drawOn, on(its));
      await w.settle();
      await w.pass(SECOND);
      const flags = async (who: string) => stanceFlags(joining, await w.as(who), TIPS, null, 10).flags;
      const words = async (who: string) => stanceWords(joining, await w.as(who), TIPS, null, 10);
      const look = async (who: string) =>
        value(
          lookAtStanceFlag(joining, await w.as(who), TIPS, stance.stance, note, (await flags(who))[0]?.stamp ?? ""),
        );
      await reworded(w, its);
      await w.settle();
      await look("bo");
      await w.pass(SECOND);
      await citedLimited(w, its, paper);
      await w.settle();
      await w.pass(SECOND);

      // His own words still stand for him, though she looked since.
      const his = await words("bo");
      assert.deepEqual(
        his.words.map(({ by, stands }) => [by, stands]),
        [["bo", true]],
      );
      const since = (await w.done("ann", drawOn, on(its))).stance.at;
      const changed = () => stancesChangedSince(joining, TIPS, since);
      assert.equal(changed(), false);
      await look("ann");
      assert.deepEqual([await words("bo"), changed()], [his, false]);
      const hers = (await words("ann")).words;
      assert.deepEqual(
        hers.map(({ by, stands }) => [by, stands]),
        [
          ["ann", true],
          ["bo", false],
        ],
      );
      const act = hers[0]?.written.act ?? "";
      const ask = async (who: string) =>
        value(await askStanceWords(joining, await w.as(who), TIPS, { acts: [act] }, { ground: "confidential" })).held;
      assert.deepEqual([await ask("bo"), await ask("ann")], [[], [act]]);

      // The one document that the flag is of is purged, and no member is left who could look.
      await w.pass(SECOND);
      await citedLimited(w, its, later);
      await w.settle();
      const { record } = w.holds(PROJECT_STANCES_PACKAGE);
      const stands = () => value(flagOn(onProject(record(), TIPS), w.whole(), stance.stance)) !== null;
      assert.deepEqual([stands(), (await flags("ann")).length], [true, 1]);
      await w.purge(later as never);
      await w.pass(DAY);
      assert.deepEqual([await flags("ann"), stands()], [[], false]);

      // Once nobody can be told of her look, its words are found by the document that what she looked at was on, and
      // by it alone; and until then by no document.
      const under = async (who: string, purged: string) =>
        value(await askStanceWords(joining, await w.as(who), TIPS, { purged }, { ground: "confidential" })).held;
      assert.deepEqual([await under("ann", paper), await under("ann", later)], [[], []]);
      await w.purge(paper as never);
      assert.deepEqual((await words("ann")).words.length, 1);
      assert.deepEqual(
        [await under("ann", paper), await under("bo", paper), await under("ann", later)],
        [[act], [act], []],
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "every flag is on some page, a stance drawn on again among them, and one kept for a source is said to be": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const again = (await opened(w, "What did the dredging cost?")) as string;
    const other = (await opened(w, "Who dredged the harbor?")) as string;
    const { stance } = await w.done("ann", drawOn, on(again));
    await w.done("ann", drawOn, on(other));
    await w.done("ann", setStance, { ...on(again), to: "left", reason: "Later.", was: stance.act });
    await w.done("ann", drawOn, on(again));
    await flag(w, again);
    await flag(w, other);
    const page = async (after: string | null, limit: number, who = "bo") => {
      const { flags, next, ...kept } = stanceFlags(joining, await w.as(who), TIPS, after, limit);
      return { of: flags.map(({ moved }) => moved[0]?.source), next, kept };
    };
    const first = await page(null, 1);
    assert.deepEqual([...first.of, ...(await page(first.next, 1)).of], [other, again]);
    assert.deepEqual((await page(null, 10)).of, [other, again]);

    aboveOf(w).opened.set(TIPS, "team");
    aboveOf(w).tells.add(other);
    const kept = { withheld: false, sourceWithheld: true };
    assert.deepEqual(await page(null, 10, "dee"), { of: [again], next: null, kept });
    assert.deepEqual((await page(null, 10)).kept, { withheld: false, sourceWithheld: false });
    const { sourceWithheld } = stanceWords(joining, await w.as("dee"), TIPS, null, 10);
    assert.equal(sourceWithheld, false);
    aboveOf(w).tells.add(again);
    const words = stanceWords(joining, await w.as("dee"), TIPS, null, 10);
    assert.deepEqual([words.words, words.withheld, words.sourceWithheld], [[], false, true]);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a stance's words go from every version of it, and with them the name of a version that was expunged": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its, digest } = await question(w);
    const { stance } = await w.done("ann", drawOn, on(its));
    const falsifier = { stated: "Mrs Vole takes it back" };
    const comment = { words: "Mrs Vole agrees.", drafted: null };
    const { stance: concluded } = await w.done("ann", conclude, concluding(its, stance.act, { falsifier, comment }));
    await w.done("bo", lookedAgain, { ...on(its), note, seen: "look", was: concluded.act });
    const ann = await w.as("ann");
    const acts = (await read(w, its)).record.items.map(({ act }) => act);
    const ground = { ground: "confidential" } as const;
    const expunge = async () => {
      const { held } = value(await askStanceWords(joining, ann, TIPS, { acts }, ground));
      value(await expungeStanceWords(joining, ann, TIPS, held, ground, "She asked us."));
      return held.length;
    };
    assert.equal(await expunge(), 2);
    assert.deepEqual(w.keeps(RECORD, "Vole"), []);
    const after = await read(w, its);
    assert.deepEqual(after.stance.conclusion?.falsifier, { stated: null, gone: "expunged" });
    assert.deepEqual([after.stance.state, after.stance.act], ["concluded", acts[0]]);
    assert.equal(after.record.items.length, 3);

    await expungeVersion(w, its);
    assert.equal(await expunge(), 1);
    const [now] = stancesNow(stancesOf(w), TIPS, null);
    assert.deepEqual(now?.stands, { version: digest, digest });
    assert.deepEqual(await codes(w, its), ["version_expunged"]);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an act that wrote no text and named an expunged version held words, and is told to have once they are gone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { question: its } = await question(w);
    const { act } = await concludedOn(w, its);
    await expungeVersion(w, its);
    const ann = await w.as("ann");
    const ground = { ground: "confidential" } as const;
    const ask = async () => value(await askStanceWords(joining, ann, TIPS, { acts: [act] }, ground));
    assert.deepEqual(await ask(), { held: [act], gone: [] });
    value(await expungeStanceWords(joining, ann, TIPS, [act], ground, "She asked us."));
    assert.deepEqual(await ask(), { held: [], gone: [act] });
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:tnxf4b — The removal of cited material is never silent
  "whom a published case let in is told that a calculation moved, and not of the letter that tells of a source": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    analysisOf(w);
    lettersOf(w);
    const { document: letter } = await bring(w, "To the harbor: at most three may be late.\n");
    const [piece] = contentNamed(contentsOf(w), await w.as("ann"), [(await passage(w, letter, 0)) as never]);
    const ref = (value: string) => ({
      figure: { value, sign: "+", precision: "exact" },
      cites: { document: letter, extent: piece?.place },
    });
    const { id: calculation } = await w.done("ann", createCalculation, {
      question: "How many more were late?",
      terms: { counts: "ferries", population: null, definition: null, measuresOn: null },
      period: { value: "2025", precision: "edtf", zone: "America/Los_Angeles" },
      kind: "difference",
      inputs: ["5", "3"].map((one, n) => ({ name: `n${n}`, ref: ref(one) })),
      ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
    } as never);
    const its = await opened(w, "Were too many ferries late?");
    const letters = { stated: { capture: null, connection: "D" }, note: "It says so." };
    await cited(w, its, { target: { kind: "calculation", calculation } } as never, letters as never);
    await accepted(w, its, "They were late");
    const mine = on(its, MINE);
    const { stance } = await w.done("ann", drawOn, mine);
    await w.done("ann", conclude, { ...concluding(its, stance.act), ...mine });
    aboveOf(w).opened.set(MINE, "team");
    const note = await passageGone(w, letter);
    await w.settle();
    await w.pass(SECOND);
    await w.settle();
    const told = async () => {
      const { causes } = (await w.done("dee", readStance, { ...mine, ...PAGE })).lookAgain;
      return causes.map((one) => (one.is === "finding" ? (one.cause.removed ?? null) : one.is));
    };
    assert.deepEqual(await told(), [[note]]);
    aboveOf(w).tells.add(letter);
    assert.deepEqual(await told(), [null]);
  },
});
