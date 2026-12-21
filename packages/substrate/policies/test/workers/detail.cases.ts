// A policy's own detail as its validator judges it and the core holds it: the family read from the citation, the
// source of its force, its owner and its target. An op's refusal carries no detail, so each of policies' own codes is
// shown through `judgeDetail`, and the op's `detail_refused` beside it.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { type DeclarationJudged, declareNorm, normOf } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { judgeDetail, policyDetail, readPolicy } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  fields,
  norm,
  PROJECT_A,
  page,
  policy,
  policyDeclaration,
  refusedWith,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

/** Judges a policy's declaration as the core would, its text the passages given. */
function judge(
  w: World,
  detail: JsonValue,
  text: readonly CitedPassage[],
  over: Partial<DeclarationJudged> = {},
  ctx: CallContext = w.ctx.ann,
) {
  return judgeDetail(w.policies, ctx, {
    kind: "policy",
    citation: "HSO 4/21",
    held: "text",
    text,
    citedBy: null,
    issuer: { name: "Harbour Master" },
    detail,
    ...over,
  });
}

const HSO_4_21 = { series: "hso", issuer: "harbour-master", number: "hso-4-21" };

/** A good target over the document's pages. */
const target = (doc: string, over: Record<string, unknown> = {}) => ({
  metric: { words: "response time", cites: page(doc, 0) },
  threshold: {
    comparator: "at_most",
    figure: { value: "48", sign: "+", precision: "exact", unit: "hours" },
    cites: page(doc, 1),
  },
  period: { words: "each calendar year", cites: page(doc, 2) },
  definition: { stated: false },
  ...over,
});

export const Cases = casesObject({
  // canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
  "a policy's family is read from its citation's series, with no detail given": async (s) => {
    const w = await world(s);
    const n = await policy(w);
    assert.deepEqual(n.detail, { family: HSO_4_21, forceSource: null, owner: null, target: null });
    const board = await policy(w, { citation: "Board Rule A12", issuer: { name: "Marlow Schools Board" } });
    assert.deepEqual((board.detail as { family: unknown }).family, {
      series: "rule",
      issuer: "marlow-schools",
      number: "a12",
    });
  },

  // canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
  "a declared family is held only where the citation reads as it, its case and separators as the key writes them":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const given = await policy(
        w,
        { detail: fields({ family: { series: "HSO", issuer: "Harbour-Master", number: "HSO-4/21" } }) },
        doc,
      );
      assert.deepEqual((given.detail as { family: unknown }).family, HSO_4_21);
      for (const family of [
        { series: "hso", issuer: "harbour-master", number: "hso-9-99" },
        { series: "rule", issuer: "harbour-master", number: "hso-4-21" },
      ]) {
        refusedWith(
          await act(w, declareNorm, policyDeclaration(whole(doc), { detail: fields({ family }) })),
          "detail_refused",
        );
        refusedWith(judge(w, fields({ family }), [whole(doc)]), "family_mismatched");
      }
      refusedWith(
        judge(w, fields({ family: HSO_4_21 }), [whole(doc)], { citation: "Harbour memo of 3 May" }),
        "family_mismatched",
      );
      const none = await policy(w, { citation: "Harbour memo of 3 May" }, doc);
      assert.equal((none.detail as { family: unknown }).family, null);
      refusedWith(judge(w, fields({ family: { series: "hso" } }), [whole(doc)]), "detail_malformed");
    },

  "a detail of another shape is refused detail_malformed": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    for (const detail of [
      "policy",
      [],
      fields({ extra: 1 }),
      fields({ owner: { name: " " } }),
      fields({ owner: "Ann" }),
      {},
      { family: null, forceSource: null, owner: null },
    ])
      refusedWith(judge(w, detail as JsonValue, [whole(doc)]), "detail_malformed", JSON.stringify(detail));
    refusedWith(
      await act(w, declareNorm, policyDeclaration(whole(doc), { detail: fields({ extra: 1 }) })),
      "detail_refused",
    );
    refusedWith(await act(w, declareNorm, policyDeclaration(whole(doc), { detail: {} })), "detail_refused", "{}");
    refusedWith(judge(w, null, [whole(doc)], { kind: "ordinance" }), "not_a_policy");
  },

  // canon:06pbe4 — Where a policy's force comes from is recorded and cited
  // canon:n9nhe6 — A contract is not a norm; it is held in its own dimension
  "the source of a policy's force is one of five, cited in its own text, a contract named by its entity": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const other = captured(w);
    const contract = await entity(w, "contract", "Port Ellery Contract No. 2024-117");
    const body = await entity(w, "body", "Port Ellery Selectboard");
    const order = await policy(
      w,
      { detail: fields({ forceSource: { source: "court_order", cites: page(doc, 1) } }) },
      doc,
    );
    assert.deepEqual((order.detail as { forceSource: unknown }).forceSource, {
      source: "court_order",
      cites: page(doc, 1),
    });
    const under = await policy(
      w,
      { detail: fields({ forceSource: { source: "contract", contract, cites: page(doc, 1) } }) },
      doc,
    );
    assert.deepEqual((under.detail as { forceSource: unknown }).forceSource, {
      source: "contract",
      contract,
      cites: page(doc, 1),
    });
    for (const forceSource of [
      { source: "edict", cites: page(doc, 1) },
      { source: "resolution" },
      { source: "resolution", cites: page(other, 0) },
      { source: "contract", cites: page(doc, 1) },
      { source: "contract", contract: body, cites: page(doc, 1) },
      { source: "contract", contract: "ENT-2026-9999", cites: page(doc, 1) },
      { source: "delegation", contract, cites: page(doc, 1) },
    ])
      refusedWith(
        judge(w, fields({ forceSource }), [whole(doc)]),
        "force_source_malformed",
        JSON.stringify(forceSource),
      );
    refusedWith(
      await act(
        w,
        declareNorm,
        policyDeclaration(whole(doc), { detail: fields({ forceSource: { source: "edict" } }) }),
      ),
      "detail_refused",
    );
  },

  // canon:2kvt3h — A policy is always shown with its owner
  "a policy is read with its owner: the detail's owner, else its issuer": async (s) => {
    const w = await world(s);
    const master = await entity(w, "office", "Harbour Master");
    const issued = await policy(w);
    assert.deepEqual(value(await act(w, readPolicy, { policy: issued.id })).owner, { name: "Harbour Master" });
    const owned = await policy(w, { detail: fields({ owner: { entity: master } }) });
    const read = value(await act(w, readPolicy, { policy: owned.id }));
    assert.deepEqual([read.owner, read.detail.owner], [{ entity: master }, { entity: master }]);
    const named = await policy(w, { detail: fields({ owner: { name: " Port Authority " } }) });
    assert.deepEqual(value(await act(w, readPolicy, { policy: named.id })).owner, { name: "Port Authority" });
    refusedWith(judge(w, fields({ owner: { entity: "ENT-2026-9999" } }), [whole(captured(w))]), "owner_unknown");
  },

  // canon:vnbvjn — A body's own measurable target is a policy, a commitment, carrying its metric, threshold and period
  // canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
  // canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
  "a target carries its metric, threshold, period and definition or none, each cited in the text": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = await policy(w, { kind: "commitment", detail: fields({ target: target(doc) }) }, doc);
    assert.deepEqual((held.detail as { target: unknown }).target, target(doc));
    const defined = target(doc, { definition: { cites: page(doc, 3) } });
    const withDefinition = await policy(w, { detail: fields({ target: defined }) }, doc);
    assert.deepEqual((withDefinition.detail as { target: unknown }).target, defined);
    const range = target(doc, {
      threshold: {
        comparator: "within",
        figure: { low: "40", high: "50", sign: "+", precision: "range" },
        cites: page(doc, 1),
      },
    });
    assert.equal(
      (await act(w, declareNorm, policyDeclaration(whole(doc), { detail: fields({ target: range }) }))).ok,
      true,
    );
  },

  "a target is refused target_malformed on each of its grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const other = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const good = target(doc);
    const threshold = good.threshold;
    for (const [label, bad] of [
      ["metric uncited", target(doc, { metric: { words: "response time" } })],
      ["metric outside the text", target(doc, { metric: { words: "x", cites: page(other, 0) } })],
      ["metric blank", target(doc, { metric: { words: " ", cites: page(doc, 0) } })],
      ["comparator", target(doc, { threshold: { ...threshold, comparator: "about" } })],
      [
        "figure",
        target(doc, { threshold: { ...threshold, figure: { value: "forty", sign: "+", precision: "exact" } } }),
      ],
      ["figure text", target(doc, { threshold: { ...threshold, figure: "48" } })],
      [
        "range for at most",
        target(doc, { threshold: { ...threshold, figure: { low: "40", high: "50", sign: "+", precision: "range" } } }),
      ],
      ["single figure within", target(doc, { threshold: { ...threshold, comparator: "within" } })],
      ["threshold uncited", target(doc, { threshold: { ...threshold, cites: page(other, 0) } })],
      ["period", target(doc, { period: "2025" })],
      ["definition", target(doc, { definition: null })],
      ["definition stated", target(doc, { definition: { stated: true } })],
      ["definition outside the text", target(doc, { definition: { cites: whole(other) } })],
      ["extra", { ...good, extra: 1 }],
    ] as const)
      refusedWith(judge(w, fields({ target: bad as JsonValue }), [whole(doc)]), "target_malformed", label);
    refusedWith(
      judge(w, fields({ target: target(doc, { definition: { cites: whole(hidden) } }) }), [whole(doc)], {}, w.ctx.bo),
      "target_malformed",
      "a definition the caller may not see",
    );
    refusedWith(
      await act(w, declareNorm, policyDeclaration(whole(doc), { detail: fields({ target: { ...good, extra: 1 } }) })),
      "detail_refused",
    );
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a team-wide policy's target cannot define its metric by a hidden project's passage, which no one could then read":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const defined = target(doc, { definition: { cites: whole(hidden) } });
      refusedWith(judge(w, fields({ target: defined }), [whole(doc)]), "target_malformed");
      refusedWith(
        await act(w, declareNorm, policyDeclaration(whole(doc), { detail: fields({ target: defined }) })),
        "detail_refused",
      );
      const restricted = await policy(
        w,
        {
          restrictedTo: [PROJECT_A],
          detail: fields({ target: target(hidden, { definition: { cites: page(hidden, 3) } }) }),
        },
        hidden,
      );
      refusedWith(await act(w, readPolicy, { policy: restricted.id }, w.ctx.bo), "norm_unknown");
      assert.deepEqual(value(await act(w, readPolicy, { policy: restricted.id })).detail.target?.definition, {
        cites: page(hidden, 3),
      });
    },

  "policyDetail answers a policy's detail, null for another kind, and norm_unknown for one unseen": async (s) => {
    const w = await world(s);
    const p = await policy(w);
    assert.deepEqual(value(policyDetail(w.policies, w.ctx.ann, p.id)), p.detail);
    const law = await norm(w);
    assert.equal(value(policyDetail(w.policies, w.ctx.ann, law.id)), null);
    const hidden = await policy(w, { restrictedTo: [PROJECT_A] }, captured(w, { restrictedTo: [PROJECT_A] }));
    refusedWith(policyDetail(w.policies, w.ctx.bo, hidden.id), "norm_unknown");
    assert.deepEqual(
      value(normOf(w.norms, w.ctx.ann, hidden.id)).detail,
      value(policyDetail(w.policies, w.ctx.ann, hidden.id)),
    );
  },
});
