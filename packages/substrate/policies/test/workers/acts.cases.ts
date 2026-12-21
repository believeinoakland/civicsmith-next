// Policies' acts through the core: a policy implementing a norm, a policy's portion overriding another policy's until an
// event or its own next revision, and the release of a policy captured from confidential material.
import assert from "node:assert/strict";
import { inForce, normsIn, relationsOf } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readPolicy, recordImplements, recordOverride, releasePolicy } from "../../contract.ts";
import {
  act,
  captured,
  event,
  norm,
  on,
  PROJECT_A,
  page,
  policy,
  portion,
  refusedWith,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const period = (doc: string, start: string, end: string) => ({
  start: on(start, whole(doc)),
  end: on(end, whole(doc)),
});

const at = (w: World, id: string, date: string, path: string | null) =>
  value(inForce(w.norms, w.ctx.ann, { norm: id as never, path: path as never, date }));

export const Cases = casesObject({
  // canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
  // canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
  "a policy or a commitment implements a norm of any kind, as the member's act, cited in its own text": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const lawDoc = captured(w);
    const law = await norm(w, {}, lawDoc);
    await portion(w, law, "12");
    const p = await policy(w, {}, doc);
    await portion(w, p, "3");
    const args = {
      policy: { norm: p.id, path: "3" },
      implemented: { norm: law.id, path: "12" },
      cites: page(doc, 0),
      reason: "The order carries out § 12.",
    };
    const relation = await wrote(w, recordImplements, args);
    assert.deepEqual(
      [relation.kind, relation.set, relation.from, relation.to, relation.by, relation.grade !== null],
      ["law_implements", "referential", { norm: p.id, path: "3" }, { norm: law.id, path: "12" }, "ann", true],
    );
    const listed = value(
      await act(w, relationsOf, {
        norm: law.id,
        set: "referential",
        side: "to",
        withdrawn: false,
        after: null,
        limit: 10,
      }),
    );
    assert.deepEqual(
      listed.items.map((one) => one.id),
      [relation.id],
    );
    const other = await policy(w, { citation: "HSO 5/21" });
    const whole_ = await wrote(w, recordImplements, {
      ...args,
      implemented: { norm: other.id, path: null },
      policy: { norm: p.id, path: null },
    });
    assert.deepEqual(whole_.to, { norm: other.id, path: null });
  },

  "an implements relation is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const law = await norm(w, {}, captured(w));
    const p = await policy(w, {}, doc);
    const args = {
      policy: { norm: p.id, path: null },
      implemented: { norm: law.id, path: null },
      cites: page(doc, 0),
      reason: "It carries the law out.",
    };
    refusedWith(await act(w, recordImplements, { ...args, policy: p.id }), "arguments_malformed");
    refusedWith(await act(w, recordImplements, { ...args, policy: { norm: p.id, path: " " } }), "arguments_malformed");
    refusedWith(await act(w, recordImplements, { ...args, cites: "page 1" }), "arguments_malformed");
    refusedWith(await act(w, recordImplements, { ...args, reason: " " }), "text_malformed");
    refusedWith(await act(w, recordImplements, args, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, recordImplements, args, w.ctx.assistant), "assistant_fenced");
    refusedWith(
      await act(w, recordImplements, { ...args, implemented: { norm: "STD-2026-9999", path: null } }),
      "norm_unknown",
    );
    refusedWith(
      await act(w, recordImplements, { ...args, implemented: { norm: law.id, path: "9" } }),
      "portion_unknown",
    );
    refusedWith(
      await act(w, recordImplements, { ...args, policy: { norm: law.id, path: null }, cites: whole(doc) }),
      "relation_ends_refused",
    );
    refusedWith(await act(w, recordImplements, { ...args, implemented: args.policy }), "relation_self");
    refusedWith(await act(w, recordImplements, { ...args, cites: page(captured(w), 0) }), "relation_uncited");
  },

  // canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
  "a policy's portion overrides another policy's until an event; an undated event leaves it undetermined": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const ordersDoc = captured(w);
    const base = await policy(w, { citation: "HSO 1/10", period: period(doc, "2010-01-01", "2040-12-31") }, doc);
    await portion(w, base, "12");
    await portion(w, base, "50");
    const over = await policy(w, { period: period(ordersDoc, "2024-01-01", "2040-12-31") }, ordersDoc);
    await portion(w, over, "3");
    const ends = await event(w, "2026-01-01");
    const held = await wrote(w, recordOverride, {
      by: { norm: over.id, path: "3" },
      target: { norm: base.id, path: "12" },
      until: { event: ends.id },
      cites: whole(ordersDoc),
      reason: "Order 4/21 displaces paragraph 12.",
    });
    assert.deepEqual(
      [held.by, held.target, held.until, held.author],
      [{ norm: over.id, path: "3" }, { norm: base.id, path: "12" }, { event: ends.id }, "ann"],
    );
    assert.deepEqual(at(w, base.id, "2025-06-01", "12"), {
      answer: "overridden",
      reason: { overriddenBy: { norm: over.id, path: "3" } },
      version: base.id,
    });
    assert.equal(at(w, base.id, "2026-01-02", "12").answer, "in_force", "after the until event");
    assert.equal(at(w, base.id, "2023-06-01", "12").answer, "in_force", "before the overriding policy");
    const undated = await event(w, null);
    await wrote(w, recordOverride, {
      by: { norm: over.id, path: "3" },
      target: { norm: base.id, path: "50" },
      until: { event: undated.id },
      cites: whole(ordersDoc),
      reason: "Order 4/21 displaces paragraph 50 until the harbour reopens.",
    });
    assert.equal(at(w, base.id, "2025-06-01", "50").answer, "undetermined");
    const revised = await wrote(w, recordOverride, {
      by: { norm: over.id, path: "3" },
      target: { norm: base.id, path: "12" },
      until: { revision: true },
      cites: whole(ordersDoc),
      reason: "Until the order is next revised.",
    });
    assert.deepEqual(revised.until, { revision: true });
  },

  "an override is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const ordersDoc = captured(w);
    const base = await policy(w, { citation: "HSO 1/10" }, doc);
    await portion(w, base, "12");
    const law = await norm(w, {}, captured(w));
    await portion(w, law, "1");
    const over = await policy(w, {}, ordersDoc);
    await portion(w, over, "3");
    const ends = await event(w, "2026-01-01");
    const args = {
      by: { norm: over.id, path: "3" },
      target: { norm: base.id, path: "12" },
      until: { event: ends.id },
      cites: whole(ordersDoc),
      reason: "Displaced.",
    };
    for (const bad of [
      { by: { norm: over.id, path: null } },
      { target: base.id },
      { until: "soon" },
      { until: { revision: false } },
      { cites: null },
    ])
      refusedWith(await act(w, recordOverride, { ...args, ...bad }), "arguments_malformed", JSON.stringify(bad));
    refusedWith(await act(w, recordOverride, { ...args, reason: "" }), "text_malformed");
    refusedWith(await act(w, recordOverride, args, w.ctx.sessionless), "not_a_member");
    refusedWith(
      await act(w, recordOverride, { ...args, target: { norm: "STD-2026-9999", path: "1" } }),
      "norm_unknown",
    );
    refusedWith(await act(w, recordOverride, { ...args, target: { norm: law.id, path: "1" } }), "not_a_policy");
    refusedWith(await act(w, recordOverride, { ...args, by: { norm: law.id, path: "1" } }), "not_a_policy");
    refusedWith(await act(w, recordOverride, { ...args, target: { norm: base.id, path: "9" } }), "portion_unknown");
    refusedWith(await act(w, recordOverride, { ...args, target: args.by }), "relation_self");
    refusedWith(await act(w, recordOverride, { ...args, cites: whole(doc) }), "relation_uncited");
    refusedWith(await act(w, recordOverride, { ...args, until: { event: "EVT-2026-9999" } }), "event_unknown");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:dcpr8s — Members' words for such a policy are "Not public", with whose it is to release, never "confidential"
  "a policy from confidential material is absent to others until an owner of its project releases it, for good": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const p = await policy(w, { restrictedTo: [PROJECT_A] }, hidden);
    assert.deepEqual(value(await act(w, readPolicy, { policy: p.id })).norm.notPublic, { releaseBy: [PROJECT_A] });
    const listing = { kind: "policy", instrument: null, path: null, citation: null, at: null, after: null, limit: 10 };
    refusedWith(await act(w, readPolicy, { policy: p.id }, w.ctx.bo), "norm_unknown");
    assert.deepEqual(value(await act(w, normsIn, listing, w.ctx.bo)).items, []);
    const args = { policy: p.id, reason: "The source agreed." };
    refusedWith(await act(w, releasePolicy, args), "release_not_owner");
    refusedWith(await act(w, releasePolicy, args, w.ctx.bo), "norm_unknown");
    refusedWith(await act(w, releasePolicy, { ...args, reason: "" }, w.ctx.ada), "text_malformed");
    refusedWith(await act(w, releasePolicy, args, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, releasePolicy, { policy: 7, reason: "x" }, w.ctx.ada), "arguments_malformed");
    const released = await wrote(w, releasePolicy, args, w.ctx.ada);
    assert.deepEqual([released.norm, released.by], [p.id, "ada"]);
    const after = value(await act(w, readPolicy, { policy: p.id }, w.ctx.bo));
    assert.equal(after.norm.notPublic, null);
    assert.deepEqual(
      value(await act(w, normsIn, listing, w.ctx.bo)).items.map((one) => one.id),
      [p.id],
    );
    refusedWith(await act(w, releasePolicy, args, w.ctx.ada), "release_unrestricted");
    const law = await norm(w);
    refusedWith(await act(w, releasePolicy, { policy: law.id, reason: "x" }, w.ctx.ada), "not_a_policy");
    const open = await policy(w);
    refusedWith(await act(w, releasePolicy, { policy: open.id, reason: "x" }, w.ctx.ada), "release_unrestricted");
  },

  "release refuses projects_unreadable where no project can be read": async (s) => {
    const w = await world(s, { projectsUnread: true });
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const p = await policy(w, { restrictedTo: [PROJECT_A] }, hidden);
    refusedWith(await act(w, releasePolicy, { policy: p.id, reason: "Published." }, w.ctx.ada), "projects_unreadable");
  },
});
