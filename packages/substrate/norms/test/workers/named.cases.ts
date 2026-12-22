// The passages a layer's detail names: held to the caller's sight and to the norm's restriction when a declaration or
// a force is written, and withheld from every read whose caller may not see them; and what a norm's and a force's
// validator are shown of a norm held cited and of the provision.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  declareNorm,
  holdPortion,
  normOf,
  normsIn,
  normsOfKinds,
  proposeToNorms,
  readNorm,
  recordAdoption,
  recordForce,
  roleKinds,
  versionsOf,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  entity,
  norm,
  PROJECT_A,
  page,
  refusedWith,
  released,
  requestId,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A force's arguments on the provision at `1`, citing the passage given, with the detail given. */
const forceArgs = (id: string, cites: unknown, detail: unknown) => ({
  norm: id,
  path: "1",
  force: "discretionary",
  cites,
  detail,
  reason: "The order leaves it to the harbour master.",
});

/** A team-wide policy Ann declares on a fresh document, with a portion at `1` over its whole text. */
async function policy(w: World) {
  const doc = captured(w);
  const n = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
  await wrote(w, holdPortion, { norm: n.id, path: "1", passage: whole(doc), requires: [] });
  return { n, doc };
}

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a passage a detail names that the caller may not see is refused, in a declaration and in a force": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const args = declaration(whole(doc), { kind: "policy", citation: "HSO 4/21" });
    refusedWith(await act(w, declareNorm, { ...args, detail: { lone: whole(hidden) } }, w.ctx.bo), "passage_unknown");
    refusedWith(
      await act(w, declareNorm, { ...args, detail: { list: [whole(doc), whole(hidden)] } }, w.ctx.bo),
      "passage_unknown",
    );
    const { n, doc: text } = await policy(w);
    refusedWith(
      await act(w, recordForce, forceArgs(n.id, whole(text), { list: [whole(hidden)] }), w.ctx.bo),
      "passage_unknown",
    );
    const force = await wrote(w, recordForce, forceArgs(n.id, whole(text), { list: [whole(text)] }), w.ctx.bo);
    assert.deepEqual(force.detail, { list: [whole(text)] });
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a detail naming a hidden project's passage is refused on a team-wide norm, and taken on one restricted to the project":
    async (s) => {
      const w = await world(s);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const doc = captured(w);
      const args = declaration(whole(doc), { kind: "policy", citation: "HSO 4/21", detail: { lone: whole(hidden) } });
      refusedWith(await act(w, declareNorm, args), "restriction_refused");
      const restricted = await wrote(w, declareNorm, { ...args, restrictedTo: [PROJECT_A] });
      assert.deepEqual(restricted.detail, { lone: whole(hidden) });
      const { n, doc: text } = await policy(w);
      refusedWith(
        await act(w, recordForce, forceArgs(n.id, whole(text), { lone: whole(hidden) })),
        "restriction_refused",
      );
      await wrote(w, holdPortion, { norm: restricted.id, path: "1", passage: whole(doc), requires: [] });
      const force = await wrote(w, recordForce, forceArgs(restricted.id, whole(doc), { lone: whole(hidden) }));
      assert.deepEqual(force.detail, { lone: whole(hidden) });
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "every read answers a detail with each part naming a passage the caller may not see withheld": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const detail = { lone: whole(hidden), list: [whole(doc), whole(hidden)], words: "kept" };
    const withheld = { lone: null, list: [whole(doc)], words: "kept" };
    const forceDetail = { lone: whole(doc), list: [whole(hidden), whole(doc)] };
    const n = await released(w, whole(doc), { detail }, async (made) => {
      await wrote(w, holdPortion, { norm: made.id, path: "1", passage: whole(doc), requires: [] });
      await wrote(w, recordForce, forceArgs(made.id, whole(doc), forceDetail));
    });
    const read = value(await act(w, readNorm, { norm: n.id }, w.ctx.bo));
    assert.deepEqual(read.norm.detail, withheld, "readNorm");
    assert.deepEqual(
      read.forces.map((one) => one.detail),
      [{ lone: whole(doc), list: [whole(doc)] }],
      "a force's detail",
    );
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, n.id)).detail, withheld, "normOf");
    const listed = value(normsOfKinds(w.norms, w.ctx.bo, { kinds: ["policy"], after: null, limit: 10 }));
    assert.deepEqual(
      listed.items.map((one) => one.detail),
      [withheld],
      "normsOfKinds",
    );
    const page = value(
      await act(
        w,
        normsIn,
        { kind: "policy", instrument: null, path: null, citation: null, at: null, after: null, limit: 10 },
        w.ctx.bo,
      ),
    );
    assert.deepEqual(
      page.items.map((one) => one.detail),
      [withheld],
      "normsIn",
    );
    if (!("key" in n.instrument)) assert.fail("the policy's instrument key composes");
    const versions = value(await act(w, versionsOf, { instrument: n.instrument.key }, w.ctx.bo));
    assert.deepEqual(
      versions.map((one) => one.detail),
      [withheld],
      "versionsOf",
    );
    const whole_ = value(await act(w, readNorm, { norm: n.id }));
    assert.deepEqual(whole_.norm.detail, detail, "Ann sees every passage");
    assert.deepEqual(
      whole_.forces.map((one) => one.detail),
      [forceDetail],
    );
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a detail's passage within a text kept inside the team is withheld from a caller that is not a member": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const detail = { access: "reading_room", lone: page(doc, 1), list: [whole(captured(w))] };
    const n = await wrote(
      w,
      declareNorm,
      declaration([page(doc, 0), page(doc, 1)], { kind: "standard", citation: "NFPA 1 (2021)", detail }),
    );
    assert.deepEqual(value(normOf(w.norms, w.ctx.ann, n.id)).detail, detail);
    assert.deepEqual(value(normOf(w.norms, w.ctx.assistant, n.id)).detail, { ...detail, lone: null });
  },

  // canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
  "a norm's validator is shown the passage that cites a norm held cited, and null for a text held": async (s) => {
    const w = await world(s);
    const citing = page(captured(w), 3);
    const cited = await wrote(
      w,
      declareNorm,
      declaration([], {
        kind: "policy",
        citation: "HSO 4/21",
        held: { state: "cited", citedBy: citing },
        detail: { echo: true },
      }),
    );
    assert.deepEqual(cited.detail, { citedBy: citing });
    const held = await norm(w, { kind: "policy", citation: "HSO 4/22", detail: { echo: true } });
    assert.deepEqual(held.detail, { citedBy: null });
  },

  // canon:efsctg — Force, of a provision
  "a force's validator is shown the provision's own passage": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await wrote(
      w,
      declareNorm,
      declaration([page(doc, 0), page(doc, 1)], { kind: "policy", citation: "HSO 4/21" }),
    );
    await wrote(w, holdPortion, { norm: n.id, path: "2", passage: page(doc, 1), requires: [] });
    const force = await wrote(w, recordForce, { ...forceArgs(n.id, page(doc, 1), { echo: true }), path: "2" });
    assert.deepEqual(force.detail, { provision: page(doc, 1) });
  },
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the norm's bundle holds no detail, so the record answers none of the passages the core withholds": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const n = await released(w, whole(doc), { detail: { lone: whole(hidden) } });
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, n.id)).detail, { lone: null });
    const held = value(readFile(w.start.record, w.ctx.bo, n.id as Id<string>, "norm.json")).text;
    const body = JSON.parse(held) as Record<string, unknown>;
    assert.equal(held.includes(hidden), false, "the hidden document is named nowhere in the bundle");
    assert.equal("detail" in body, false);
    assert.equal("detailNames" in body, false);
    assert.deepEqual(value(normOf(w.norms, w.ctx.ann, n.id)).detail, { lone: whole(hidden) }, "the row still holds it");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a relation's and an adoption's validator are shown each norm's detail as the caller may read it": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const n = await released(w, whole(doc), { detail: { lone: whole(hidden), words: "kept" } });
    const law = await norm(w, { kind: "ordinance", citation: "P.E.B.L. § 12" });
    const kinds = roleKinds(w.norms) as Record<string, string>;
    const relation = async (ctx = w.ctx.bo) =>
      value(
        await writeRelation(w.layers.policies, ctx, {
          kind: kinds.implements as never,
          from: { norm: n.id, path: null },
          to: { norm: law.id, path: null },
          cites: whole(doc) as never,
          effective: null,
          detail: { echo: true },
          reason: "The policy says it carries out the ordinance.",
          proposal: null,
        }),
      );
    assert.deepEqual((await relation()).detail, { from: { lone: null, words: "kept" }, to: law.detail });
    const board = await entity(w);
    const actDoc = captured(w);
    const resolution = await norm(w, { issuer: { entity: board }, citation: "Res. 7" }, actDoc);
    const adoption = (ctx = w.ctx.bo) =>
      wrote(
        w,
        recordAdoption,
        {
          norm: n.id,
          body: null,
          act: { norm: resolution.id },
          cites: whole(actDoc),
          from: { date: "2025-01-01" },
          detail: { echo: true },
          reason: "The board adopted it by resolution.",
        },
        ctx,
      );
    assert.deepEqual((await adoption()).detail, { adopted: { lone: null, words: "kept" } });
    assert.deepEqual((await adoption(w.ctx.ann)).detail, { adopted: { lone: whole(hidden), words: "kept" } });
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a proposed norm or force taken up with a detail naming an unseen or a hidden project's passage is refused": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const why = "The minutes cite it.";
    const taken = (proposal: string, detail: unknown, ctx = w.ctx.ann) =>
      act(
        w,
        acceptNormsProposal,
        {
          proposal,
          taken: { uptake: "as_proposed" },
          declaration: { detail },
          reason: "We hold them to it.",
        },
        ctx,
      );
    const adopted = value(
      await act(
        w,
        proposeToNorms,
        {
          request: requestId(1),
          proposal: {
            norm: {
              citation: "HSO 4/21",
              kind: "policy",
              issuer: { name: "Harbour Master" },
              text: [whole(doc)],
              why,
              project: null,
            },
          },
        },
        w.ctx.assistant,
      ),
    ).proposal;
    refusedWith(await taken(adopted, { lone: whole(hidden) }, w.ctx.bo), "passage_unknown");
    refusedWith(await taken(adopted, { lone: whole(hidden) }), "restriction_refused");
    const { n, doc: text } = await policy(w);
    const forced = value(
      await act(
        w,
        proposeToNorms,
        {
          request: requestId(2),
          proposal: { force: { norm: n.id, path: "1", force: "discretionary", cites: whole(text), why } },
        },
        w.ctx.assistant,
      ),
    ).proposal;
    refusedWith(await taken(forced, { list: [whole(hidden)] }, w.ctx.bo), "passage_unknown");
    refusedWith(await taken(forced, { list: [whole(hidden)] }), "restriction_refused");
    value(await taken(forced, { list: [whole(text)] }));
    assert.deepEqual(value(await act(w, readNorm, { norm: n.id })).forces[0]?.detail, { list: [whole(text)] });
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a part a layer names that its detail does not hold, or a passage that is not one, is the layer's defect and throws":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const declare = (parts: unknown) =>
        act(
          w,
          declareNorm,
          declaration(whole(doc), { kind: "policy", citation: "HSO 4/21", detail: { parts, list: [1] } }),
        );
      const bad: readonly unknown[] = [
        [{ at: [], rests: [whole(doc)] }],
        [{ at: ["nowhere"], rests: [whole(doc)] }],
        [{ at: ["list", 3], rests: [whole(doc)] }],
        [{ at: ["list", -1], rests: [whole(doc)] }],
        [{ at: ["list", 0.5], rests: [whole(doc)] }],
        [{ at: ["list", 0], rests: ["not a passage"] }],
        [{ at: ["list", 0], rests: whole(doc) }],
      ];
      for (const parts of bad) await assert.rejects(async () => declare(parts), TypeError, JSON.stringify(parts));
      value(await declare([{ at: ["list", 0], rests: [whole(doc)] }]));
    },
});
