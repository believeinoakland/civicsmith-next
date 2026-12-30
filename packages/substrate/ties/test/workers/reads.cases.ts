// The reads: a node's connections strongest first, page by page; a document's asserted connections apart; overlaps
// between two people derived on read through traverse; and the read traverse walks, with a hub named by its size.
import assert from "node:assert/strict";
import { neighbours, type RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import { createEntity, declareRelation, entityKinds, resolve } from "@civicsmith/substrate-entities";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  assertConnection,
  asserted,
  connectionKinds,
  connectionsOf,
  deriveThrough,
  judgeSharedIdentifier,
  overlaps,
  registerOverlapKinds,
  TIES_PACKAGE,
} from "../../contract.ts";
import { act, capture, entity, ref, refusedWith, value, type World, workingDocument, world } from "./support.ts";

const AT = "2026-12-21T10:00:00Z" as Instant;

/** Three people who sit on one body, and a fourth who sits on none. */
async function council(w: World) {
  const body = await entity(w, "Harbor Council", "body");
  const people = [];
  for (const name of ["Pat Lee", "Sam Roe", "Kim Day"]) {
    const person = await entity(w, name);
    value(
      await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites: null }),
    );
    people.push(person);
  }
  return { body, people, alone: await entity(w, "Lou Fay") };
}

export const Cases = casesObject({
  // canon:xaka4d — The references of every document are held as edges between documents
  // canon:bkqshe — A link the source itself made is recorded as asserted by the source
  "a document's connections come strongest first, its source's links at A, page by page from a position": async (
    state,
  ) => {
    const w = await world(state);
    const linked = capture(w);
    const d = capture(w, { links: [linked], text: "Contract C12345." });
    const other = capture(w);
    const twin = capture(w, { text: "Contract C12345." });
    w.origins.set(d, "city-clerk");
    w.origins.set(twin, "county-assessor");
    value(await act(w, assertConnection, { from: d, to: other, nature: "referential", basis: "x" }));
    value(
      await act(w, judgeSharedIdentifier, {
        space: "project",
        first: { document: d, value: "C12345" },
        second: { document: twin, value: "C12345" },
        reading: "agrees",
      }),
    );
    const person = await entity(w, "Pat Lee", "person", ["Pat Lee"]);
    for (const document of [d, other])
      value(await act(w, resolve, { document, references: [ref(document, "Pat Lee")] }));
    value(await act(w, deriveThrough, { entity: person, bound: null }));
    const first = value(await act(w, connectionsOf, { of: d, after: null, limit: 2 }));
    assert.deepEqual(
      first.items.map((c) => [c.kind, c.grade.letter]),
      [
        ["source_link", "A"],
        ["shared_identifier", "B"],
      ],
    );
    assert.deepEqual(
      [first.items[0]?.from, first.items[0]?.to, first.items[0]?.assertedBy],
      [d, linked, { by: "source" }],
    );
    assert.ok(first.next !== null);
    const rest = value(await act(w, connectionsOf, { of: d, after: first.next, limit: 2 }));
    assert.deepEqual(
      rest.items.map((c) => [c.kind, c.grade.letter]),
      [
        ["mentioned_together", "C"],
        ["asserted_referential", "D"],
      ],
    );
    assert.equal(rest.next, null);
    const back = value(await act(w, connectionsOf, { of: linked, after: null, limit: 5 }));
    assert.deepEqual(
      back.items.map((c) => [c.kind, c.from, c.to]),
      [["source_link", d, linked]],
    );
    refusedWith(await act(w, connectionsOf, { of: d, after: "sideways", limit: 2 }), "position_malformed");
    refusedWith(await act(w, connectionsOf, { of: d, after: null, limit: 5001 }), "arguments_malformed");
    refusedWith(await act(w, connectionsOf, { of: "CAP-2026-9999", after: null, limit: 2 }), "end_unknown");
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a connection with an end the call cannot see is left out of every read, and a hidden document is unknown": async (
    state,
  ) => {
    const w = await world(state);
    const hidden = capture(w, { hidden: true });
    const d = capture(w, { links: [hidden] });
    value(await act(w, assertConnection, { from: d, to: hidden, nature: "referential", basis: "x" }));
    assert.equal(value(await act(w, connectionsOf, { of: d, after: null, limit: 10 })).items.length, 2);
    assert.deepEqual(value(await act(w, connectionsOf, { of: d, after: null, limit: 10 }, w.ctx.bo)).items, []);
    const read = value(await act(w, asserted, { document: d, limit: 10 }, w.ctx.bo));
    assert.deepEqual([read.member, read.source, read.containment], [[], [], []]);
    refusedWith(await act(w, connectionsOf, { of: hidden, after: null, limit: 10 }, w.ctx.bo), "end_unknown");
    refusedWith(await act(w, asserted, { document: hidden, limit: 10 }, w.ctx.bo), "end_unknown");
    refusedWith(await act(w, asserted, { document: d, limit: 2001 }), "arguments_malformed");
  },

  // canon:xaka4d — The references of every document are held as edges between documents
  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a document held in a project's scope shows no link, even to a caller who sees the project": async (state) => {
    const w = await world(state);
    const linked = capture(w);
    const kept = workingDocument(w, [linked]);
    assert.equal(value(readBundle(w.working.hold, w.ctx.ann, kept as Id<string>)).edges.length, 1, "the link is held");
    const seen = capture(w, { links: [linked] });
    assert.deepEqual(
      value(await act(w, connectionsOf, { of: linked, after: null, limit: 10 })).items.map((one) => one.from),
      [seen],
      "the corpus document's link is shown; the project's is not",
    );
    refusedWith(await act(w, connectionsOf, { of: kept, after: null, limit: 10 }), "end_unknown");
  },

  // canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
  // canon:bb7se1 — Every overlap carries the size of its shared set
  // canon:2ywyyn — Overlap
  "two people sitting on one body overlap there, with both hops and the others holding a hop of that kind": async (
    state,
  ) => {
    const w = await world(state);
    value(registerOverlapKinds(w.ties, [entityKinds(w.entities).declared.member_of]));
    const { body, people, alone } = await council(w);
    const [pat, sam] = people;
    const found = value(await act(w, overlaps, { a: pat, b: sam, at: AT }, w.ctx.assistant));
    assert.equal(found.overlaps.length, 1);
    const [overlap] = found.overlaps;
    assert.deepEqual(
      [overlap?.shared, overlap?.kind, overlap?.setSize, overlap?.undetermined],
      [body, entityKinds(w.entities).declared.member_of, 1, false],
    );
    assert.deepEqual(
      overlap?.hops.map((hop) => hop.leaves),
      [pat, sam],
    );
    assert.deepEqual(found.hubs, []);
    assert.deepEqual(value(await act(w, overlaps, { a: pat, b: alone, at: AT })).overlaps, []);
    refusedWith(await act(w, overlaps, { a: pat, b: sam, at: "yesterday" }), "arguments_malformed");
    refusedWith(await act(w, overlaps, { a: pat, b: "ENT-2026-9999", at: AT }), "end_unknown");
  },

  // canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
  "until kinds are registered no overlap is walked, and once ties serves a call the slot is closed": async (state) => {
    const w = await world(state);
    const { people } = await council(w);
    const [pat, sam] = people;
    assert.deepEqual(value(await act(w, overlaps, { a: pat, b: sam, at: AT })), {
      overlaps: [],
      hubs: [],
      removed: [],
    });
    refusedWith(registerOverlapKinds(w.ties, [entityKinds(w.entities).declared.member_of]), "slot_closed");
  },

  // canon:n3kccs — A hub is named "too common to walk" by its measured size
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "a node with more than a thousand connections of a kind is a hub, named by its size and not walked": async (
    state,
  ) => {
    const w = await world(state);
    const kind = connectionKinds(w.ties).asserted_referential;
    const temporal = connectionKinds(w.ties).asserted_temporal;
    value(registerOverlapKinds(w.ties, [kind]));
    const d = capture(w);
    const people: string[] = [];
    for (let i = 0; i < 1001; i += 1) {
      const person = value(await act(w, createEntity, { kind: "person", label: `P ${i}`, aliases: [] })).written.entity;
      value(await act(w, assertConnection, { from: d, to: person, nature: "referential", basis: "named" }));
      people.push(person);
    }
    const [pat, sam] = people;
    assert.ok(pat !== undefined && sam !== undefined);
    value(await act(w, assertConnection, { from: pat, to: d, nature: "temporal", basis: "before it" }));
    const walked = value(walk(w.traverse, w.ctx.ann, { from: d, to: null, kinds: [kind], at: AT, depth: 1 }));
    assert.deepEqual(
      walked.hubs.map((hub) => [hub.node, hub.kind, hub.setSize]),
      [[d, kind, 1001]],
    );
    assert.deepEqual(walked.paths, []);
    const page = value(await act(w, connectionsOf, { of: d, after: null, limit: 5000 }));
    assert.equal(page.items.length, 1002);
    const asked = (kinds: readonly (typeof kind)[]) =>
      value(neighbours(w.reader, w.ctx.ann, TIES_PACKAGE.name, { node: d, kinds, at: null, after: null, limit: 1000 }));
    assert.deepEqual(asked([kind, temporal]).hub, { setSize: 1001 });
    assert.deepEqual(asked([temporal]).hub, null);
    const met = value(await act(w, overlaps, { a: pat, b: sam, at: AT }));
    assert.deepEqual(
      met.overlaps.map((overlap) => [overlap.shared, overlap.kind, overlap.setSize]),
      [[d, kind, 999]],
    );
    assert.deepEqual(
      met.hubs.map((hub) => [hub.node, hub.kind, hub.setSize]),
      [[d, kind, 1001]],
    );
  },

  "a walk the exploration refuses is refused with its own code": async (state) => {
    const w = await world(state);
    value(registerOverlapKinds(w.ties, ["no_such_kind" as RelationshipKindName]));
    const { people } = await council(w);
    const [pat, sam] = people;
    refusedWith(await act(w, overlaps, { a: pat, b: sam, at: AT }), "kind_unregistered");
  },
});
