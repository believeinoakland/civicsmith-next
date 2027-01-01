import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { neighbours } from "@civicsmith/kernel-dimension";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type DetermineAuthorityArgs, determineAuthority } from "@civicsmith/kernel-provenance";
import type { LegTarget } from "@civicsmith/slice-basis";
import { drawCaseId } from "@civicsmith/slice-publication";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { createEntity, testify } from "@civicsmith/substrate-entities";
import { recordFact, withdrawFact } from "@civicsmith/substrate-money";
import { declareNorm } from "@civicsmith/substrate-norms";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
  reviseObligation,
} from "@civicsmith/substrate-obligations";
import { recordLine, withdrawLine } from "@civicsmith/substrate-organisations";
import { assertConnection, connectionsOf, deriveThrough } from "@civicsmith/substrate-ties";
import { holdEvent, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { nextEntry, paperOf, placeEntry, publishCase, soundCase } from "@civicsmith/world-published/publishers";
import { chainOf, flagOf, originsMark, readQuestion, strengthOf } from "../../contract.ts";
import { nowOf, raisedOn, weightOf } from "../../src/now.ts";
import { State } from "../../src/state.ts";
import { actor, at, bytesOf, DUES, MINE, TIPS, value } from "./callers.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const LEASE = "The Board met on Monday.\n\nAcme Dredging signed the lease.\n\nNothing else was done.\n";
const begin = async (state: DurableObjectState, env: Parameters<typeof world>[1]) => {
  const w = await world(state, env);
  const t = using(w);
  type Rests = Parameters<typeof t.cites>[0];
  /** Cites a thing twice on a new question: for it with no letter stated, and against it with a D on how it bears. */
  async function both(rests: Rests): Promise<{ readonly question: Id<string>; readonly legs: readonly HeldLeg[] }> {
    const { id } = await t.asked("Is the lease good?");
    const plain = await t.cited(id, t.cites(rests));
    const against = { ...t.cites(rests), role: "cuts_against" } as ReturnType<typeof t.cites>;
    const more = { role: "cuts_against", stated: { connection: "D" }, note: "He told me so himself." } as const;
    return { question: id, legs: [plain, await t.cited(id, against, more)] };
  }
  /** What became of the two, once, since both say the same; and how each counts on connection. */
  async function now({ question, legs }: Awaited<ReturnType<typeof both>>) {
    const [plain, stated] = [await t.shown(question, legs[0] as HeldLeg), await t.shown(question, legs[1] as HeldLeg)];
    assert.deepEqual(plain.conditions, stated.conditions);
    const { axes } = await t.done("ann", strengthOf, { question, version: null, asPublished: false });
    const count = (leg: HeldLeg | undefined) => {
      const read = axes.connection.legs.find((one) => one.leg === leg?.leg);
      return read?.state === "counted" ? read.letter : read?.state;
    };
    return {
      codes: plain.conditions.map((one) => one.what),
      since: plain.conditions[0]?.since,
      counts: [count(legs[0]), count(legs[1])],
    };
  }
  const entity = async (kind: "institution" | "office", label: string) =>
    (await t.done("ann", createEntity, { kind, label, aliases: [] })).entity;
  /** A passage of a document said to name somebody. */
  const names = async (document: Id<string>, whom: Id<"ENT">, n = 1) => {
    const reference = {
      passage: { document, extent: para(n) as never },
      text: "Acme Dredging",
      key: null,
      name: "Acme Dredging",
    };
    await t.done("ann", testify, { document, entity: whom, basis: "I know the firm.", reference });
    return reference;
  };
  return { w, ...t, both, now, entity, names };
};
type Begun = Awaited<ReturnType<typeof begin>>;

async function rule(t: Begun, issuer: JsonValue = { name: "City of Oakland" }): Promise<Id<"STD">> {
  const document = await t.read("Every lease is posted within ten days.\n", "https://port.example.org/rule");
  const norm = await t.done("ann", declareNorm, {
    citation: "Oakland Municipal Code 1.01",
    kind: "ordinance",
    issuer,
    held: { state: "text", text: [{ document, extent: para(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: false }, end: { stated: false } },
    basis: null,
    supersedes: null,
    reason: "It binds the port.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  });
  return norm.id;
}
const duty = (norm: string, port: string, trigger: JsonValue, due: JsonValue = { basis: "window", date: null }) => ({
  clause: "within ten days",
  fields: {
    modality: "duty",
    obligor: port,
    obligee: null,
    actingFor: null,
    performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
    source: { kind: "norm", norm, path: null },
    commitsTo: null,
    trigger,
    due,
    exceptions: [],
    enforcer: null,
    observers: [],
    matter: null,
    reported: [],
    delegation: null,
    reviews: null,
    focus: null,
  },
});
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
async function occurrenceOf(t: Begun, obligation: string): Promise<LegTarget> {
  const asOf = `${new Date(t.w.clock.now()).toISOString().slice(0, 19)}Z`;
  const all = await t.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const [first] = (all as { readonly occurrences: readonly { readonly key: string }[] }).occurrences;
  assert.ok(first !== undefined, "an occurrence");
  return { kind: "occurrence", obligation, occurrence: first.key } as LegTarget;
}

export const Cases = casesObject({
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
  "a passage counts as cited however its document is read later, a D stated outlasts a threat, and nothing outlasts removal":
    async (state, env) => {
      const t = await begin(state, env);
      const document = await t.read(LEASE);
      const passage = await t.both({ document, place: para(1) });
      assert.deepEqual(await t.now(passage), { codes: [], since: undefined, counts: ["inert", "D"] });
      // What its readers answer of a text read otherwise, or cleared, is the same but for whether one is held.
      const [leg] = passage.legs;
      assert.ok(leg !== undefined);
      const held = nowOf(State.of(t.w.reading), leg.target, null);
      assert.ok(held.kind === "content" && held.piece !== null);
      const piece = { ...held.piece, earlierSince: at(t.w.clock.now()) };
      const read = (cleared: boolean) => raisedOn(State.of(t.w.reading), leg, { ...held, piece, cleared });
      assert.deepEqual(
        [read(false), read(true)].map(([one]) => [one?.what, one?.since]),
        [
          ["read_again", piece.earlierSince],
          ["text_cleared", piece.earlierSince],
        ],
      );
      assert.deepEqual([weightOf("content", "read_again"), weightOf("content", "text_cleared")], ["none", "none"]);

      const other = await t.read("Another letter.\n", "https://port.example.org/two");
      const second = await t.both({ document: other, place: null });
      t.w.verdicts.set(sha256(bytesOf(LEASE)), ["Eicar-Signature"]);
      await t.pass(8 * DAY);
      await t.settle();
      const out = await t.now(passage);
      assert.deepEqual([out.codes, out.counts], [["out_of_use"], ["inert", "D"]]);
      const removal = { document: other, ground: { ground: "confidential" }, reason: "It names a child." } as const;
      await t.done("ann", expungeDocument, removal);
      const gone = await t.now(second);
      assert.deepEqual([gone.codes, gone.counts], [["gone"], ["inert", "inert"]]);
      assert.notEqual(gone.since, null);
    },

  // canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "a passage is connected through its document to one the question is about, and a connection that no longer derives is told":
    async (state, env) => {
      const t = await begin(state, env);
      const document = await t.read(LEASE);
      const other = await t.read(LEASE.replace("Monday", "Tuesday"), "https://port.example.org/two");
      const { id } = await t.asked("Who signed the lease?", [{ document }]);
      const leg = await t.cited(id, t.cites({ document: other, place: null }));
      const through = async () => {
        const { connection, through: ways } = await t.shown(id, leg);
        return [connection.letter, ways.map((one) => [one.subject, one.by, one.letter, one.why])];
      };
      assert.deepEqual(await through(), [null, [[{ document }, "connection", null, "none_held"]]]);
      const basis = "They are one matter.";
      await t.done("ann", assertConnection, { from: other, to: document, nature: "referential", basis });
      assert.deepEqual(await through(), ["D", [[{ document }, "connection", "D", "established"]]]);
      // canon:4c74gj — A connection's grade states how it was established, and nothing else
      // A passage of that very document is connected by the document itself, and not by its links to others.
      const within = await t.cited(id, t.cites({ document, place: para(1) }));
      assert.deepEqual(
        (await t.shown(id, within)).through.map((one) => [one.letter, one.why]),
        [["A", "established"]],
      );
      // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
      const seen = async () => {
        const { about, basis } = await t.done("bo", readQuestion, { question: id });
        const { withheld } = await t.done("bo", strengthOf, { question: id, version: null, asPublished: false });
        return [about, basis.legs.length, basis.withheld, withheld];
      };
      assert.deepEqual(await seen(), [[{ document }], 2, false, false]);
      const apart = await t.read("Given in confidence.\n", "https://port.example.org/three");
      const secret = await t.asked("What was said?", [{ document: apart }]);
      await t.done("ann", assertConnection, { from: other, to: apart, nature: "referential", basis });
      await t.limit(apart, [DUES]);
      const open = await t.cited(secret.id, t.cites({ document: other, place: null }));
      assert.equal((await t.shown(secret.id, open)).connection.letter, "D");
      const read = await t.done("bo", readQuestion, { question: secret.id });
      const { withheld } = await t.done("bo", strengthOf, { question: secret.id, version: null, asPublished: false });
      assert.deepEqual([read.about, read.basis.legs[0]?.through, read.basis.withheld, withheld], [[], [], true, true]);

      const acme = await t.entity("institution", "Acme Dredging");
      for (const one of [document, other]) await t.names(one, acme);
      await t.settle();
      await t.done("ann", deriveThrough, { entity: acme, bound: null });
      const { items } = await t.done("ann", connectionsOf, { of: document, after: null, limit: 10 });
      const derived = items.find((one) => one.derivation !== null);
      assert.ok(derived?.derivation);
      const { from, to, kind: relationship, derivation } = derived;
      const target = { kind: "derived_connection", id: derived.id, relationship, from, to, ...derivation } as const;
      const both = await t.both(target as LegTarget);
      assert.deepEqual((await t.now(both)).codes, []);
      await t.done("ann", expungeDocument, {
        document: other,
        ground: { ground: "confidential" },
        reason: "It names him.",
      });
      const underived = await t.now(both);
      assert.deepEqual(
        [underived.codes, underived.since, underived.counts],
        [["underived"], null, ["undetermined", "undetermined"]],
      );

      // canon:tnxf4b — The removal of cited material is never silent
      const letter = await t.read(LEASE.replace("Monday", "Friday"), "https://port.example.org/four");
      await t.names(letter, acme);
      await t.settle();
      await t.done("ann", deriveThrough, { entity: acme, bound: null });
      const wrote = await t.asked("Who wrote it?", [{ document: letter }]);
      await t.cited(wrote.id, t.cites({ document, place: null }));
      await t.limit(letter, [TIPS]);
      // The document expunged above was connected to the passage's too, and is told of by itself.
      const gone = ["document", other];
      const either = [gone, ["passage", letter]];
      const told = async (who: "ann" | "cy") => {
        const { legs } = (await t.done(who, readQuestion, { question: wrote.id })).basis;
        const strength = await t.done(who, strengthOf, { question: wrote.id, version: null, asPublished: false });
        const names = (notes: typeof strength.removed = []) => notes.map((one) => [one.went, one.document]).sort();
        return [legs[0]?.through.map((one) => one.why), names(legs[0]?.removed), names(strength.removed)];
      };
      assert.deepEqual(
        [await told("ann"), await told("cy")],
        [
          [["established"], [gone], [gone]],
          [[], [], []],
        ],
      );
      await t.passageGone(letter);
      await t.settle();
      await t.done("ann", deriveThrough, { entity: acme, bound: null });
      assert.deepEqual(
        [await told("ann"), await told("cy")],
        [
          [["none_held"], either, either],
          [[], [], []],
        ],
      );
    },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  "an occurrence is told as it moves and as its obligation is revised, and counts by its rule all the while": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const port = await t.entity("office", "The Port Clerk");
    const trigger = { kind: "date", date: day("2026-12-20") };
    const declared = duty(await rule(t), port, trigger, { basis: "window", date: day("2027-01-05") });
    const { obligation } = await t.done("ann", declareObligation, declared as never);
    const target = await occurrenceOf(t, obligation);
    const pending = await t.both(target);
    assert.deepEqual((await t.now(pending)).codes, []);
    await t.pass(40 * DAY);
    const moved = await t.now(pending);
    assert.deepEqual([moved.codes, moved.counts], [["occurrence_moved"], ["inert", "D"]]);
    assert.notEqual(moved.since, null);
    // One written since knows how it stands.
    const overdue = await t.both(target);
    assert.deepEqual((await t.now(overdue)).codes, []);
    t.w.clock.advance(1000);
    const changes = { performance: { act: "Post it", moneyFacts: [], reaches: [] } };
    await t.done("ann", reviseObligation, { obligation, changes, reason: "It was read again." });
    const revised = await t.now(overdue);
    assert.deepEqual([revised.codes, revised.counts], [["obligation_revised"], ["inert", "D"]]);
    const [stated] = (await t.shown(overdue.question, overdue.legs[0] as HeldLeg)).capture.bounds;
    assert.equal(stated?.kind, "held_text");
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "an occurrence is limited to those who may see the event that started it, and shares that event's papers": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const port = await t.entity("office", "The Port Clerk");
    const minutes = await t.read(LEASE, "https://port.example.org/minutes");
    await t.limit(minutes, [DUES]);
    const passage = { document: minutes, extent: para(1) };
    const event = await t.done("ann", holdEventFound, {
      kind: "meeting",
      status: "scheduled",
      passage,
      date: { passage, kind: "meeting", value: day("2026-12-01"), method: "read" },
      directness: "direct",
      where: null,
      concerns: [port],
      within: null,
    });
    const trigger = { kind: "event", eventKind: "meeting", entity: port };
    const { obligation } = await t.done("ann", declareObligation, duty(await rule(t), port, trigger) as never);
    const target = await occurrenceOf(t, obligation);
    const { id } = await t.asked("Was the lease posted?");
    const refused = await t.judged(await t.held(id), t.cites(target));
    assert.ok(!refused.ok && refused.code === "target_limited");
    const leg = await t.cited(id, t.cites(target), {}, true);
    assert.deepEqual([leg.stood?.limited, leg.stood?.startedBy], [[DUES], event.id]);
    const seen = async (who: "bo" | "cy") => {
      const { legs, withheld } = (await t.done(who, readQuestion, { question: id })).basis;
      return [legs.map((one) => one.leg), withheld];
    };
    assert.deepEqual(
      [await seen("cy"), await seen("bo")],
      [
        [[leg.leg], false],
        [[], true],
      ],
    );
    const paper = await t.cited(id, t.cites({ document: minutes, place: null }), {}, true);
    await t.group(id, { One: [leg], Two: [paper] });
    const { origins } = await t.done("cy", strengthOf, { question: id, version: null, asPublished: false });
    assert.deepEqual(
      [origins.state, origins.shared.map((one) => one.through.includes("document"))],
      ["shared", [true]],
    );
  },

  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  // canon:nvqmnn — Each step of derivation can only weaken a grade
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "an occurrence of a duty with limits counts by its amounts too, and what one that a call may not see changes is told as withheld alone":
    async (state, env) => {
      const t = await begin(state, env);
      const port = await t.entity("office", "The Port Clerk");
      const amount = async (figure: string, concerns: readonly string[]) => {
        const document = await t.read(`The sum is ${figure}.\n`, `https://port.example.org/${figure.length}${figure}`);
        const { fact } = await t.done("ann", recordFact, {
          ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
          ...{ basis: "budgetary", period: { period: day("2026-11-01") }, debtPart: null, balanceClass: null },
          ...{ payer: { stated: false }, payee: { stated: false }, buys: null, concerns, inquiry: null },
          ...{ source: { passage: { document, extent: para(0) } }, method: "typed" },
        } as never);
        return { document, fact };
      };
      const limit = await amount("$50,000", []);
      const adopted = { kind: "allocation", phase: "adopted", stage: null };
      const onlyWhere = { from: { limit: limit.fact, including: false }, upTo: null, of: adopted };
      const trigger = { kind: "event", eventKind: "award", entity: port, onlyWhere };
      const { obligation } = await t.done("ann", declareObligation, duty(await rule(t), port, trigger) as never);
      const testimony = { basis: "I was there.", date: day("2026-12-01") };
      const award = await t.done("ann", holdEvent, {
        ...{ kind: "award", status: "scheduled", attestation: { testimony }, where: null },
        ...{ concerns: [port], within: null },
      } as never);
      const larger = await amount("$60,000", [award.id]);
      const target = await occurrenceOf(t, obligation);
      const { id } = await t.asked("Was the lease posted?");
      const leg = await t.cited(id, t.cites(target));
      for (const { document } of [limit, larger]) assert.ok(leg.stood?.through.includes(document));
      const read = async (who: "ann" | "bo") => {
        const { conditions, capture } = await t.shown(id, leg, who);
        const { withheld } = (await t.done(who, readQuestion, { question: id })).basis;
        const setOff = capture.bounds.filter((one) => one.kind === "trigger").map((one) => one.letter);
        return [conditions.map((one) => one.what), setOff, withheld];
      };
      const [codes, setOff, withheld] = await read("bo");
      assert.deepEqual([codes, (setOff as readonly unknown[]).length, withheld], [[], 1, false]);
      assert.notEqual((setOff as readonly unknown[])[0], null);

      // Another amount of it, in a paper that bo may not see, leaves it unsettled whether the award lies within.
      t.w.clock.advance(1000);
      const less = await amount("$40,000", [award.id]);
      await t.limit(less.document, [DUES]);
      assert.deepEqual(
        [await read("ann"), await read("bo")],
        [
          [["occurrence_moved"], [null], false],
          [[], [null], true],
        ],
      );
      // Of a leg written while it stood so, that the amount went is told to nobody who couldn't see it.
      await t.pass(DAY / 12);
      const later = await t.asked("Was the award posted?");
      const second = await t.cited(later.id, t.cites(target));
      await t.done("ann", withdrawFact, { fact: less.fact, reason: "It was of another award." });
      await t.pass(DAY / 12);
      const told = async (who: "ann" | "bo") =>
        (await t.shown(later.id, second, who)).conditions.map((one) => one.what);
      assert.deepEqual([await told("ann"), await told("bo")], [["occurrence_moved"], []]);
      await t.limit((await amount("$30,000", [award.id])).document, [DUES]);
      // By that one alone it lies outside, and there is no such occurrence.
      await t.done("ann", withdrawFact, { fact: larger.fact, reason: "It was misread." });
      assert.deepEqual((await read("ann"))[0], ["gone"]);
      // To bo no amount of it is held any more, so that he can't tell whether it was ever due.
      assert.deepEqual([(await read("bo"))[0], (await read("bo"))[2]], [["occurrence_moved"], true]);
      // Nor is he refused it: that would tell him of the amount.
      const cites = async (who: "ann" | "bo") => t.judged(await t.held(later.id, who), t.cites(target), false, who);
      assert.deepEqual([(await cites("ann")).ok, (await cites("bo")).ok], [false, true]);
    },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  "a calculation is told once an input of it changed, and counts as it was computed": async (state, env) => {
    const t = await begin(state, env);
    const document = await t.read("Acme was paid $100 and then $50.\n");
    const paid = async (figure: string): Promise<string> => {
      const { fact } = await t.done("ann", recordFact, {
        figure,
        kind: "payment",
        phase: "actual",
        stage: "paid",
        adjusts: null,
        standing: null,
        basis: "cash",
        period: { period: day("2026-11-01") },
        debtPart: null,
        payer: { stated: false },
        payee: { stated: true, asWritten: "Acme" },
        balanceClass: null,
        buys: null,
        concerns: [],
        source: { passage: { document, extent: para(0) as never } },
        method: "typed",
        inquiry: null,
      });
      return fact;
    };
    const facts = [await paid("$100"), await paid("$50")] as const;
    const sum = await t.done("ann", createCalculation, {
      question: "How much more was paid at first?",
      terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
      period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
      kind: "difference",
      inputs: [
        { name: "a", ref: { moneyFacts: [facts[0]] } },
        { name: "b", ref: { moneyFacts: [facts[1]] } },
      ],
      recipe: null,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
    });
    const both = await t.both({ kind: "calculation", calculation: sum.id });
    assert.deepEqual((await t.now(both)).codes, []);
    await t.done("ann", withdrawFact, { fact: facts[0], reason: "It was misread." });
    await t.pass(2 * 60 * 60 * 1000);
    const stale = await t.now(both);
    assert.deepEqual([stale.codes, stale.counts], [["stale"], ["inert", "D"]]);
    assert.notEqual(stale.since, null);
  },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  "a withdrawn edition counts as it was frozen, and a finding concluded anew as it stands now": async (state, env) => {
    const t = await begin(state, env);
    t.accepting();
    const { publication, publicDocket, clock } = t.w;
    const w = { publication, docket: publicDocket, clock, team: "oakland-team" as never };
    const by = { ctx: await t.w.as("bo"), member: actor("bo"), key: t.w.keyOf("bo") };
    const papers = [paperOf(await t.read(LEASE))] as const;
    const finding = await t.asked("Was the lease voted on?");
    const of = value(drawCaseId(publication));
    clock.advance(DAY);
    await publishCase(w, by, soundCase(w, of, { project: TIPS, question: finding.id, papers }));
    const edition = await t.both({ kind: "published_case", case: of, edition: 1, finding: finding.id });
    const page = await t.done("ann", readQuestion, { question: finding.id });
    assert.deepEqual([page.published, page.publishedIn], [true, [{ case: of, edition: 1 }]]);
    clock.advance(DAY);
    const entry = nextEntry(w, of, { kind: "withdrawal", shelf: "listed", reason: "It was wrong." });
    await placeEntry(w, by, entry, { brings: null });
    const withdrawn = await t.now(edition);
    assert.deepEqual([withdrawn.codes, withdrawn.counts], [["edition_withdrawn"], ["B", "D"]]);
    // canon:qcd0r4 — Nothing the team has retired may be cited
    const [stands] = edition.legs;
    assert.ok(stands !== undefined);
    for (const leg of [t.cites(stands.target), { as: "carried", leg: stands } as const]) {
      const refused = await t.judged(await t.held(finding.id), leg);
      assert.ok(!refused.ok && refused.code === "target_retired");
    }

    // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
    await t.settle();
    const flag = value(flagOf(t.w.reading, await t.w.as("ann"), edition.question));
    const moves = flag?.events.filter((one) => one.edition?.became === "withdrawn");
    assert.deepEqual(
      moves?.map((one) => [one.edition?.at.edition, one.seen, one.through.length]),
      [[1, true, 2]],
    );

    const beneath = await t.asked("Was it signed?");
    await t.worth(beneath.id, "B");
    await t.conclude(beneath.id, "First", "It was signed.");
    const both = await t.both({ kind: "inquiry", inquiry: beneath.id });
    assert.deepEqual((await t.now(both)).counts, ["B", "D"]);
    await t.write(beneath.id, { state: "open" }, { did: "reopened", said: { reason: "Look again." } });
    await t.worth(beneath.id, "C");
    await t.conclude(beneath.id, "Second", "It was signed late.");
    const anew = await t.now(both);
    assert.deepEqual([anew.codes, anew.since], [["concluded_anew"], (await t.held(beneath.id)).conclusion?.at]);
    assert.deepEqual(anew.counts, ["C", "D"]);
  },

  // canon:7xjzw9 — A published child names its parent and its siblings
  "a part of a question divided names what it was divided from and the others": async (state, env) => {
    const t = await begin(state, env);
    const parent = await t.asked("Was it signed and paid?");
    for (const text of ["It was signed.\n", "It was paid.\n"])
      await t.cited(parent.id, t.cites({ document: await t.read(text), place: null }));
    const parts = await t.divided(parent.id, ["Was it signed?", "Was it paid?"]);
    const chain = async (question: string) => {
      const asked = {
        question: question as Id<string>,
        version: null,
        stands: new Map(),
        audience: "team",
        credits: [],
      };
      return value(await chainOf(t.w.reading, await t.w.as("bo"), asked as never)).findings.get(question)?.dividedFrom;
    };
    assert.deepEqual(await chain(String(parts[0])), { parent: parent.id, siblings: [parts[1]], seen: true });
    assert.equal(await chain(parent.id), null);
    const kept = await t.asked("Was I lied to and robbed?", [], MINE);
    for (const text of ["They lied.\n", "They robbed me.\n"])
      await t.cited(kept.id, t.cites({ document: await t.read(text), place: null }));
    const [first, second] = await t.divided(kept.id, ["Was I lied to?", "Was I robbed?"]);
    const opened = { did: "made_team_question", said: { reason: "All may know." } } as const;
    await t.write(String(first), { limitedTo: null }, opened);
    assert.deepEqual(await chain(String(first)), { parent: kept.id, siblings: [second], seen: false });
    const page = await t.done("bo", readQuestion, { question: parent.id });
    assert.deepEqual([page.state, page.dividedInto], ["divided", parts]);
  },

  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  "the mark of what a version's legs share moves as they come to share an origin and once more as that is undone, and can't be told over an occurrence they are compared by":
    async (state, env) => {
      const t = await begin(state, env);
      const paper = async (text: string, name: string) => {
        const document = await t.fetched(text, `https://${name}.example.org/minutes`);
        const issued = (outcome: DetermineAuthorityArgs["outcome"]) =>
          t.done("ann", determineAuthority, { capture: sha256(bytesOf(text)), document, outcome });
        await issued({ status: "undetermined", otherOrigins: [] });
        return { document, issued };
      };
      const port = await paper("The Board approved the lease.\n", "port");
      const city = await paper("The lease was approved.\n", "city");
      const beneath = await t.asked("Was it approved?");
      const above = await t.asked("Is the lease good?");
      await t.cited(beneath.id, t.cites({ document: city.document, place: null }));
      await t.account(beneath.id, "Then", "It was approved.");
      const one = await t.cited(above.id, t.cites({ document: port.document, place: null }));
      const two = await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
      await t.group(above.id, { One: [one], Two: [two] });
      await t.account(above.id, "First", "It is good.");
      const stands = new Map<Id<string>, string>([[beneath.id, "Then"]]);
      const mark = (version = "First") => originsMark(t.w.reading, { question: above.id, version, stands });
      const marks = [mark()];
      const moved = () => {
        const isNew = !marks.includes(mark());
        marks.push(mark());
        return isNew;
      };
      assert.notEqual(marks[0], null);
      // The question beneath leans on the same paper now, but not in the version it is read at.
      await t.cited(beneath.id, t.cites({ document: port.document, place: null }));
      assert.ok(!moved());
      const issuer = { status: "determined", issuer: "Port of Oakland" } as const;
      await port.issued(issuer);
      assert.ok(moved());
      await city.issued(issuer);
      assert.ok(moved());
      await city.issued(issuer);
      assert.ok(!moved(), "the same said again is no change");
      // Nothing is shared any more, as before, and the mark is another all the same.
      await city.issued({ status: "undetermined", otherOrigins: [] });
      assert.ok(moved());

      const clerk = await t.entity("office", "The Port Clerk");
      const trigger = { kind: "date", date: day("2026-12-20") };
      const { obligation } = await t.done(
        "ann",
        declareObligation,
        duty(await rule(t), clerk, trigger, { basis: "window", date: day("2027-01-05") }) as never,
      );
      const due = await occurrenceOf(t, obligation);
      const aside = await t.asked("Was the notice late?");
      await t.cited(aside.id, t.cites(due));
      const rests = t.cites({ kind: "inquiry", inquiry: aside.id });
      await t.cited(above.id, { ...rests, role: "cuts_against" } as typeof rests);
      await t.account(above.id, "Second", "It is good.");
      assert.notEqual(mark("Second"), null, "no set of reasons is compared by what cuts against them");
      const three = await t.cited(above.id, rests);
      await t.group(above.id, { One: [one], Two: [two, three] });
      await t.account(above.id, "Third", "It is good.");
      await t.cited(above.id, t.cites(due));
      await t.account(above.id, "Fourth", "It is good.");
      assert.deepEqual([mark("Third"), mark("Fourth"), mark("Fifth")], [null, null, null]);
      assert.ok(!moved());

      const [body, town] = [await t.entity("institution", "Port"), await t.entity("institution", "City")];
      const bound = await t.asked("Was it posted?");
      await t.cited(bound.id, t.cites({ kind: "standard", norm: await rule(t, { entity: body }), portion: null }));
      await t.account(bound.id, "Only", "It was.");
      const ofLaw = () => originsMark(t.w.reading, { question: bound.id, version: "Only", stands });
      const before = ofLaw();
      const { line } = await t.done("ann", recordLine, {
        kind: "part_of",
        from: body,
        to: town,
        role: null,
        capacity: null,
        title: null,
        valid: { valid: {} },
        basis: { testimony: { author: "ann", statement: "It is a department." } },
      });
      await t.done("ann", withdrawLine, { line, reason: "Misread." });
      assert.ok(before !== null && ofLaw() !== before, "a line come and gone since is told of");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "a leg on a duty says that what met it went with a letter's old file": async (state, env) => {
    const t = await begin(state, env);
    const port = await t.entity("office", "Port Clerk");
    const asked = duty("", port, { kind: "date", date: day("2026-01-05") });
    const source = { kind: "dependency", why: "The audit needs it." };
    const { obligation } = await t.done("ann", declareObligation, { ...asked, fields: { ...asked.fields, source } });
    const letter = await t.read("The lease was posted on January 4, 2026.\n", "https://port.example.org/letter");
    const passage = { document: letter, extent: para(0) };
    const event = await t.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage, directness: "direct", where: null, within: null },
      date: { passage, kind: "meeting", value: day("2026-01-04"), method: "read" },
      concerns: [port],
    } as never);
    const target = await occurrenceOf(t, obligation);
    const { occurrence } = target as Extract<LegTarget, { readonly kind: "occurrence" }>;
    const met = { obligation, occurrence, event: event.id, exception: null, payment: null };
    await t.done("ann", matchOccurrence, { ...met, reason: "It is that posting." });
    const { id } = await t.asked("Was the lease posted?");
    const leg = await t.cited(id, t.cites(target));
    t.w.clock.advance(1000);
    const { metBy } = obligationKinds(t.w.obligations);
    const ask = { node: obligation, kinds: [metBy], at: at(t.w.clock.now()), after: null, limit: 10 } as const;
    const ann = await t.w.as("ann");
    const { items } = value(neighbours(t.w.dimensions, ann, OBLIGATIONS_PACKAGE.name, ask as never));
    const [one = assert.fail("nothing is derived of it")] = items;
    const { from, to, id: name, derivation } = one;
    const by = { kind: "derived_connection", id: name, relationship: metBy, from, to, ...derivation };
    const derived = await t.cited(id, t.cites(by as never));
    const told = async () => [(await t.shown(id, leg)).removed, (await t.shown(id, derived)).removed];
    assert.deepEqual(await told(), [[], []]);
    const note = await t.passageGone(letter);
    assert.deepEqual(await told(), [[note], [note]]);
  },
});
