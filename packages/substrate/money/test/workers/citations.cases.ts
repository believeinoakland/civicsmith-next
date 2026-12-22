// What an act that cites is refused and admitted by the record's word on the document and the passage; and that what is
// held already is still read once its document is out of use.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  attestFigure,
  defineDetector,
  factsFromPassage,
  fundTypeOf,
  openMoneyProposals,
  proposeToMoney,
  readFact,
  recordFact,
  setFundType,
  stateCheckParameter,
  writeFactsFromTable,
} from "../../contract.ts";
import {
  act,
  day,
  document,
  entity,
  fact,
  factArgs,
  hex,
  looked,
  onPage,
  refusedWith,
  supplier,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const detector = (cites: unknown) => ({
  detector: null,
  label: "Share paid",
  population: { subject: "pattern", kinds: null, phases: null },
  condition: {
    method: "bio-calc/1",
    inputs: [
      { name: "facts", kind: "table" },
      { name: "share", kind: "figure" },
    ],
    steps: [
      { op: "sum", as: "part", from: "facts", field: "amount" },
      { op: "ratio", as: "portion", numerator: "part", denominator: "part" },
      { op: "compare", as: "past", a: "portion", b: "share" },
    ],
    output: "past",
  },
  parameters: [{ name: "share", value: "0.5", cites }],
  denominator: "the amounts",
  derivation: "the amounts over themselves",
});

const proposed = (doc: string) => ({
  request: null,
  proposal: {
    fact: {
      figure: "$5",
      kind: "payment",
      phase: "actual",
      stage: "paid",
      basis: "cash",
      period: day("2026-03-01"),
      passage: onPage(doc),
    },
  },
});

/** Every act of money's that takes a passage, each citing the document given. */
const acts = (w: World, fund: string, doc: string): Readonly<Record<string, () => Promise<unknown>>> => ({
  "a fact": () => act(w, recordFact, factArgs(doc)),
  "a fund's type": () => act(w, setFundType, { fund, type: "governmental", basis: onPage(doc) }),
  "a check's parameter": () =>
    act(w, stateCheckParameter, {
      check: "change_orders_against_award",
      name: "share",
      value: "0.1",
      cites: { passage: onPage(doc) },
      contract: null,
    }),
  "a detector's parameter": () => act(w, defineDetector, detector({ passage: onPage(doc) })),
  "a proposal": () => act(w, proposeToMoney, proposed(doc), w.ctx.assistant),
});

type Answer = { readonly ok: boolean; readonly code?: string; readonly items?: readonly string[] };

/** Every act's answer: refused with the code, naming the document where `named`, or done where the code is `null`. */
async function each(w: World, doc: string, code: string | null, named = false): Promise<void> {
  const fund = await entity(w, "fund", `Fund ${doc} ${code}`);
  for (const [what, run] of Object.entries(acts(w, fund, doc))) {
    const answer = (await run()) as Answer;
    assert.equal(answer.ok ? null : answer.code, code, what);
    if (named) assert.deepEqual(answer.items, [doc], what);
  }
}

/** A payer and a payee with supplier numbers, and a row paying the one from the other. */
async function row(w: World) {
  await supplier(w, await entity(w, "institution", "Harbor Finance"), "V-100");
  await supplier(w, await entity(w, "institution", "Acme Paving"), "V-200");
  const fields = {
    amount: "$10.00",
    kind: "payment",
    phase: "actual",
    stage: "paid",
    basis: "cash",
    period: "2026-03-01",
    payer: "V-100",
    payerSpace: "vendor",
    payee: "V-200",
    payeeSpace: "vendor",
  };
  return { row: "1", fields };
}

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "no act cites a document out of use, and each names it; one released again is cited": async (s) => {
    const w = await world(s);
    const doc = document(w);
    w.heldFor.set(doc, "awaiting_a_scan");
    await each(w, doc, "document_not_in_use", true);
    w.heldFor.delete(doc);
    await each(w, doc, null);
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no act cites a passage outside its document, and each names the document": async (s) => {
    const w = await world(s);
    const doc = document(w);
    w.inside.set(doc, false);
    await each(w, doc, "passage_outside_document", true);
  },

  "with no reader of passages registered, no act cites one": async (s) => {
    const w = await world(s, { passageReader: false });
    await each(w, document(w), "passages_unreadable");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a document the caller may not see is unknown to them, in use or out of it": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    refusedWith(await act(w, recordFact, factArgs(hidden), w.ctx.bo), "passage_unknown");
    w.heldFor.set(hidden, "threat_found");
    const answer = await act(w, recordFact, factArgs(hidden), w.ctx.bo);
    assert.deepEqual(answer, { ok: false, code: "passage_unknown" });
    refusedWith(await act(w, recordFact, factArgs(hidden)), "document_not_in_use");
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage the record cannot place is admitted, and what cites it says so at every read; one inside says nothing":
    async (s) => {
      const w = await world(s);
      const [told, untold] = [document(w), document(w)];
      w.inside.set(untold, null);
      const read = async (id: string) => (await looked(w, readFact, { fact: id })).fact.source;
      assert.deepEqual(await read(await fact(w, told)), { passage: onPage(told) });
      const marked = { ...onPage(untold), within: "undetermined" };
      const id = await fact(w, untold);
      assert.deepEqual(await read(id), { passage: marked });
      const fund = await entity(w, "fund", "General Fund");
      await wrote(w, setFundType, { fund, type: "governmental", basis: onPage(untold) });
      assert.deepEqual((await looked(w, fundTypeOf, { fund })).basis, { passage: marked });
      // The mark is set aside where a passage read is cited again: the act asks for itself.
      w.inside.delete(untold);
      assert.deepEqual(await read(await fact(w, untold, { source: { passage: marked } })), { passage: onPage(untold) });
      assert.deepEqual(await read(id), { passage: marked }, "what was so when it was cited stands");
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a fact held on a document since put out of use is still read, and nothing new is recorded on it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const held = await fact(w, doc);
    const second = await fact(w, doc, { source: { fact: held } });
    w.heldFor.set(doc, "threat_found");
    assert.equal((await looked(w, readFact, { fact: held })).fact.id, held);
    assert.deepEqual(await looked(w, factsFromPassage, { passage: whole(doc), limit: 10 }), {
      facts: [held],
      more: false,
    });
    await wrote(w, attestFigure, { fact: held }, w.ctx.bo);
    for (const source of [{ fact: held }, { fact: second }]) {
      const answer = await act(w, recordFact, factArgs(doc, { source }));
      assert.deepEqual(answer, { ok: false, code: "document_not_in_use", items: [doc] });
    }
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "nothing is written from a table whose document is out of use, and what was written from it is still read": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const [table, binding] = [hex("a"), hex("b")];
    w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all", passage: whole(doc) });
    const first = await row(w);
    const [written] = await wrote(w, writeFactsFromTable, { table, binding, rows: [first] });
    const id = written !== undefined && "written" in written ? written.written : assert.fail("the row was written");
    w.heldFor.set(doc, "threat_found");
    refusedWith(
      await act(w, writeFactsFromTable, { table, binding, rows: [{ ...first, row: "2" }] }),
      "document_not_in_use",
    );
    const source = { tableRow: { table, row: "3", binding } };
    refusedWith(await act(w, recordFact, factArgs(doc, { source, method: "table_binding" })), "document_not_in_use");
    refusedWith(await act(w, recordFact, factArgs(doc, { source: { fact: id } })), "document_not_in_use");
    assert.equal((await looked(w, readFact, { fact: id })).fact.id, id);
  },

  // canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
  "one row asked for twice at once is written once": async (s) => {
    const w = await world(s);
    const [table, binding] = [hex("a"), hex("b")];
    w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
    const args = { table, binding, rows: [await row(w)] };
    const answers = await Promise.all([wrote(w, writeFactsFromTable, args), wrote(w, writeFactsFromTable, args)]);
    const [one, two] = answers.map(([only]) => only);
    assert.ok(one !== undefined && "written" in one && two !== undefined && "alreadyWritten" in two);
    assert.equal(two.alreadyWritten, one.written);
  },

  "two versions of a detector defined at once are each numbered": async (s) => {
    const w = await world(s);
    const cites = { passage: onPage(document(w)) };
    const { detector: id } = await wrote(w, defineDetector, detector(cites));
    const next = { ...detector(cites), detector: id };
    const made = await Promise.all([wrote(w, defineDetector, next), wrote(w, defineDetector, next)]);
    assert.deepEqual(made.map((one) => one.version).sort(), [2, 3]);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a proposal whose document goes out of use is still listed, and is not taken up until it is released": async (s) => {
    const w = await world(s);
    const doc = document(w);
    w.inside.set(doc, null);
    const { proposal } = await looked(w, proposeToMoney, proposed(doc), w.ctx.assistant);
    w.heldFor.set(doc, "threat_found");
    const open = await looked(w, openMoneyProposals, { request: null, after: null, limit: 10 });
    assert.deepEqual(
      open.items.map((one) => [one.id, "fact" in one.proposal ? one.proposal.fact.passage : null]),
      [[proposal, { ...onPage(doc), within: "undetermined" }]],
    );
    const take = { proposal, taken: { uptake: "as_proposed" } };
    refusedWith(await act(w, acceptMoneyProposal, take), "document_not_in_use");
    w.heldFor.delete(doc);
    const { made } = await wrote(w, acceptMoneyProposal, take);
    assert.deepEqual((await looked(w, readFact, { fact: made })).fact.source, {
      passage: { ...onPage(doc), within: "undetermined" },
    });
  },
});
