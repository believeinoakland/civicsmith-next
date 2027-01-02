// Telling a machine's proposal by what its run had read, and what each package gave to remove an AI's words.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  type FreeWords,
  type MadeBy,
  proposalsTold,
  registerRunReads,
  registerWordsForgetter,
  type SetAside,
  type WordsForgetter,
  wordsForgetters,
} from "../contract.ts";
import { contexts, kernel, pkg, refusedWith, value } from "./support.ts";

const ctx = (await contexts()).interface;
const [EARLY, LATE] = ["2026-12-30T04:00:00.000Z", "2026-12-30T05:00:00.000Z"] as Instant[] as [Instant, Instant];
const byAi = (at: Instant): MadeBy => ({ by: "ai:1", machine: true, at });
const ASIDE: SetAside = { by: "bo" as Actor, at: LATE, reason: "It says what the letter says." };
const SAID = {
  record: "FND-1",
  why: "The letter tells of it.",
  sentences: [
    { words: "Paid.", why: "So it reads." },
    { words: "Due.", why: null },
  ],
  sides: { left: { note: "First." }, right: { note: "Second." } },
};
const BESIDE: FreeWords = { whole: [], beside: ["why", "sentences.*.why", "sides.*.note", "elsewhere.why"] };

/** A package's hold where a run's reads may all be seen up to the early instant, and of what it read later something is
 *  gone for everybody. */
function ready() {
  const work = kernel();
  const hold = value(bindWorkPackage(work, pkg("finds"), []));
  const asked: CallContext[] = [];
  value(
    registerRunReads(work, {
      seen: (of) => {
        asked.push(of);
        return ({ by, at }) => by === "ai:1" && (at <= EARLY || "gone");
      },
    }),
  );
  return { work, hold, asked };
}

// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
test("a machine's words are told where all its run had read by then may be seen, and as where it gave none once some of it is gone", () => {
  const { work, hold, asked } = ready();
  const told = proposalsTold(hold, ctx, BESIDE);
  const held = { id: "WP-1", proposal: SAID, aside: ASIDE };
  assert.equal(told({ by: "ann", machine: false, at: LATE }, held), held, "a member's is as it is");
  assert.deepEqual(asked, [], "of a member's nothing is asked");
  assert.equal(told(byAi(EARLY), held), held);
  assert.deepEqual(told(byAi(LATE), held), {
    id: "WP-1",
    proposal: {
      record: "FND-1",
      why: "",
      sentences: [
        { words: "Paid.", why: "" },
        { words: "Due.", why: null },
      ],
      sides: { left: { note: "" }, right: { note: "" } },
    },
    aside: { ...ASIDE, reason: null },
  });
  // Whoever wrote why is told it, or its going would tell them that something is hidden.
  const own = { ...ASIDE, by: ctx.caller };
  assert.deepEqual(told(byAi(LATE), { ...held, aside: own })?.aside, own);
  assert.equal(SAID.why, "The letter tells of it.", "what is held is left as it is");
  assert.equal("aside" in (told(byAi(LATE), { proposal: SAID }) ?? {}), false);
  assert.deepEqual(asked, [ctx], "one answer asks once");
  assert.throws(() => proposalsTold(hold, ctx, { whole: [], beside: ["sentences"] })(byAi(LATE), held), TypeError);
  refusedWith(registerRunReads(work, { seen: () => () => true }), "run_reads_registered");
});

test("a proposal that is its words is none once something that they rest on is gone", () => {
  const { hold } = ready();
  const told = proposalsTold(hold, ctx, { whole: ["words", "claim"], beside: ["why"] });
  const asks = { proposal: { words: "Who paid?", why: "It isn't said." } };
  assert.deepEqual([told(byAi(EARLY), asks), told(byAi(LATE), asks)], [asks, null]);
  const codes = { proposal: { words: null, why: "It isn't said.", code: "paid" } };
  assert.deepEqual(told(byAi(LATE), codes), { proposal: { words: null, why: "", code: "paid" } });
  const none = proposalsTold(hold, ctx, { whole: [], beside: [] });
  assert.equal(none(byAi(LATE), asks), asks, "an op that takes no free words has none to hide");
});

test("while nobody says what runs had read, no open proposal of a machine's is told", () => {
  const hold = value(bindWorkPackage(kernel(), pkg("finds"), []));
  assert.equal(proposalsTold(hold, ctx, BESIDE)(byAi(EARLY), { proposal: { why: "So." } }), null);
});

// canon:2fvj3r — Expunging
test("each package gives one that removes its words, answered with whose it is", () => {
  const { work, hold } = ready();
  const other = value(bindWorkPackage(work, pkg("reads"), []));
  const forget: WordsForgetter = async () => ({ ok: true, value: false });
  value(registerWordsForgetter(other, forget));
  value(registerWordsForgetter(hold, forget));
  refusedWith(registerWordsForgetter(hold, forget), "words_forgetter_registered");
  assert.deepEqual(wordsForgetters(work), [
    { owner: pkg("reads"), forget },
    { owner: pkg("finds"), forget },
  ]);
});
