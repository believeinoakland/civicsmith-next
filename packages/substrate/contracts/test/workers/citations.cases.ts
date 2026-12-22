// What an act that cites is refused and admitted by the record's word on the document and the passage; and that what is
// held already is still read once its document is out of use.
import assert from "node:assert/strict";
import type { EntityId } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { clauseAt, holdClause, holdTerms, joinSubcontract, periodOf, readContract, setPeriod } from "../../contract.ts";
import {
  act,
  captured,
  contract,
  day,
  OUTSIDE,
  page,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

const CITATION = "Port Ellery Contract No. 2026-001";

const terms = (contract: string, text: readonly unknown[], more: Record<string, unknown> = {}) => ({
  contract,
  citation: CITATION,
  text,
  amendedBy: null,
  follows: null,
  ...more,
});
const clause = (contract: string, passage: unknown, requires: readonly unknown[] = [], path = "9") => ({
  contract,
  version: 1,
  path,
  passage,
  requires,
});

/** A contract whose text is the documents given, with a clause at section 1 on each one's first page. */
async function held(w: World, documents: readonly string[]): Promise<EntityId> {
  const made = await contract(w);
  value(await act(w, holdTerms, terms(made, documents.map(whole))));
  for (const [n, document] of documents.entries())
    value(await act(w, holdClause, clause(made, page(document, 0), [], String(n + 1))));
  return made;
}

type Answer = { readonly ok: boolean; readonly code?: string; readonly items?: unknown };

/** Every act of contracts' that takes a passage, each citing the document given beside one in use, on a contract that
 *  held text from both while both were. */
async function acts(w: World, doc: string, good: string) {
  const made = await held(w, [good, doc]);
  const [bare, sub] = [await contract(w), await contract(w)];
  return {
    "a text": () =>
      act(w, holdTerms, { ...terms(bare, [whole(good), whole(doc)]), citation: "Port Ellery Contract No. 2026-002" }),
    "a clause": () => act(w, holdClause, clause(made, page(doc, 0))),
    "a requirement": () => act(w, holdClause, clause(made, page(good, 0), [{ quoted: page(doc, 1) }], "8")),
    "a subcontract": () => act(w, joinSubcontract, { subcontract: sub, contract: made, cites: whole(doc) }),
  } satisfies Record<string, () => Promise<unknown>>;
}

async function each(w: World, set: () => void, doc: string, code: string | null, why?: object): Promise<void> {
  const all = await acts(w, doc, captured(w));
  set();
  for (const [what, run] of Object.entries(all)) {
    const answer = (await run()) as Answer;
    assert.equal(answer.ok ? null : answer.code, code, what);
    if (why !== undefined) assert.deepEqual(answer, { ok: false, code, items: [doc], ...why }, what);
  }
}

/** Puts the document out of use each time the record's reader of passages is asked, once its use was judged. */
function heldWhileJudged(w: World, doc: string): void {
  w.inside.has = () => {
    w.heldFor.set(doc, "threat_found");
    return false;
  };
}

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "no act cites a document out of use, and each names it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    await each(w, () => w.heldFor.set(doc, "threat_found"), doc, "document_not_in_use", { heldFor: "threat_found" });
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no act cites a passage outside its document, and each names the document": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    await each(w, () => w.inside.set(doc, false), doc, "passage_outside_document", { outside: OUTSIDE });
  },

  "with no reader of passages registered, no act cites one": async (s) => {
    const w = await world(s, undefined, { passageReader: false });
    const made = await contract(w);
    refusedWith(await act(w, holdTerms, terms(made, [whole(captured(w))])), "passages_unreadable");
    refusedWith(await act(w, holdClause, clause(made, page(captured(w), 0))), "passages_unreadable");
    const sub = await contract(w);
    const join = { subcontract: sub, contract: made, cites: whole(captured(w)) };
    refusedWith(await act(w, joinSubcontract, join), "passages_unreadable");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a document the caller may not see is unknown to them, in use or out of it": async (s) => {
    const w = await world(s);
    const [made, hidden] = [await contract(w), captured(w, true)];
    w.heldFor.set(hidden, "threat_found");
    const answer = await act(w, holdTerms, terms(made, [whole(hidden)]), w.ctx.bo);
    assert.deepEqual(answer, { ok: false, code: "passage_unknown" });
    refusedWith(await act(w, holdTerms, terms(made, [whole(hidden)])), "document_not_in_use");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "an amending document out of use holds no version, and a clause whose document is states no date; both still read":
    async (s) => {
      const w = await world(s);
      const [doc, amending] = [captured(w), captured(w)];
      const made = await held(w, [doc]);
      const period = {
        contract: made,
        start: day("2026-01-01", { version: 1, path: "1" }),
        end: null,
        longestExtension: null,
      };
      const set = value(await act(w, setPeriod, period)).written;
      w.heldFor.set(amending, "awaiting_a_scan");
      const amended = terms(made, [whole(doc)], { amendedBy: amending, follows: 1 });
      assert.deepEqual(await act(w, holdTerms, amended), {
        ok: false,
        code: "document_not_in_use",
        items: [amending],
        heldFor: "awaiting_a_scan",
      });
      w.heldFor.set(doc, "threat_found");
      assert.deepEqual(await act(w, setPeriod, period), {
        ok: false,
        code: "document_not_in_use",
        items: [doc],
        heldFor: "threat_found",
      });
      const read = value(await act(w, readContract, { contract: made }));
      assert.deepEqual(read.period, set);
      assert.deepEqual(value(periodOf(w.contracts, w.ctx.ann, made)), set);
      assert.equal(read.terms?.versions[0]?.clauses.length, 1);
      if (read.terms === null || set.start.stated !== true) assert.fail("the terms and the start are held");
      assert.equal(value(clauseAt(w.contracts, w.ctx.ann, set.start.cites)).contract, made);
    },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage the record cannot place is admitted and marked where it is held; one inside says nothing": async (s) => {
    const w = await world(s);
    const [told, untold] = [captured(w), captured(w)];
    w.inside.set(untold, null);
    const made = await contract(w);
    value(await act(w, holdTerms, terms(made, [whole(told), whole(untold)])));
    const requires = [{ quoted: page(told, 1) }, { quoted: page(untold, 1) }];
    const ref = value(await act(w, holdClause, clause(made, page(untold, 0), requires))).written;
    const mark = (passage: object) => ({ ...passage, ...UNCHECKED });
    const read = value(await act(w, readContract, { contract: made }));
    assert.deepEqual(read.terms?.versions[0]?.text, [whole(told), mark(whole(untold))]);
    assert.deepEqual(value(clauseAt(w.contracts, w.ctx.ann, ref)).clause, {
      path: "9",
      passage: mark(page(untold, 0)),
      requires: [{ quoted: page(told, 1) }, { quoted: mark(page(untold, 1)) }],
    });
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document put out of use while an act waits is not cited by it, whichever act it is": async (s) => {
    const w = await world(s);
    const [doc, good] = [captured(w), captured(w)];
    const all = await acts(w, doc, good);
    heldWhileJudged(w, doc);
    for (const [what, run] of Object.entries(all)) {
      w.heldFor.delete(doc);
      assert.deepEqual(
        await run(),
        { ok: false, code: "document_not_in_use", items: [doc], heldFor: "threat_found" },
        what,
      );
    }
  },
});
