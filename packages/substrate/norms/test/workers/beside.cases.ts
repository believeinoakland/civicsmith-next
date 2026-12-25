// What the core promises the package that says whom a norm binds: a proposal taken up in one commit with the caller's
// own mark, or not at all; an act that cites, run as the core's own; a layer's judgment of the details of a relation
// proposed and of an adoption; and a search told of what stands beside norms.
import assert from "node:assert/strict";
import { countIn, findIn, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actCiting,
  type BesideHold,
  type BesideNorms,
  forcesOf,
  judgeAdoptionDetail,
  kindHeld,
  NORMS_PACKAGE,
  type NormTaking,
  normOf,
  normsChangedAfter,
  type ProposalId,
  recordKnownThrough,
  registerBesideNorms,
  relationsAt,
  relationToPropose,
  roleKinds,
  takeUpInNorms,
} from "../../contract.ts";
import {
  captured,
  declaration,
  entity,
  inUse,
  norm,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  released,
  revised,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const PROPOSAL = `proposal-${"0".repeat(32)}` as ProposalId;
const reason = "We hold them to it.";

/** The world with the slot filled, and the hold it answers. */
async function besideWorld(s: DurableObjectState, beside: Partial<BesideNorms> = {}) {
  const w = await world(s);
  const none: BesideNorms = { bodiesOf: () => [], recordedOf: () => [], proposalSeen: () => true };
  return { w, hold: value(registerBesideNorms(w.norms, { ...none, ...beside })) };
}

const take = (
  w: World,
  hold: BesideHold,
  makes: NormTaking<string>["makes"],
  over: Partial<NormTaking<"decided">> = {},
  ctx = w.ctx.ann,
) =>
  takeUpInNorms<"decided">(hold, ctx, {
    proposal: PROPOSAL,
    makes,
    open: () => null,
    mark: () => ({ ok: true, value: true }),
    ...over,
  });

/** What makes a norm, a force and a relation, over norms held beforehand. */
async function proposed(w: World, doc: string) {
  const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
  const law = await norm(w, { kind: "ordinance", citation: "P.E.B.L. § 12" });
  await portion(w, policy, "1");
  const relation = {
    kind: roleKinds(w.norms).implements as never,
    from: { norm: policy.id, path: null },
    to: { norm: law.id, path: null },
    cites: whole(doc),
    effective: null,
    detail: null,
    reason,
  };
  return {
    norm: { norm: declaration(whole(doc), { citation: "Harbour notice 7", reason }) },
    force: { force: { norm: policy.id, path: "1", force: "mandatory", cites: whole(doc), detail: null, reason } },
    relation: { relation },
  };
}

export const Cases = casesObject({
  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  // canon:fxd85v — Another package's handle may join a transaction open in the same scope
  "a norm, a force and a relation are taken up with the mark, and not at all where the mark refuses or throws": async (
    s,
  ) => {
    const { w, hold } = await besideWorld(s);
    const each = Object.entries(await proposed(w, captured(w)));
    const before = normsChangedAfter(w.norms, null, 500).next;
    const since = () => normsChangedAfter(w.norms, before, 500).changes;
    const refuses = { mark: () => ({ ok: false, code: "decided" }) as const };
    const throws = {
      mark: () => {
        throw new RangeError("the mark's defect");
      },
    };
    for (const [name, makes] of each) {
      assert.deepEqual(await take(w, hold, makes, refuses), { ok: false, code: "decided" }, name);
      await assert.rejects(take(w, hold, makes, throws), RangeError, name);
      refusedWith(await take(w, hold, makes, {}, w.ctx.assistant), "not_a_member", name);
    }
    assert.deepEqual(since(), [], "nothing stands");
    for (const [name, makes] of each) {
      const marked: string[] = [];
      const { made } = value(
        await take(w, hold, makes, {
          mark: (_tx, id) => {
            marked.push(id);
            return { ok: true, value: true };
          },
        }),
      );
      assert.deepEqual(marked, [made], name);
    }
    assert.equal(since().length, 3);
  },

  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  "a proposal decided while its passages are asked of is refused as decided, before anything else is judged": async (
    s,
  ) => {
    const { w, hold } = await besideWorld(s);
    const doc = captured(w);
    const makes = await proposed(w, doc);
    let decided = false;
    w.passages.of = () => {
      decided = true;
      inUse(w, doc, false);
      return true;
    };
    refusedWith(await take(w, hold, makes.norm, { open: () => (decided ? "decided" : null) }), "decided");
    w.passages.of = null;
    refusedWith(await take(w, hold, { norm: null }, { open: () => "decided" }), "decided");
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a refusal of what is taken up names the document and why, and tells a layer's own code as that layer's": async (
    s,
  ) => {
    const { w, hold } = await besideWorld(s);
    const doc = captured(w);
    const makes = await proposed(w, doc);
    inUse(w, doc, false);
    for (const [name, one] of Object.entries(makes))
      assert.deepEqual(
        await take(w, hold, one),
        { ok: false, code: "document_not_in_use", items: [doc], heldFor: "threat_found" },
        name,
      );
    const standard = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
    const kind = roleKinds(w.norms).incorporates as never;
    const to = { norm: standard.id, path: null };
    assert.deepEqual(await take(w, hold, { relation: { ...makes.relation.relation, kind, to } }), {
      ok: false,
      code: "detail_refused",
      facts: [{ name: "reason", code: "edition_missing", owner: "@civicsmith/substrate-standards" }],
    });
  },

  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm, a force and a relation keep the proposal they were taken up from, withheld from whoever may not see it, with the norm's file":
    async (s) => {
      const open = `proposal-${"1".repeat(32)}` as ProposalId;
      const { w, hold } = await besideWorld(s, {
        proposalSeen: (ctx, id) => id === open || (ctx.sight.projects as readonly string[]).includes(PROJECT_A),
      });
      const makes = await proposed(w, captured(w));
      const { made } = value(await take(w, hold, makes.norm));
      value(await take(w, hold, makes.force));
      value(await take(w, hold, makes.relation));
      const policy = makes.force.force.norm;
      const named = (ctx = w.ctx.ann) => [
        value(normOf(w.norms, ctx, made as never)).proposal,
        value(forcesOf(w.norms, ctx, policy))[0]?.proposal,
        value(relationsAt(w.norms, ctx, policy, "referential"))[0]?.proposal,
      ];
      assert.deepEqual(named(), [PROPOSAL, PROPOSAL, PROPOSAL]);
      assert.deepEqual(named(w.ctx.bo), [null, null, null]);
      const file = (ctx = w.ctx.ann) => readFile(w.intake.hold, ctx, made as Id<string>, "norm.json");
      assert.ok(value(file()));
      refusedWith(file(w.ctx.bo), "file_withheld");
      const seen = value(await take(w, hold, makes.norm, { proposal: open }));
      assert.equal(value(normOf(w.norms, w.ctx.bo, seen.made as never)).proposal, open);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "an act of another package's that cites is judged again after each wait, and written once every passage stands":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      let judged = 0;
      const acting = (code: "changed" | null = null) =>
        actCiting<unknown, "changed">(w.norms, w.ctx.ann, () => {
          judged += 1;
          if (judged > 1 && code !== null) return { ok: false, code };
          return { ok: true, value: { cites: [page(doc, 0)], write: (value) => ({ ok: true, value }) } };
        });
      w.passages.of = () => {
        if (judged === 1) revised(w, doc);
        return null;
      };
      assert.deepEqual(value(await acting()), [{ ...page(doc, 0), ...UNCHECKED }]);
      judged = 0;
      refusedWith(await acting("changed"), "changed");
      inUse(w, doc, false);
      assert.deepEqual(await acting(), {
        ok: false,
        code: "document_not_in_use",
        items: [doc],
        heldFor: "threat_found",
      });
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const unseen = { cites: [whole(hidden)], write: () => ({ ok: true, value: null }) as const };
      await assert.rejects(
        actCiting(w.norms, w.ctx.bo, () => ({ ok: true, value: unseen })),
        TypeError,
      );
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a relation to be proposed answers the parts its detail names, or why it cannot be proposed": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const { relation } = (await proposed(w, doc)).relation;
    const ask = (over: object = {}, ctx = w.ctx.ann) => relationToPropose(w.norms, ctx, { ...relation, ...over });
    assert.deepEqual(value(ask()), []);
    const detail = { lone: whole(hidden) } as never;
    assert.deepEqual(value(ask({ detail })), [{ at: ["lone"], rests: [whole(hidden)] }]);
    refusedWith(ask({ detail }, w.ctx.bo), "passage_unknown");
    refusedWith(ask({ cites: whole(hidden) }, w.ctx.bo), "passage_unknown");
    refusedWith(ask({ kind: "law_governs" }), "relation_kind_unregistered");
    refusedWith(ask({ to: { norm: "STD-2026-9999", path: null } }), "norm_unknown");
    refusedWith(ask({ kind: roleKinds(w.norms).incorporates }), "detail_refused");
    refusedWith(ask({ kind: "court_interprets", detail: { any: 1 } }), "detail_not_taken");
  },

  "a kind answers how it reads unbound and whether it imposes, and an adoption's detail is judged by its layer": async (
    s,
  ) => {
    const w = await world(s);
    assert.deepEqual(kindHeld(w.norms, "ordinance"), { unbound: "undetermined", imposes: true });
    assert.deepEqual(kindHeld(w.norms, "policy"), { unbound: "benchmark", imposes: false });
    assert.equal(kindHeld(w.norms, "contract"), null);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await released(w, whole(captured(w)), { detail: { lone: whole(hidden), words: "kept" } });
    const law = await norm(w);
    const act = { norm: law.id, kind: law.kind };
    const detail = { echo: true };
    const judge = (id: string, given: { readonly echo: boolean } | null) =>
      judgeAdoptionDetail(w.norms, w.ctx.bo, { norm: id as never, act, detail: given });
    assert.deepEqual(value(judge(n.id, detail)), { adopted: { lone: null, words: "kept" } });
    refusedWith(judge(law.id, detail), "detail_not_taken");
    assert.equal(value(judge(law.id, null)), null);
    refusedWith(judge("STD-2026-9999", null), "norm_unknown");
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "a search is told of the bodies beside a norm, and of who recorded a passage there, in the order of the instants":
    async (s) => {
      const bodies = new Map<string, readonly string[]>();
      let recorded: ReturnType<BesideNorms["recordedOf"]> = [];
      const { w } = await besideWorld(s, {
        bodiesOf: (_ctx, id) => (bodies.get(id) ?? []) as never,
        recordedOf: () => recorded,
      });
      const [board, school] = [await entity(w), await entity(w, "institution", "Port Ellery School Committee")];
      const [text, doc] = [captured(w), captured(w)];
      const n = await norm(w, { issuer: { entity: board } }, text);
      await norm(w, { citation: "Harbour notice 9" });
      bodies.set(n.id, [school, board]);
      const ask = { types: null, terms: null, entities: [school as never], documents: null, fields: [], on: null };
      const owner = NORMS_PACKAGE.name;
      const { items } = value(findIn(w.reader, w.ctx.ann, owner, { ...ask, order: null, after: null, limit: 5 }));
      assert.deepEqual(
        items.map((one) => [one.record, one.concerns]),
        [[n.id, [board, school]]],
      );
      assert.equal(value(countIn(w.reader, w.ctx.ann, owner, ask)).n, 1);
      const known = await wrote(w, recordKnownThrough, {
        norm: n.id,
        through: "2026-01-01",
        source: page(doc, 1),
        reason,
      });
      const first = (document: string, extent: unknown, at: string) => {
        recorded = [{ norm: n.id, by: w.ctx.bo.caller, at: at as never, passages: [{ document, extent } as never] }];
        const asked = { document: document as Id<string>, extents: [extent as never], limit: 5 };
        return value(recordedAtIn(w.reader, w.ctx.ann, owner, asked)).items.map((one) => [one.record, one.recordedBy]);
      };
      const earlier = "2020-01-01T00:00:00.000Z";
      assert.deepEqual(first(doc, page(doc, 1).extent, earlier), [[n.id, "bo"]]);
      assert.deepEqual(
        first(doc, page(doc, 1).extent, known.at),
        [[n.id, "ann"]],
        "the core's own first in one instant",
      );
      assert.deepEqual(first(text, whole(text).extent, earlier), [[n.id, "ann"]], "the norm itself first");
      assert.deepEqual(first(doc, page(doc, 2).extent, earlier), [[n.id, "bo"]]);
    },
});
