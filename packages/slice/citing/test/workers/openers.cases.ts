// Questions that another package opens in its own transaction, concludes and hands back, over the real packages beneath.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { markCitable } from "@civicsmith/slice-content";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armCiting,
  bindQuestionOpener,
  concludeFor,
  concludeQuestion,
  handBack,
  type LegOpened,
  type OpenedFor,
  openFor,
  readyLegs,
  withdrawLeg,
  writeVersion,
} from "../../contract.ts";
import { TO_INTERPRET } from "../../src/tables.ts";
import { asked, paragraph, REASON, type World, writing } from "./support.ts";
import { MINE, TIPS, value, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const OPENED: OpenedFor = {
  words: "Was the port billed once or twice?",
  drafted: null,
  project: null,
  about: [],
  acknowledged: [],
  of: "conflict 1",
  surfaced: null,
  legs: null,
  concludesItself: true,
};
const told = (answer: { readonly ok: boolean; readonly code?: string; readonly facts?: readonly object[] }) =>
  answer.ok ? "accepted" : [answer.code, ...(answer.facts ?? [])];

/** The targets of two passages of a letter, as a package that found them keeps them. */
const passages = async (w: World, document: Id<string>): Promise<readonly LegOpened["target"][]> => {
  const targets: LegOpened["target"][] = [];
  for (const [para, quote] of [
    [0, "The port paid Harbor Freight twice."],
    [1, "Harbor Freight sent one invoice."],
  ] as const) {
    const { address } = await w.done("ann", markCitable, { document, place: paragraph(para), quote });
    targets.push({ kind: "content", document, address });
  }
  return targets;
};
const leg = (target: LegOpened["target"], given: Partial<LegOpened> = {}): LegOpened => ({
  target,
  role: "supports",
  note: null,
  drafted: null,
  limited: false,
  ...given,
});

export const Cases = casesObject({
  // canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
  // canon:npv4r3 — A member draws the legs for a conclusion
  "a question is opened with its legs within another package's act, once for each thing it is of": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    assert.deepEqual(bindQuestionOpener(w.citing, "@civicsmith/slice-above" as never), {
      ok: false,
      code: "opener_bound",
    });
    const document = await w.document(LETTER);
    const secret = await w.document("Told in confidence.", { limitedTo: [MINE] });
    const [first, second] = await passages(w, document);
    const hidden = await w.done("ann", markCitable, { document: secret, place: null, quote: "Told in confidence." });
    assert.ok(first !== undefined && second !== undefined);
    const ann = await w.as("ann");
    const legs = [leg(first, { note: "It says twice." }), leg(second, { role: "cuts_against" })];
    const ready = async (given: readonly LegOpened[], ctx = ann, project: Id<string> | null = null) =>
      readyLegs(w.opener, ctx, project, given);
    assert.deepEqual(told(await ready(legs, await w.as("cy"), TIPS)), ["project_absent"]);
    assert.deepEqual(told(await ready(legs, await w.as("ai"))), ["not_a_session"]);
    const at = (name: string, given: unknown) => ({ name, value: given });
    const twice = await ready([...legs, leg(first)]);
    assert.deepEqual([told(twice)[0], told(twice).at(-1)], ["leg_held", at("place", 2)]);
    const confidential = { kind: "content", document: secret, address: hidden.address } as const;
    const limited = await ready([leg(first), leg(confidential)]);
    assert.deepEqual([told(limited)[0], told(limited).at(-1)], ["target_limited", at("place", 1)]);

    const fit = value(await ready(legs));
    const other = value(await ready(legs, ann, MINE));
    assert.throws(
      () => w.above(ann, (tx) => openFor(w.opener, tx, ann, { ...OPENED, legs: other })),
      /another question/,
    );
    const undone = w.above(ann, (tx) => {
      value(openFor(w.opener, tx, ann, { ...OPENED, legs: fit }));
      return { ok: false, code: "undone" } as const;
    });
    assert.deepEqual([undone.ok, w.rows(TO_INTERPRET)], [false, []]);
    const opened = value(w.above(ann, (tx) => openFor(w.opener, tx, ann, { ...OPENED, legs: fit })));
    assert.equal(opened.already, false);
    const question = await w.read(opened.question);
    assert.deepEqual(
      [question.state, question.askedBy, question.concludedBy],
      ["open", "ann", "@civicsmith/slice-above"],
    );
    assert.deepEqual(
      question.live.legs.map(({ role, ground, hunch, note, by }) => [role, ground, hunch, note, by]),
      [
        ["supports", null, false, "It says twice.", { by: "member", member: "ann" }],
        ["cuts_against", null, false, null, { by: "member", member: "ann" }],
      ],
    );
    assert.equal(w.rows(TO_INTERPRET).length, 2);

    const bo = await w.as("bo");
    const again = value(await ready([leg(second)], bo));
    const joined = value(w.above(bo, (tx) => openFor(w.opener, tx, bo, { ...OPENED, legs: again })));
    assert.deepEqual(joined, { question: opened.question, already: true });
    assert.equal((await w.read(opened.question)).live.legs.length, 2, "it is given none");
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "whatever writes a question leaves the alarm set for those that read of it, a package above by its own asking":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const isDue = () => (w.alarm() ?? Number.POSITIVE_INFINITY) <= w.clock.now();
      const [target] = await passages(w, document);
      const ann = await w.as("ann");
      const legs = value(await readyLegs(w.opener, ann, null, [leg(target as LegOpened["target"])]));
      assert.equal(isDue(), false);
      const { question } = value(w.above(ann, (tx) => openFor(w.opener, tx, ann, { ...OPENED, legs })));
      assert.equal(isDue(), false, "a transaction arms nothing");
      await armCiting(w.citing);
      assert.equal(isDue(), true);
      const [cited] = (await w.read(question)).live.legs;
      const acts = [
        () => asked(w, "Who approved it?"),
        () => w.done("ann", withdrawLeg, { question, leg: cited?.leg ?? "", reason: REASON }),
      ];
      for (const act of acts) {
        await w.settle();
        assert.equal(isDue(), false);
        await act();
        assert.equal(isDue(), true);
      }
    },

  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  // canon:g2e3qw — A machine authors no division, no grouping and no leg role
  "a question the machine raises stands surfaced, asked by nobody, and has no legs": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const surfaced = { instances: [document], why: "two_texts_differ" } as never;
    const raised = { ...OPENED, surfaced };
    const ai = await w.as("ai");
    const { question, already } = value(w.above(ai, (tx) => openFor(w.opener, tx, ai, raised)));
    const held = await w.read(question);
    assert.deepEqual([already, held.state, held.askedBy, held.live.legs], [false, "surfaced", null, []]);
    assert.deepEqual(value(w.above(ai, (tx) => openFor(w.opener, tx, ai, raised))), { question, already: true });
    const [target] = await passages(w, document);
    const ann = await w.as("ann");
    const legs = value(await readyLegs(w.opener, ann, null, [leg(target as LegOpened["target"])]));
    assert.throws(() => w.above(ann, (tx) => openFor(w.opener, tx, ann, { ...raised, legs })), /was given legs/);
  },

  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  "the package that opened a question alone concludes it, until it hands it back": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const [target] = await passages(w, document);
    const ann = await w.as("ann");
    const open = async (of: string) => {
      const legs = value(await readyLegs(w.opener, ann, null, [leg(target as LegOpened["target"])]));
      const { question } = value(w.above(ann, (tx) => openFor(w.opener, tx, ann, { ...OPENED, of, legs })));
      const [cited] = (await w.read(question)).live.legs;
      await w.done("ann", writeVersion, await writing(w, question, "One", [cited?.leg ?? ""]));
      return question;
    };
    const conclusion = async (question: string) => ({
      question: question as Id<string>,
      seen: (await w.read(question)).seen as string,
      version: "One",
      falsifier: { none: true } as const,
      drafted: null,
    });
    const question = await open("conflict 1");
    const own = await conclusion(question);
    assert.equal(await w.refused("ann", concludeQuestion, own), "concluded_elsewhere");
    const conclude = (given: object = {}) =>
      w.above(ann, (tx) => concludeFor(w.opener, tx, ann, { ...own, beside: [], ...given }));
    assert.deepEqual(told(conclude({ seen: "earlier" })), ["question_moved"]);
    assert.deepEqual(told(conclude({ version: "Two" }))[0], "version_unknown");
    // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
    assert.deepEqual(told(conclude({ beside: ["They differ.", "The port broke the law."] }))[0], "words_accuse");
    const { seen, conclusion: made } = value(conclude());
    const after = await w.read(question);
    assert.deepEqual([after.state, after.seen, after.conclusion, made.by], ["concluded", seen, made, "ann"]);
    const back = (id: string) => w.above(ann, (tx) => handBack(w.opener, tx, ann, id as Id<string>));
    assert.equal(value(back(question)), true);
    const kept = await w.read(question);
    assert.deepEqual([kept.state, kept.conclusion], ["concluded", made], "it keeps its conclusion");
    await w.done("ann", reopenQuestion, { question, seen: kept.seen, reason: REASON, acknowledged: [] });
    await w.done("ann", concludeQuestion, await conclusion(question));

    const second = await open("conflict 2");
    assert.deepEqual([value(back(second)), value(back(second))], [true, true]);
    assert.deepEqual(
      told(
        w.above(ann, (tx) =>
          concludeFor(w.opener, tx, ann, { ...own, beside: [], question: second as never, seen: own.seen }),
        ),
      ),
      ["question_moved"],
    );
    const given = await conclusion(second);
    assert.deepEqual(told(conclude(given)), ["concluded_elsewhere"]);
    assert.equal((await w.done("ann", concludeQuestion, given)).conclusion.by, "ann");
    assert.deepEqual(told(back("INQ-2026-none")), ["question_unknown"]);
  },
});
