import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { parseId } from "@civicsmith/kernel-grammar";
import { agedFlags, onProject } from "@civicsmith/kernel-record";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { cited } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";
import { bare, change, drawn, expunged, paper } from "./support.ts";
import { joiningOf, journalOf, world } from "./world.ts";

/** Lets every cascade be replayed, and the next one come later. */
async function replayed(w: World): Promise<void> {
  await w.settle();
  await w.pass(SECOND);
}
async function reworded(w: World, question: string): Promise<void> {
  const { seen, question: words } = await w.done("ann", readQuestion, { question });
  const more = { words: `${words} And when?`, reason: "It asks that too.", acknowledged: [], drafted: null };
  await w.done("ann", rewordQuestion, { question, seen, ...more });
}
/** Cites on a question of the team's a document that bo may not see. */
async function citedLimited(w: World, question: string, document: string): Promise<void> {
  const says = { stated: { capture: null, connection: "D" }, note: "She was there.", limited: true } as const;
  await cited(w, question, { document, place: null } as never, says);
}
const flags = async (w: World, who: Who) => C.journalFlags(joiningOf(w), await w.as(who), TIPS, null, 10);
/** The looks of which a member is told, each by its act and by whom. */
const looks = async (w: World, who: Who) =>
  C.journalWords(joiningOf(w), await w.as(who), TIPS, null, 10)
    .words.filter(({ on }) => on === "flag")
    .map(({ by, written }) => ({ by, act: written.act }));
const ask = async (w: World, who: Who, named: Parameters<typeof C.askJournalWords>[3]) =>
  value(await C.askJournalWords(joiningOf(w), await w.as(who), TIPS, named, { ground: "confidential" })).held;
const look = async (w: World, who: Who, seen?: string) => {
  const stamp = seen ?? (await flags(w, who)).flags[0]?.stamp ?? "";
  const done = C.lookAtJournalFlag(joiningOf(w), await w.as(who), TIPS, "selection", bare("It holds."), stamp);
  return done.ok ? "cleared" : done.code;
};
/** Whether the record's own flag stands on the selection, whatever it has on the stance. */
const stands = (w: World): boolean =>
  agedFlags(onProject(w.holds(C.PROJECT_JOURNAL_PACKAGE).record(), TIPS), w.whole(), 0, 0, 10).flags.some(
    ({ bundle }) => parseId(C.PROJECT_SELECTION_ID, bundle).ok,
  );

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "an act on a leg some may not see is told to the others alone, and stands until one of them looked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const source = await paper(w, "What Mrs Vole gave us.", MINE);
    await change(w, [question]);
    await replayed(w);
    const nothing = { flags: [], next: null, withheld: false, sourceWithheld: false };
    await citedLimited(w, question, source);
    await replayed(w);
    assert.deepEqual(await flags(w, "bo"), nothing);
    const first = (await flags(w, "ann")).flags[0];
    assert.deepEqual([first?.moved.length, first?.withheld], [1, false]);
    assert.equal(await look(w, "bo", first?.stamp), "not_flagged_here");

    await reworded(w, question);
    await replayed(w);
    const [bos] = (await flags(w, "bo")).flags;
    const anns = await flags(w, "ann");
    assert.deepEqual([bos?.moved.length, bos?.withheld, anns.flags[0]?.moved.length], [1, false, 2]);
    // He settles what he was shown, and is told nothing of what stands on for her.
    assert.equal(await look(w, "bo"), "cleared");
    assert.deepEqual(await flags(w, "bo"), nothing);
    const [left] = (await flags(w, "ann")).flags;
    assert.deepEqual([left?.moved, stands(w)], [first?.moved, true]);
    // So it does in a copy put back.
    const { rebuild } = C.projectJournalRebuild(journalOf(w));
    for (let after = rebuild(null); after !== null; ) after = rebuild(after);
    await w.settle();
    assert.deepEqual([(await flags(w, "ann")).flags, await flags(w, "bo")], [[left], nothing]);
    assert.equal(await look(w, "ann"), "cleared");
    assert.deepEqual([await flags(w, "ann"), stands(w)], [nothing, false]);
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a member who looks at a flag settles nothing that came to be told to them since they read it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const source = await paper(w, "What Mrs Vole gave us.", MINE);
    await change(w, [question]);
    await replayed(w);
    await citedLimited(w, question, source);
    await replayed(w);
    await reworded(w, question);
    await replayed(w);
    const [before] = (await flags(w, "bo")).flags;
    await w.done("ann", openToTeam, { documents: [source as never], reason: "She said we may." });
    const [now] = (await flags(w, "bo")).flags;
    // What he is told of now came before the last he had seen.
    assert.deepEqual([before?.moved.length, now?.moved.length, now?.last], [1, 2, before?.last]);
    assert.equal(await look(w, "bo", before?.stamp), "moved");
    assert.equal(await look(w, "bo"), "cleared");
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a look at what some may not see is told to the others alone, a flag that nobody can be told of goes, and the words of a look at it are found by the document purged":
    async (state, env) => {
      const w = world(state, env);
      const question = await drawn(w, "Who took the tips?");
      const [source, later] = [await paper(w, "What she gave us.", MINE), await paper(w, "And later.", MINE)];
      const since = (await change(w, [question]))?.at ?? "";
      await replayed(w);
      await citedLimited(w, question, source);
      await replayed(w);
      assert.equal(await look(w, "ann"), "cleared");
      assert.equal(C.journalChangedSince(joiningOf(w), TIPS, since as never), false);
      const [hers] = await looks(w, "ann");
      assert.deepEqual([hers?.by, await looks(w, "bo")], ["ann", []]);
      const act = hers?.act ?? "";
      assert.deepEqual([await ask(w, "bo", { acts: [act] }), await ask(w, "ann", { acts: [act] })], [[], [act]]);

      // The one document that the flag is of is purged, and no member is left who could look.
      await citedLimited(w, question, later);
      await replayed(w);
      assert.deepEqual([stands(w), (await flags(w, "ann")).flags.length], [true, 1]);
      await w.purge(later);
      await w.pass(DAY);
      assert.deepEqual([(await flags(w, "ann")).flags, stands(w)], [[], false]);

      // Once nobody can be told of her look, its words are found by the document that what she looked at was on.
      assert.deepEqual(await ask(w, "ann", { purged: later }), []);
      await w.purge(source);
      assert.deepEqual(await looks(w, "ann"), []);
      assert.deepEqual([await ask(w, "bo", { purged: source }), await ask(w, "bo", { acts: [act] })], [[act], [act]]);
    },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a look at a document some may not see is told to the others alone, and once it is purged to nobody, and is found by it":
    async (state, env) => {
      const w = world(state, env);
      const source = await paper(w, "What Mrs Vole gave us.", MINE);
      await change(w, [source]);
      await replayed(w);
      await expunged(w, source);
      const { flags: his, withheld } = await flags(w, "bo");
      assert.deepEqual([his, withheld], [[], true]);
      assert.equal(await look(w, "ann"), "cleared");
      const [hers] = await looks(w, "ann");
      const act = hers?.act ?? "";
      assert.deepEqual([hers?.by, await looks(w, "bo"), await ask(w, "bo", { acts: [act] })], ["ann", [], []]);
      assert.deepEqual(await ask(w, "ann", { purged: source }), []);
      await w.purge(source);
      assert.deepEqual([await looks(w, "ann"), await ask(w, "bo", { purged: source })], [[], [act]]);
    },

  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  "the flag on a report goes once its question is purged, whatever else moved under it": async (state, env) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const source = await paper(w, "Another thing.");
    const kept = { project: TIPS, question, text: bare("We asked."), rests: [source], corrects: null };
    const { report } = await w.done("ann", C.keepReport, kept);
    await replayed(w);
    await expunged(w, source);
    await w.pass(SECOND);
    const standsOn = () =>
      agedFlags(onProject(w.holds(C.PROJECT_JOURNAL_PACKAGE).record(), TIPS), w.whole(), 0, 0, 10).flags.some(
        ({ bundle }) => bundle === report.report,
      );
    assert.deepEqual([(await flags(w, "ann")).flags.map(({ on }) => on), standsOn()], [[report.report], true]);
    await w.purge(question);
    await w.pass(DAY);
    assert.deepEqual([(await flags(w, "ann")).flags, standsOn()], [[], false]);
  },
});
