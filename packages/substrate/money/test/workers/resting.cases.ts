// Limiting a document afterward: what of money's rests on it outside the projects it is to be limited to, and how a fact
// would then stand; and expunging it.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { originalsOf } from "@civicsmith/kernel-record";
import { fire } from "@civicsmith/kernel-scheduler";
import { tombstones } from "@civicsmith/kernel-store";
import { type EventId, holdEvent, recordDatedFacts, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AdoptedBinding,
  acceptMoneyProposal,
  actInSet,
  authorityChain,
  createSet,
  factsConcerning,
  factsFromPassage,
  factsListed,
  factsOutside,
  factsRemoved,
  factsResting,
  factsWent,
  followFlow,
  fundTypeOf,
  MONEY_PACKAGE,
  type MoneySetId,
  moneyExpungedUnderHold,
  moneyLane,
  moneyMoved,
  moneyOf,
  openMoneyProposals,
  proposeToMoney,
  readFact,
  readSet,
  recordFact,
  sayWhetherSame,
  setAsideMoneyProposal,
  setFundType,
  standingFactsOn,
  standingsPlaced,
  stateStanding,
  statesOf,
  withdrawFact,
  writeFactsFromTable,
} from "../../contract.ts";
import {
  act,
  copies,
  day,
  document,
  entity,
  event,
  expungeDocument,
  fact,
  factArgs,
  forgetTable,
  heldApart,
  hex,
  inquiry,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  party,
  refusedWith,
  relate,
  supplier,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const limited = (doc: string) => ({
  documents: [doc as Id<string>],
  within: [PROJECT_A],
  projects: [PROJECT_A, PROJECT_B],
});

/** What money says rests on the document from outside project A, in the order of the ids. */
function resting(w: World, doc: string): readonly string[] | null {
  const { documents, within, projects } = limited(doc);
  const told = factsResting(w.money, () => w.ctx.scheduler)(documents, within, projects);
  return told === null ? null : [...new Set<string>(told)].sort();
}

/** An event held from a date the document states. */
async function eventIn(w: World, doc: string): Promise<EventId> {
  return (await eventOn(w, doc)).id;
}
async function eventOn(w: World, doc: string) {
  const [dated] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: inquiry(w, true, [doc]),
    facts: [{ passage: onPage(doc), kind: "meeting", value: "2026-03-01", method: "a member's reading", grade: "B" }],
  });
  const held = await wrote(w, holdEvent, {
    kind: "payment",
    status: "scheduled",
    attestation: { datedFact: dated?.id, passage: null },
    where: null,
    concerns: [],
    within: null,
  });
  return { id: held.id, attestation: { datedFact: dated?.id, passage: null } };
}

/** A trail with one act on the fact given. */
async function trail(w: World, of: string, act: "include" | "exclude" = "include"): Promise<MoneySetId> {
  const reason = "To follow it.";
  const { set } = await wrote(w, createSet, { purpose: "trail", label: "Paving", concerns: null, focus: null, reason });
  await wrote(w, actInSet, { set, fact: of, act, reason });
  return set;
}

/** A fact from a row of a table whose binding names the document given, or none. */
async function fromTable(w: World, letter: string, doc: string | null, more: Record<string, unknown> = {}) {
  const [table, binding] = [hex(letter), hex("0")];
  w.bindings.set(`${table}:${binding}`, {
    by: "ann",
    seenBy: "all",
    ...(doc === null ? {} : { passage: whole(doc) }),
  });
  return fact(w, "", { source: { tableRow: { table, row: "1", binding } }, method: "table_binding", ...more });
}

/** A ledger's row as `substrate/datasets` gives it. */
const ledgerRow = {
  ...{ amount: "250.00", currency: "USD", kind: "payment", phase: "actual", stage: "paid", basis: "cash" },
  ...{ period: "2026-03-01", payer: "V-000011", payerSpace: "vendor", payee: "V-000022", payeeSpace: "vendor" },
};

/** The tables of money's in which a text stands anywhere. */
const heldIn = (s: DurableObjectState, text: string) =>
  s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate_money%'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what an expunged document says is gone from its facts, its table's too, and from what cites it, and each fact stays for what names it":
    async (s) => {
      const w = await world(s);
      const [gone, sheet, elsewhere] = [document(w), document(w), document(w)];
      const [council, fund] = [await entity(w, "body", "Harbor Council"), await entity(w, "fund", "Harbor fund")];
      const settled = (words: string, page: number) => ({ standing: "final", words, passage: onPage(gone, page) });
      const said = { payer: party(council, { asWritten: "Paid by H.C." }), standing: settled("as audited", 4) };
      const read = await fact(w, gone, { figure: "$7,777.77", source: { passage: onPage(gone, 33) }, ...said });
      const other = await fact(w, elsewhere);
      await wrote(w, stateStanding, { fact: other, standing: settled("since settled", 5) });
      await wrote(w, setFundType, { fund, type: "governmental", basis: onPage(gone, 6) });
      const trailed = await trail(w, read);
      const stated = (doc: string, page: number) => {
        const axes = { kind: "payment", phase: "actual", stage: "paid", basis: "cash", period: day("2026-03-01") };
        const standing = { standing: "undetermined", why: "not_read" };
        return { fact: { figure: "$71", ...axes, standing, passage: onPage(doc, page) } };
      };
      const propose = async (proposal: unknown) =>
        (await looked(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant)).proposal;
      await propose(stated(gone, 7));
      const elsewhereSet = await trail(w, other);
      await propose({ inclusion: { set: elsewhereSet, fact: read, reason: "It names the same work." } });
      const decided = await propose(stated(gone, 8));
      await wrote(w, setAsideMoneyProposal, { proposal: decided, reason: "It says $71 to Pat." });
      const taken = { uptake: "edited", content: stated(elsewhere, 9) };
      await wrote(w, acceptMoneyProposal, { proposal: decided, taken, reason: "It is so." });
      const row = await fromTable(w, "a", sheet, { figure: "$3,333.33" });
      const inRow = { standing: "final", words: "marked final", passage: null };
      await wrote(w, stateStanding, { fact: row, standing: inRow });
      const texts = ["7,777.77", "7777.77", "H.C.", "as audited", "since settled", "same work", "$71 to Pat"];
      const inRead = [...texts, ...["page 33", "page 4", "page 5", "page 6", "page 7", "page 8"]];
      const inTable = ["3,333.33", "marked final", hex("a")];
      const standing = (of: readonly string[]) => of.filter((text) => heldIn(s, text).length > 0);
      assert.deepEqual([standing(inRead), standing(inTable)], [inRead, inTable]);
      const moved = () => moneyMoved(w.money, () => w.ctx.scheduler);
      const before = moved();

      await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
      await fire(w.scheduler);
      assert.deepEqual([standing(inRead), standing(inTable)], [[], inTable]);
      const after = moved();
      assert.notEqual(after, before, "a pattern over facts is looked for again");
      await fire(w.scheduler);
      assert.equal(moved(), after, "once");
      for (const ctx of [w.ctx.ann, w.ctx.admin])
        refusedWith(await act(w, readFact, { fact: read }, ctx), "fact_unknown");
      const paid = {
        entity: council,
        period: null,
        kinds: null,
        phases: null,
        withdrawn: true,
        after: null,
        limit: 10,
      };
      assert.deepEqual((await looked(w, moneyOf, paid)).items, []);
      const beside = await looked(w, readFact, { fact: other });
      assert.deepEqual([beside.fact.standing, beside.standings], [{ standing: "undetermined", why: "not_read" }, []]);
      const type = await looked(w, fundTypeOf, { fund });
      assert.deepEqual([type.type, type.basis], ["governmental", null], "the type stands, on nothing it shows");
      assert.deepEqual((await looked(w, readSet, { set: trailed, at: null })).acts, []);
      assert.equal(heldIn(s, read).length > 1, true, "the act that names the fact still finds it");
      const open = { request: null, after: null, limit: 10 };
      for (const aside of [false, true])
        assert.deepEqual((await looked(w, openMoneyProposals, { ...open, aside })).items, []);
      refusedWith(await act(w, openMoneyProposals, { ...open, after: decided }), "position_malformed");
      assert.equal(standing(["page 9"]).length, 1, "what the member took up stands in another document");

      await expungeDocument(w, sheet, { ground: "confidential" });
      w.bindings.clear();
      await forgetTable(w, hex("a"), hex("0"), sheet);
      assert.deepEqual(standing(inTable), []);
      assert.notEqual(moved(), after);
      refusedWith(await act(w, readFact, { fact: row }), "fact_unknown");
      assert.deepEqual(resting(w, elsewhere), [elsewhereSet], "nothing let go of leaves another document untold");
      await fire(w.scheduler);
      assert.deepEqual(
        tombstones(heldApart(s), 0, 100)
          .tombstones.filter(({ owner }) => owner === MONEY_PACKAGE.name)
          .map(({ key, ground }) => [key.document, ground.ground]),
        [
          [gone, "unlawful_to_hold"],
          [sheet, "confidential"],
        ],
      );
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what was read in a file that gave way is hidden at once and goes, and what is read in the copy is held anew": async (
    s,
  ) => {
    const w = await world(s);
    const DAY = 86_400_000;
    const byOrder = { ground: "court_order", order: "Order 14" } as const;
    const [letter, elsewhere, confidence, court] = [document(w), document(w), document(w), document(w)];
    const [council, vendor] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Harbor Supply")];
    const fund = await entity(w, "fund", "Harbor fund");
    await supplier(w, council, "V-000011");
    await supplier(w, vendor, "V-000022");
    const other = await fact(w, elsewhere, { concerns: [council] });
    const table = { table: hex("a"), binding: hex("0") };
    w.bindings.set(`${table.table}:${table.binding}`, { by: "ann", seenBy: "all", passage: whole(letter) });
    const ledger = { ...table, rows: [{ row: "1", fields: ledgerRow }] };
    const propose = async (proposal: unknown) =>
      (await looked(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant)).proposal;
    /** What a reading of the letter gives, with a word of its own in each place that holds any. */
    const reads = async (word: string) => {
      const standing = { standing: "final", words: `settled ${word}`, passage: onPage(letter, 4) };
      const payer = party(council, { asWritten: `Paid ${word}` });
      const read = await fact(w, letter, { payer, concerns: [council], standing });
      const under = await fact(w, letter, { source: { fact: read } });
      const adjusting = await fact(w, elsewhere, { adjusts: other, standing });
      await wrote(w, stateStanding, { fact: other, standing });
      await wrote(w, setFundType, { fund, type: "governmental", basis: onPage(letter, 6) });
      await wrote(w, sayWhetherSame, { facts: [read, other], same: false, reason: "Two payments." });
      await fact(w, letter, { adjusts: other });
      const set = await trail(w, read);
      const axes = { kind: "payment", phase: "actual", stage: "paid", basis: "cash", period: day("2026-03-01") };
      const unread = { standing: "undetermined", why: "not_read" };
      const proposal = await propose({
        fact: { figure: "$71", ...axes, standing: unread, passage: onPage(letter, 7) },
      });
      const joining = await propose({ inclusion: { set: await trail(w, other), fact: read, reason: `So ${word}` } });
      const [row] = await wrote(w, writeFactsFromTable, ledger);
      assert.ok(row !== undefined && "written" in row);
      return { read, under, adjusting, set, proposals: [proposal, joining], row: row.written };
    };
    type Read = Awaited<ReturnType<typeof reads>>;
    /** All that the reads answer of what one reading gave, and of what it said of facts read elsewhere. */
    const shown = async (of: Read) => {
      const paid = {
        entity: council,
        period: null,
        kinds: null,
        phases: null,
        withdrawn: true,
        after: null,
        limit: 50,
      };
      const its = (ids: readonly string[]) => [of.read, of.under, of.row].filter((id) => ids.includes(id)).length;
      const open = (await looked(w, openMoneyProposals, { request: null, after: null, limit: 50 })).items;
      const beside = await looked(w, readFact, { fact: other });
      const on = standingFactsOn(w.money, w.ctx.ann, { concerning: [council], phase: null, stage: null });
      const { held, unseen } = statesOf(w.money, w.ctx.ann, [of.read, other]);
      const listed = factsListed(w.money, w.ctx.ann, null, 100);
      const from = await looked(w, factsFromPassage, { passage: onPage(letter), limit: 50 });
      return {
        listed: its(listed.ok ? listed.value.items.map(({ id }) => id) : []),
        paid: its((await looked(w, moneyOf, paid)).items.map(({ id }) => id)),
        on: [its(on.facts.map(({ id }) => id)), on.unseen],
        from: its(from.facts),
        concerning: its(factsConcerning(w.money, [council])),
        states: [held[0] !== null, held[1]?.others.includes(of.read), unseen],
        acts: (await looked(w, readSet, { set: of.set, at: null })).acts.length,
        open: open.filter(({ id }) => of.proposals.includes(id)).length,
        standing: [beside.fact.standing.standing, beside.standings.length],
        placed: standingsPlaced(w.money, w.ctx.scheduler, other as Id<string>).map(({ place, standing, document }) => [
          ...[place > 0, standing, document === letter],
        ]),
        adjusting: (await looked(w, readFact, { fact: of.adjusting })).fact.standing.standing,
        type: (await looked(w, fundTypeOf, { fund })).basis !== null,
        outside: factsOutside(w.money, () => w.ctx.scheduler, limited(letter))(of.read),
      };
    };
    const NOTHING = {
      ...{ listed: 0, paid: 0, on: [0, false], from: 0, concerning: 0, states: [false, false, false], acts: 0 },
      ...{
        open: 0,
        standing: ["undetermined", 0],
        placed: [],
        adjusting: "undetermined",
        type: false,
        outside: "hidden",
      },
    };
    /** The days on which a call is told that something went: of the facts of the council, which one concerned, and of the
     *  supplier, which one named; of the standing of a fact read elsewhere, of what adjusts it, and of what a member said
     *  something of together with it; of the set; of what the
     *  fund's type rests on; and of the letter's facts. */
    const notes = async (ctx: CallContext, set: string) => {
      const paid = { period: null, kinds: null, phases: null, withdrawn: false, after: null, limit: 50 };
      const beside = await looked(w, readFact, { fact: other }, ctx);
      const letters = await act(w, factsRemoved, { document: letter }, ctx);
      const told = [
        (await looked(w, moneyOf, { ...paid, entity: council }, ctx)).removed,
        (await looked(w, moneyOf, { ...paid, entity: vendor }, ctx)).removed,
        beside.fact.standingRemoved,
        beside.removed,
        beside.states.removed,
        (await looked(w, readSet, { set, at: null }, ctx)).removed,
        (await looked(w, fundTypeOf, { fund }, ctx)).removed,
        letters.ok ? letters.value.removed : [],
      ];
      return told.map((of) =>
        of
          .map((one) => (one.document !== letter ? "another" : one.went === "document" ? `gone ${one.on}` : one.on))
          .join(),
      );
    };
    const UNTOLD = Array(8).fill("");
    const held = (word: string) => ["settled", "Paid", "So"].filter((of) => heldIn(s, `${of} ${word}`).length > 0);
    const until = () => originalsOf(w.docs.hold, letter as Id<string>).gone.at(-1)?.at as Instant;
    const moved = () => moneyMoved(w.money, () => w.ctx.scheduler);

    // Read, and the file gives way on a confidence that a hold stops: hidden before any run, and told once by one.
    const first = await reads("alpha");
    const before = await shown(first);
    assert.deepEqual(before, {
      ...{ listed: 3, paid: 2, on: [1, false], from: 1, concerning: 1, states: [true, true, false], acts: 1 },
      ...{
        open: 2,
        standing: ["final", 1],
        placed: [[true, "final", true]],
        adjusting: "final",
        type: true,
        outside: "goes",
      },
    });
    assert.deepEqual(await notes(w.ctx.ann, first.set), UNTOLD);
    await expungeDocument(w, confidence, { ground: "confidential" });
    await expungeDocument(w, court, byOrder);
    await fire(w.scheduler);
    w.clock.advance(DAY);
    await w.givesWay(letter, confidence);
    assert.deepEqual(await shown(first), NOTHING);
    // Whoever could not see the document removed is told of nothing that stands on a party, nor on a fact that concerns
    // one, nor on a payment's set.
    const [day1, day2] = ["2026-12-22", "2026-12-23"];
    const FIRST = Array(8).fill(day1);
    assert.deepEqual(await notes(w.ctx.ann, first.set), FIRST);
    assert.deepEqual(await notes(w.ctx.bo, first.set), [...Array(6).fill(""), day1, day1]);
    for (const id of [first.read, first.under, first.row])
      refusedWith(await act(w, recordFact, factArgs(elsewhere, { source: { fact: id } })), "fact_unknown");
    refusedWith(
      await act(w, openMoneyProposals, { request: null, after: first.proposals[0], limit: 1 }),
      "position_malformed",
    );
    w.holds.add(letter);
    const at = moved();
    await fire(w.scheduler);
    assert.notEqual(moved(), at, "a pattern over facts is looked for again");
    assert.deepEqual(held("alpha"), ["settled", "Paid", "So"], "a hold keeps the rows");

    // The same is read in the copy, in the very millisecond in which the file gave way: a fact of its own for each.
    const second = await reads("beta");
    assert.deepEqual(await shown(second), before);
    assert.deepEqual((await shown(first)).listed, 0);
    // A list read again keeps its note; a standing said since governs, and a later act states the fund's type.
    assert.deepEqual(await notes(w.ctx.ann, first.set), [day1, day1, "", day1, day1, day1, "", day1]);
    assert.deepEqual((await notes(w.ctx.ann, second.set))[5], "");
    const again = moved();
    await fire(w.scheduler);
    assert.equal(moved(), again, "once");

    // An act that waited while the file gave way begins again, by the copy.
    w.clock.advance(DAY / 2);
    w.meanwhile.then = async () => {
      await w.givesWay(letter, court);
      w.inside.set(letter, false);
    };
    refusedWith(await act(w, recordFact, factArgs(letter)), "passage_outside_document");
    w.inside.clear();

    // No hold stops a court's order: what was read in both files goes with the second.
    assert.deepEqual(await shown(second), NOTHING);
    const LAST = Array(8).fill(day2);
    assert.deepEqual([await notes(w.ctx.ann, second.set), await notes(w.ctx.bo, second.set)], [LAST, LAST]);
    const third = await reads("gamma");
    await forgetTable(w, table.table, table.binding, letter, { until: until(), ground: byOrder });
    await fire(w.scheduler);
    assert.deepEqual([held("alpha"), held("beta"), held("gamma")], [[], [], ["settled", "Paid", "So"]]);
    assert.deepEqual(await shown(third), before);
    assert.deepEqual((await shown(second)).listed, 0);
    const kept = [day2, day2, "", day2, day2, day2, "", day2];
    assert.deepEqual([await notes(w.ctx.ann, second.set), await notes(w.ctx.bo, second.set)], [kept, kept]);
    assert.equal((await looked(w, readFact, { fact: third.row })).fact.id, third.row, "a row of the copy stays");
    const over = moneyExpungedUnderHold(w.money, null, 10).expunged;
    assert.deepEqual(
      new Set(over.map((one) => `${one.over} ${one.ground} ${one.hold}`)),
      new Set([`${letter} court_order in_place`]),
    );

    // The letter is deleted: nothing of it is answered though no run has taken it yet, and then it goes.
    w.holds.clear();
    await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
    refusedWith(await act(w, factsFromPassage, { passage: onPage(letter), limit: 1 }), "passage_unknown");
    const on = standingFactsOn(w.money, w.ctx.ann, { concerning: [council], phase: null, stage: null });
    assert.deepEqual([on.facts.map(({ id }) => id), on.unseen], [[other], false]);
    const ends = async () => [
      await notes(w.ctx.ann, third.set),
      await notes(w.ctx.bo, third.set),
      await notes(w.ctx.bo, first.set),
    ];
    const end = await ends();
    const ended = `gone ${day2}`;
    // What was read in the first file went on a confidence, and stays untold to whoever wasn't told of it then.
    const [all, less] = [
      [...Array(7).fill(ended), ""],
      [...Array(5).fill(ended), "", ended, ""],
    ];
    assert.deepEqual(end, [all, all, less]);
    await fire(w.scheduler);
    assert.deepEqual(held("gamma"), []);
    assert.deepEqual(await ends(), end);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a table's facts are gone with the letter's file and told of though the table's binding is answered no more, and stand where another document gives it":
    async (s) => {
      const w = await world(s);
      const [letter, elsewhere, gone] = [document(w), document(w, true), document(w)];
      const [council, vendor] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Harbor Supply")];
      await supplier(w, council, "V-000011");
      await supplier(w, vendor, "V-000022");
      const table = { table: hex("a"), binding: hex("0") };
      const bound = (to: string) =>
        w.bindings.set(`${table.table}:${table.binding}`, {
          by: "ann",
          seenBy: ["ann", "scheduler"],
          passage: whole(to),
        });
      bound(letter);
      const [row] = await wrote(w, writeFactsFromTable, { ...table, rows: [{ row: "1", fields: ledgerRow }] });
      assert.ok(row !== undefined && "written" in row);
      const read = async (ctx: CallContext) => {
        const paid = { period: null, kinds: null, phases: null, withdrawn: false, after: null, limit: 50 };
        const of = await looked(w, moneyOf, { entity: vendor, ...paid }, ctx);
        const { unseen } = statesOf(w.money, ctx, [row.written]);
        const { removed } = await looked(w, factsRemoved, { document: letter }, ctx);
        return [of.items.length, unseen, of.removed.length, removed.length];
      };
      assert.deepEqual(
        [await read(w.ctx.ann), await read(w.ctx.bo)],
        [
          [1, false, 0, 0],
          [0, true, 0, 0],
        ],
      );
      await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
      w.clock.advance(86_400_000);
      await w.givesWay(letter, gone);
      w.bindings.clear();
      assert.deepEqual(
        [await read(w.ctx.ann), await read(w.ctx.bo)],
        [
          [0, false, 1, 1],
          [0, false, 1, 1],
        ],
      );
      // The table is declared from another document meanwhile, which Bo may not see.
      bound(elsewhere);
      await expungeDocument(w, document(w), { ground: "unlawful_to_hold" });
      await fire(w.scheduler);
      assert.deepEqual(
        [await read(w.ctx.ann), await read(w.ctx.bo)],
        [
          [1, false, 0, 0],
          [0, true, 0, 0],
        ],
      );
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m6svhy — A money fact follows its source's visibility
  "a fact goes with the document of its passage or its table, and rests on it only by what cites the fact outside the projects":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [read, row] = [await fact(w, doc), await fromTable(w, "a", doc)];
      inquiry(w, true, [read, row]);
      assert.deepEqual(resting(w, doc), []);
      const citing = [inquiry(w, false, [read]), inquiry(w, false, [row])];
      assert.deepEqual(resting(w, doc), citing.sort());
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a set that takes a fact in or leaves it out, and a fact from elsewhere naming it or its event, said with it to be one figure or two, or read there as settled, are left behind":
    async (s) => {
      const w = await world(s);
      const [doc, elsewhere] = [document(w), document(w)];
      const goes = await fact(w, doc);
      const sets = [await trail(w, goes), await trail(w, goes, "exclude")];
      await fact(w, doc, { adjusts: goes });
      const adjusting = await fact(w, elsewhere, { adjusts: goes });
      const concerning = await fact(w, elsewhere, { concerns: [await eventIn(w, doc)] });
      const other = await fact(w, elsewhere);
      const beside = await fact(w, doc);
      await wrote(w, sayWhetherSame, { facts: [goes, beside, other], same: false, reason: "Two payments." });
      const standing = { standing: "final", words: "as audited", passage: onPage(doc, 2) };
      const settled = [await fact(w, elsewhere, { standing }), await fact(w, elsewhere)];
      await wrote(w, stateStanding, { fact: settled[1], standing });
      const row = await fromTable(w, "a", elsewhere);
      w.bindings.set(`${hex("a")}:${hex("0")}`, {
        by: "ann",
        seenBy: "all",
        passage: whole(elsewhere),
        standing: standing as AdoptedBinding["standing"] & object,
      });
      const left = [...sets, concerning, other, ...settled, row];
      assert.deepEqual(resting(w, doc), [...left, adjusting].sort());
      await wrote(w, withdrawFact, { fact: adjusting, reason: "Read wrongly." });
      assert.deepEqual(resting(w, doc), [...left].sort());
      // The table's standing is still the row's to whoever may not see what a member said of it, and else to nobody.
      const stands = () => factsOutside(w.money, () => w.ctx.scheduler, limited(doc))(row as Id<string>);
      const say = (by: string) =>
        wrote(w, stateStanding, { fact: row, standing: { ...standing, passage: onPage(by) } });
      await say(document(w, true));
      assert.deepEqual([resting(w, doc), stands()], [[...left].sort(), "loses"]);
      await say(elsewhere);
      assert.deepEqual([resting(w, doc), stands()], [left.filter((id) => id !== row).sort(), "apart"]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "where something rests on a fact whose table names no document, whether it rests on the document can't be told":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const goes = await fact(w, doc);
      // Rows of one table stand alike, so an adjustment within it leaves nothing in doubt.
      const row = await fromTable(w, "a", null);
      await fromTable(w, "a", null, { adjusts: row });
      assert.deepEqual(resting(w, doc), []);
      const adjusting = await fromTable(w, "b", null, { adjusts: goes });
      assert.equal(resting(w, doc), null);
      await wrote(w, withdrawFact, { fact: adjusting, reason: "Read wrongly." });
      assert.deepEqual(resting(w, doc), []);
      const adjusted = await fact(w, document(w), { adjusts: row });
      assert.equal(resting(w, doc), null);
      await wrote(w, withdrawFact, { fact: adjusted, reason: "Read wrongly." });
      inquiry(w, true, [row]);
      assert.deepEqual(resting(w, doc), []);
      inquiry(w, false, [row]);
      assert.equal(resting(w, doc), null);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a trail that acts on a fact whose table names no document leaves it untold": async (s) => {
    const w = await world(s);
    await trail(w, await fromTable(w, "a", null));
    assert.equal(resting(w, document(w)), null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what rests on a document is told however many facts a team's tables hold": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const goes = await fact(w, doc);
    const set = await trail(w, goes);
    // Their ids, listed, are more than one statement may be given.
    copies(s, await fromTable(w, "a", null), "MNY-", 100_000);
    assert.deepEqual(resting(w, doc), [set]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a fund's type that governs by a passage of the document rests on it, until another act replaces it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const fund = await entity(w, "fund", "Harbor fund");
    await wrote(w, setFundType, { fund, type: "governmental", basis: onPage(doc) });
    assert.deepEqual(resting(w, doc), [fund]);
    await wrote(w, setFundType, { fund, type: "governmental", basis: null });
    assert.deepEqual(resting(w, doc), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "how a fact stands is told by its source and by what it names": async (s) => {
    const w = await world(s);
    const [doc, elsewhere] = [document(w), document(w)];
    const goes = await fact(w, doc);
    const under = await fact(w, "", { source: { fact: goes } });
    const adjusting = await fact(w, elsewhere, { adjusts: goes });
    const concerning = await fact(w, elsewhere, { concerns: [await eventIn(w, doc)] });
    const standing = { standing: "final", words: "as audited", passage: onPage(doc, 2) };
    const settled = await fact(w, elsewhere, { standing });
    const apart = await fact(w, elsewhere);
    const hidden = await fact(w, document(w, true));
    const untold = await fromTable(w, "a", null);
    const onUntold = await fact(w, elsewhere, { adjusts: untold });
    const stands = factsOutside(w.money, () => w.ctx.scheduler, limited(doc));
    const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
    assert.deepEqual(of(goes, under, adjusting, concerning, settled), ["goes", "goes", "loses", "loses", "loses"]);
    assert.deepEqual(of(apart, hidden, untold, onUntold, "MNY-none"), ["apart", "hidden", null, null, "apart"]);
  },

  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "the standing facts that name any of the ids as what they concern are answered whatever document they are from":
    async (s) => {
      const w = await world(s);
      const [one, other, third] = [
        (await event(w, "payment", "2026-03-01")).id,
        (await event(w, "payment", "2026-03-02")).id,
        (await event(w, "payment", "2026-03-03")).id,
      ];
      const both = await fact(w, document(w, true), { concerns: [one, other] });
      const second = await fact(w, document(w), { concerns: [other] });
      await fact(w, document(w), { concerns: [third] });
      const withdrawn = await fact(w, document(w), { concerns: [one] });
      await wrote(w, withdrawFact, { fact: withdrawn, reason: "Read wrongly." });
      assert.deepEqual(factsConcerning(w.money, [one, other]), [both, second].sort());
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was read in a document expunged already is told still to rest on it, whatever else of it is gone or limited":
    async (s) => {
      const w = await world(s);
      const [doc, other, elsewhere] = [document(w), document(w), document(w)];
      const goes = await fact(w, doc);
      const adjusting = await fact(w, elsewhere, { adjusts: goes });
      const beside = await fact(w, other, { adjusts: goes });
      const apart = await fact(w, other);
      for (const one of [doc, other]) await expungeDocument(w, one, { ground: "unlawful_to_hold" });
      const stands = factsOutside(w.money, () => w.ctx.scheduler, { ...limited(doc), within: [] });
      const told = [goes, adjusting, beside, apart].map((id) => stands(id as Id<string>));
      assert.deepEqual(told, ["goes", "loses", "loses", "apart"]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:m3nb22 — A count is a disclosure
  "what went of facts is told by what they concerned, by a payment that names them and by a party, and of a payment only to whoever sees the rest of it":
    async (s) => {
      const w = await world(s);
      const [letter, close, order, confidence] = [document(w), document(w), document(w), document(w)];
      const [council, vendor] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Harbor Supply")];
      const placed = (await event(w, "award", "2026-02-03")).id;
      const between = { payer: party(council), payee: party(vendor) };
      const named = await fact(w, letter, { ...between, concerns: [placed] });
      const inClose = await fact(w, close, between);
      const [open, hidden] = [await fact(w, document(w), between), await fact(w, document(w, true), between)];
      // Withdrawn, it is answered by its id still, and so is a payment that names it.
      await wrote(w, withdrawFact, { fact: inClose, reason: "Entered twice." });
      const told = (ctx: CallContext) =>
        [
          { concerning: [placed] },
          { together: [named, open] },
          { together: [named, hidden] },
          { together: [inClose] },
          { party: vendor },
          { together: [open] },
        ].map((of) => factsWent(w.money, ctx, of).map(({ document: one }) => one));
      const none = [[], [], [], [], [], []];
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], [none, none]);
      await expungeDocument(w, order, { ground: "unlawful_to_hold" });
      await expungeDocument(w, confidence, { ground: "confidential" });
      w.clock.advance(1000);
      await w.givesWay(letter, order);
      w.clock.advance(1000);
      await w.givesWay(close, confidence);
      const gone = [
        [[letter], [letter], [letter], [close], [letter], []],
        [[letter], [letter], [], [], [letter], []],
      ];
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], gone);
      await fire(w.scheduler);
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], gone, "told alike once it is taken");
      // Deleted themselves they are told of to the same: what went with the second's file is kept from Bo still.
      for (const one of [letter, close]) await expungeDocument(w, one, { ground: "unlawful_to_hold" });
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], gone);
      await fire(w.scheduler);
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], gone);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
  // canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
  "a chain of authority, a flow followed and the money lane say that something they rested on went with a letter's old file":
    async (s) => {
      const w = await world(s);
      const [letter, bill, follows, open] = [document(w, true), document(w), document(w), document(w)];
      await expungeDocument(w, follows, { ground: "unlawful_to_hold" });
      const [city, vendor] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Harbor Supply")];
      const [paying, award] = [await event(w, "payment", "2026-03-01"), await event(w, "award", "2026-01-20")];
      const fact1 = await fact(w, open, { concerns: [paying.id] });
      const { id: resolution, attestation } = await eventOn(w, letter);
      await relate(w, award.id, paying.id, "authorizes");
      await wrote(w, relateEvents, { from: resolution, to: award.id, kind: "authorizes", attestation });
      await fact(w, bill, { payer: party(city), payee: party(vendor) });
      const at = "2026-03-01T20:00:00Z";
      const read = async (ctx: CallContext) => {
        const chain = await looked(w, authorityChain, { fact: fact1 }, ctx);
        const flow = await looked(w, followFlow, { from: city, to: vendor, at, depth: null }, ctx);
        const lane = moneyLane(w.money);
        const ask = { over: [vendor as Id<string>], from: null, to: null };
        const names = (notes: readonly { readonly document: string }[]) => notes.map(({ document: one }) => one);
        return [
          [chain.chains[0]?.hops.length, names(chain.removed)],
          [flow.reached, names(flow.removed)],
          [value(lane(ctx, ask)).length, names(lane.removed?.(ctx, ask) ?? [])],
        ];
      };
      const whole = [
        [2, []],
        [true, []],
        [1, []],
      ];
      assert.deepEqual([await read(w.ctx.ann), await read(w.ctx.bo)], [whole, [[1, []], ...whole.slice(1)]]);
      w.clock.advance(1000);
      for (const one of [letter, bill]) await w.givesWay(one, follows);
      const left = [
        [false, [bill]],
        [0, [bill]],
      ];
      const gone = [
        [[1, [letter]], ...left],
        [[1, []], ...left],
      ];
      assert.deepEqual([await read(w.ctx.ann), await read(w.ctx.bo)], gone);
      await fire(w.scheduler);
      assert.deepEqual([await read(w.ctx.ann), await read(w.ctx.bo)], gone, "told alike once it is taken");
    },
});
