// A member looks again: what closes, for whom, until when, and what becomes of the record's own flag.
import assert from "node:assert/strict";
import { MINUTE } from "@civicsmith/clock";
import { purge } from "@civicsmith/kernel-store";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { flagOf, readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { recordReevaluation, reevaluationWords } from "../../contract.ts";
import { State } from "../../src/state.ts";
import { fallNow, fallsKept, meetStrength, type StrengthRead } from "../../src/strengths.ts";
import { accept } from "../../src/values.ts";
import { value } from "./callers.ts";
import { asked, looksAgain, onDocument, one, onQuestion, rest, seenOf, told } from "./support.ts";
import { MINE, type World, world } from "./world.ts";

/** What a member could close now, by its ids. */
const ids = async (w: World, question: string, who: "ann" | "bo" = "ann") =>
  (await told(w, question, who)).causes.map(({ cause }) => cause);
const note = (words: string) => ({ words, drafted: null });

export const Cases = casesObject({
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:m3nb22 — A count is a disclosure
  "a cause closed stays closed until its thing moves again, and the flag goes with its last event": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const kept = await w.read("No vote was held.\n");
    const beneath = await asked(w, "Was it signed?");
    await rest(w, beneath, onDocument(await w.read("It was signed.\n")), { letter: "D" });
    const above = await asked(w, "Did the Board keep its own rules?");
    await rest(w, above, onQuestion(beneath));
    await w.limit(kept, [MINE]);
    await rest(w, above, onDocument(kept), { letter: "D", limited: true });
    const setAside = async () => {
      w.clock.advance(MINUTE);
      const reason = "Nobody has them.";
      const seen = await seenOf(w, beneath);
      await w.done("ann", setQuestionAside, { question: beneath, seen, to: "deferred", reason });
      await w.settle();
    };

    await setAside();
    const first = await ids(w, above);
    assert.equal(first.length, 1);
    const empty = { question: above, causes: first, note: note(" ") };
    assert.equal(await w.refused("ann", recordReevaluation, empty), "text_malformed");
    const { closed } = await w.done("ann", recordReevaluation, { ...empty, note: note("I looked: it stands.") });
    assert.deepEqual(closed, first);
    // Of two members who close one cause the second is refused.
    assert.equal(await w.refused("bo", recordReevaluation, { ...empty, note: note("So did I.") }), "cause_unknown");
    const after = await told(w, above, "bo");
    assert.deepEqual(
      [after.codes, after.closed.map((its) => [its.cause.why, its.by, its.note.words])],
      [[], [["set_aside", "ann", "I looked: it stands."]]],
    );

    // It moves again, twice: each move is a cause of its own.
    w.clock.advance(MINUTE);
    const again = { reason: "Found.", acknowledged: [] };
    await w.done("ann", reopenQuestion, { question: beneath, seen: await seenOf(w, beneath), ...again });
    await w.settle();
    await setAside();
    const second = await told(w, above, "bo");
    assert.ok(second.codes.includes("set_aside"));
    assert.ok(!second.causes.some(({ cause }) => first.includes(cause)));

    // Bo doesn't see the document out of use. He closes what he sees, and the flag stands for whoever sees that.
    await w.hold("No vote was held.\n");
    assert.ok(!(await told(w, above, "bo")).codes.includes("out_of_use"));
    const its = await ids(w, above, "bo");
    await w.done("bo", recordReevaluation, { question: above, causes: its, note: note("Nothing changes.") });
    assert.deepEqual((await told(w, above, "bo")).codes, []);
    assert.deepEqual((await told(w, above)).codes, ["out_of_use"]);
    await looksAgain(w, above, "It was a copy.");
    assert.deepEqual((await told(w, above)).codes, []);
    // What ann closed bo isn't told of, nor of her note.
    const words = async (who: "ann" | "bo") =>
      (await w.done(who, reevaluationWords, { question: above, after: null, limit: 10 })).items.map(
        ({ written }) => written.words,
      );
    assert.deepEqual(await words("ann"), ["It was a copy.", "Nothing changes.", "I looked: it stands."]);
    assert.deepEqual(await words("bo"), ["Nothing changes.", "I looked: it stands."]);
    const page = { question: above, limit: 1 };
    const newest = await w.done("bo", reevaluationWords, { ...page, after: null });
    const last = await w.done("bo", reevaluationWords, { ...page, after: newest.next });
    assert.deepEqual([last.items[0]?.written.words, last.next], ["I looked: it stands.", null]);
    assert.equal(await w.refused("ann", reevaluationWords, { ...page, after: "2" }), "position_malformed");
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "what was withheld from a member holds the flag back no more once it was purged": async (state, env) => {
    const w = await world(state, env);
    const seenText = "It was signed.\n";
    const seen = await w.read(seenText);
    const isFlagged = async (question: string) =>
      value(flagOf(w.more.reading, await w.as("bo"), question as never)) !== null;
    /** A question flagged for something bo sees, and for something he doesn't, on it or on what it rests on. */
    const flagged = async (words: string, isBeneath: boolean) => {
      const kept = await w.read(`${words}\n`);
      await w.limit(kept, [MINE]);
      const beneath = await asked(w, `${words} Beneath?`);
      const above = await asked(w, `${words} Above?`);
      await rest(w, above, onQuestion(beneath));
      await rest(w, above, onDocument(seen), { letter: "D" });
      if (!isBeneath) await rest(w, above, onDocument(kept), { letter: "D", limited: true });
      await w.settle();
      w.clock.advance(MINUTE);
      if (isBeneath) await rest(w, beneath, onDocument(kept), { letter: "D", limited: true });
      else await w.hold(`${words}\n`);
      await w.settle();
      assert.ok(await isFlagged(above));
      return { kept, above };
    };
    const itself = await flagged("No vote was held.", false);
    const beneath = await flagged("A vote was held.", true);
    await w.hold(seenText);
    await w.settle();
    // What an event itself happened to is known to be purged at once; what an act on a question was on, by the look
    // that the purge brings about.
    value(await purge(w.store, w.named, { form: "bundle", bundle: itself.kept as never }));
    await looksAgain(w, itself.above, "It was a copy.", "bo");
    assert.equal(await isFlagged(itself.above), false);
    value(await purge(w.store, w.named, { form: "bundle", bundle: beneath.kept as never }));
    await w.settle();
    await looksAgain(w, beneath.above, "It was a copy.", "bo");
    assert.equal(await isFlagged(beneath.above), false);
  },

  // canon:byg757 — A cascade goes one hop
  // canon:m3nb22 — A count is a disclosure
  "a fall goes up one step at a time, and for all alike, whatever of the lowest a call may see": async (state, env) => {
    const w = await world(state, env);
    const { observation, address } = await w.done("bo", recordObservation, {
      words: "I saw it signed.",
      observedAt: w.today(),
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    } as never);
    const low = await asked(w, "Was it signed?");
    await rest(w, low, { target: { kind: "content", document: observation, address } } as never, { letter: "D" });
    const middle = await asked(w, "Did the Board keep its own rules?");
    await rest(w, middle, onQuestion(low));
    const top = await asked(w, "Is the lease sound?");
    await rest(w, top, onQuestion(middle));
    const kept = await w.read("No vote was held.\n");
    await w.limit(kept, [MINE]);
    await w.settle();
    w.clock.advance(MINUTE);
    await w.done("bo", withdrawObservation, { observation, reason: "It was another day." });
    await w.settle();
    const tellFall = async (who: "ann" | "bo") => {
      const all = [];
      for (const question of [low, middle, top]) {
        const { codes } = await told(w, question, who);
        all.push(codes.includes("rests_on_weaker"));
      }
      return all;
    };
    for (const who of ["ann", "bo"] as const) assert.deepEqual(await tellFall(who), [false, false, false]);
    // A member acts on the lowest since, by a leg that bo may not see.
    w.clock.advance(MINUTE);
    await rest(w, low, onDocument(kept), { limited: true });
    for (const who of ["ann", "bo"] as const) assert.deepEqual(await tellFall(who), [false, true, false]);
    await w.settle();
    for (const who of ["ann", "bo"] as const) assert.deepEqual(await tellFall(who), [false, true, false]);
    await looksAgain(w, middle, "It doesn't matter.");
    for (const who of ["ann", "bo"] as const) assert.deepEqual(await tellFall(who), [false, false, true]);
  },

  "a fall that was closed is told again once the strength has recovered and falls anew": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("No vote was held.\n");
    const beneath = await asked(w, "Was it put to a vote?");
    await rest(w, beneath, onDocument(document), { letter: "D" });
    const above = await asked(w, "Did the Board keep its own rules?");
    await rest(w, above, onQuestion(beneath));
    const top = await asked(w, "Is the lease sound?");
    await rest(w, top, onQuestion(above));
    const falls = async () => {
      w.clock.advance(MINUTE);
      const legs = (await w.done("ann", readQuestion, { question: beneath })).basis.legs;
      const reason = "It is another lease.";
      for (const { leg } of legs) await w.done("ann", withdrawLeg, { question: beneath, leg, reason });
      await w.settle();
    };
    await falls();
    const first = one((await told(w, above)).causes, "rests_on_weaker");
    assert.deepEqual((await told(w, top)).codes, []);
    await looksAgain(w, above, "It doesn't matter.");
    assert.deepEqual((await told(w, above)).codes, []);
    // Once somebody looked at it there, it is told one step further up.
    assert.deepEqual((await told(w, top)).codes, ["rests_on_weaker"]);
    await w.settle();
    assert.deepEqual((await told(w, above)).codes, []);

    await rest(w, beneath, onDocument(document), { letter: "D" });
    await w.settle();
    assert.deepEqual((await told(w, top)).codes, []);
    await falls();
    const second = one((await told(w, above)).causes, "rests_on_weaker");
    assert.notEqual(second.cause, first.cause);
  },

  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a fall that was met while a member looked at the one before keeps its number": async (state, env) => {
    const w = await world(state, env);
    const its = State.of(w.reevaluating);
    const question = await asked(w, "Did the Board keep its own rules?");
    const at = (letter: "B" | "C" | "D") => ({ state: "graded", letter, sourceWithheld: false }) as const;
    const reads = (letter: "C" | "D") => {
      const strength = "another/connection";
      return { strength, now: at(letter), then: at("B"), kept: fallsKept(its, question)(strength) };
    };
    const meets = (read: StrengthRead) =>
      value(its.transact(null, (tx) => accept(meetStrength(its, tx, question, read))));
    meets(reads("C"));
    const looked = reads("C");
    const second = fallNow(reads("D"));
    meets(reads("D"));
    meets(looked);
    assert.deepEqual([fallNow(looked), second, fallNow(reads("D"))], [1, 2, 2]);
  },
});
