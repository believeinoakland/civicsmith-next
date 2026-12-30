// Limiting a document afterward: which obligations rest on it outside the projects it is to be limited to, and how one
// would then stand; and what is left of one, and told of it, once a document it rests on is expunged, or its file gave
// way.
import assert from "node:assert/strict";
import { relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { holdTerms } from "@civicsmith/substrate-contracts";
import { whomItBinds } from "@civicsmith/substrate-norm-binding";
import { setSector } from "@civicsmith/substrate-organisations";
import {
  attest,
  chooseGoverning,
  type EventId,
  eventOf,
  holdEvent,
  recordDatedFacts,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptObligationsProposal,
  declareObligation,
  dutiesOutside,
  dutiesResting,
  linkUse,
  liveDeadlines,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  type ObligationId,
  type Occurrences,
  obligationRests,
  obligationsChangedAfter,
  obligationsExpungedUnderHold,
  obligationsOf,
  occurrenceAt,
  occurrencesOf,
  openObligationsProposals,
  powersOf,
  proposeToObligations,
  readObligation,
  reviseObligation,
  setAgainst,
  setAsideObligationsProposal,
  transitionsOf,
  usesOfPower,
  withdrawObligation,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  contractClause,
  day,
  declared,
  entity,
  event,
  expunged,
  fields,
  firePass,
  givesWay,
  looked,
  norm,
  PROJECT_A,
  page,
  payment,
  portion,
  refusedWith,
  sector,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const limited = (doc: string) => ({
  documents: [doc as Id<string>],
  within: [PROJECT_A],
  projects: [PROJECT_A],
});

/** What obligations says rests on the document from outside project A, in the order of the ids. */
function resting(w: World, doc: string): readonly string[] | null {
  const { documents, within, projects } = limited(doc);
  const told = dutiesResting(w.obligations, () => w.ctx.scheduler)(documents, within, projects);
  return told === null ? null : [...new Set<string>(told)].sort();
}

/** A date the document states. */
async function datedIn(w: World, doc: string) {
  const [dated] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: captured(w, true, [doc]),
    facts: [{ passage: page(doc), kind: "meeting", value: "2026-02-03", method: "a member's reading", grade: "B" }],
  });
  return dated?.id;
}

/** An event held from a date the document states. */
async function eventIn(w: World, doc: string, kind: string, concerns: readonly string[] = []): Promise<EventId> {
  const held = await wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: await datedIn(w, doc), passage: null },
    where: null,
    concerns,
    within: null,
  });
  return held.id;
}

/** A payment read from the document, or from a table whose binding names none. */
const paidIn = (w: World, office: string, doc: string | null) =>
  payment(
    w,
    office,
    office,
    "$1,000.00",
    [],
    false,
    undefined,
    doc === null ? { tableRow: { table: "a".repeat(64), row: "1", binding: "b".repeat(64) } } : { passage: page(doc) },
  );

/** Matches the obligation's one occurrence to what is given. */
async function matched(w: World, obligation: ObligationId, by: { event?: string; payment?: readonly string[] }) {
  const ask = { obligation, asOf: "2026-06-01T12:00:00Z", from: "2026-01-01", to: "2026-12-31" };
  const read: Occurrences = await looked(w, occurrencesOf, ask);
  await wrote(w, matchOccurrence, {
    obligation,
    occurrence: read.occurrences[0]?.key,
    event: null,
    exception: null,
    payment: null,
    reason: "Read in the minutes.",
    ...by,
  });
}

/** A duty that names nothing but the document that recommends it. */
const recommended = (doc: string) => ({
  source: { kind: "recommendation", cites: page(doc), by: null },
  due: { basis: "window", date: null },
});

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an obligation naming the document alone, by a passage or a clause, goes with it, and rests on it only by what cites it":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const duty = await declared(w, fields(office, n, recommended(doc)));
      const { document: terms, contract, clause } = await contractClause(w);
      const under = await declared(w, fields(office, n, { source: { kind: "clause", clause, contract } }));
      captured(w, true, [duty, under]);
      assert.deepEqual([resting(w, doc), resting(w, terms)], [[], []]);
      const [citesDuty, citesUnder] = [captured(w, false, [duty]), captured(w, false, [under])];
      assert.deepEqual([resting(w, doc), resting(w, terms)], [[citesDuty], [citesUnder]]);
      // Withdrawn, it is still what the document cites.
      await wrote(w, withdrawObligation, { obligation: duty, reason: "Not adopted." });
      assert.deepEqual(resting(w, doc), [citesDuty]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a standing obligation naming the document beside something else, or matched or linked to what goes with it, is left behind":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const paid = await paidIn(w, office, doc);
      const act = { act: "waive a fee", moneyFacts: [], reaches: [] };
      const pay = { act: "pay the grant", moneyFacts: [], reaches: [] };
      const byPassage = await declared(
        w,
        fields(office, n, { exceptions: [{ words: "in winter", cites: page(doc) }] }),
      );
      const byDay = await declared(
        w,
        fields(office, n, { due: { basis: "rule", statedBy: "law", norm: null, date: null, cites: page(doc) } }),
      );
      const byFact = await declared(w, fields(office, n, { performance: { ...pay, moneyFacts: [paid] } }));
      const byMatter = await declared(w, fields(office, n, { matter: { document: doc } }));
      const byEvent = await declared(w, fields(office, n));
      await matched(w, byEvent, { event: await eventIn(w, doc, "communication") });
      const cited = await payment(w, office, office);
      const byPayment = await declared(w, fields(office, n, { performance: { ...pay, moneyFacts: [cited] } }));
      await matched(w, byPayment, { payment: [paid] });
      const power = await declared(w, fields(office, n, { modality: "power", performance: act }));
      const waiver = await eventIn(w, doc, "waiver");
      await wrote(w, linkUse, { obligation: power, event: waiver, linked: true, reason: "It cites the section." });
      const apart = await declared(w, fields(office, n));
      await matched(w, apart, { event: (await event(w, "communication", "2026-02-03")).id });
      const all = [byPassage, byDay, byFact, byMatter, byEvent, byPayment, power];
      assert.deepEqual(resting(w, doc), [...all].sort());
      for (const obligation of all) await wrote(w, withdrawObligation, { obligation, reason: "Not adopted." });
      assert.deepEqual(resting(w, doc), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a standing obligation adopted from a proposal read from the document is left behind, whatever its fields name":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const why = "The memo says the clerk shall.";
      const proposal = { fields: fields(await entity(w), await norm(w)), clause: "§ 4", from: page(doc), why };
      const held = value(await act(w, proposeToObligations, { request: null, proposal }, w.ctx.assistant)).proposal;
      assert.deepEqual(resting(w, doc), []);
      const taken = { uptake: "as_proposed" };
      const { obligation } = await wrote(w, acceptObligationsProposal, { proposal: held, taken });
      assert.deepEqual(resting(w, doc), [obligation]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what cites an obligation rests on an event that goes and set off an occurrence recorded of it": async (s) => {
    const w = await world(s);
    const office = await entity(w);
    const doc = captured(w);
    await eventIn(w, doc, "communication", [office]);
    const trigger = { kind: "event", eventKind: "communication", entity: office };
    const duty = await declared(w, fields(office, await norm(w), { trigger }));
    const citing = captured(w, false, [duty]);
    assert.deepEqual(resting(w, doc), []);
    at(w, "2026-06-01T12:00:00Z");
    await firePass(w);
    assert.deepEqual(resting(w, doc), [citing]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "whether an obligation rests on the document can't be told where it names a money fact whose table names no document":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const untold = await paidIn(w, office, null);
      const performance = { act: "pay the grant", moneyFacts: [untold], reaches: [] };
      const duty = await declared(w, fields(office, n, { performance }));
      assert.equal(resting(w, doc), null);
      await wrote(w, withdrawObligation, { obligation: duty, reason: "Not adopted." });
      assert.deepEqual(resting(w, doc), []);
      captured(w, false, [duty]);
      assert.equal(resting(w, doc), null);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "how an obligation stands is told by all its versions name, withdrawn or not, and is untold only where that turns on what can't be told":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const untold = { act: "pay the grant", moneyFacts: [await paidIn(w, office, null)], reaches: [] };
      const cites = { exceptions: [{ words: "in winter", cites: page(doc) }] };
      const goes = await declared(w, fields(office, n, cites));
      const apart = await declared(w, fields(office, n));
      const hidden = await declared(w, fields(office, n, { matter: { document: captured(w, true) } }));
      const unsure = await declared(w, fields(office, n, { performance: untold }));
      const sure = await declared(w, fields(office, n, { ...cites, performance: untold }));
      await wrote(w, withdrawObligation, { obligation: goes, reason: "Not adopted." });
      const stands = dutiesOutside(w.obligations, () => w.ctx.scheduler)(limited(doc));
      const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
      assert.deepEqual(of(goes, apart, hidden, "DUT-none"), ["goes", "apart", "hidden", "apart"]);
      assert.deepEqual(of(unsure, sure), [null, "goes"]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an obligation tells what all its versions are seen by, not all of it where it rests on a dependency, and hidden is as not held":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const n = await norm(w);
      const { document: terms, contract, clause } = await contractClause(w);
      const [first, second] = [captured(w), captured(w)];
      const paid = [await payment(w, office, office), await payment(w, office, office)];
      const under = (doc: string, fact: string | undefined) =>
        fields(office, n, {
          source: { kind: "clause", clause, contract },
          performance: { act: "pay the grant", moneyFacts: [fact], reaches: [] },
          exceptions: [{ words: "in winter", cites: page(doc) }],
        });
      const duty = await declared(w, under(first, paid[0]));
      const revision = { obligation: duty, changes: under(second, paid[1]), reason: "The terms were amended." };
      await wrote(w, reviseObligation, revision);
      const on = [terms, first, second, ...paid].toSorted();
      assert.deepEqual(value(obligationRests(w.obligations, w.ctx.bo, duty)), { on, all: true });
      const source = { kind: "dependency", why: "The vote waits for the report." };
      const waiting = await declared(w, fields(office, n, { source, matter: { document: first } }));
      assert.deepEqual(value(obligationRests(w.obligations, w.ctx.bo, waiting)), { on: [first], all: false });
      const hidden = await declared(w, fields(office, n, { matter: { document: captured(w, true) } }));
      const absent = obligationRests(w.obligations, w.ctx.bo, "DUT-none");
      assert.equal(absent.ok ? null : absent.code, "obligation_unknown");
      assert.deepEqual(obligationRests(w.obligations, w.ctx.bo, hidden), absent);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
  "what obligations read from an expunged document goes once no hold keeps it, each that rests on it told once as withdrawn, and an occurrence it dated is recorded anew; a duty adopted from a law's text or a contract's clause stays without the places of its passages":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const n = await norm(w);
      const [doc, minutes] = [captured(w), captured(w)];
      const performing = (act: string, moneyFacts: readonly string[] = []) => ({ act, moneyFacts, reaches: [] });
      const proposal = {
        fields: fields(office, n, {
          performance: performing("post the winter notice"),
          trigger: { kind: "date", date: day("2026-02-05") },
          exceptions: [{ words: "but in a frost", cites: page(doc, 6) }],
        }),
        clause: "Clause 77",
        from: page(doc, 7),
        why: "Page eight tells it.",
      };
      const proposed = async () =>
        value(await act(w, proposeToObligations, { request: null, proposal }, w.ctx.assistant)).proposal;
      await proposed();
      await wrote(w, setAsideObligationsProposal, { proposal: await proposed(), reason: "Not of the winter storms." });
      const { obligation: cited } = await wrote(w, acceptObligationsProposal, {
        proposal: await proposed(),
        taken: { uptake: "as_proposed" },
      });
      const other = captured(w);
      const second = { ...proposal, from: page(other, 1), why: "The frost page tells it." };
      const { obligation: beside } = await wrote(w, acceptObligationsProposal, {
        proposal: value(await act(w, proposeToObligations, { request: null, proposal: second }, w.ctx.assistant))
          .proposal,
        taken: { uptake: "as_proposed" },
      });
      const text = captured(w);
      const bylaw = await norm(w, {
        held: { state: "text", text: [page(text)] },
        period: { start: { stated: true, date: day("2020-01-01"), cites: page(text, 4) }, end: { stated: false } },
      });
      const swept = await declared(
        w,
        fields(office, bylaw, {
          performance: performing("sweep the quay"),
          trigger: { kind: "date", date: day("2026-02-06") },
          exceptions: [{ words: "but at low tide", cites: page(text, 4) }],
        }),
      );
      w.fakes.proceedings.set(office, []);
      const pleaded = await declared(w, fields(office, n, { matter: { proceeding: office } }));
      const later = captured(w);
      const twice = await declared(
        w,
        fields(office, n, {
          performance: performing("pay the levy", [await paidIn(w, office, doc)]),
          exceptions: [{ words: "but in a flood", cites: page(later, 8) }],
        }),
      );
      const { document: terms, contract, clause } = await contractClause(w);
      const amendment = captured(w);
      const amended = { citation: "Port Ellery Contract No. 2025-031", text: [page(amendment, 3)], follows: 1 };
      await wrote(w, holdTerms, { contract, ...amended, amendedBy: amendment });
      const berth = await declared(
        w,
        fields(office, n, {
          source: { kind: "clause", clause, contract },
          performance: performing("keep the berth", [await paidIn(w, office, terms)]),
          exceptions: [terms, amendment].map((one) => ({ words: "but at low tide", cites: page(one, 4) })),
        }),
      );
      const paying = await declared(
        w,
        fields(office, n, { performance: performing("pay the grant", [await paidIn(w, office, doc)]) }),
      );
      const held = (await event(w, "meeting", day("2026-02-10"), [office])).id;
      const datedFact = await datedIn(w, minutes);
      await wrote(w, attest, { event: held, attestation: { datedFact, passage: null } });
      const read = value(eventOf(w.time, w.ctx.ann, held));
      const attestation = read.attestations.find(({ by }) => "datedFact" in by)?.id;
      await wrote(w, chooseGoverning, { event: held, attestation, reason: "The minutes tell the day." });
      const trigger = { kind: "event", eventKind: "meeting", entity: office };
      const dated = await declared(w, fields(office, n, { trigger, due: { basis: "window", date: null } }));
      at(w, "2026-06-01T12:00:00Z");
      await firePass(w);
      const ask = { obligation: cited, asOf: "2026-06-01T12:00:00Z", from: "2026-01-01", to: "2026-12-31" };
      const key = (await looked(w, occurrencesOf, ask)).occurrences[0]?.key;
      assert.ok(key !== undefined);
      await wrote(w, matchOccurrence, {
        ...{ obligation: cited, occurrence: key, event: null, exception: 0, payment: null },
        reason: "It froze that day.",
      });
      await firePass(w);

      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_obligations"))
          .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const words = ["page 7", "page 8", "Page eight", "in a frost", "Clause 77", "winter notice"];
      words.push("winter storms", "The frost page", "page 5", "2026-02-05", "2026-02-03", key);
      for (const text of words) assert.notDeepEqual(kept(text), [], text);
      const days = async () =>
        (
          await looked(w, transitionsOf, { obligation: dated, occurrence: null, knownOn: null, after: null, limit: 10 })
        ).items.map(({ derivation }) => derivation.triggerDate?.value);
      assert.deepEqual(await days(), ["2026-02-03"]);

      const recorded = async (obligation: string) => {
        const all = { obligation, occurrence: null, knownOn: null, after: null, limit: 10 };
        return (await looked(w, transitionsOf, all)).items.map(({ state, at }) => [state, at]);
      };
      const before = [await recorded(swept), await recorded(berth)];
      for (const changes of before) assert.notDeepEqual(changes, []);

      const { next } = obligationsChangedAfter(w.obligations, null, 500);
      const told = () => obligationsChangedAfter(w.obligations, next, 500).changes;
      const withdrawn = () => told().flatMap((one) => (one.did === "withdrawn" ? [one.obligation] : []));
      for (const one of [doc, terms, amendment, minutes, text]) await expunged(w, one, { ground: "confidential" });
      w.litigation.stands = true;
      await firePass(w);
      const gone = [cited, beside, twice, paying].sort();
      assert.deepEqual(withdrawn(), gone, "told at once, whatever a hold keeps");
      assert.deepEqual(
        told().map((one) => one.obligation),
        [...gone, dated],
        "and of the occurrence that lost its day",
      );
      for (const text of words) assert.notDeepEqual(kept(text), [], text);
      w.litigation.stands = false;
      w.clock.set(w.clock.now() + 86_400_000);
      await firePass(w);
      for (const text of words) assert.deepEqual(kept(text), [], text);
      await expunged(w, later, { ground: "confidential" });
      w.fakes.proceedings.delete(office);
      at(w, "2026-06-03T12:00:00Z");
      await firePass(w);
      assert.deepEqual(kept("in a flood"), []);
      assert.deepEqual(withdrawn(), [...gone, pleaded], "each once, and one whose matter alone is held no more");
      assert.notDeepEqual(kept("It froze that day."), [], "a member's own reason stays");
      assert.deepEqual(await days(), ["2026-02-10"], "recorded anew from what is left");
      const asked = { entity: office, as: "obligor", modalities: null, at: "2026-06-01", withdrawn: true };
      const left = await looked(w, obligationsOf, { ...asked, after: null, limit: 10 });
      assert.deepEqual(left.items.map(({ id }) => id).sort(), [swept, berth, dated].sort());
      for (const [id, act, documents] of [
        [swept, "sweep the quay", [text]],
        [berth, "keep the berth", [terms, amendment]],
      ] as const) {
        const stays = left.items.find((one) => one.id === id)?.fields;
        assert.equal(stays?.performance.act, act);
        const extent = { kind: "document", ref: "the whole document" };
        assert.deepEqual(
          stays?.exceptions,
          documents.map((document) => ({ words: "but at low tide", cites: { document, extent } })),
        );
      }
      assert.deepEqual([await recorded(swept), await recorded(berth)], before);
      assert.deepEqual(resting(w, captured(w)), []);
      assert.deepEqual(obligationsExpungedUnderHold(w.obligations, null, 10).expunged, []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
  "what obligations read in a file that gave way counts no more at once, is told once and goes once no hold keeps it; what is read in the copy stays until the document is deleted, and so does a duty that names the letter as its matter alone; one adopted from its text stays without the places":
    async (s) => {
      const w = await world(s);
      const [letter, confidence, unlawful] = [captured(w), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      await expunged(w, unlawful, { ground: "unlawful_to_hold" });
      const office = await entity(w);
      const n = await norm(w);
      const bylaw = await norm(w, { held: { state: "text", text: [page(letter)] } });
      const later = () => w.clock.set(w.clock.now() + 1000);
      const shown = async (obligation: string) =>
        (await act(w, readObligation, { obligation, at: "2026-06-01" })).ok ? "shown" : "hidden";
      /** A duty with a day and an exception read in the letter's present file. */
      const reading = (word: string, from = n) =>
        declared(
          w,
          fields(office, from, {
            trigger: { kind: "date", date: day("2026-02-05") },
            exceptions: [{ words: `but in a ${word}`, cites: page(letter, 6) }],
          }),
        );
      const read = (word: string) => ({
        ...{ fields: fields(office, n), clause: `Clause ${word}` },
        ...{ from: page(letter, 7), why: `It tells of a ${word}.` },
      });
      const proposing = async (word: string, ctx = w.ctx.assistant) =>
        value(await act(w, proposeToObligations, { request: null, proposal: read(word) }, ctx)).proposal;
      const open = async () =>
        (await looked(w, openObligationsProposals, { request: null, after: null, limit: 10 })).items.map(
          ({ id }) => id,
        );
      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_obligations"))
          .some((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));

      w.fakes.requests = [
        {
          ref: "ACT-1" as Id<string>,
          when: day("2026-03-02") as never,
          label: null,
          documents: [letter as Id<string>],
        },
      ];
      const trigger = { kind: "source", source: "requests" };
      const dated = await declared(w, fields(office, n, { trigger, matter: { document: letter } }));
      const changes = async () => {
        const ask = { obligation: dated, occurrence: null, knownOn: null, after: null, limit: 10 };
        return (await looked(w, transitionsOf, ask)).items.map(({ at }) => at);
      };
      const swept = await reading("low tide", bylaw);
      // Proposed in a run over a project, whose words the member kept: all are told of them, and that they went.
      const accepted = value(
        await act(w, acceptObligationsProposal, {
          proposal: await proposing("mist", w.ctx.inRun),
          taken: { uptake: "edited", content: { ...read("mist"), clause: "§ 9" } },
        }),
      ).written.obligation;
      /** The letters named to a call as those that something read in them went from: of the office's duties, of the places
       *  of the duty adopted from the letter's text, of why another was proposed, and of what was recorded of a third. */
      const noted = async (ctx = w.ctx.ann) => {
        const at = "2026-06-01";
        const list = { entity: office, as: "obligor", modalities: null, at, withdrawn: false, after: null, limit: 10 };
        const asked = { obligation: dated, asOf: "2026-06-01T00:00:00Z", from: null, to: null };
        return [
          (await looked(w, obligationsOf, list, ctx)).removed,
          (await looked(w, readObligation, { obligation: swept, at }, ctx)).passagesRemoved,
          (await looked(w, readObligation, { obligation: accepted, at }, ctx)).proposedBy?.whyRemoved ?? [],
          (await looked(w, occurrencesOf, asked, ctx)).removed,
        ].map((notes) => notes.map(({ document }) => document));
      };
      const cites = async () =>
        (await looked(w, readObligation, { obligation: swept, at: "2026-06-01" })).fields.exceptions.map(
          (one) => one.cites?.extent.kind,
        );
      const [first, proposed] = [await reading("frost"), await proposing("frost")];
      later();
      await firePass(w);
      assert.deepEqual([await shown(first), await open(), await cites()], ["shown", [proposed], ["pdf-page"]]);
      assert.deepEqual(await noted(), [[], [], [], []]);
      const [recorded] = await changes();
      assert.ok(recorded !== undefined);
      const { next } = obligationsChangedAfter(w.obligations, null, 500);
      const told = () =>
        obligationsChangedAfter(w.obligations, next, 500).changes.map(({ obligation, did }) => [obligation, did]);
      later();

      // It gives way while a member takes a proposal up, so that what they took is no more what stands there.
      w.meanwhile.run = () => givesWay(w, letter, confidence);
      const taken = { proposal: proposed, taken: { uptake: "as_proposed" } };
      refusedWith(await act(w, acceptObligationsProposal, taken), "proposal_unknown");
      const place = ["document"];
      assert.deepEqual([await shown(first), await open(), await cites()], ["hidden", [], place]);
      assert.deepEqual([await changes(), await shown(dated), told()], [[], "shown", []]);
      // Who couldn't see what was removed is told of the duties that stay, and not that the letter named the office.
      const all = [[letter], [letter], [letter], [letter]];
      const some = [[], ...all.slice(1)];
      assert.deepEqual([await noted(), await noted(w.ctx.bo)], [all, some]);

      // A duty being declared as the file gives way again is judged by the copy, and is of it.
      later();
      w.meanwhile.run = () => givesWay(w, letter, confidence);
      const second = await reading("flood");
      assert.equal(await shown(second), "shown");

      // A hold keeps what was read, which counts for nobody all the while.
      w.litigation.stands = true;
      later();
      await firePass(w);
      const moved = [dated, "state_recorded"];
      const withdrawn = (...ids: readonly string[]) => ids.map((id) => [id, "withdrawn"]);
      const told1 = [...withdrawn(first), moved, moved, [second, "state_recorded"]];
      assert.deepEqual(told().sort(), told1.sort(), "each once, and the occurrence again as it is recorded anew");
      assert.deepEqual([await shown(first), await shown(second), await open()], ["hidden", "shown", []]);
      const [anew, ...more] = await changes();
      assert.deepEqual([recorded === anew, more], [false, []]);
      assert.deepEqual([kept("in a frost"), kept("Clause frost"), kept("page 7")], [true, true, true]);
      assert.deepEqual(await noted(), all);

      // Once the hold has ended, what was read in the files that are gone goes, and the rest stays.
      w.litigation.stands = false;
      w.clock.set(w.clock.now() + 86_400_000);
      await firePass(w);
      assert.deepEqual([kept("frost"), kept("in a flood"), told().sort()], [false, true, told1]);
      assert.deepEqual([await noted(), await noted(w.ctx.bo)], [all, some], "told alike once it is removed");
      assert.deepEqual([await shown(second), await shown(dated), await cites()], ["shown", "shown", place]);
      assert.deepEqual(await changes(), [anew]);
      const revising = { obligation: swept, changes: { matter: { document: letter } }, reason: "It arose there." };
      assert.equal((await wrote(w, reviseObligation, revising)).version, 2);
      assert.deepEqual(obligationsExpungedUnderHold(w.obligations, null, 50).expunged, []);

      // An act that no hold stops takes it though one stands, and the package that keeps the holds is told.
      w.litigation.stands = true;
      later();
      await givesWay(w, letter, unlawful);
      assert.equal(await shown(second), "hidden");
      later();
      await firePass(w);
      assert.deepEqual([kept("in a flood"), kept("low tide"), await cites()], [false, true, place]);
      const despite = obligationsExpungedUnderHold(w.obligations, null, 50).expunged;
      assert.deepEqual(
        [...new Set(despite.map(({ over, ground, hold }) => `${over} ${ground} ${hold}`))],
        [`null unlawful_to_hold in_place`, `${letter} unlawful_to_hold in_place`],
      );

      // Of a letter that is deleted, nothing counts from then on, before anything here has heard of it.
      const third = await reading("gale");
      assert.equal(await shown(third), "shown");
      later();
      await expunged(w, letter, { ground: "unlawful_to_hold" });
      assert.deepEqual([await shown(third), await shown(dated), kept("in a gale")], ["hidden", "hidden", true]);
      assert.deepEqual(await cites(), place);
      await firePass(w);
      assert.deepEqual([kept("in a gale"), kept("low tide")], [false, true]);
      const ended = told().filter(([, did]) => did === "withdrawn");
      assert.deepEqual(ended, withdrawn(first, second, ...[third, dated].sort()), "each once");
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "once a file gave way, a change is recorded anew from the copy though in the same second, a live deadline is told by the change that stands before one a hold keeps, a change by an item withheld from a member is told them by no note, and no due date counted by a duty that went is left":
    async (s) => {
      const w = await world(s);
      const [letter, other, confidence] = [captured(w), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const office = await entity(w);
      const n = await norm(w);
      const passed = (ms: number) => w.clock.set(w.clock.now() + ms);
      const item = (date: string, document: string) => {
        w.fakes.requests = [
          { ref: "ACT-1" as Id<string>, when: day(date) as never, label: null, documents: [document as Id<string>] },
        ];
      };
      item("2026-03-02", letter);
      const asked = await declared(w, fields(office, n, { trigger: { kind: "source", source: "requests" } }));
      await event(w, "meeting", day("2026-03-20"), [office]);
      const lead = { basis: "dependency", lead: 14, why: "A fortnight before." };
      const noticed = await declared(
        w,
        fields(office, n, {
          trigger: { kind: "event", eventKind: "meeting", entity: office },
          source: { kind: "dependency", why: "Notice goes out before." },
          due: lead,
          exceptions: [{ words: "but in a frost", cites: page(letter, 6) }],
        }),
      );
      const states = async () => {
        const ask = { obligation: asked, occurrence: null, knownOn: null, after: null, limit: 10 };
        return (await looked(w, transitionsOf, ask)).items.map(({ state }) => state);
      };
      const live = () => value(liveDeadlines(w.obligations)(w.ctx.ann)).length;
      const told = async (ctx = w.ctx.ann) => {
        const ask = { obligation: asked, asOf: "2026-06-01T00:00:00Z", from: null, to: null };
        return (await looked(w, occurrencesOf, ask, ctx)).removed.length;
      };
      const kept = (obligation: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%obligations__transition'")].flatMap(
          ({ name }) => [...s.storage.sql.exec(`SELECT state FROM "${name}" WHERE obligation = ?`, obligation)],
        ).length;
      passed(1000);
      await firePass(w);
      assert.deepEqual([await states(), live(), kept(noticed)], [["pending"], 2, 1]);

      w.fakes.withheldFrom.add(w.ctx.bo.caller);
      passed(5400);
      await givesWay(w, letter, confidence);
      passed(100);
      await firePass(w);
      assert.deepEqual([await states(), live(), kept(noticed)], [["pending"], 1, 0]);
      assert.deepEqual([await told(), await told(w.ctx.bo)], [1, 0]);

      item("2026-01-10", letter);
      passed(3_700_000);
      await firePass(w);
      assert.deepEqual([await states(), live()], [["pending", "overdue"], 1]);
      passed(5000);
      await givesWay(w, letter, confidence);
      w.litigation.stands = true;
      item("2026-03-02", other);
      passed(5000);
      await firePass(w);
      assert.deepEqual([await states(), live()], [["pending"], 1]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a duty says that something went of whether its source is in force, where a bound of the law or its provision was read in a letter's old file, and no recorded change keeps that for another reader":
    async (s) => {
      const w = await world(s);
      const [letter, confidence] = [captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const office = await entity(w);
      const period = {
        start: { stated: true, date: day("2020-01-01"), cites: page(letter, 3) },
        end: { stated: false },
      };
      const law = await norm(w, { held: { state: "text", text: [page(letter, 2), page(captured(w))] }, period });
      await portion(w, law, "2.1");
      const under = (path: string | null) =>
        declared(w, fields(office, law, { source: { kind: "norm", norm: law.id, path } }));
      const [whole, part] = [await under(null), await under("2.1")];
      const told = async (obligation: string) => {
        const read = (await looked(w, readObligation, { obligation, at: "2026-06-01" })).inForce;
        return "answer" in read ? (read.answer.removed ?? []).map(({ document }) => document) : assert.fail("a law's");
      };
      assert.deepEqual([await told(whole), await told(part)], [[], []]);
      w.clock.set(w.clock.now() + 1000);
      await givesWay(w, letter, confidence);
      assert.deepEqual([await told(whole), await told(part)], [[letter], [letter]]);
      w.clock.set(w.clock.now() + 1000);
      await firePass(w);
      for (const obligation of [whole, part]) {
        const ask = { obligation, occurrence: null, knownOn: null, after: null, limit: 10 };
        const { items } = await looked(w, transitionsOf, ask);
        assert.notEqual(items.length, 0);
        for (const { derivation } of items) {
          const read = derivation.sourceInForce;
          assert.deepEqual("answer" in read ? read.answer.removed : assert.fail("a law's"), []);
        }
      }
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a duty refused or taken by an older sector act, and one due by an event's older day, say that something read in a letter went, and no recorded change keeps it":
    async (s) => {
      const w = await world(s);
      const [letter, confidence] = [captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const [clerk, n] = [await entity(w), await norm(w)];
      const [hauler, board] = [await entity(w, "institution", "Harbour Waste"), await entity(w, "body", "Pilots")];
      await sector(w, hauler, "company");
      await sector(w, board, "government");
      const later = () => w.clock.set(w.clock.now() + 1000);
      later();
      await wrote(w, setSector, { entity: hauler, sector: "government", basis: page(letter, 3) });
      await wrote(w, setSector, { entity: board, sector: "company", basis: page(letter, 4) });
      const declares = async (obligor: string, ctx = w.ctx.ann) => {
        const done = await act(w, declareObligation, { fields: fields(obligor, n), clause: "It is owed." }, ctx);
        if (!done.ok) return [done.code, (done.facts ?? []).slice(1).map((one) => "value" in one && one.value)];
        return ["taken", done.value.written.removed.map(({ document }) => document)];
      };
      assert.deepEqual(
        [await declares(hauler), await declares(board)],
        [
          ["taken", []],
          ["obligor_refused", []],
        ],
      );

      const meeting = await event(w, "meeting", day("2026-03-20"), [clerk]);
      const { attestations } = await wrote(w, attest, {
        event: meeting.id,
        attestation: { datedFact: await datedIn(w, letter), passage: null },
      });
      const attestation = attestations.find(({ by }) => "datedFact" in by)?.id;
      await wrote(w, chooseGoverning, { event: meeting.id, attestation, reason: "The letter says so." });
      const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
      const duty = await declared(
        w,
        fields(clerk, n, {
          trigger,
          due: { basis: "dependency", lead: 1, why: "The day before." },
          source: { kind: "dependency", why: "Notice goes out before." },
        }),
      );
      const occurs = async (ctx = w.ctx.ann) => {
        const ask = { obligation: duty, asOf: "2026-06-01T00:00:00Z", from: null, to: null };
        const [one] = (await looked(w, occurrencesOf, ask, ctx)).occurrences;
        return [one?.trigger.when?.value, one?.triggerRemoved.map(({ document }) => document)];
      };
      assert.deepEqual(await occurs(), ["2026-02-03", []]);

      later();
      await givesWay(w, letter, confidence);
      later();
      assert.deepEqual(
        [await declares(hauler), await declares(board)],
        [
          ["obligor_refused", [letter, "2026-03-09"]],
          ["taken", [letter]],
        ],
      );
      assert.deepEqual(
        [await declares(hauler, w.ctx.bo), await declares(board, w.ctx.bo)],
        [
          ["obligor_refused", []],
          ["taken", []],
        ],
      );
      assert.deepEqual(
        [await occurs(), await occurs(w.ctx.bo)],
        [
          ["2026-03-20", [letter]],
          ["2026-03-20", [letter]],
        ],
      );
      await firePass(w);
      const kept = [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%obligations__transition'")];
      const rows = kept.flatMap(({ name }) => [...s.storage.sql.exec(`SELECT * FROM "${name}"`)]);
      assert.ok(rows.length > 0 && !JSON.stringify(rows).includes("Removed"));
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an occurrence met by an event that a letter or a document alone attested says to whoever could see that one that it went, and so does a duty that such an event started one of":
    async (s) => {
      const w = await world(s);
      const [letter, sealed, confidence, whole] = [captured(w), captured(w, true), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const [office, n] = [await entity(w), await norm(w)];
      const met = async (doc: string) => {
        const duty = await declared(w, fields(office, n, { trigger: { kind: "date", date: day("2026-02-05") } }));
        await matched(w, duty, { event: await eventIn(w, doc, "vote") });
        return duty;
      };
      const duties = [await met(letter), await met(sealed), await met(whole)];
      const started = await declared(
        w,
        fields(office, n, { trigger: { kind: "event", eventKind: "meeting", entity: office } }),
      );
      await eventIn(w, letter, "meeting", [office]);
      const told = async (ctx = w.ctx.ann) => {
        const all = [];
        for (const obligation of [...duties, started]) {
          const ask = { obligation, asOf: "2026-06-01T00:00:00Z", from: null, to: null };
          const { occurrences, removed } = await looked(w, occurrencesOf, ask, ctx);
          all.push([occurrences[0]?.state, removed.map(({ document }) => document)]);
        }
        return all;
      };
      const before = await told();
      assert.deepEqual(before.slice(0, 3), [
        ["met", []],
        ["met", []],
        ["met", []],
      ]);
      assert.deepEqual([before[3]?.[0] !== undefined, before[3]?.[1]], [true, []]);
      const later = () => w.clock.set(w.clock.now() + 1000);
      later();
      await firePass(w);
      later();
      for (const one of [letter, sealed]) await givesWay(w, one, confidence);
      await expunged(w, whole, { ground: "unlawful_to_hold" });
      const gone = [
        [
          ["overdue", [letter]],
          ["overdue", [sealed]],
          ["overdue", [whole]],
          [undefined, [letter]],
        ],
        [
          ["overdue", [letter]],
          ["overdue", []],
          ["overdue", [whole]],
          [undefined, [letter]],
        ],
      ];
      assert.deepEqual([await told(), await told(w.ctx.bo)], gone);
      later();
      await firePass(w);
      assert.deepEqual([await told(), await told(w.ctx.bo)], gone, "told alike once it is removed");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
  "an occurrence that a payment in a letter met, or was dated in one, says that it went wherever it is answered, and so does what is set against a cap":
    async (s) => {
      const w = await world(s);
      const [letter, dated, confidence] = [captured(w), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const [office, n] = [await entity(w), await norm(w)];
      const vendor = await entity(w, "institution", "Harbour Waste");
      const term = await payment(w, office, office);
      const paidBy = async (fact: string) => {
        const duty = await declared(
          w,
          fields(office, n, {
            trigger: { kind: "date", date: day("2026-02-05") },
            performance: { act: "pay the hauler", moneyFacts: [term], reaches: [] },
          }),
        );
        await matched(w, duty, { payment: [fact] });
        return duty;
      };
      const inLetter = payment(w, office, vendor, "$90.00", [], false, undefined, { passage: page(letter) });
      const onEvent = payment(w, office, office, "$80.00", [await eventIn(w, dated, "vote")]);
      const duties = [await paidBy(await inLetter), await paidBy(await onEvent)];
      const cap = await declared(
        w,
        fields(office, n, {
          modality: "prohibition",
          performance: { act: "pay no vendor more", moneyFacts: [term], reaches: [vendor] },
        }),
      );
      const names = (removed: Occurrences["removed"]) => removed.map(({ document }) => document);
      const told = async (ctx = w.ctx.ann) => {
        const all = [];
        for (const obligation of duties) {
          const ask = { obligation, asOf: "2026-06-01T00:00:00Z" };
          const { occurrences, removed } = await looked(w, occurrencesOf, { ...ask, from: null, to: null }, ctx);
          const [one] = occurrences;
          const read = value(await occurrenceAt(w.obligations, ctx, { ...ask, occurrence: one?.key ?? "" }));
          all.push([one?.state, names(removed), names(read.occurrence.matchRemoved)]);
        }
        const { items, removed } = await looked(w, setAgainst, { obligation: cap, period: null }, ctx);
        return [...all, [items.length, names(removed)]];
      };
      const before = [
        ["met", [], []],
        ["met", [], []],
        [1, []],
      ];
      assert.deepEqual([await told(), await told(w.ctx.bo)], [before, before]);
      const later = () => w.clock.set(w.clock.now() + 1000);
      later();
      await firePass(w);
      later();
      for (const one of [letter, dated]) await givesWay(w, one, confidence);
      for (const _ of ["at once", "once it is taken"]) {
        const [first, second, against] = await told();
        assert.deepEqual(first, ["overdue", [letter], [letter]]);
        assert.deepEqual(second?.slice(1), [[dated], [dated]]);
        assert.deepEqual(against, [0, [letter]]);
        // It joins two parties, so Bo, who couldn't see what was removed, isn't told of the payment.
        const [other, , capped] = await told(w.ctx.bo);
        assert.deepEqual(
          [other, capped],
          [
            ["overdue", [], []],
            [0, []],
          ],
        );
        later();
        await firePass(w);
      }
      const paid = { obligation: duties[0], asOf: "2026-06-01T00:00:00Z", from: null, to: null };
      await matched(w, duties[0] as ObligationId, { payment: [await payment(w, office, vendor)] });
      const [again] = (await looked(w, occurrencesOf, paid)).occurrences;
      assert.deepEqual([again?.state, again?.matchRemoved], ["met", []], "matched again, it says nothing of the first");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  "a power says that an act by which it was used went with a letter's old file": async (s) => {
    const w = await world(s);
    const [letter, follows] = [captured(w), captured(w)];
    await expunged(w, follows, { ground: "unlawful_to_hold" });
    const later = () => w.clock.set(w.clock.now() + 1000);
    const office = await entity(w);
    const act = { act: "waive a fee", moneyFacts: [], reaches: [] };
    const power = await declared(w, fields(office, await norm(w), { modality: "power", performance: act }));
    const waiver = await eventIn(w, letter, "waiver");
    await wrote(w, linkUse, { obligation: power, event: waiver, linked: true, reason: "It cites the section." });
    const told = async () => {
      const all = { from: null, to: null, after: null, limit: 10 };
      const uses = await looked(w, usesOfPower, { obligation: power, ...all });
      const read = await looked(w, readObligation, { obligation: power, at: "2026-06-01" });
      const { powers, undetermined } = await looked(w, powersOf, { office, at: "2026-06-01" });
      return [
        [uses.items.length, uses.removed.map(({ document }) => document as string)],
        ...[read, [...powers, ...undetermined][0]].map((one) => [
          one?.uses,
          one?.usesRemoved.map(({ document }) => document as string),
        ]),
      ];
    };
    const alike = (n: number, went: readonly string[]) => [n, n, n].map((uses) => [uses, went]);
    assert.deepEqual(await told(), alike(1, []));
    later();
    await givesWay(w, letter, follows);
    assert.deepEqual(await told(), alike(0, [letter]));
    later();
    await firePass(w);
    assert.deepEqual(await told(), alike(0, [letter]), "told alike once it is removed");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "whom a norm binds says that a commitment went with a letter's old file or with a document, or the clause of one that stays, and so does a walk from who owed it":
    async (s) => {
      const w = await world(s);
      const [letter, whole, follows, office] = [captured(w), captured(w), captured(w), await entity(w)];
      await expunged(w, follows, { ground: "unlawful_to_hold" });
      const standard = await norm(w, { citation: "P.E.B.L. § 20" });
      const one = await contractClause(w);
      const under = { source: { kind: "clause", clause: one.clause, contract: one.contract }, commitsTo: standard.id };
      await declared(w, fields(office, standard, under));
      for (const document of [letter, whole]) {
        const exceptions = [{ words: "in winter", cites: page(document) }];
        await declared(w, fields(office, standard, { ...under, exceptions }));
      }
      const told = async () => {
        const { commitments, commitmentsRemoved } = await looked(w, whomItBinds, { norm: standard.id });
        const node = { node: office as Id<string>, kinds: null };
        const walked = relationshipsRemoved(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, node);
        const names = (notes: readonly { readonly document: string }[]) => notes.map(({ document }) => document);
        return [(commitments as readonly unknown[]).length, names(commitmentsRemoved), names(walked)];
      };
      assert.deepEqual(await told(), [3, [], []]);
      const later = () => w.clock.set(w.clock.now() + 1000);
      later();
      await givesWay(w, letter, follows);
      await expunged(w, whole, { ground: "unlawful_to_hold" });
      const both = [letter, whole].toSorted();
      assert.deepEqual(await told(), [1, both, both]);
      later();
      await firePass(w);
      assert.deepEqual(await told(), [1, both, both], "told alike once it is removed");
      await givesWay(w, one.document, follows);
      assert.deepEqual(await told(), [1, [...both, one.document].toSorted(), both]);
    },
});
