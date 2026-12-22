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
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "every act and proposal that takes a passage is refused where its document is not in use, or the passage is not in it":
    async (s) => {
      const w = await world(s);
      const { doc, acts: each } = await acts(w);
      const before = await held(w);
      const refusedAll = async (code: string, why: object) => {
        const refusal = { ok: false, code, items: [doc], ...why };
        for (const [name, done] of Object.entries(each)) assert.deepEqual(await done(), refusal, name);
        assert.deepEqual(await act(w, proposeToNorms, proposed(doc), w.ctx.assistant), refusal, "a proposal");
      };
      inUse(w, doc, false);
      await refusedAll("document_not_in_use", { heldFor: "threat_found" });
      inUse(w, doc, true);
      w.passages.of = (document) => document !== doc;
      await refusedAll("passage_outside_document", { outside: OUTSIDE });
      assert.equal(await held(w), before, "nothing was written");
      w.passages.of = null;
      for (const [name, done] of Object.entries(each))
        assert.deepEqual(value(await done()).placeUndetermined, [], name);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "with no passage reader registered, no passage is newly cited": async (s) => {
    const w = await world(s, { passagesUnread: true });
    refusedWith(await act(w, declareNorm, declaration(whole(captured(w)))), "passages_unreadable");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "with no use reader registered, no captured document is newly cited": async (s) => {
    const w = await world(s, { usesUnread: true });
    refusedWith(await act(w, declareNorm, declaration(whole(captured(w)))), "document_not_in_use");
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage whose place cannot be told is admitted, and the act's answer says so": async (s) => {
    const w = await world(s);
    const { doc, acts: each } = await acts(w);
    w.passages.of = (document) => (document === doc ? null : true);
    for (const [name, done] of Object.entries(each))
      assert.deepEqual(value(await done()).placeUndetermined, [{ ...page(doc, 0), ...UNCHECKED }], name);
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "each read of a fact states the passages whose place was not told, but for those the viewer may not see": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    w.passages.holds = null;
    const n = await released(w, [whole(doc), whole(hidden)], {}, (r) => portion(w, r, "1"));
    const law = await norm(w, {}, doc);
    const force = { norm: n.id, path: "1", force: "mandatory", cites: whole(doc), detail: null, reason };
    await wrote(w, recordForce, force);
    const relation = value(
      await writeRelation(w.layers.policies, w.ctx.ann, {
        kind: roleKinds(w.norms).implements as never,
        from: { norm: n.id, path: null },
        to: { norm: law.id, path: null },
        cites: whole(doc),
        effective: null,
        detail: null,
        reason,
        proposal: null,
      }),
    );
    const proposal = value(await act(w, proposeToNorms, proposed(doc))).proposal;
    w.passages.holds = true;
    const read = value(await act(w, readNorm, { norm: n.id }));
    assert.deepEqual(
      read.norm.placeUndetermined,
      [
        { ...whole(doc), ...UNCHECKED },
        { ...whole(hidden), ...UNCHECKED },
      ],
      "as it was known when declared",
    );
    assert.deepEqual(read.portions[0]?.placeUndetermined, [{ ...whole(doc), ...UNCHECKED }]);
    assert.deepEqual([read.portions[0]?.by, read.portions[0]?.at], [w.ctx.ann.caller, read.norm.at]);
    assert.deepEqual(read.forces[0]?.placeUndetermined, [{ ...whole(doc), ...UNCHECKED }]);
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, n.id)).placeUndetermined, [{ ...whole(doc), ...UNCHECKED }]);
    const ask = { norm: n.id, set: "referential", side: "from", withdrawn: false, after: null, limit: 10 };
    assert.deepEqual(value(await act(w, relationsOf, ask)).items, [relation]);
    assert.deepEqual(relation.placeUndetermined, [{ ...whole(doc), ...UNCHECKED }]);
    assert.deepEqual(value(await act(w, readProposal, { proposal })).placeUndetermined, [
      { ...page(doc, 0), ...UNCHECKED },
    ]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a passage of a text kept inside the team is not named to a caller that is no member, its place told or not": async (
    s,
  ) => {
    const w = await world(s);
    w.passages.holds = null;
    const n = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } });
    assert.equal(n.placeUndetermined.length, 1);
    assert.deepEqual(value(await act(w, readNorm, { norm: n.id }, w.ctx.assistant)).norm.placeUndetermined, []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "what is already held is answered as before once its document is withdrawn from use": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, { period: { start: on("2020-01-01", page(doc, 0)), end: UNSTATED } }, doc);
    await portion(w, n, "1");
    const all = async () => ({
      read: value(await act(w, readNorm, { norm: n.id })),
      inForce: value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: "1" as never, date: "2019-01-01" })),
      held: await held(w),
    });
    const before = await all();
    inUse(w, doc, false);
    assert.deepEqual(await all(), before);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a use withdrawn while the record is asked of the passages is seen before the write": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    w.passages.of = () => {
      inUse(w, doc, false);
      return true;
    };
    refusedWith(await act(w, declareNorm, declaration(whole(doc))), "document_not_in_use");
    assert.equal(await held(w), 0);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document revised while the record is asked of another passage is judged again on the version cited": async (s) => {
    const w = await world(s);
    for (const [holds, answer] of [
      [false, "passage_outside_document"],
      [null, "undetermined"],
      [true, "held"],
    ] as const) {
      const [one, two] = [captured(w), captured(w)];
      let was: string | null = null;
      w.passages.of = (document) => {
        if (document === two && was === null) {
          was = versionOf(w, one);
          revised(w, one);
        }
        return document === one && was !== null ? holds : true;
      };
      const made = await act(w, declareNorm, declaration([page(one, 0), page(two, 0)]));
      assert.notEqual(versionOf(w, one), was, "the document was revised in the wait");
      if (holds === false) refusedWith(made, answer);
      else
        assert.deepEqual(
          value(made).written.placeUndetermined,
          holds === null ? [{ ...page(one, 0), ...UNCHECKED }] : [],
          answer,
        );
    }
    assert.equal(await held(w), 2);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "judgeCited judges again a passage whose document is revised while another is asked of": async (s) => {
    const w = await world(s);
    const [one, two] = [captured(w), captured(w)];
    let moved = false;
    w.passages.of = (document) => {
      if (document === two && !moved) {
        moved = true;
        revised(w, one);
      }
      return document !== one || !moved;
    };
    refusedWith(
      await judgeCited(w.layers.judgments, w.ctx.ann, [page(one, 0), page(two, 0)]),
      "passage_outside_document",
    );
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

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "judgeCited judges a layer's own passages as the core judges its": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const judge = (...documents: string[]) =>
      judgeCited(
        w.layers.judgments,
        w.ctx.bo,
        documents.map((one) => page(one, 0)),
      );
    assert.deepEqual(value(await judge(doc, doc)), []);
    refusedWith(await judge(doc, hidden), "passage_unknown");
    w.passages.holds = null;
    assert.deepEqual(value(await judge(doc, doc)), [{ ...page(doc, 0), ...UNCHECKED }]);
    w.passages.holds = false;
    const refusal = { ok: false, items: [doc] };
    assert.deepEqual(await judge(doc), { ...refusal, code: "passage_outside_document", outside: OUTSIDE });
    inUse(w, doc, false);
    assert.deepEqual(await judge(doc), { ...refusal, code: "document_not_in_use", heldFor: "threat_found" });
  },

  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
  "a layer's writes are refused for a member who is away: they act only in their own session": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const [policy, law] = [await norm(w, { kind: "policy", citation: "HSO 4/22" }, doc), await norm(w, {}, doc)];
    const ends = { from: { norm: policy.id, path: null }, to: { norm: law.id, path: null } };
    const relation = {
      ...ends,
      kind: (roleKinds(w.norms) as Record<string, string>).implements as never,
      cites: whole(doc) as never,
      effective: null,
      detail: null,
      reason: "It says so.",
      proposal: null,
    };
    const override = {
      by: { norm: policy.id, path: "1" },
      target: { norm: law.id, path: "1" },
      until: { revision: true },
      cites: whole(doc),
      reason: "It says so.",
    };
    refusedWith(await writeRelation(w.layers.policies, w.ctx.away, relation as never), "not_a_member");
    refusedWith(await writeOverride(w.layers.policies, w.ctx.away, override as never), "not_a_member");
    refusedWith(releaseNorm(w.layers.policies, w.ctx.away, { norm: policy.id, reason: "Published." }), "not_a_member");
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "a hold on a project covers a policy captured from its confidential material, released since or not, and no other norm":
    async (s) => {
      const w = await world(s);
      const belongs = (n: { readonly id: string }) => value(focusOf(w.start.record, n.id as Id<string>));
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const fenced = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
      assert.deepEqual(belongs(fenced), [PROJECT_A]);
      assert.deepEqual(belongs(await norm(w)), []);
      value(releaseNorm(w.layers.policies, w.ctx.ada, { norm: fenced.id, reason: "The order was published." }));
      assert.deepEqual(belongs(fenced), [PROJECT_A], "it was captured from that project's material all the same");
    },
});
