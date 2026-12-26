// Connections derived between the documents that resolve to one entity: one per pair, graded by the weaker end's
// strongest resolution, under a deterministic id; bounded by the pair rule; derived by the scheduler's consumer from
// entities' feed; derived again by a checker; a member's choice of the mention on one end; and one connection read from
// one of its ends.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { derivedRelationshipId, neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { fire } from "@civicsmith/kernel-scheduler";
import { addAlias, addIdentifier, markReferencesStale, resolve } from "@civicsmith/substrate-entities";
import { verifyChain, walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  assertConnection,
  chooseMention,
  connectionFrom,
  connectionKinds,
  connectionsOf,
  derivationsMade,
  deriveThrough,
  editSystemRule,
  type Mention,
  PAIRS_DEFAULT,
  PAIRS_MAX,
  TIES_PACKAGE,
  withdrawConnection,
} from "../../contract.ts";
import { act, capture, entity, onPage, ref, refusedWith, UNCHECKED, value, type World, world } from "./support.ts";

const AT = "2026-12-21T10:00:00Z" as Instant;

/** An entity, Pat Lee, holding the project number C12345, so a reference by the number resolves at A and one by the
 *  name at C. */
async function pat(w: World) {
  const person = await entity(w, "Pat Lee", "person", ["Pat Lee"]);
  value(await act(w, addIdentifier, { entity: person, space: "project", value: "C12345", valid: null, basis: null }));
  return person;
}

/** Captures a document whose reading names Pat by the texts given. */
async function naming(w: World, texts: readonly string[], hidden = false) {
  const document = capture(w, { hidden });
  value(await act(w, resolve, { document, references: texts.map((text, page) => ref(document, text, page)) }));
  return document;
}

const C = { scale: "connection", letter: "C" };
const A = { scale: "connection", letter: "A" };

export const Cases = casesObject({
  // canon:zzsjev — Two captured documents that resolve to the same entity are connected
  // canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
  // canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
  // canon:9rb81p — A connection keeps the reference that determined it on each side
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "one connection per pair of documents, graded by the weaker end, with each end's grade, reference and derivation":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const strong = await naming(w, ["Pat Lee", "C12345"]);
      const weak = await naming(w, ["Pat Lee"]);
      const derived = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
      assert.deepEqual(derived, { entity: person, documents: 2, pairs: 1, bound: PAIRS_DEFAULT, truncated: false });
      const page = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }));
      assert.equal(page.items.length, 1);
      const [connection] = page.items;
      assert.ok(connection !== undefined);
      const [from, to] = [strong, weak].sort();
      assert.deepEqual([connection.from, connection.to, connection.through], [from, to, person]);
      assert.deepEqual(connection.assertedBy, { by: "system", rule: "pair", version: 1 });
      assert.deepEqual(connection.grade, C);
      const strongEnd = connection.from === strong ? connection.ends?.from : connection.ends?.to;
      assert.deepEqual(strongEnd, A);
      assert.deepEqual(connection.ends?.weaker, C);
      const strongRef = connection.from === strong ? connection.references.from : connection.references.to;
      assert.equal(strongRef?.text, "C12345");
      assert.deepEqual(connection.derivation, { method: `pair/v1 through ${person}`, asOf: "2026-12-21" });
      const kind = connectionKinds(w.ties).mentioned_together;
      assert.equal(
        connection.id,
        derivedRelationshipId(kind, from as Id<string>, to as Id<string>, connection.derivation),
      );
      assert.equal(page.truncated, false);

      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const toldTo = async (ctx: typeof w.ctx.ann) => {
        const told = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }, ctx));
        const walk = { node: strong, kinds: [kind], at: null, after: null, limit: 10 } as const;
        const walked = value(neighbours(w.reader, ctx, TIES_PACKAGE.name, walk)).items;
        const ends = told.items.map((one) => {
          const end = one.from === strong ? "from" : "to";
          assert.ok(one.cites.some((passage) => isDeepStrictEqual(passage, one.references[end]?.passage)));
          return [one.references[end]?.text, one.ends?.[end].letter];
        });
        assert.deepEqual(
          walked.map(({ from, grounds }) => (from === strong ? grounds.ends?.from : grounds.ends?.to)?.letter),
          ends.map(([, letter]) => letter),
        );
        return [ends, told.membersOnly ?? false];
      };
      // The number stands on the second page that was read, and nothing else there does.
      w.keptPlaces.set(strong, (place) => place.kind === "pdf-page" && place.page === 1);
      assert.deepEqual(await toldTo(w.ctx.assistant), [[["Pat Lee", "C"]], true]);
      assert.deepEqual(await toldTo(w.ctx.ann), [[["C12345", "A"]], false]);
      w.keptPlaces.set(strong, (place) => place.kind === "pdf-page" && place.page !== 1);
      assert.deepEqual(await toldTo(w.ctx.assistant), [[["C12345", "A"]], true]);
      // Once a later reading gives it no longer, nothing tells where it stands, and the other mention is kept.
      value(
        await act(
          w,
          markReferencesStale,
          { document: strong, references: [ref(strong, "C12345", 1)] },
          w.ctx.scheduler,
        ),
      );
      assert.deepEqual(await toldTo(w.ctx.assistant), [[], true]);
    },

  // canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "the pair bound fixes how many documents are paired, and a cut set says so on every read": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    const documents: string[] = [];
    for (let i = 0; i < 3; i += 1) documents.push(await naming(w, ["Pat Lee"]));
    const reads = async () => {
      const pages = [];
      for (const of of documents)
        for (const ctx of [w.ctx.ann, w.ctx.scheduler]) {
          const { items, truncated } = value(await act(w, connectionsOf, { of, after: null, limit: 10 }, ctx));
          pages.push([items.length, truncated]);
        }
      return pages.toSorted();
    };
    const cut = value(await act(w, deriveThrough, { entity: person, bound: 1 })).written;
    assert.deepEqual([cut.documents, cut.pairs, cut.bound, cut.truncated], [2, 1, 1, true]);
    const isCut = async (ctx = w.ctx.ann) =>
      value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }, ctx)).truncated;
    assert.deepEqual([await isCut(), await isCut(w.ctx.assistant)], [true, true]);
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    for (const document of documents.slice(1)) w.keptPlaces.set(document, () => true);
    assert.deepEqual([await isCut(), await isCut(w.ctx.assistant)], [true, false]);
    w.keptPlaces.clear();
    const [left, paired] = [
      [0, true],
      [1, true],
    ];
    assert.deepEqual(await reads(), [left, left, paired, paired, paired, paired], "one is left out of every pair");
    const whole = value(await act(w, deriveThrough, { entity: person, bound: PAIRS_MAX })).written;
    assert.deepEqual([whole.documents, whole.pairs, whole.truncated], [3, 3, false]);
    assert.deepEqual(await reads(), Array(6).fill([2, false]));
    for (const bound of [0, PAIRS_MAX + 1, 1.5])
      refusedWith(await act(w, deriveThrough, { entity: person, bound }), "bound_malformed");
    refusedWith(await act(w, deriveThrough, { entity: "ENT-2026-9999", bound: null }), "entity_unknown");
    refusedWith(await act(w, deriveThrough, { bound: null }), "arguments_malformed");
    refusedWith(await act(w, deriveThrough, { entity: person, bound: null }, w.ctx.assistant), "assistant_fenced");
  },

  // canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
  "at the default bound thirty-three documents derive thirty-two, cut": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    for (let i = 0; i < 33; i += 1) await naming(w, ["Pat Lee"]);
    const derived = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
    assert.deepEqual([derived.documents, derived.pairs, derived.truncated], [32, 496, true]);
  },

  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  "with the pair rule turned off a derivation writes nothing, and the next one uses the rule's new bound": async (
    state,
  ) => {
    const w = await world(state);
    const person = await pat(w);
    for (let i = 0; i < 3; i += 1) await naming(w, ["Pat Lee"]);
    value(await act(w, editSystemRule, { rule: "pair", enabled: false, pairBound: 1, revises: 1, reason: "pause" }));
    assert.deepEqual(value(await act(w, deriveThrough, { entity: person, bound: null })).written, {
      entity: person,
      documents: 0,
      pairs: 0,
      bound: 1,
      truncated: false,
    });
    assert.deepEqual(value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items, []);
    value(await act(w, editSystemRule, { rule: "pair", enabled: true, pairBound: 1, revises: 2, reason: "resume" }));
    const derived = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
    assert.deepEqual([derived.pairs, derived.bound], [1, 1]);
    const [connection] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
    assert.deepEqual(connection?.assertedBy, { by: "system", rule: "pair", version: 3 });
  },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "resolving only changes the feed; the consumer derives on its firing, and a firing again changes nothing": async (
    state,
  ) => {
    const w = await world(state);
    const person = await pat(w);
    await naming(w, ["Pat Lee"]);
    await naming(w, ["C12345"]);
    assert.deepEqual(value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items, []);
    const report = await fire(w.scheduler);
    assert.ok(report.ran.includes("connection-derive" as never));
    const first = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
    assert.equal(first.length, 1);
    await fire(w.scheduler);
    const again = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
    assert.deepEqual(again, first);
  },

  // canon:r5ex3z — Grade is improvable
  "a derivation after a resolution is raised updates the pair in place, never duplicating it": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    const a = await naming(w, ["Pat Lee"]);
    await naming(w, ["Pat Lee"]);
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    value(await act(w, resolve, { document: a, references: [ref(a, "C12345", 4)] }));
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    const items = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
    assert.equal(items.length, 1);
    const ends = items[0]?.ends;
    assert.deepEqual([items[0]?.from === a ? ends?.from : ends?.to, items[0]?.grade], [A, C]);
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a pair with a document the call cannot see is neither read nor removed by that call's derivation": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    await naming(w, ["Pat Lee"]);
    await naming(w, ["Pat Lee"]);
    await naming(w, ["Pat Lee"], true);
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    assert.equal(value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items.length, 3);
    assert.equal(value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }, w.ctx.bo)).items.length, 1);
    value(await act(w, deriveThrough, { entity: person, bound: null }, w.ctx.bo));
    assert.equal(value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items.length, 3);
  },

  // canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "whether connections through an entity are cut is judged under each reader's sight, whoever derived last": async (
    state,
  ) => {
    const w = await world(state);
    const person = await pat(w);
    await naming(w, ["Pat Lee"], true);
    await naming(w, ["Pat Lee"]);
    await naming(w, ["Pat Lee"]);
    const read = async (ctx = w.ctx.ann) => {
      const page = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }, ctx));
      return [page.items.length, page.truncated];
    };
    const bos = value(await act(w, deriveThrough, { entity: person, bound: null }, w.ctx.bo)).written;
    assert.deepEqual([bos.documents, bos.pairs, bos.truncated], [2, 1, false]);
    assert.deepEqual(await read(w.ctx.bo), [1, false]);
    assert.deepEqual(await read(), [1, true]);
    const anns = value(await act(w, deriveThrough, { entity: person, bound: 1 })).written;
    assert.deepEqual([anns.documents, anns.pairs, anns.truncated], [2, 1, true]);
    assert.deepEqual(await read(), [1, true]);
    const narrower = value(await act(w, deriveThrough, { entity: person, bound: 1 }, w.ctx.bo)).written;
    assert.deepEqual([narrower.documents, narrower.pairs, narrower.truncated], [2, 1, false]);
    assert.deepEqual(await read(), [2, true]);
    assert.deepEqual(await read(w.ctx.bo), [1, false]);
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    assert.deepEqual(await read(), [3, false]);
    assert.deepEqual(await read(w.ctx.bo), [1, false]);
  },

  // canon:arfq6z — What each level's looks record
  "every derivation is kept in the order made with what it considered and found, one that found no pair included":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      assert.deepEqual(derivationsMade(w.ties, null, 10), { derivations: [], next: null });
      const none = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
      assert.equal(none.documents, 0);
      const a = await naming(w, ["Pat Lee"]);
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const b = await naming(w, ["C12345"]);
      await fire(w.scheduler);
      const c = await naming(w, ["C12345"]);
      value(await act(w, deriveThrough, { entity: person, bound: 1 }, w.ctx.bo));
      const { derivations, next } = derivationsMade(w.ties, null, 10);
      assert.deepEqual(
        derivations.map((one) => [one.by, one.class, one.run, [...one.documents].sort(), one.pairs, one.overBound]),
        [
          ["ann", "interface", null, [], 0, false],
          ["ann", "interface", null, [a], 0, false],
          ["scheduler", "scheduler", null, [a, b].sort(), 1, false],
          ["bo", "interface", null, [b, c].sort(), 1, true],
        ],
      );
      assert.ok(derivations.every((one) => one.entity === person && !one.notInUse));
      assert.deepEqual(
        derivations.map((one) => one.strongest?.from ?? null),
        [null, null, [a, b].sort()[0], [b, c].sort()[0]],
      );
      const held = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      assert.ok(held.some((connection) => connection.id === derivations[3]?.strongest?.connection));
      const first = derivationsMade(w.ties, null, 3);
      assert.equal(first.derivations.length, 3);
      assert.deepEqual(derivationsMade(w.ties, first.next, 3), { derivations: derivations.slice(3), next });
      assert.deepEqual(derivationsMade(w.ties, next, 3), { derivations: [], next });
      for (const limit of [0, 501, 1.5]) assert.throws(() => derivationsMade(w.ties, null, limit), TypeError);
    },

  // canon:arfq6z — What each level's looks record
  "a derivation as made names its documents strongest first and the strongest of its pairs, until the whole store is purged":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const weak = [await naming(w, ["Pat Lee"]), await naming(w, ["Pat Lee"])];
      const strong = [await naming(w, ["C12345"]), await naming(w, ["C12345"])];
      const more = [await naming(w, ["Pat Lee"])];
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const [made] = derivationsMade(w.ties, null, 10).derivations;
      assert.deepEqual(made?.documents, [...strong.sort(), ...[...weak, ...more].sort()]);
      assert.equal(made?.pairs, 10);
      const held = value(await act(w, connectionsOf, { of: person, after: null, limit: 20 })).items;
      const best = held.filter((connection) => connection.grade.letter === "A");
      assert.deepEqual(
        best.map(({ id, from, to }) => ({ connection: id, from, to })),
        [made?.strongest],
      );
      for (let n = 0; n < 2; n += 1) value(await act(w, deriveThrough, { entity: person, bound: null }));
      const kept = derivationsMade(w.ties, null, 10).next;
      assert.ok(Number(kept) > 1_000_000, "the clock's, not a number of derivations");
      await w.purgeWhole();
      assert.deepEqual(derivationsMade(w.ties, null, 10), { derivations: [], next: null });
      // The positions given in one millisecond ran ahead of the clock, which has not yet passed the last.
      w.clock.advance(1);
      value(await act(w, deriveThrough, { entity: await pat(w), bound: null }));
      assert.deepEqual(
        derivationsMade(w.ties, kept, 10).derivations.map((one) => one.pairs),
        [0],
        "a reader that kept its place misses none",
      );
    },

  // canon:arfq6z — What each level's looks record
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a derivation that left a pair out for a document not in use says so, and the pair rule turned off makes none":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const held = capture(w, { original: true });
      value(await act(w, resolve, { document: held, references: [ref(held, "Pat Lee")] }));
      const clear = await naming(w, ["Pat Lee"]);
      w.outOfUse.add(held);
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      value(await act(w, editSystemRule, { rule: "pair", enabled: false, pairBound: 1, revises: 1, reason: "pause" }));
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const { derivations } = derivationsMade(w.ties, null, 10);
      assert.equal(derivations.length, 1);
      const [one] = derivations;
      assert.deepEqual([...(one?.documents ?? [])].sort(), [held, clear].sort());
      assert.deepEqual([one?.pairs, one?.overBound, one?.notInUse, one?.strongest], [0, false, true, null]);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:cfey59 — Every consumer states its own due; the scheduler supplies none
  "a document released again reaches the pairs left out for it, with no resolution changed, within the hour it is asked again":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const held = capture(w, { original: true });
      value(await act(w, resolve, { document: held, references: [ref(held, "Pat Lee")] }));
      const clear = await naming(w, ["Pat Lee"]);
      const ends = async () =>
        value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items.map((one) =>
          [one.from, one.to].sort(),
        );
      const ran = async () => (await fire(w.scheduler)).ran.includes("connection-derive" as never);
      w.outOfUse.add(held);
      assert.equal(await ran(), true);
      assert.deepEqual(await ends(), []);
      w.outOfUse.clear();
      assert.equal(await ran(), false, "asked at the derivation, it is not asked again at once");
      assert.deepEqual(await ends(), []);
      w.clock.advance(3_600_000);
      assert.equal(await ran(), true);
      assert.deepEqual(await ends(), [[held, clear].sort()]);
      w.clock.advance(3_600_000);
      assert.equal(await ran(), false, "nothing is waited for once the pairs are made");
      assert.equal(derivationsMade(w.ties, null, 10).derivations.length, 2);
    },

  // canon:zzsjev — Two captured documents that resolve to the same entity are connected
  "a derivation under a smaller bound still waits for a document past it": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    // Two documents name Pat by his number, so the one held out of use is past a bound of one pair.
    await naming(w, ["C12345"]);
    await naming(w, ["C12345"]);
    const held = capture(w, { original: true });
    value(await act(w, resolve, { document: held, references: [ref(held, "Pat Lee")] }));
    w.outOfUse.add(held);
    const ran = async () => (await fire(w.scheduler)).ran.includes("connection-derive" as never);
    const pairs = async () => value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items.length;
    assert.equal(await ran(), true);
    const small = value(await act(w, deriveThrough, { entity: person, bound: 1 })).written;
    assert.deepEqual([small.documents, small.pairs, await pairs()], [2, 1, 1]);
    w.outOfUse.clear();
    w.clock.advance(3_600_000);
    assert.equal(await ran(), true);
    assert.equal(await pairs(), 3);
    w.clock.advance(3_600_000);
    assert.equal(await ran(), false, "nothing is waited for once the pairs are made");
  },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "the consumer derives through at most a batch of entities a firing, and the rest at the next": async (state) => {
    const w = await world(state);
    const names = Array.from({ length: 101 }, (_, i) => `Pat Lee ${i}`);
    for (const name of names) await entity(w, name, "person", [name]);
    const pair = [capture(w), capture(w)];
    for (const document of pair)
      value(await act(w, resolve, { document, references: names.map((name, page) => ref(document, name, page)) }));
    const [first] = pair;
    assert.ok(first !== undefined);
    const held = async () =>
      value(await act(w, connectionsOf, { of: first, after: null, limit: 5000 })).items.filter(
        (connection) => connection.kind === "mentioned_together",
      ).length;
    await fire(w.scheduler);
    assert.equal(await held(), 100);
    await fire(w.scheduler);
    assert.equal(await held(), 101);
  },

  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  // canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
  "a walk takes the derived hop with its grades and derivation, and a checker derives it again": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    const a = await naming(w, ["C12345"]);
    const b = await naming(w, ["Pat Lee"]);
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    const kind = connectionKinds(w.ties).mentioned_together;
    const walked = value(walk(w.traverse, w.ctx.ann, { from: a, to: b, kinds: [kind], at: AT, depth: 1 }));
    assert.equal(walked.reached, true);
    const [hop] = walked.paths[0]?.hops ?? [];
    assert.ok(hop !== undefined && hop.derivation !== null);
    assert.deepEqual(hop.presented, { presented: "graded", grade: C, ends: { from: A, to: C } });
    assert.equal(hop.undetermined, true);
    const chain = [{ derived: true, kind, from: hop.leaves, to: hop.reaches, derivation: hop.derivation, id: hop.id }];
    assert.equal(value(await act(w, verifyChain, { chain })).matches, true);
    const forged = [{ ...chain[0], id: "0".repeat(64) }];
    assert.equal(value(await act(w, verifyChain, { chain: forged })).matches, false);
    const elsewhere = [{ ...chain[0], derivation: { method: "pair/v1 through ENT-2026-9999", asOf: "2026-12-21" } }];
    assert.equal(value(await act(w, verifyChain, { chain: elsewhere })).matches, false);
  },

  // canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
  // canon:9rb81p — A connection keeps the reference that determined it on each side
  "a member's choice of mention answers on its end with its grade, supersedes the earlier one, and outlives a derivation":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const a = await naming(w, ["C12345", "Pat Lee"]);
      await naming(w, ["C12345"]);
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const [machine] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      assert.ok(machine !== undefined);
      assert.deepEqual(machine.grade, A);
      const end = machine.from === a ? "from" : "to";
      const chosen = value(
        await act(w, chooseMention, { connection: machine.id, end, reference: ref(a, "Pat Lee", 1) }),
      ).written;
      assert.equal((end === "from" ? chosen.references.from : chosen.references.to)?.text, "Pat Lee");
      assert.deepEqual([chosen.grade, chosen.ends?.weaker], [C, C]);
      assert.equal(chosen.id, machine.id);
      const back = value(
        await act(w, chooseMention, { connection: machine.id, end, reference: ref(a, "C12345", 0) }),
      ).written;
      assert.deepEqual(back.grade, A);
      value(await act(w, chooseMention, { connection: machine.id, end, reference: ref(a, "Pat Lee", 1) }));
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const [after] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      assert.equal((end === "from" ? after?.references.from : after?.references.to)?.text, "Pat Lee");
      refusedWith(
        await act(w, chooseMention, { connection: machine.id, end, reference: ref(a, "Somebody", 1) }),
        "mention_unknown",
      );
      refusedWith(
        await act(w, chooseMention, { connection: machine.id, end: "middle", reference: ref(a, "Pat Lee", 1) }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, chooseMention, { connection: machine.id, end, reference: ref(a, "Pat Lee", 1) }, w.ctx.operator),
        "not_a_member",
      );
      const other = capture(w);
      const asserted = value(
        await act(w, assertConnection, { from: a, to: other, nature: "referential", basis: "x" }),
      ).written;
      refusedWith(
        await act(w, chooseMention, { connection: asserted.id, end, reference: ref(a, "Pat Lee", 1) }),
        "connection_unknown",
      );
    },

  // canon:zgzxbd — A connection points at the specific mention in each document that established it
  // canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
  // canon:jxdmhc — A choice whose place a later reading no longer finds lapses, and never slides to another occurrence
  "one connection read from one end tells its mentions: whose is on point, its place, a choice that lapsed, and the others":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const a = await naming(w, ["C12345", "Pat Lee", "PAT LEE"]);
      const b = await naming(w, ["C12345"]);
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const listed = async () =>
        value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items[0] ?? assert.fail("none");
      const { id: held } = await listed();
      const from = (end: string, ctx = w.ctx.ann) => value(connectionFrom(w.ties, ctx, held, end));
      const at = (end: string) => from(end).mentions ?? assert.fail("a derived connection has mentions");
      const said = (one: Mention) => [one.reference.text, one.place, one.grade.letter];
      const place = (page: number) => onPage(a, page).extent;
      const other = at(b);
      assert.deepEqual([other.by, other.lapsed, other.others, other.more], ["machine", null, [], false]);
      const machine = at(a);
      assert.deepEqual([machine.by, said(machine.onPoint)], ["machine", ["C12345", place(0), "A"]]);
      assert.deepEqual(machine.machine, machine.onPoint);
      const rest = [
        ["Pat Lee", place(1), "C"],
        ["PAT LEE", place(2), "C"],
      ];
      assert.deepEqual(machine.others.map(said).sort(), rest.sort());
      assert.deepEqual(from(a).connection, await listed());
      assert.deepEqual(from(a, w.ctx.scheduler).mentions, machine, "any caller may ask");

      const end = from(a).end;
      const choice = { connection: held, end, reference: ref(a, "Pat Lee", 1) };
      value(await act(w, chooseMention, choice));
      const chosen = at(a);
      assert.deepEqual([chosen.by, said(chosen.onPoint)], ["member", ["Pat Lee", place(1), "C"]]);
      assert.deepEqual(said(chosen.machine), ["C12345", place(0), "A"], "the machine's is kept beside it");
      assert.deepEqual(chosen.others.map((one) => one.reference.text).sort(), ["C12345", "PAT LEE"]);
      assert.deepEqual([from(b).connection.grade, at(b).by], [C, "machine"], "a choice is made for one end");

      const gone = { document: a, references: [ref(a, "Pat Lee", 1)] };
      value(await act(w, markReferencesStale, gone));
      const lapsed = at(a);
      assert.deepEqual([lapsed.by, said(lapsed.onPoint)], ["machine", ["C12345", place(0), "A"]]);
      assert.deepEqual(lapsed.lapsed, ref(a, "Pat Lee", 1));
      assert.deepEqual(
        lapsed.others.map((one) => one.reference.text),
        ["PAT LEE"],
        "the same words elsewhere are not taken for it, and what no reading gives now is no other mention",
      );
      assert.deepEqual([(await listed()).grade, from(a).connection.grade], [A, A]);
      refusedWith(await act(w, chooseMention, choice), "mention_unknown");
      value(await act(w, resolve, { document: a, references: gone.references }));
      assert.deepEqual([at(a).by, at(a).lapsed, (await listed()).grade], ["member", null, C], "read there again");

      value(await act(w, markReferencesStale, { document: a, references: [ref(a, "C12345", 0)] }));
      assert.ok(at(a).machine.stale !== undefined, "the machine's says that no reading gives it now");
    },

  // canon:r5ex3z — Grade is improvable
  // canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
  "a chosen mention counts at the grade it holds now, and one read of the document as a whole has no place": async (
    state,
  ) => {
    const w = await world(state);
    const person = await pat(w);
    const a = await naming(w, ["C12345"]);
    await naming(w, ["C12345"]);
    const extent = { kind: "document", ref: "the whole document" };
    const whole = { ...ref(a, "Pat Lee", 0, "roll:7"), passage: { document: a, extent } };
    value(await act(w, resolve, { document: a, references: [whole] }));
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    const [held] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
    assert.ok(held !== undefined);
    const { end } = value(connectionFrom(w.ties, w.ctx.ann, held.id, a));
    value(await act(w, chooseMention, { connection: held.id, end, reference: whole }));
    const read = () => value(connectionFrom(w.ties, w.ctx.ann, held.id, a));
    assert.deepEqual([read().mentions?.onPoint.place, read().connection.grade], [null, C]);
    value(await act(w, addAlias, { entity: person, alias: "roll:7" }));
    value(await act(w, resolve, { document: a, references: [whole] }));
    assert.equal(read().connection.grade.letter, "B");
    assert.equal(read().mentions?.onPoint.grade.letter, "B");
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a connection is read from an end it has, where the call sees all of it; one that rests on no mention says so":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const [a, hidden] = [await naming(w, ["C12345"]), await naming(w, ["Pat Lee"], true)];
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const [derived] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      assert.ok(derived !== undefined);
      const from = (id: string, end: string, ctx = w.ctx.ann) => connectionFrom(w.ties, ctx, id, end);
      value(from(derived.id, a));
      refusedWith(from(derived.id, a, w.ctx.bo), "connection_unknown");
      refusedWith(from(derived.id, hidden, w.ctx.bo), "connection_unknown");
      refusedWith(from(derived.id, person), "connection_unknown");
      refusedWith(from("tie-404", a), "connection_unknown");
      const target = capture(w);
      const linking = capture(w, { links: [target] });
      const link = `links_to:${linking}>${target}`;
      const read = value(from(link, target));
      assert.deepEqual([read.connection.kind, read.end, read.mentions], ["source_link", "to", null]);
      assert.deepEqual(
        [value(from(link, linking)).connection, value(from(link, linking)).end],
        [read.connection, "from"],
      );
      const secret = capture(w, { links: [target], hidden: true });
      value(from(`links_to:${secret}>${target}`, target));
      refusedWith(from(`links_to:${secret}>${target}`, target, w.ctx.bo), "connection_unknown");
      for (const other of [`${target}>${linking}`, `>${target}`, `${target}>`, `${target}>${target}`, target])
        refusedWith(from(`links_to:${other}`, target), "connection_unknown");
      refusedWith(from(link, a), "connection_unknown");
      const args = { from: a, to: person, nature: "referential", basis: "I was told so." };
      const asserted = value(await act(w, assertConnection, args)).written;
      const said = value(from(asserted.id, person));
      assert.deepEqual([said.connection, said.end, said.mentions], [asserted, "to", null]);
      value(await act(w, withdrawConnection, { connection: asserted.id, reason: "I was wrong." }));
      refusedWith(from(asserted.id, person), "connection_unknown");
    },

  // canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
  "the other mentions are at most a hundred of those the readings give now, and there are more only where one is left out":
    async (state) => {
      const w = await world(state);
      const person = await pat(w);
      const a = await naming(w, ["C12345"]);
      await naming(w, ["C12345"]);
      const pages = Array.from({ length: 510 }, (_, n) => ref(a, "Pat Lee", n + 1));
      const [first, rest] = [pages.slice(0, 400), pages.slice(400)];
      for (const references of [first, rest]) value(await act(w, resolve, { document: a, references }));
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      const [held] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      const at = () => {
        const { mentions } = value(connectionFrom(w.ties, w.ctx.ann, held?.id ?? "", a));
        return [mentions?.onPoint.reference.text, mentions?.others.length, mentions?.more];
      };
      assert.deepEqual(at(), ["C12345", 100, true]);
      const unread = async (references: readonly unknown[]) =>
        value(await act(w, markReferencesStale, { document: a, references }));
      await unread(first);
      assert.deepEqual(at(), ["C12345", 100, true]);
      await unread(rest.slice(0, 10));
      assert.deepEqual(at(), ["C12345", 100, false], "those no reading gives now are not counted");
      await unread(rest.slice(10));
      w.clock.advance(1000);
      value(await act(w, resolve, { document: a, references: [ref(a, "PAT LEE", 600)] }));
      assert.deepEqual(at(), ["C12345", 1, false], "one read since is not lost behind them");
    },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a mention whose place could not be checked says so, on point and among the others": async (state) => {
    const w = await world(state);
    const person = await pat(w);
    const a = capture(w);
    w.passages.set(a, "untold");
    value(await act(w, resolve, { document: a, references: [ref(a, "C12345", 0), ref(a, "Pat Lee", 1)] }));
    const b = await naming(w, ["C12345"]);
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    const [held] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
    const at = (end: string) => value(connectionFrom(w.ties, w.ctx.ann, held?.id ?? "", end)).mentions;
    assert.deepEqual([at(a)?.onPoint.unchecked, at(a)?.others[0]?.unchecked], [UNCHECKED, UNCHECKED]);
    assert.equal(at(b)?.onPoint.unchecked, undefined);
  },

  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "the id of an earlier derivation of a connection is unknown once it is derived again on another day": async (
    state,
  ) => {
    const w = await world(state);
    const person = await pat(w);
    const [a] = [await naming(w, ["Pat Lee"]), await naming(w, ["Pat Lee"])];
    const derived = async () => {
      value(await act(w, deriveThrough, { entity: person, bound: null }));
      return value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items[0]?.id ?? "";
    };
    const before = await derived();
    value(connectionFrom(w.ties, w.ctx.ann, before, a));
    w.clock.advance(86_400_000);
    value(await act(w, resolve, { document: a, references: [ref(a, "C12345", 1)] }));
    const after = await derived();
    assert.notEqual(after, before);
    value(connectionFrom(w.ties, w.ctx.ann, after, a));
    refusedWith(connectionFrom(w.ties, w.ctx.ann, before, a), "connection_unknown");
  },
});
