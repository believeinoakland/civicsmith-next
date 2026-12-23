// What of obligations rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { recordFact } from "@civicsmith/substrate-money";
import { holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  dutiesOutside,
  dutiesResting,
  linkUse,
  matchOccurrence,
  occurrencesOf,
  withdrawObligation,
} from "../../contract.ts";
import {
  at,
  captured,
  contractClause,
  day,
  declared,
  entity,
  event,
  fields,
  fireOnce,
  inForceNorm,
  looked,
  norm,
  PROJECT_A,
  page,
  type World,
  world,
  wrote,
} from "./support.ts";

/** What rests on a document about to be limited to project A. */
const resting = (w: World, on: string) =>
  dutiesResting(w.obligations, () => w.ctx.scheduler)([on as Id<string>], [PROJECT_A], [PROJECT_A])?.toSorted();

/** An event a document alone states. */
async function stated(w: World, on: string, kind: string, date: string, concerns: readonly string[]) {
  const [fact] = await wrote(w, recordDatedFacts, {
    document: on,
    requestedBy: captured(w, false, [on]),
    facts: [{ passage: page(on), kind: "meeting", value: date, method: "a member's reading", grade: "B" }],
  });
  return wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: fact?.id, passage: null },
    where: null,
    concerns,
    within: null,
  } as never);
}

const paid = async (w: World, on: string, over: Record<string, unknown> = {}) =>
  (
    await wrote(w, recordFact, {
      figure: "$1,000.00",
      kind: "payment",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      basis: "cash",
      period: { period: day("2026-03-01"), fiscal: null },
      debtPart: null,
      payer: { stated: false },
      payee: { stated: false },
      balanceClass: null,
      buys: null,
      concerns: [],
      source: { passage: page(on) },
      method: "typed",
      inquiry: null,
      ...over,
    } as never)
  ).fact;

const PRACTICE = (on: readonly string[]) => ({
  source: { kind: "practice", statement: "They answer within the month.", cites: on.map((one) => page(one)) },
  due: { basis: "window", date: null },
});

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a duty a document alone states goes with it, and rests on it where it names something else or is cited outside":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const law = await norm(w);
      const [doc, other] = [captured(w), captured(w)];
      const alone = await declared(w, fields(clerk, law, PRACTICE([doc])));
      assert.deepEqual(resting(w, doc), []);
      captured(w, true, [alone]);
      assert.deepEqual(resting(w, doc), [], "cited in the project itself");
      const citing = captured(w, false, [alone]);
      const both = await declared(w, fields(clerk, law, PRACTICE([doc, other])));
      const limited = await declared(w, fields(clerk, law, PRACTICE([doc, captured(w, true)])));
      const matter = await declared(w, fields(clerk, law, { matter: { document: doc } }));
      assert.deepEqual(resting(w, doc), [citing, both, matter].toSorted(), "none that only the project sees already");
      assert.deepEqual(resting(w, other), [both]);
      for (const obligation of [both, matter, limited])
        await wrote(w, withdrawObligation, { obligation, reason: "Held twice." });
      assert.deepEqual([resting(w, doc), resting(w, other)], [[citing], []]);
    },

  "a duty rests on the document of its contract's clause, or of a payment it names": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const law = await norm(w);
    const { contract, clause, document } = await contractClause(w);
    const over = { source: { kind: "clause", clause, contract }, commitsTo: law.id };
    const held = await declared(w, fields(clerk, law, over));
    const doc = captured(w);
    const performance = { act: "pay the fee", moneyFacts: [await paid(w, doc)], reaches: [] };
    const owed = await declared(w, fields(clerk, law, { performance }));
    assert.deepEqual(resting(w, doc), [owed]);
    assert.deepEqual(resting(w, document), [held]);
  },

  // canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
  "a duty rests on the document of an event matched to it, by the match that governs": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const doc = captured(w);
    const id = await declared(w, fields(clerk, await norm(w), { due: { basis: "window", date: null } }));
    at(w, "2026-02-20T12:00:00Z");
    const { occurrences } = await looked(w, occurrencesOf, {
      obligation: id,
      asOf: "2026-02-20T12:00:00Z",
      from: "2026-01-01",
      to: "2026-12-31",
    } as never);
    const match = { obligation: id, occurrence: occurrences[0]?.key, exception: null, payment: null, reason: "It is." };
    const filed = await stated(w, doc, "communication", "2026-02-10", [clerk]);
    assert.deepEqual(resting(w, doc), []);
    await wrote(w, matchOccurrence, { ...match, event: filed.id } as never);
    assert.deepEqual(resting(w, doc), [id]);
    const open = await event(w, "communication", "2026-02-11", [clerk]);
    await wrote(w, matchOccurrence, { ...match, event: open.id } as never);
    assert.deepEqual(resting(w, doc), [], "a later match took its place");
  },

  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  "a power rests on the document of an event linked to it, until that is unlinked": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const doc = captured(w);
    const power = await declared(
      w,
      fields(clerk, await inForceNorm(w), {
        modality: "power",
        trigger: { kind: "event", eventKind: "waiver", entity: clerk },
        due: { basis: "window", date: null },
      }),
    );
    const waiver = await stated(w, doc, "waiver", "2026-02-10", [clerk]);
    const link = { obligation: power, event: waiver.id, reason: "The waiver cites the section." };
    await wrote(w, linkUse, { ...link, linked: true } as never);
    assert.deepEqual(resting(w, doc), [power]);
    await wrote(w, linkUse, { ...link, linked: false } as never);
    assert.deepEqual(resting(w, doc), []);
  },

  // canon:q8wtsn — Occurrence
  "what cites a duty rests on the document of an event that set off one of its recorded occurrences": async (s) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const clerk = await entity(w);
    const doc = captured(w);
    const trigger = { kind: "event", eventKind: "communication", entity: clerk };
    const duty = await declared(w, fields(clerk, await norm(w), { trigger }));
    await stated(w, doc, "communication", "2026-02-10", [clerk]);
    const citing = captured(w, false, [duty]);
    assert.deepEqual(resting(w, doc), []);
    await fireOnce(w);
    assert.deepEqual([resting(w, doc), resting(w, captured(w))], [[citing], []]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "how a duty stands is by everything each of its versions names": async (s) => {
    const w = await world(s);
    const [doc, open, secret] = [captured(w), captured(w), captured(w, true)];
    const clerk = await entity(w);
    const law = await norm(w);
    const [alone, both, hidden, other] = await Promise.all(
      [[doc], [doc, open], [open, secret], [open]].map((on) => declared(w, fields(clerk, law, PRACTICE(on)))),
    );
    const asked = { documents: [doc as Id<string>], within: [PROJECT_A], projects: [PROJECT_A] };
    const stands = dutiesOutside(w.obligations, () => w.ctx.scheduler)(asked);
    assert.deepEqual(
      [alone, both, hidden, other, "DUT-2026-none"].map((one) => stands(one as Id<string>)),
      ["goes", "goes", "hidden", "apart", "apart"],
    );
    for (const obligation of [alone, both, hidden, other])
      await wrote(w, withdrawObligation, { obligation, reason: "Held twice." } as never);
    assert.deepEqual(
      [alone, both, hidden, other].map((one) => stands(one as Id<string>)),
      ["goes", "goes", "hidden", "apart"],
      "withdrawn, each as it stood",
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "how a duty stands is not told where it turns on a payment from a table that names no document": async (s) => {
    const w = await world(s);
    const [doc, open] = [captured(w), captured(w)];
    const clerk = await entity(w);
    const law = await norm(w);
    const tableRow = { table: "a".repeat(64), row: "7", binding: "b".repeat(64) };
    const fact = await paid(w, doc, { source: { tableRow }, method: "table_binding" });
    const performance = { act: "pay the fee", moneyFacts: [fact], reaches: [] };
    const owed = await declared(w, fields(clerk, law, { performance }));
    const [going, staying, secret] = await Promise.all(
      [doc, open, captured(w, true)].map((on) => declared(w, fields(clerk, law, { ...PRACTICE([on]), performance }))),
    );
    const asked = { documents: [doc as Id<string>], within: [PROJECT_A], projects: [PROJECT_A] };
    const stands = dutiesOutside(w.obligations, () => w.ctx.scheduler)(asked);
    assert.deepEqual(
      [owed, going, staying, secret].map((one) => stands(one as Id<string>)),
      [null, "goes", null, "hidden"],
      "what it names besides settles it where that goes or is hidden",
    );
  },
});
