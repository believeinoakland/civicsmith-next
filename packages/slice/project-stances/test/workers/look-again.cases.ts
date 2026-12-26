import assert from "node:assert/strict";
import { cascade, onProject, RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { type PackageDeclaration, projectStore, transact } from "@civicsmith/kernel-store";
import { expungeFromQuestion, moveVersion } from "@civicsmith/slice-citing";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value, type World } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  askStanceWords,
  conclude,
  drawOn,
  expungeStanceWords,
  lookAtStanceFlag,
  lookedAgain,
  PROJECT_STANCES_PACKAGE,
  readStance,
  stanceFlags,
  stancesNow,
  withdrawConclusion,
} from "../../contract.ts";
import { asideForAll, concludedOn, concluding, last, on, PAGE, question, resting } from "./support.ts";
import { joiningOf, stancesOf, world } from "./world.ts";

const RECORD = RECORD_PACKAGE as unknown as PackageDeclaration;
const note = { words: "Mrs Vole found the minutes; it holds.", drafted: null };
const read = async (w: World, question: string, who = "bo") => w.done(who, readStance, { ...on(question), ...PAGE });
const codes = async (w: World, question: string) =>
  (await read(w, question)).lookAgain.causes.map((one) => (one.is === "finding" ? one.cause.why : one.is)).toSorted();
/** Has the record flag a stance for its question, as a replay of what happened there does. */
async function flag(w: World, question: string): Promise<void> {
  const { store, record } = w.holds(PROJECT_STANCES_PACKAGE);
  const ctx = await w.as("ann");
  const producedBy = { component: PROJECT_STANCES_PACKAGE.name, version: "0.1.0" };
  transact(projectStore(store, TIPS), { producedBy, actor: ctx.caller }, (tx) => {
    value(cascade(onProject(record(), TIPS), tx, ctx, { cause: "source_status", source: question } as never));
    return { ok: true, value: true } as const;
  });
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

    const { seen } = await w.done("ann", readQuestion, { question: its });
    await w.done("ann", expungeFromQuestion, {
      ...{ question: its, seen, places: [{ at: "version", version: "first" }], reason: "It names her." },
      ground: { ground: "confidential" },
    } as never);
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
    assert.equal(look(stance.stance, "2026-01-01T00:00:00.000Z"), "moved");
    assert.equal(look(held, one?.last ?? ""), "stance_concluded");
    assert.equal(look(stance.stance, one?.last ?? ""), "accepted");
    assert.equal(look(stance.stance, one?.last ?? ""), "not_flagged_here");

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

    const { seen } = await w.done("ann", readQuestion, { question: its });
    await w.done("ann", expungeFromQuestion, {
      ...{ question: its, seen, places: [{ at: "version", version: "first" }], reason: "It names her." },
      ground,
    } as never);
    assert.equal(await expunge(), 1);
    const [now] = stancesNow(stancesOf(w), TIPS, null);
    assert.deepEqual(now?.stands, { version: digest, digest });
    assert.deepEqual(await codes(w, its), ["version_expunged"]);
  },
});
