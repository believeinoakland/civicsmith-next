// The words an AI raises a question in: told to whoever may see all that its run had read, and gone for good once
// something of that is. Bo, once blind, may not see all of it; Ann may.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actsHeld,
  actsTold,
  type HeldOpening,
  type HeldQuestion,
  heldQuestion,
  holdsRunWords,
  questionSeen,
  raisedWordsExpungedUnderHold,
  targetsSeen,
} from "../../contract.ts";
import { asked, type Ctx, code, expunged, holding, open, type World, write, wrote } from "./support.ts";
import { value, world } from "./world.ts";

const PAID = "Did Zanzibar pay?";
const WHY = "Zanzibar signed the lease.";
const raising = (words: string, why = WHY): Partial<HeldOpening> => ({ words, surfaced: { instances: [], why } });
const whyOf = ({ origin }: HeldQuestion): string | null =>
  origin.from === "machine" ? origin.why : assert.fail("the machine raised it");
/** The lines of a question's history that a caller is told, the newest first: what was done, why, what the words were
 *  before, and whether something of it went. */
const told = (w: World, ctx: Ctx, { id }: HeldQuestion) =>
  actsTold(w.held, ctx, actsHeld(w.held, id, null, 50)).map((one) => [one.did, one.reason, one.words, one.removed]);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a question that stands in an AI's words is there only for whoever may see all that its run had read, until a member takes it up":
    async (state, env) => {
      const w = await world(state, env);
      const [ai, ann, bo] = [await w.as("assistant"), await w.as("ann"), await w.as("bo")];
      const raised = asked(w, ai, raising(PAID));
      const silent = asked(w, ai, raising("Who gained by it?", ""));
      const kept = holding(state, "Zanzibar");
      assert.ok(kept.length === 1 && kept[0]?.includes("surfaced"), "no document has the words");
      assert.deepEqual([w.read(bo, raised.id).words, whyOf(w.read(bo, raised.id))], [PAID, WHY]);

      w.blind.add("bo");
      assert.equal(code(heldQuestion(w.held, bo, raised.id)), "question_unknown");
      assert.deepEqual(
        [bo, ann].map((who) => questionSeen(w.held, who, raised.id)),
        [false, true],
      );
      const targets = [{ target: { kind: "inquiry", inquiry: raised.id }, stood: null }] as const;
      assert.deepEqual(
        [bo, ann].map((who) => targetsSeen(w.held, who, targets)),
        [["withheld"], ["seen"]],
      );
      assert.equal(code(write(w, bo, raised, "taken_up")), "question_moved");
      assert.equal(whyOf(w.read(ann, silent.id)), null, "an AI may give no reason");

      // What a member takes up as it stands is theirs, and told to everybody.
      wrote(w, ann, w.read(ann, raised.id), "taken_up");
      const theirs = w.read(bo, raised.id);
      assert.deepEqual([theirs.words, theirs.askedBy, whyOf(theirs)], [PAID, "ann", WHY]);
      // So is what a published case has as its finding.
      await w.publish(silent.id);
      assert.equal(w.read(bo, silent.id).words, "Who gained by it?");
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:m3nb22 — A count is a disclosure
  "of a question that a member worded otherwise, what it was, why it was raised and that this went are told as the AI's words are":
    async (state, env) => {
      const w = await world(state, env);
      const [ai, ann, bo] = [await w.as("assistant"), await w.as("ann"), await w.as("bo")];
      const raised = asked(w, ai, raising(PAID));
      const said = { reason: "Zanzibar did not." };
      const aside = wrote(w, ann, raised, "set_aside", { state: "deferred" }, { said });
      assert.equal(aside.aside?.reason, said.reason);
      const taken = wrote(w, ann, aside, "taken_up", { words: "Did they pay?" });
      w.blind.add("bo");
      const his = w.read(bo, taken.id);
      assert.deepEqual([his.words, whyOf(his)], ["Did they pay?", null]);
      const others = [
        ["taken_up", null, null, false],
        ["set_aside", null, null, false],
        ["surfaced", null, null, false],
      ];
      assert.deepEqual(told(w, bo, taken), others);
      assert.deepEqual(told(w, ann, taken), [
        ["taken_up", null, PAID, false],
        ["set_aside", said.reason, null, false],
        ["surfaced", null, null, false],
      ]);
      // A run that may not see all of that isn't told that the same was raised before.
      assert.equal(value(open(w, ai, raising(PAID))).question.id, taken.id);
      w.blind.add("assistant");
      assert.equal(value(open(w, ai, raising(PAID))).already, false);

      // Whoever isn't told why it was raised can't remove that, nor learn that it stands, nor that somebody else did.
      const why = [{ at: "surfaced_why" }] as const;
      assert.equal(code(await expunged(w, bo, his, why, { ground: "confidential" })), "nothing_there");
      value(await expunged(w, ann, w.read(ann, taken.id), why, { ground: "confidential" }));
      assert.deepEqual(told(w, bo, taken), others);
      assert.deepEqual(told(w, ann, taken), [
        ["expunged", "Not ours to hold", null, false],
        ["taken_up", null, null, true],
        ["set_aside", null, null, true],
        ["surfaced", null, null, false],
      ]);
      // And she goes on reading it, should she lose sight of something that the run had read.
      w.blind.add("ann");
      assert.deepEqual(told(w, ann, taken)[0], ["expunged", "Not ours to hold", null, false]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "once something a run had read is expunged, a question nobody took up goes whole, and of any other the AI's words":
    async (state, env) => {
      const w = await world(state, env);
      const [ai, ann, system] = [await w.as("assistant"), await w.as("ann"), await w.as("scheduler")];
      const before = asked(w, ai, raising("Who gained by it?", "It read little by then."));
      w.clock.advance(1000);
      const from = instantAt(w.clock.now(), "millisecond");
      const whole = asked(w, ai, raising(PAID));
      const taken = wrote(w, ann, asked(w, ai, raising("Who signed it?", "The clerk did.")), "taken_up");
      const said = { reason: "Not Zanzibar." };
      const aside = wrote(
        w,
        ann,
        asked(w, ai, raising("Did Zanzibar sign?")),
        "set_aside",
        { state: "deferred" },
        { said },
      );
      const reworded = wrote(w, ann, aside, "taken_up", { words: "Who signed the lease?" });

      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forget({ by: "RUN-1", from }, { ground: { ground }, by: ann.caller });
      w.law.hold = true;
      assert.equal(code(await forgotten("confidential")), "hold_in_place");
      assert.equal(w.read(ann, whole.id).words, PAID);
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      for (const who of [ann, system]) assert.equal(code(heldQuestion(w.held, who, whole.id)), "question_unknown");
      assert.equal(whyOf(w.read(ann, before.id)), "It read little by then.");
      assert.equal(whyOf(w.read(ann, taken.id)), "The clerk did.", "what a member took up stays");
      const left = w.read(ann, reworded.id);
      assert.deepEqual([left.words, whyOf(left)], ["Who signed the lease?", null]);
      assert.deepEqual(told(w, ann, reworded), [
        ["taken_up", null, null, false],
        ["set_aside", null, null, true],
        ["surfaced", null, null, false],
      ]);
      assert.deepEqual(holding(state, "Zanzibar"), []);

      const { expunged: went, next } = raisedWordsExpungedUnderHold(w.held, null, 50);
      assert.deepEqual(
        went.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [whole, reworded].map(() => [null, "unlawful_to_hold", "ann", "in_place"]),
      );
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
      assert.deepEqual(raisedWordsExpungedUnderHold(w.held, next, 50), { expunged: [], next });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "by an answer for the question alone what is confidential of a member's goes, and an AI's words stay, untold": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [ai, ann, bo] = [await w.as("assistant"), await w.as("ann"), await w.as("bo")];
    const raised = asked(w, ai, raising(PAID));
    assert.equal(holdsRunWords(w.held, raised.id), true);
    const said = { reason: "Zanzibar did not." };
    const aside = wrote(w, ann, raised, "set_aside", { state: "deferred" }, { said });
    const taken = wrote(w, ann, aside, "taken_up", { words: "Did they pay?" });
    w.clock.advance(1000);
    const again = { said: { reason: "The mayor is away." } };
    const left = wrote(w, ann, taken, "set_aside", { state: "deferred" }, again);
    w.blind.add("bo");

    const removes = (who: Ctx, places: Parameters<typeof expunged>[3], over: Parameters<typeof expunged>[6]) =>
      expunged(w, who, w.read(who, left.id), places, { ground: "confidential" }, null, over);
    const alone = { form: "bundle", bundle: left.id } as const;
    const why = [{ at: "surfaced_why" }] as const;
    assert.equal(code(await removes(ann, why, alone)), "hold_unknown");
    value(await removes(bo, [], alone));
    assert.deepEqual(holding(state, "The mayor is away."), []);
    assert.deepEqual(told(w, ann, left), [
      ["expunged", "Not ours to hold", null, false],
      ["set_aside", null, null, true],
      ["taken_up", null, PAID, false],
      ["set_aside", said.reason, null, false],
      ["surfaced", null, null, false],
    ]);
    assert.deepEqual(told(w, bo, left), [
      ["expunged", "Not ours to hold", null, false],
      ["set_aside", null, null, true],
      ["taken_up", null, null, false],
      ["set_aside", null, null, false],
      ["surfaced", null, null, false],
    ]);
    value(await removes(ann, why, { form: "whole" }));
    // Why she removed them may quote them, so it counts as theirs until it goes too.
    assert.deepEqual([holding(state, "Zanzibar"), holdsRunWords(w.held, left.id)], [[], true]);
    value(await removes(ann, [], { form: "whole" }));
    assert.equal(holdsRunWords(w.held, left.id), false);
  },
});
