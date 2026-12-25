// A passage newly cited, judged by the record: refused by every act and proposal where its document is not released for
// use, where it lies outside it, and where nothing can judge it; admitted where its place cannot be told, which every
// read of the fact then says; and what is already held answered whatever became of its document since.
import assert from "node:assert/strict";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { focusOf } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  declareNorm,
  holdPortion,
  inForce,
  judgeCited,
  type Norm,
  normOf,
  normsIn,
  proposeToNorms,
  readNorm,
  readProposal,
  recordAdoption,
  recordForce,
  recordImposition,
  recordKnownThrough,
  relationsOf,
  releaseNorm,
  roleKinds,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  entity,
  inUse,
  norm,
  OUTSIDE,
  on,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  released,
  requestId,
  revised,
  UNCHECKED,
  UNSTATED,
  value,
  versionOf,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

type Acted = Outcome<{ readonly placeUndetermined: unknown }, string, object>;

const reason = "The text says so.";

/** Every act of the core and its layers that takes a passage, by the passage it takes from the document answered, each
 *  ready to be done over norms held beforehand; every other passage it cites lies in a document of its own. */
async function acts(w: World): Promise<{ readonly doc: string; readonly acts: Record<string, () => Promise<Acted>> }> {
  const doc = captured(w);
  const own = captured(w);
  const cites = page(doc, 0);
  const board = await entity(w);
  const law = await norm(w, { issuer: { entity: board } }, doc);
  const other = await norm(w, { citation: "P.E.B.L. § 13" }, own);
  const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, own);
  const displacing = await norm(w, { kind: "policy", citation: "HSO 5/21" }, doc);
  const standard = await norm(w, { kind: "standard", citation: "MHS 101" }, own);
  for (const n of [law, policy, displacing, other]) await portion(w, n, "1");
  const kinds = roleKinds(w.norms);
  const wrote = async (done: Promise<unknown>): Promise<Acted> => {
    const out = (await done) as Outcome<{ readonly written: { readonly placeUndetermined: unknown } }, string>;
    return out.ok ? { ok: true, value: out.value.written } : out;
  };
  const declare = (over: Record<string, unknown>) =>
    wrote(act(w, declareNorm, declaration(whole(own), { citation: "Harbour notice 9", ...over })));
  const relate = (from: Norm, role: "refers_to" | "implements", passage: unknown, detail: unknown) =>
    writeRelation(role === "implements" ? w.layers.policies : w.layers.law, w.ctx.ann, {
      kind: kinds[role] as never,
      from: { norm: from.id, path: null },
      to: { norm: other.id, path: null },
      cites: passage as never,
      effective: null,
      detail: detail as JsonValue,
      reason,
      proposal: null,
    });
  return {
    doc,
    acts: {
      "a declaration's text": () => declare({ held: { state: "text", text: [cites] } }),
      "the passage that cites a norm": () => declare({ held: { state: "cited", citedBy: cites } }),
      "a place searched": () =>
        declare({ held: { state: "not_found", search: { places: [cites], request: null, answer: null } } }),
      "a period's bound": () => declare({ period: { start: on("2020-01-01", cites), end: UNSTATED } }),
      "a version's basis": () => declare({ basis: { enactment: cites } }),
      "a copy": () => declare({ copy: { declared: "official", saysOfItself: [cites], currentThrough: null } }),
      "a declaration's detail": () => declare({ kind: "policy", detail: { lone: cites } }),
      "a portion": () => wrote(act(w, holdPortion, { norm: law.id, path: "2", passage: cites, requires: [] })),
      "a force": () =>
        wrote(act(w, recordForce, { norm: law.id, path: "1", force: "requires", cites, detail: null, reason })),
      "a force's detail": () =>
        wrote(
          act(w, recordForce, {
            norm: policy.id,
            path: "1",
            force: "discretionary",
            cites: page(own, 0),
            detail: { lone: cites },
            reason,
          }),
        ),
      "a relation": () => relate(law, "refers_to", cites, null),
      "a relation's detail": () => relate(policy, "implements", page(own, 0), { list: [cites] }),
      "an override": () =>
        writeOverride(w.layers.policies, w.ctx.ann, {
          by: { norm: displacing.id, path: "1" as never },
          target: { norm: other.id, path: "1" as never },
          until: { revision: true },
          cites,
          reason,
        }),
      "an adoption": () =>
        wrote(
          act(w, recordAdoption, {
            norm: standard.id,
            body: null,
            act: { norm: law.id },
            cites,
            from: { date: "2025-01-01" },
            detail: null,
            reason,
          }),
        ),
      "an imposition": () =>
        wrote(
          act(w, recordImposition, { norm: standard.id, body: board, by: { norm: law.id, path: null }, cites, reason }),
        ),
      "a known-through record": () =>
        wrote(act(w, recordKnownThrough, { norm: other.id, through: "2026-01-01", source: cites, reason })),
    },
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
