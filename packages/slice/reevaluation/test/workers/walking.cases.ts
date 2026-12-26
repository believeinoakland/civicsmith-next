// The causes that come of facts and accounts beneath, each told by its own owner's feed: the consumer reads it, and has
// what rests on the thing looked at, no sooner and nothing else.
import assert from "node:assert/strict";
import { DAY, MINUTE } from "@civicsmith/clock";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { expungeObservation, recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import { declareNorm } from "@civicsmith/substrate-norms";
import {
  declareObligation,
  occurrencesOf,
  reviseObligation,
  withdrawObligation,
} from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { OFFICE, publish, published } from "@civicsmith/world-docket/cases";
import { reevaluationWords } from "../../contract.ts";
import {
  asked,
  concluded,
  fed,
  holding,
  looksAgain,
  onDocument,
  one,
  onQuestion,
  rest,
  seenOf,
  told,
} from "./support.ts";
import { TIPS, type World, world } from "./world.ts";

/** A question that rests on something, with another that rests on something else, both looked at. */
async function resting(w: World, rests: JsonValue, limited = false) {
  const question = await asked(w, "Did the Board keep its own rules?");
  await rest(w, question, rests, { letter: "D", limited });
  const other = await asked(w, "Is it another matter?");
  await rest(w, other, onDocument(await w.read("Another matter.\n")), { letter: "D" });
  await w.settle();
  assert.deepEqual((await told(w, question)).codes, []);
  return question;
}
/** A policy as a member declares it, by the passage that holds its text. */
const policy = async (w: World, cites: JsonValue, supersedes: string | null) =>
  (
    await w.done("ann", declareNorm, {
      citation: "Board Policy 7",
      kind: "policy",
      issuer: { name: "The Port of Oakland" },
      held: { state: "text", text: [cites] },
      copy: { declared: "undetermined", saysOfItself: [], currentThrough: null },
      period: { start: { stated: false }, end: { stated: false } },
      basis: null,
      supersedes,
      reason: "It binds the Board.",
      inquiry: null,
      restrictedTo: null,
      detail: null,
    } as never)
  ).id;
/** What the consumer has met on a question since, and on no other, once what is due has run. */
async function met(w: World, question: string, move: () => Promise<unknown>) {
  const from = fed(w).next;
  w.clock.advance(MINUTE);
  await move();
  await w.settle();
  const { changes } = fed(w, from);
  assert.deepEqual([...new Set(changes.map((one) => one.question as string))], [question]);
  return (await told(w, question)).codes;
}

export const Cases = casesObject({
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a policy whose place another took is one cause, for what rests on it alone": async (state, env) => {
    const w = await world(state, env);
    const text = "Leases go to a vote of the Board.\n";
    const document = await w.read(text);
    const cites = await w.passage(document);
    const declare = (supersedes: string | null) => policy(w, cites, supersedes);
    const norm = await declare(null);
    const question = await resting(w, { target: { kind: "standard", norm, portion: null } });
    assert.deepEqual(await met(w, question, () => declare(norm)), ["norm_superseded"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what a member noted on a document that no leg names goes with it": async (state, env) => {
    const w = await world(state, env);
    const text = "Leases go to a vote of the Board.\n";
    const document = await w.read(text);
    const norm = await policy(w, await w.passage(document), null);
    const question = await resting(w, { target: { kind: "standard", norm, portion: null } });
    await w.hold(text);
    assert.deepEqual((await told(w, question)).codes, ["source_moved"]);
    await looksAgain(w, question, "Marlow has another copy.");
    const gone = { document, ground: { ground: "unlawful_to_hold" }, reason: "It names a source." } as const;
    await w.done("ann", expungeDocument, gone);
    await w.settle();
    assert.deepEqual(holding(state, "Marlow"), []);
  },

  "a duty revised, then overdue, then withdrawn is told each time": async (state, env) => {
    const w = await world(state, env);
    const day = { value: w.today(), precision: "day", zone: "America/Los_Angeles" };
    const fields = {
      modality: "duty",
      obligor: await w.entity("office", "the harbor office"),
      obligee: null,
      actingFor: null,
      performance: { act: "Publish the lease", moneyFacts: [], reaches: [] },
      source: { kind: "dependency", why: "The lease begins once it is published." },
      commitsTo: null,
      trigger: { kind: "date", date: day },
      due: { basis: "window", date: day },
      exceptions: [],
      enforcer: null,
      observers: [],
      matter: null,
      reported: [],
      delegation: null,
      reviews: null,
      focus: null,
    };
    const { obligation } = await w.done("ann", declareObligation, { fields, clause: "the lease begins" });
    const asOf = new Date(w.clock.now()).toISOString().replace(/\.\d+Z$/, "Z");
    const page = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
    const [occurrence] = page.occurrences;
    const target = { kind: "occurrence", obligation, occurrence: occurrence?.key ?? "" };
    const question = await resting(w, { target });
    const changes = { performance: { ...fields.performance, act: "Publish the lease whole" } };
    const revised = () => w.done("ann", reviseObligation, { obligation, changes, reason: "The Board said more." });
    assert.deepEqual(await met(w, question, revised), ["obligation_revised"]);
    await looksAgain(w, question, "The same document meets it.");
    assert.deepEqual((await told(w, question)).codes, []);
    // Nobody acts: the day passes, and the duty is overdue.
    assert.deepEqual(await met(w, question, () => w.pass(3 * DAY)), ["occurrence_moved"]);
    const withdrawn = () => w.done("ann", withdrawObligation, { obligation, reason: "It was no duty." });
    assert.deepEqual(await met(w, question, withdrawn), ["obligation_withdrawn", "occurrence_moved"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an account taken back is told, and what a member noted on it goes once it is expunged": async (state, env) => {
    const w = await world(state, env);
    const { observation, address } = await w.done("bo", recordObservation, {
      words: "I saw the clerk sign it.",
      observedAt: w.today(),
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    } as never);
    const question = await resting(w, { target: { kind: "content", document: observation, address } } as never);
    const back = () => w.done("bo", withdrawObservation, { observation, reason: "It was another day." });
    assert.deepEqual(await met(w, question, back), ["account_withdrawn"]);
    await looksAgain(w, question, "Marlow says so too.");
    const words = async () =>
      (await w.done("ann", reevaluationWords, { question, after: null, limit: 5 })).items.map(
        (one) => one.written.words,
      );
    assert.deepEqual(await words(), ["Marlow says so too."]);
    const gone = { observation, ground: { ground: "unlawful_to_hold" }, reason: "It names a source." } as const;
    await w.done("bo", expungeObservation, gone as never);
    assert.deepEqual(await words(), [null]);
    await w.settle();
    assert.deepEqual(holding(state, "Marlow"), []);
  },

  "a question concluded anew on another account is told to what rests on it": async (state, env) => {
    const w = await world(state, env);
    const beneath = await asked(w, "Was it signed?");
    await rest(w, beneath, onDocument(await w.read("It was signed.\n")), { letter: "D" });
    await concluded(w, beneath, "It was signed");
    const question = await resting(w, onQuestion(beneath));
    const anew = async () => {
      const seen = await seenOf(w, beneath);
      await w.done("ann", reopenQuestion, { question: beneath, seen, reason: "There is more.", acknowledged: [] });
      await rest(w, beneath, onDocument(await w.read("It was signed by the clerk.\n")), { letter: "D" });
      await concluded(w, beneath, "The clerk signed it", "second");
    };
    assert.deepEqual(await met(w, question, anew), ["concluded_anew"]);
  },

  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  "a later edition of the team's own case is told to what cites the one before": async (state, env) => {
    const w = await world(state, env);
    const { finding, case: of, edition } = await published(w as never);
    const target = { kind: "published_case", case: of, edition, finding: finding.question };
    const question = await resting(w, { target });
    const about = { project: TIPS, findings: [{ ...finding, office: OFFICE }], whatChanged: ["We say more."] } as const;
    const from = fed(w).next;
    await publish(w as never, about, of);
    await w.settle();
    assert.ok(fed(w, from).changes.some((one) => one.question === question));
    const later = one((await told(w, question)).causes, "later_edition");
    assert.ok(later.why === "later_edition");
    assert.deepEqual([later.cited, later.latest], [1, 2]);
    // What reads weaker is told of the newest edition alone.
    const weaker = (await told(w, finding.question)).causes.map((its) => (its.why === "weakened" ? its.edition : null));
    assert.deepEqual(weaker, Array(2).fill({ case: of, edition: 2 }));
  },
});
