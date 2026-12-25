// Legs on what is no passage and no question: a calculation, an occurrence of a duty, a connection derived between two
// documents, another team's finding; what each earns, what becomes of it, and who is told of it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { resolve } from "@civicsmith/substrate-entities";
import { recordFact, withdrawFact } from "@civicsmith/substrate-money";
import { declareNorm } from "@civicsmith/substrate-norms";
import {
  declareObligation,
  occurrencesOf,
  reviseObligation,
  withdrawObligation,
} from "@civicsmith/substrate-obligations";
import { connectionKinds, connectionsOf, deriveThrough } from "@civicsmith/substrate-ties";
import { holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { citing, DAY, DUES, HOUR, inDocument, PARA, statute, text, value, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const reason = "It bears on the claim.";
const ZONE = "America/Halifax";
/** A D stated on connection, on the member's own word. */
const ON_MY_WORD = { stated: { capture: null, connection: "D" }, note: "It is the lease asked about." } as const;

const legOf = async (w: World, question: string, who: "ann" | "bo" = "ann"): Promise<C.LegShown> => {
  const [leg] = (await w.shown(question, who)).basis.legs;
  return leg ?? assert.fail("no leg is shown");
};
/** What has become of the one leg of a question, and the letter or state of its connection. */
const stands = async (w: World, question: string) => {
  const { conditions, connection } = await legOf(w, question);
  assert.ok(conditions.every((one) => /^[0-9a-f]{32}$/.test(one.move)));
  return [conditions.map((one) => one.what), connection.letter ?? connection.state];
};
const axes = async (w: World, question: string, who: "ann" | "bo" = "ann") =>
  (await w.done(who, C.strengthOf, { question, version: null, asPublished: false })).axes;

/** The clerk's duty to answer each communication, set running by one that a document given in confidence dates. */
async function duty(w: World) {
  const clerk = await w.entity("office", "Town Clerk");
  const law = await w.read(text("Every letter is answered within 28 days."));
  const norm = await w.done("ann", declareNorm, statute(law) as never);
  const secret = await w.read(text("The letter came on 20 December."));
  const about = await w.open("When did the letter come?");
  await w.limit(secret, [DUES]);
  await w.cite(about.question, inDocument(secret), { limited: true });
  const facts = [
    {
      passage: { document: secret, extent: PARA(0) },
      kind: "meeting",
      value: "2026-12-20",
      method: "a member's reading",
      grade: "B",
    },
  ];
  const [fact] = await w.done("ann", recordDatedFacts, { document: secret, requestedBy: about.question, facts });
  const event = await w.done("ann", holdEvent, {
    kind: "communication",
    status: "scheduled",
    attestation: { datedFact: fact?.id, passage: null },
    where: null,
    concerns: [clerk],
    within: null,
  });
  const fields = {
    modality: "duty",
    obligor: clerk,
    obligee: null,
    actingFor: null,
    performance: { act: "answer the letter", moneyFacts: [], reaches: [] },
    source: { kind: "norm", norm: norm.id, path: null },
    commitsTo: null,
    trigger: { kind: "event", eventKind: "communication", entity: clerk },
    due: { basis: "rule", rule: "examiner_reply", office: null },
    exceptions: [],
    enforcer: null,
    observers: [],
    matter: null,
    reported: [],
    delegation: null,
    reviews: null,
    focus: null,
  };
  const clause = "§ 12: answered within 28 days";
  const { obligation } = await w.done("ann", declareObligation, { fields, clause });
  const asOf = new Date(w.clock.now()).toISOString().replace(/\.\d+/, "");
  const window = { obligation, asOf, from: "2026-12-01", to: "2027-03-31" };
  const { occurrences } = await w.done("ann", occurrencesOf, window);
  const occurrence = occurrences[0]?.key ?? assert.fail("no occurrence is derived");
  return { event: event.id, obligation, target: { kind: "occurrence", obligation, occurrence } as const };
}

export const Cases = casesObject({
  // canon:nvqmnn — Each step of derivation can only weaken a grade
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a leg on a calculation earns its inputs' letter, and says when one of them changed": async (state, env) => {
    const w = await world(state, env);
    const [town, vendor] = [await w.entity("body", "Port Ellery"), await w.entity("institution", "Acme Paving")];
    const document = await w.attest(await w.read(text("Paid: $1,000.00.")), PARA(0));
    const side = (entity: string) => ({
      stated: true,
      entity,
      fund: null,
      account: null,
      asWritten: null,
      identifier: null,
    });
    const { fact } = await w.done("ann", recordFact, {
      figure: "$1,000.00",
      kind: "payment",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      standing: null,
      basis: "cash",
      period: { period: { value: "2026-03-01", precision: "day", zone: ZONE }, fiscal: null },
      debtPart: null,
      payer: side(town),
      payee: side(vendor),
      balanceClass: null,
      buys: null,
      concerns: [],
      source: { passage: { document, extent: PARA(0) } },
      method: "typed",
      inquiry: null,
    });
    const { id: calculation } = await w.done("ann", createCalculation, {
      question: "How much was paid?",
      terms: { counts: "what was paid", population: null, definition: null, measuresOn: null },
      period: { value: "2026", precision: "edtf", zone: ZONE },
      kind: "total",
      inputs: [{ name: "paid", ref: { moneyFacts: [fact] } }],
      recipe: null,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
    });
    const { question } = await w.open("What did the paving cost?");
    const leg = await w.cite(question, { target: { kind: "calculation", calculation } });
    assert.deepEqual(
      [leg.capture.bounds.map((one) => one.kind), leg.connection.state, leg.conditions],
      [["input"], "none", []],
    );
    const before = leg.capture;
    await w.settle();
    await w.done("ann", withdrawFact, { fact, reason: "It was a duplicate." });
    await w.pass(2 * HOUR);
    const { conditions, capture } = await legOf(w, question);
    assert.deepEqual(
      conditions.map((one) => [one.what, one.since !== null]),
      [["stale", true]],
    );
    assert.deepEqual(capture, before, "it counts as computed");
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  "a leg on an occurrence set running by what a member may not see is withheld from them in every read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { target, obligation, event } = await duty(w);
    const { question } = await w.open("Did the clerk answer?");
    const { leg } = await w.cite(question, { target }, ON_MY_WORD);
    await w.version(question, "first", { claim: "The clerk did not." });
    const history = async () => (await w.done("bo", C.questionHistory, { question, after: null, limit: 20 })).items;
    const withheld = async (legs: number) => {
      const bo = await w.shown(question, "bo");
      assert.deepEqual([bo.basis.legs, bo.basis.withheld], [[], legs > 0]);
      const { items } = await w.done("bo", C.restingOn, { on: obligation, after: null, limit: 10 });
      assert.deepEqual([items, (await history()).filter((one) => one.leg !== null)], [[], []]);
      const said = JSON.stringify([bo, items, await history(), await axes(w, question, "bo")]);
      for (const one of [leg, event, target.occurrence]) assert.ok(!said.includes(one));
    };
    await withheld(1);
    assert.equal((await w.done("ann", C.restingOn, { on: obligation, after: null, limit: 10 })).items.length, 2);
    const standing = value(C.versionStanding(w.inquiries, await w.as("bo"), question, "first"));
    assert.deepEqual([standing.legs, standing.withheld], [0, true]);
    const compared = await w.done("bo", C.compareVersionsOf, { question, first: null, second: "first" });
    assert.deepEqual([compared.onlyFirst, compared.onlySecond, compared.withheld], [[], [], true]);
    assert.equal(await w.refused("bo", C.withdrawLeg, { question, leg, reason }), "leg_unknown");
    assert.equal(await w.refused("bo", C.narrowerParts, { question, version: null, leg }), "leg_unknown");
    // Its sight is kept when the leg is changed, and when it is held no longer.
    const { at } = await legOf(w, question);
    await w.done("ann", C.changeLeg, {
      question,
      leg,
      was: at,
      role: "cuts_against",
      stated: { capture: null, connection: null },
      hunch: true,
      note: "A guess.",
      drafted: null,
      reason,
    });
    await withheld(1);
    const hunch = await legOf(w, question);
    await w.done("ann", C.withdrawLeg, { question, leg: hunch.leg, reason });
    await withheld(0);
  },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:55n1ah — Grade D rests on a person's word alone
  "a leg on an occurrence says that it moved, that its duty was revised, and that it was withdrawn": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { target, obligation } = await duty(w);
    const { question } = await w.open("Did the clerk answer?");
    const leg = await w.cite(question, { target }, ON_MY_WORD);
    assert.deepEqual(
      leg.capture.bounds.map((one) => one.kind),
      ["held_text", "trigger"],
    );
    assert.deepEqual(await stands(w, question), [[], "D"]);
    w.clock.advance(40 * DAY);
    assert.deepEqual(await stands(w, question), [["occurrence_moved"], "D"]);
    const changes = { performance: { act: "answer it in writing", moneyFacts: [], reaches: [] } };
    await w.done("ann", reviseObligation, { obligation, changes, reason });
    assert.deepEqual(await stands(w, question), [["obligation_revised", "occurrence_moved"], "D"]);
    await w.done("ann", withdrawObligation, { obligation, reason });
    assert.deepEqual(await stands(w, question), [["obligation_withdrawn"], "undetermined"]);
    const { capture, connection } = await axes(w, question);
    assert.deepEqual([capture.state, connection.state], ["undetermined", "undetermined"]);
    const other = await w.open(LEASE);
    assert.equal(await w.refused("ann", C.citeLeg, citing(other.question, { target })), "target_retired");
  },

  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "a leg on a derived connection earns its assertion and its weaker end, and is undetermined once it derives no more":
    async (state, env) => {
      const w = await world(state, env);
      const person = await w.entity("person", "Pat Lee");
      const reference = (document: string) => ({
        passage: { document, extent: PARA(0) },
        text: "Pat Lee",
        key: null,
        name: "Pat Lee",
      });
      const documents = [await w.read(text("Pat Lee signed the lease.")), await w.read(text("Pat Lee owns the pier."))];
      for (const document of documents) await w.done("ann", resolve, { document, references: [reference(document)] });
      await w.done("ann", deriveThrough, { entity: person, bound: null });
      const { items } = await w.done("ann", connectionsOf, { of: person, after: null, limit: 10 });
      const { id, kind, from, to, derivation } = items[0] ?? assert.fail("no connection is derived");
      const named = { id, from, to, method: derivation?.method ?? "", asOf: derivation?.asOf ?? "" };
      const relationship = connectionKinds(w.ties)[kind];
      const target = { kind: "derived_connection", relationship, ...named } as const;
      const { question } = await w.open("Did the owner sign the lease?");
      const leg = await w.cite(question, { target });
      assert.deepEqual(
        [leg.connection.bounds, leg.connection.letter, leg.capture.state],
        [
          [
            { kind: "assertion", letter: "C" },
            { kind: "weaker_end", letter: "C" },
          ],
          "C",
          "none",
        ],
      );
      const on = await w.open(LEASE);
      await w.cite(on.question, { target }, ON_MY_WORD);
      const [document = ""] = documents;
      const ground = { ground: "unlawful_to_hold" };
      await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." } as never);
      await w.settle();
      assert.deepEqual(await stands(w, question), [["underived"], "undetermined"]);
      assert.deepEqual(await stands(w, on.question), [["underived"], "undetermined"]);
      assert.equal(await w.refused("ann", C.citeLeg, citing(on.question, { target })), "connection_underived");
    },

  // canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  "a leg on another team's finding takes its strength while the acceptance is in force, and is undetermined after":
    async (state, env) => {
      const w = await world(state, env);
      const letter = { state: "graded", letter: "B", sourceWithheld: false } as const;
      const strength = { capture: letter, connection: letter, testimony: { state: "unrated", letter: null } } as const;
      const now = { inForce: true, since: "2026-12-01T00:00:00Z" as C.LegShown["at"] };
      const reader = () => ({ ...now, strength, claim: "It was approved." });
      value(C.registerAcceptedFindings(w.inquiries, reader));
      const { question } = await w.open(LEASE);
      const target = { kind: "imported_finding", imported: "IMP-2026-0001", edition: 1, finding: "lease" };
      const leg = await w.cite(question, { target });
      assert.deepEqual([leg.inherits, leg.conditions], [{ version: null, strength }, []]);
      assert.equal((await axes(w, question)).capture.letter, "B");
      now.inForce = false;
      const ended = await legOf(w, question);
      assert.deepEqual(
        [ended.conditions.map((one) => [one.what, one.since]), ended.inherits],
        [[["acceptance_ended", now.since]], null],
      );
      assert.equal((await axes(w, question)).capture.state, "undetermined");
    },

  // canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
  "a leg on a passage whose document was read otherwise since says so, and counts as cited": async (state, env) => {
    const w = await world(state, env);
    const document = await w.attest(await w.read(text("The Board approved the lease.")));
    const { question } = await w.open(LEASE, { about: [{ document }] });
    await w.cite(question, inDocument(document));
    const before = await axes(w, question);
    w.readOtherwise(document);
    assert.deepEqual(
      (await legOf(w, question)).conditions.map((one) => one.what),
      ["read_again"],
    );
    assert.equal((await axes(w, question)).connection.letter, before.connection.letter);
  },
});
