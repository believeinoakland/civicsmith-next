// Sight across the core: what a norm answers of passages and events the call may not see, a restricted successor, the
// hub size of the neighbours read, the events a fact names, a reading-room text's portions, forces and days checked,
// and a portion's existence; each answered as if what the call may not see were not held.
import assert from "node:assert/strict";
import { type NeighboursCursor, neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  binds,
  declareNorm,
  holdPortion,
  inForce,
  inForceAt,
  type LayerHold,
  NORMS_PACKAGE,
  type Norm,
  normsIn,
  portionOf,
  readNorm,
  recordAdoption,
  recordForce,
  recordKnownThrough,
  relationsOf,
  roleKinds,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  entity,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  released,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const at = (w: World, n: Norm, date: string, ctx = w.ctx.ann, path: string | null = null) =>
  value(inForce(w.norms, ctx, { norm: n.id, path: path as never, date }));

const firstText = (n: Norm) => (n.held.state === "text" ? n.held.text[0] : undefined) as never;

async function relate(
  w: World,
  hold: LayerHold,
  role: string,
  from: Norm,
  to: Norm,
  over: Record<string, unknown> = {},
) {
  const kinds = roleKinds(w.norms) as Record<string, string>;
  return value(
    await writeRelation(hold, w.ctx.ann, {
      kind: (kinds[role] ?? role) as never,
      from: { norm: from.id, path: null },
      to: { norm: to.id, path: null },
      cites: firstText(from),
      effective: null,
      detail: null,
      reason: "The text says so.",
      proposal: null,
      ...over,
    } as never),
  );
}

/** Whether a fact's id is held to the call, by `kernel/record`. */
const factHeld = (w: World, id: string, ctx = w.ctx.ann) => heldAndVisible(w.start.record, ctx, id as Id<string>).ok;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a norm's citing passage, copy, period and basis in a document the viewer may not see are answered as not held":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const cited = await released(w, [], {
        citation: "Harbour notice 40",
        held: { state: "cited", citedBy: whole(hidden) },
        copy: {
          declared: "codifier",
          saysOfItself: [page(hidden, 1), page(doc, 1)],
          currentThrough: { date: "2025-01-01", cites: page(hidden, 3) },
        },
        period: { start: on("2020-01-01", page(hidden, 2)), end: UNSTATED },
        basis: { enactment: page(hidden, 0) },
      });
      assert.deepEqual(cited.held, { state: "cited", citedBy: whole(hidden) });
      const read = value(await act(w, readNorm, { norm: cited.id }, w.ctx.bo));
      assert.deepEqual(read.norm.held, { state: "cited", citedBy: null });
      assert.deepEqual(read.norm.copy, { declared: "codifier", saysOfItself: [page(doc, 1)], currentThrough: null });
      assert.deepEqual(read.norm.period, { start: UNSTATED, end: UNSTATED });
      assert.equal(read.norm.basis, null);
      assert.ok(!JSON.stringify(read).includes(hidden));
      const n = await released(w, whole(doc), {
        citation: "Harbour notice 41",
        period: { start: on("2020-01-01", page(hidden, 0)), end: on("2030-12-31", page(doc, 0)) },
      });
      assert.equal(at(w, n, "2025-06-01").answer, "in_force");
      assert.deepEqual(at(w, n, "2025-06-01", w.ctx.bo).reason, { boundNotStated: "start" });
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:w039b7 — A norm is superseded by at most one norm
  "a restricted successor is neither counted nor answered to a viewer who may not see it; a second successor is refused":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const entry = await wrote(
        w,
        declareNorm,
        declaration([], { kind: "policy", citation: "HSO 9/21", held: { state: "cited", citedBy: whole(doc) } }),
      );
      const before = at(w, entry, "2025-01-01", w.ctx.bo);
      assert.deepEqual(before.reason, { textNotHeld: "cited" });
      await norm(w, { kind: "policy", citation: "HSO 9/21", supersedes: entry.id, restrictedTo: [PROJECT_A] }, hidden);
      assert.deepEqual(at(w, entry, "2025-01-01", w.ctx.bo), before);
      assert.deepEqual(at(w, entry, "2025-01-01").reason, { boundNotStated: "start" });
      assert.equal(value(await act(w, readNorm, { norm: entry.id }, w.ctx.bo)).norm.supersededBy, null);
      refusedWith(
        await act(
          w,
          declareNorm,
          declaration(whole(doc), { kind: "policy", citation: "HSO 9/21", supersedes: entry.id }),
          w.ctx.bo,
        ),
        "supersession_refused",
      );
    },

  // canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
  "the neighbours read counts a hub's size only over the relations the viewer may see": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const decision = await norm(w, { kind: "agency", citation: "MHC Decision 21-01" });
    for (const n of [1, 2, 3]) {
      const policy = await norm(w, { kind: "policy", citation: `HSO ${n}/22`, restrictedTo: [PROJECT_A] }, hidden);
      await relate(w, w.layers.judgments, "court_interprets", decision, policy);
    }
    const ask = { node: decision.id as Id<string>, kinds: null, at: null, after: null, limit: 10 };
    assert.deepEqual(value(neighbours(w.reader, w.ctx.bo, NORMS_PACKAGE.name, ask)), {
      items: [],
      next: null,
      hub: null,
    });
    assert.deepEqual(value(neighbours(w.reader, w.ctx.ann, NORMS_PACKAGE.name, ask)).hub, { setSize: 3 });
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the pages of a norm's relations tell nothing of a hidden one between them, and refuse its id as one never made":
    async (s) => {
      const w = await world(s);
      const secret = captured(w, { restrictedTo: [PROJECT_A] });
      const law = await norm(w, { kind: "statute", citation: "Harbour Act s. 4" });
      const open: string[] = [];
      const hidden: string[] = [];
      const implement = async (policy: Norm) => (await relate(w, w.layers.policies, "implements", policy, law)).id;
      for (const n of [1, 2, 3]) {
        open.push(await implement(await norm(w, { kind: "policy", citation: `HSO ${n}/21` })));
        const over = { kind: "policy", citation: `HSO ${n}/22`, restrictedTo: [PROJECT_A] };
        hidden.push(await implement(await norm(w, over, secret)));
      }
      const never = "NRF-2026-aaaaaaaaaaaaaaaa";
      const near = (after: string | null, limit = 1, ctx = w.ctx.bo) =>
        neighbours(w.reader, ctx, NORMS_PACKAGE.name, {
          node: law.id as Id<string>,
          kinds: null,
          at: null,
          after: after as NeighboursCursor | null,
          limit,
        });
      const listed = (after: string | null, limit = 1, ctx = w.ctx.bo) =>
        act(w, relationsOf, { norm: law.id, set: "referential", side: "both", withdrawn: false, after, limit }, ctx);
      type Listing = { readonly items: readonly { readonly id: string }[]; readonly next: string | null };
      type Read = (after: string | null, limit?: number, ctx?: typeof w.ctx.bo) => Promise<Outcome<Listing, string>>;
      const reads: readonly (readonly [string, Read])[] = [
        ["neighbours", async (...asked) => near(...asked)],
        ["relationsOf", listed],
      ];
      for (const [name, read] of reads) {
        const pages: unknown[] = [];
        for (let after: string | null = null, n = 0; n === 0 || after !== null; n += 1) {
          const page: Listing = value(await read(after));
          pages.push([page.items.map((one) => one.id), page.next]);
          after = page.next;
        }
        const [a, b, c] = open;
        assert.deepEqual(pages, [
          [[a], a],
          [[b], b],
          [[c], null],
        ]);
        for (const id of [...hidden, never, "1", "nowhere"])
          refusedWith(await read(id), "position_malformed", `${name} ${id}`);
        const rest = value(await read(hidden[0] ?? null, 10, w.ctx.ann));
        assert.deepEqual(
          rest.items.map((one) => one.id),
          [open[1], hidden[1], open[2], hidden[2]],
        );
      }
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a fact resting on an event the viewer may not see is not held to them, read or withdrawn by them": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const actDoc = captured(w);
    const secret = await hiddenEvent(w, "2026-03-01");
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const resolution = await norm(w, { issuer: { entity: board }, citation: "Harbour notice 2" }, actDoc);
    const adoption = await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: resolution.id },
      cites: whole(actDoc),
      from: { event: secret.id },
      detail: null,
      reason: "Adopted at the closed session.",
    });
    assert.ok(factHeld(w, adoption.id));
    assert.ok(!factHeld(w, adoption.id, w.ctx.bo));
    const boBinds = value(binds(w.norms, w.ctx.bo, { norm: code.id, body: board as never, date: "2026-06-01" }));
    assert.ok(!JSON.stringify(boBinds).includes(adoption.id));
    refusedWith(await act(w, withdrawFact, { fact: adoption.id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");

    const old = await norm(
      w,
      { citation: "Harbour notice 30", period: { start: on("2020-01-01", page(doc, 0)), end: UNSTATED } },
      doc,
    );
    const amending = await norm(w, { citation: "Harbour notice 31" });
    const amendment = await relate(w, w.layers.law, "amends", amending, old, { effective: { event: secret.id } });
    assert.ok(!factHeld(w, amendment.id, w.ctx.bo));
    const relations = value(
      await act(
        w,
        relationsOf,
        { norm: old.id, set: "temporal", side: "to", withdrawn: true, after: null, limit: 10 },
        w.ctx.bo,
      ),
    );
    assert.deepEqual(relations.items, []);
    assert.equal(at(w, old, "2026-06-01").answer, "not_in_force");
    assert.deepEqual(at(w, old, "2026-06-01", w.ctx.bo).reason, { boundNotStated: "end" });
    refusedWith(await act(w, withdrawFact, { fact: amendment.id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");

    const bounded = await norm(
      w,
      {
        citation: "Harbour notice 32",
        period: { start: on("2020-01-01", page(doc, 0)), end: { stated: true, event: secret.id } },
      },
      doc,
    );
    const read = value(await act(w, readNorm, { norm: bounded.id }, w.ctx.bo)).norm;
    assert.deepEqual(read.period.end, UNSTATED);
    assert.deepEqual(at(w, bounded, "2025-01-01", w.ctx.bo).reason, { boundNotStated: "end" });
    assert.ok(!JSON.stringify(read).includes(secret.id));

    const target = await norm(
      w,
      {
        citation: "Harbour notice 33",
        period: { start: on("2020-01-01", page(doc, 0)), end: on("2040-12-31", page(doc, 0)) },
      },
      doc,
    );
    await portion(w, target, "2");
    const policy = await norm(
      w,
      {
        kind: "policy",
        citation: "HSO 4/21",
        period: { start: on("2020-01-01", page(doc, 0)), end: on("2040-12-31", page(doc, 0)) },
      },
      doc,
    );
    await portion(w, policy, "1");
    const override = value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { event: secret.id },
        cites: whole(doc),
        reason: "Displaced until the closed session.",
      }),
    );
    assert.ok(!factHeld(w, override.id, w.ctx.bo));
    assert.equal(at(w, target, "2025-01-01", w.ctx.ann, "2").answer, "overridden");
    assert.equal(at(w, target, "2025-01-01", w.ctx.bo, "2").answer, "in_force");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a reading-room text's portions and forces, and a day checked against it, are answered to no caller that is not a member":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
      await portion(w, room, "1");
      const force = await wrote(w, recordForce, {
        norm: room.id,
        path: "1",
        force: "requires",
        cites: whole(doc),
        detail: null,
        reason: "It says shall.",
      });
      const checked = { norm: room.id, through: "2026-06-10", reason: "Read that day." };
      await wrote(w, recordKnownThrough, { ...checked, source: whole(doc) });
      const elsewhere = await wrote(w, recordKnownThrough, { ...checked, source: whole(captured(w)) });
      for (const ctx of [w.ctx.assistant, w.ctx.sessionless]) {
        const read = value(await act(w, readNorm, { norm: room.id }, ctx));
        assert.deepEqual([read.norm.held, read.portions, read.forces], [{ state: "text", text: [] }, [], []]);
        assert.deepEqual(read.knownThrough, [elsewhere]);
        refusedWith(portionOf(w.norms, ctx, room.id, "1" as never), "portion_unknown");
        refusedWith(
          await act(w, inForceAt, { norm: room.id, instrument: null, path: "1", date: "2025-01-01" }, ctx),
          "portion_unknown",
        );
        assert.ok(!factHeld(w, force.id, ctx));
      }
      const member = value(await act(w, readNorm, { norm: room.id }));
      assert.deepEqual([member.portions.length, member.forces.length, member.knownThrough.length], [1, 1, 2]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a portion whose passage the viewer may not see is unknown to every read and ask": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await released(w, [whole(doc), whole(hidden)], { citation: "Harbour notice 50" }, async (r) => {
      await portion(w, r, "1");
      await wrote(w, holdPortion, { norm: r.id, path: "2", passage: whole(hidden), requires: [] });
    });
    assert.equal(value(portionOf(w.norms, w.ctx.bo, n.id, "1" as never)).path, "1");
    refusedWith(portionOf(w.norms, w.ctx.bo, n.id, "2" as never), "portion_unknown");
    refusedWith(
      await act(w, inForceAt, { norm: n.id, instrument: null, path: "2", date: "2025-01-01" }, w.ctx.bo),
      "portion_unknown",
    );
    const ask = { kind: null, instrument: null, citation: "Harbour notice 50", at: null, after: null, limit: 10 };
    assert.equal(value(await act(w, normsIn, { ...ask, path: "2" }, w.ctx.bo)).items.length, 0);
    assert.equal(value(await act(w, normsIn, { ...ask, path: "2" })).items.length, 1);
    assert.equal(value(await act(w, normsIn, { ...ask, path: "1" }, w.ctx.bo)).items.length, 1);
  },
});
