// A passage newly cited by an adoption, an imposition or a proposal, judged by the record: refused where its document is
// not released for use or it lies outside it; admitted where its place cannot be told, which every read then says. And a
// proposal taken up twice at once, or while its passages may not be cited.
import assert from "node:assert/strict";
import { normOf, normsIn } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  proposeToNorms,
  readProposal,
  recordAdoption,
  recordImposition,
  whomItBinds,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  inUse,
  norm,
  OUTSIDE,
  page,
  refusedWith,
  requestId,
  UNCHECKED,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "The text says so.";

/** Each act here that takes a passage, and a proposal, by what it takes it for: ready to be done over norms held
 *  beforehand, and citing the document answered. */
async function acts(w: World) {
  const doc = captured(w);
  const cites = page(doc, 0);
  const board = await entity(w);
  const law = await norm(w, { issuer: { entity: board } }, doc);
  const standard = await norm(w, { kind: "standard", citation: "MHS 101" });
  const adopting = { norm: standard.id, body: null, act: { norm: law.id }, cites, detail: null, reason };
  const imposing = {
    takes: { whole: true },
    norm: standard.id,
    body: board,
    by: { norm: law.id, path: null },
    cites,
    reason,
  };
  return {
    doc,
    standard,
    adopt: () => act(w, recordAdoption, { takes: { whole: true }, ...adopting, from: { date: "2025-01-01" } }),
    impose: () => act(w, recordImposition, imposing),
    propose: () => act(w, proposeToNorms, proposed(doc), w.ctx.assistant),
  };
}

const proposed = (doc: string) => ({
  request: requestId(1),
  proposal: {
    norm: {
      citation: "Harbour notice 7",
      kind: "ordinance",
      issuer: { name: "Port Ellery Selectboard" },
      text: [page(doc, 0)],
      why: "The report quotes it.",
      project: null,
    },
  },
});

const accepting = (proposal: string) => ({
  proposal,
  taken: { uptake: "as_proposed" },
  declaration: null,
  reason: "We hold them to it.",
});

/** How many norms Ann may see. */
const held = async (w: World): Promise<number> => {
  const all = { kind: null, instrument: null, path: null, citation: null, at: null, after: null, limit: 200 };
  return value(await act(w, normsIn, all)).items.length;
};

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "an adoption, an imposition and a proposal are refused where the document is not in use, or the passage is not in it":
    async (s) => {
      const w = await world(s);
      const { doc, standard, adopt, impose, propose } = await acts(w);
      const refusedAll = async (code: string, why: object) => {
        for (const done of [adopt, impose, propose])
          assert.deepEqual(await done(), { ok: false, code, items: [doc], ...why });
      };
      inUse(w, doc, false);
      await refusedAll("document_not_in_use", { heldFor: "threat_found" });
      inUse(w, doc, true);
      w.passages.of = (document) => document !== doc;
      await refusedAll("passage_outside_document", { outside: OUTSIDE });
      const whom = value(await act(w, whomItBinds, { norm: standard.id }));
      assert.deepEqual([whom.adoptions, whom.impositions], [[], []], "nothing was written");
    },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "each read states the passages whose place could not be told when an adoption, an imposition or a proposal cited them":
    async (s) => {
      const w = await world(s);
      const { doc, standard, adopt, impose, propose } = await acts(w);
      w.passages.of = (document) => (document === doc ? null : true);
      const undetermined = [{ ...page(doc, 0), ...UNCHECKED }];
      const adoption = value(await adopt()).written;
      const imposition = value(await impose()).written;
      const { proposal } = value(await propose());
      w.passages.of = null;
      assert.deepEqual([adoption.placeUndetermined, imposition.placeUndetermined], [undetermined, undetermined]);
      const whom = value(await act(w, whomItBinds, { norm: standard.id }));
      assert.deepEqual([whom.adoptions, whom.impositions], [[adoption], [imposition]]);
      assert.deepEqual(value(await act(w, readProposal, { proposal })).placeUndetermined, undetermined);
      const later = value(await adopt()).written;
      assert.deepEqual(later.placeUndetermined, []);
    },

  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  "of two members taking a proposal up at once, one makes the norm and the other is told it is adopted": async (s) => {
    const w = await world(s);
    const { proposal } = value(await act(w, proposeToNorms, proposed(captured(w)), w.ctx.assistant));
    const both = await Promise.all(
      [w.ctx.ann, w.ctx.bo].map((ctx) => act(w, acceptNormsProposal, accepting(proposal), ctx)),
    );
    assert.deepEqual(both.map((one) => (one.ok ? "made" : one.code)).sort(), ["made", "proposal_adopted"]);
    assert.equal(await held(w), 1);
  },

  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  "of two members taking up at once a proposal whose norm supersedes another, the second is told it is adopted": async (
    s,
  ) => {
    const w = await world(s);
    const old = await norm(w, { citation: "Harbour notice 6" });
    const { proposal } = value(await act(w, proposeToNorms, proposed(captured(w)), w.ctx.assistant));
    const taking = { ...accepting(proposal), declaration: { supersedes: old.id } };
    const both = await Promise.all([w.ctx.ann, w.ctx.bo].map((ctx) => act(w, acceptNormsProposal, taking, ctx)));
    assert.deepEqual(both.map((one) => (one.ok ? "made" : one.code)).sort(), ["made", "proposal_adopted"]);
    assert.equal(await held(w), 2);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a proposal is taken up only while its passages may be cited, and is judged anew": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    w.passages.holds = null;
    const { proposal } = value(await act(w, proposeToNorms, proposed(doc), w.ctx.assistant));
    inUse(w, doc, false);
    refusedWith(await act(w, acceptNormsProposal, accepting(proposal)), "document_not_in_use");
    assert.equal(value(await act(w, readProposal, { proposal })).adoptedAs, null);
    inUse(w, doc, true);
    w.passages.holds = true;
    const { made } = await wrote(w, acceptNormsProposal, accepting(proposal));
    assert.deepEqual(value(normOf(w.norms, w.ctx.ann, made as never)).placeUndetermined, []);
  },
});
