// The system's rules as data members edit; shared identifiers judged by `found/id-spaces`; sources members attach to
// declared relations; and an agenda item's inferred membership in a file.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { declareRelation, type RelationId } from "@civicsmith/substrate-entities";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  asserted,
  attachStepSource,
  connectionKinds,
  connectionsOf,
  editSystemRule,
  judgeFileMembership,
  judgeSharedIdentifier,
  markFileMembershipsStale,
  recordFileMemberships,
  registerTextReader,
  stepSourcesOf,
  systemRules,
  withdrawStepSource,
} from "../../contract.ts";
import { act, actor, capture, entity, onPage, refusedWith, value, type World, world } from "./support.ts";

const B = { scale: "connection", letter: "B" };
const C = { scale: "connection", letter: "C" };

/** Two documents whose captured text writes one project number, each in its own way. */
const holdingBoth = (w: World) => [
  capture(w, { text: "Contract C12345 was let in March." }),
  capture(w, { text: "Project c 12345 is late." }),
];

const shared = (w: World, first: string, second: string, reading: string | null = "agrees") =>
  act(w, judgeSharedIdentifier, {
    space: "project",
    first: { document: first, value: "C12345" },
    second: { document: second, value: "c 12345" },
    reading,
  });

export const Cases = casesObject({
  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  "the system's rules are shipped at version 1 and each edit is the next version, as the member's act": async (
    state,
  ) => {
    const w = await world(state);
    const shipped = value(await act(w, systemRules, {}, w.ctx.assistant));
    assert.deepEqual(shipped, [
      { key: "pair", enabled: true, pairBound: 500, version: 1, by: null, at: null, reason: null },
      { key: "shared_identifier", enabled: true, pairBound: null, version: 1, by: null, at: null, reason: null },
      { key: "file_containment", enabled: true, pairBound: null, version: 1, by: null, at: null, reason: null },
    ]);
    const edited = value(
      await act(w, editSystemRule, { rule: "pair", enabled: true, pairBound: 1000, revises: 1, reason: "wider" }),
    ).written;
    assert.deepEqual([edited.version, edited.pairBound, edited.by, edited.reason], [2, 1000, actor("ann"), "wider"]);
    assert.equal(value(await act(w, systemRules, {}))[0]?.version, 2);
    refusedWith(
      await act(w, editSystemRule, { rule: "pair", enabled: true, pairBound: 1000, revises: 1, reason: "x" }),
      "rule_version_stale",
    );
    refusedWith(
      await act(w, editSystemRule, { rule: "hunch", enabled: true, pairBound: null, revises: 1, reason: "x" }),
      "rule_unknown",
    );
    for (const [rule, pairBound] of [
      ["pair", null],
      ["pair", 5001],
      ["shared_identifier", 10],
    ] as const)
      refusedWith(
        await act(w, editSystemRule, { rule, enabled: true, pairBound, revises: 2, reason: "x" }),
        "bound_malformed",
      );
    refusedWith(
      await act(w, editSystemRule, { rule: "pair", enabled: true, pairBound: 9, revises: 2, reason: " " }),
      "text_malformed",
    );
    refusedWith(
      await act(
        w,
        editSystemRule,
        { rule: "pair", enabled: true, pairBound: 9, revises: 2, reason: "x" },
        w.ctx.operator,
      ),
      "not_a_member",
    );
    refusedWith(await act(w, editSystemRule, { rule: "pair" }), "arguments_malformed");
    refusedWith(await act(w, systemRules, { extra: 1 }), "arguments_malformed");
  },

  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  "a connection already asserted keeps the rule's version it names; the next one names the new version": async (
    state,
  ) => {
    const w = await world(state);
    const [a, b] = holdingBoth(w);
    assert.ok(a !== undefined && b !== undefined);
    w.origins.set(a, "city-clerk");
    w.origins.set(b, "county-assessor");
    const kept = value(await shared(w, a, b)).written.connection;
    const item = capture(w);
    const file = capture(w);
    const [member] = value(
      await act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(file) }] }),
    ).written;
    for (const rule of ["shared_identifier", "file_containment"])
      value(await act(w, editSystemRule, { rule, enabled: true, pairBound: null, revises: 1, reason: "reviewed" }));
    const version = (connection: { readonly assertedBy: unknown } | null | undefined) => connection?.assertedBy;
    const [readShared] = value(await act(w, connectionsOf, { of: a, after: null, limit: 10 })).items;
    assert.deepEqual(
      [readShared?.id, version(readShared)],
      [kept?.id, { by: "system", rule: "shared_identifier", version: 1 }],
    );
    const [readMember] = value(await act(w, asserted, { document: item, limit: 10 })).containment;
    assert.deepEqual(
      [readMember?.id, version(readMember)],
      [member?.id, { by: "system", rule: "file_containment", version: 1 }],
    );
    const later = capture(w);
    const [next] = value(
      await act(w, recordFileMemberships, { memberships: [{ item: later, file, basis: onPage(file) }] }),
    ).written;
    assert.deepEqual(version(next), { by: "system", rule: "file_containment", version: 2 });
  },

  // canon:r5ex3z — Grade is improvable
  // canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
  "one identifier in two independent systems whose referent agrees is a connection at B, asserted by the system":
    async (state) => {
      const w = await world(state);
      const [a, b] = holdingBoth(w);
      assert.ok(a !== undefined && b !== undefined);
      w.origins.set(a, "city-clerk");
      w.origins.set(b, "county-assessor");
      const judged = value(await shared(w, a, b)).written;
      assert.equal(judged.judgment.verdict, "shared");
      assert.equal(judged.judgment.counts, true);
      assert.deepEqual(judged.judgment.referent, { by: "caller_reading", agrees: true });
      assert.deepEqual(
        [judged.first, judged.second],
        [
          { document: a, value: "C12345" },
          { document: b, value: "c 12345" },
        ],
      );
      const connection = judged.connection;
      assert.ok(connection !== null);
      assert.deepEqual(
        [connection.kind, connection.from, connection.to, connection.grade],
        ["shared_identifier", a, b, B],
      );
      assert.deepEqual(connection.assertedBy, { by: "system", rule: "shared_identifier", version: 1 });
      assert.deepEqual(
        connection.cites,
        [a, b].map((document) => ({ document, extent: { kind: "document", ref: "the whole document" } })),
      );
      const reversed = await act(w, judgeSharedIdentifier, {
        space: "project",
        first: { document: b, value: "c 12345" },
        second: { document: a, value: "C12345" },
        reading: "agrees",
      });
      assert.equal(value(reversed).written.connection?.id, connection.id);
    },

  // canon:4c74gj — A connection's grade states how it was established, and nothing else
  // canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
  "a value the captured text does not hold as written earns nothing, and is refused naming its document": async (
    state,
  ) => {
    const w = await world(state);
    const [a, b] = holdingBoth(w);
    const blank = capture(w);
    assert.ok(a !== undefined && b !== undefined);
    for (const document of [a, b, blank]) w.origins.set(document, document === b ? "county-assessor" : "city-clerk");
    const judge = (first: string, firstValue: string, second: string, secondValue: string) =>
      act(w, judgeSharedIdentifier, {
        space: "project",
        first: { document: first, value: firstValue },
        second: { document: second, value: secondValue },
        reading: "agrees",
      });
    refusedWith(await judge(blank, "C99999", b, "C99999"), "value_not_captured", [blank, b]);
    refusedWith(await judge(a, "C12345", blank, "C12345"), "value_not_captured", [blank]);
    refusedWith(await judge(a, "c 12345", b, "c 12345"), "value_not_captured", [a]);
    const person = await entity(w, "Pat Lee");
    refusedWith(await judge(a, "C12345", person, "C12345"), "value_not_captured", [person]);
    assert.deepEqual(value(await act(w, connectionsOf, { of: b, after: null, limit: 10 })).items, []);
    assert.equal(value(await judge(a, "C12345", b, "c 12345")).written.connection?.grade.letter, "B");
  },

  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  // canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
  "a value is looked for in a captured file through the text reader alone, and is told apart from one unread": async (
    state,
  ) => {
    const w = await world(state);
    const scanned = capture(w, { text: "Noted beside it: C12345.", original: true });
    const typed = capture(w, { text: "Project c 12345 is late." });
    w.origins.set(scanned, "city-clerk");
    w.origins.set(typed, "county-assessor");
    refusedWith(await shared(w, scanned, typed), "text_unread", [scanned]);
    w.texts.set(scanned, "Contract C54321 was let in March.");
    refusedWith(await shared(w, scanned, typed), "value_not_captured", [scanned]);
    w.texts.set(scanned, "Contract C12345 was let in March.");
    const connection = value(await shared(w, scanned, typed)).written.connection;
    assert.deepEqual([connection?.from, connection?.to, connection?.grade], [scanned, typed, B]);
    assert.deepEqual(w.read, [scanned, scanned, scanned]);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document's text is not read while it is out of use, nor its value found if its use is withdrawn meanwhile": async (
    state,
  ) => {
    const w = await world(state);
    const [a, b] = [capture(w, { original: true }), capture(w, { original: true })];
    for (const document of [a, b]) w.texts.set(document, "C12345 and c 12345");
    w.outOfUse.add(b);
    refusedWith(await shared(w, a, b), "document_not_in_use", [b]);
    assert.deepEqual(w.read, []);
    w.outOfUse.clear();
    const judging = shared(w, a, b);
    w.outOfUse.add(a);
    refusedWith(await judging, "document_not_in_use", [a]);
    assert.deepEqual(value(await act(w, connectionsOf, { of: a, after: null, limit: 10 })).items, []);
  },

  "with no text reader registered a captured file is refused by name, and a document holding none is read": async (
    state,
  ) => {
    const w = await world(state, { textReader: false });
    const scanned = capture(w, { text: "C12345", original: true });
    const [a, b] = holdingBoth(w);
    assert.ok(a !== undefined && b !== undefined);
    refusedWith(await shared(w, scanned, b), "texts_unreadable", [scanned]);
    value(await shared(w, a, b));
    refusedWith(
      registerTextReader(w.ties, async () => true),
      "slot_closed",
    );
  },

  // canon:r5ex3z — Grade is improvable
  "a judgment that does not count is held with its kind of no and makes no connection": async (state) => {
    const w = await world(state);
    const [a, b] = holdingBoth(w);
    assert.ok(a !== undefined && b !== undefined);
    const verdict = async (reading: string | null) => {
      const judged = value(await shared(w, a, b, reading)).written;
      return [judged.judgment.verdict, judged.connection];
    };
    assert.deepEqual(await verdict("agrees"), ["system_undetermined", null]);
    w.origins.set(a, "city-clerk");
    w.origins.set(b, "city-clerk");
    assert.deepEqual(await verdict("agrees"), ["same_system", null]);
    w.origins.set(b, "county-assessor");
    assert.deepEqual(await verdict(null), ["referent_unread", null]);
    assert.deepEqual(await verdict("disagrees"), ["referent_disagrees", null]);
    value(
      await act(w, editSystemRule, {
        rule: "shared_identifier",
        enabled: false,
        pairBound: null,
        revises: 1,
        reason: "off",
      }),
    );
    assert.deepEqual(await verdict("agrees"), ["shared", null]);
  },

  "a shared-identifier judgment is refused for a malformed pair, an end unseen, and a value outside the space": async (
    state,
  ) => {
    const w = await world(state);
    const a = capture(w, { text: "C12345" });
    const hidden = capture(w, { hidden: true, text: "c 12345" });
    refusedWith(await shared(w, a, hidden, "maybe"), "arguments_malformed");
    refusedWith(
      await act(w, judgeSharedIdentifier, { space: "project", first: { document: a }, second: {}, reading: null }),
      "arguments_malformed",
    );
    refusedWith(
      await act(
        w,
        judgeSharedIdentifier,
        {
          space: "project",
          first: { document: a, value: "C12345" },
          second: { document: hidden, value: "c 12345" },
          reading: null,
        },
        w.ctx.bo,
      ),
      "end_unknown",
      [hidden],
    );
    refusedWith(await shared(w, a, "CAP-2026-9999", null), "end_unknown", ["CAP-2026-9999"]);
    refusedWith(
      await act(w, judgeSharedIdentifier, {
        space: "project",
        first: { document: a, value: "C12345" },
        second: { document: hidden, value: "nothing like it" },
        reading: null,
      }),
      "end_not_in_space",
      [hidden],
    );
  },

  // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
  "a passage a member attaches to a declared relation is an evidenced connection between its entities, walked": async (
    state,
  ) => {
    const w = await world(state);
    const person = await entity(w, "Pat Lee");
    const body = await entity(w, "Harbor Council", "body");
    const relation = value(
      await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites: null }),
    ).written.relation;
    const document = capture(w, { hidden: true });
    const source = value(
      await act(w, attachStepSource, { relation, entity: body, passage: onPage(document, 2) }),
    ).written;
    assert.deepEqual(
      [source.kind, source.from, source.to, source.grade, source.cites],
      ["step_source", person, body, C, [onPage(document, 2)]],
    );
    assert.deepEqual(source.assertedBy, { by: "member", member: actor("ann") });
    const again = value(await act(w, attachStepSource, { relation, entity: person, passage: onPage(document, 2) }));
    assert.equal(again.written.id, source.id);
    assert.deepEqual(
      stepSourcesOf(w.ties, w.ctx.ann, relation).map((c) => c.id),
      [source.id],
    );
    assert.deepEqual(stepSourcesOf(w.ties, w.ctx.bo, relation), []);
    const kind = connectionKinds(w.ties).step_source;
    const walked = value(
      walk(w.traverse, w.ctx.ann, {
        from: person,
        to: body,
        kinds: [kind],
        at: "2026-12-21T10:00:00Z" as Instant,
        depth: 1,
      }),
    );
    assert.equal(walked.reached, true);
    assert.deepEqual(walked.paths[0]?.hops[0]?.presented, { presented: "graded", grade: C, ends: null });
  },

  "attaching a source is refused for a malformed passage, a machine, a relation not read through the entity, and an unseen passage":
    async (state) => {
      const w = await world(state);
      const person = await entity(w, "Pat Lee");
      const other = await entity(w, "Sam Roe");
      const body = await entity(w, "Harbor Council", "body");
      const relation = value(
        await act(w, declareRelation, {
          from: person,
          to: body,
          kind: "member_of",
          justification: "sits",
          cites: null,
        }),
      ).written.relation;
      const document = capture(w);
      const hidden = capture(w, { hidden: true });
      refusedWith(
        await act(w, attachStepSource, { relation, entity: person, passage: { document } }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, attachStepSource, { relation, entity: person, passage: onPage(document) }, w.ctx.operator),
        "not_a_member",
      );
      refusedWith(
        await act(w, attachStepSource, { relation, entity: other, passage: onPage(document) }),
        "relation_unknown",
      );
      refusedWith(
        await act(w, attachStepSource, { relation: "REL-2026-9999", entity: person, passage: onPage(document) }),
        "relation_unknown",
      );
      refusedWith(
        await act(w, attachStepSource, { relation, entity: person, passage: onPage(hidden) }, w.ctx.bo),
        "passage_unknown",
      );
      refusedWith(
        await act(w, attachStepSource, { relation, entity: person, passage: onPage("CAP-2026-9999") }),
        "passage_unknown",
      );
    },

  "an attached source is withdrawn with a reason, and the relation's sources no longer list it": async (state) => {
    const w = await world(state);
    const person = await entity(w, "Pat Lee");
    const body = await entity(w, "Harbor Council", "body");
    const relation = value(
      await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites: null }),
    ).written.relation as RelationId;
    const document = capture(w);
    const source = value(
      await act(w, attachStepSource, { relation, entity: person, passage: onPage(document) }),
    ).written;
    refusedWith(await act(w, withdrawStepSource, { connection: source.id, reason: "" }), "text_malformed");
    refusedWith(await act(w, withdrawStepSource, { connection: "tie-99", reason: "x" }), "connection_unknown");
    refusedWith(
      await act(w, withdrawStepSource, { connection: source.id, reason: "x" }, w.ctx.operator),
      "not_a_member",
    );
    refusedWith(await act(w, withdrawStepSource, { connection: source.id }), "arguments_malformed");
    refusedWith(
      await act(w, withdrawStepSource, { connection: source.id, reason: "not so" }, w.ctx.bo),
      "not_the_author",
    );
    assert.deepEqual(
      stepSourcesOf(w.ties, w.ctx.ann, relation).map((held) => held.id),
      [source.id],
    );
    value(await act(w, withdrawStepSource, { connection: source.id, reason: "misread" }));
    assert.deepEqual(stepSourcesOf(w.ties, w.ctx.ann, relation), []);
    const again = value(
      await act(w, attachStepSource, { relation, entity: person, passage: onPage(document, 2) }),
    ).written;
    refusedWith(
      await act(w, withdrawStepSource, { connection: again.id, reason: "an administrator's" }, w.ctx.ada),
      "not_the_author",
    );
    value(await act(w, withdrawStepSource, { connection: again.id, reason: "misread too" }));
    assert.deepEqual(stepSourcesOf(w.ties, w.ctx.ann, relation), []);
  },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  "an inferred membership is a connection at C, labeled machine work, apart from the source's links": async (state) => {
    const w = await world(state);
    const item = capture(w);
    const file = capture(w);
    const agenda = capture(w, { links: [item] });
    const basis = onPage(agenda, 3);
    const [held] = value(await act(w, recordFileMemberships, { memberships: [{ item, file, basis }] })).written;
    assert.ok(held !== undefined);
    assert.deepEqual(
      [held.kind, held.from, held.to, held.grade, held.inferred, held.cites],
      ["file_member", item, file, C, true, [basis]],
    );
    assert.deepEqual(held.assertedBy, { by: "system", rule: "file_containment", version: 1 });
    const [again] = value(await act(w, recordFileMemberships, { memberships: [{ item, file, basis }] })).written;
    assert.equal(again?.id, held.id);
    const read = value(await act(w, asserted, { document: item, limit: 10 }));
    assert.deepEqual(
      read.containment.map((c) => c.id),
      [held.id],
    );
    assert.deepEqual(
      read.source.map((c) => [c.kind, c.from, c.to, c.grade]),
      [["source_link", agenda, item, { scale: "connection", letter: "A" }]],
    );
    assert.deepEqual(read.member, []);
  },

  "the scheduler records memberships in the background, and judges none": async (state) => {
    const w = await world(state);
    const [item, file] = [capture(w), capture(w)];
    const [held] = value(
      await act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(file) }] }, w.ctx.scheduler),
    ).written;
    assert.deepEqual([held?.kind, held?.inferred], ["file_member", true]);
    refusedWith(
      await act(w, judgeFileMembership, { connection: held?.id, verdict: "confirmed", reason: "x" }, w.ctx.scheduler),
      "class_refused",
    );
  },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  "a member confirms or rejects an inferred membership, the latest standing, the grade unchanged": async (state) => {
    const w = await world(state);
    const item = capture(w);
    const file = capture(w);
    const hidden = capture(w, { hidden: true });
    const [held] = value(
      await act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(hidden) }] }),
    ).written;
    assert.ok(held !== undefined);
    const judged = value(
      await act(w, judgeFileMembership, { connection: held.id, verdict: "confirmed", reason: "printed under it" }),
    ).written;
    assert.deepEqual([judged.verdict, judged.by, judged.reason], ["confirmed", actor("ann"), "printed under it"]);
    assert.equal(held.judgment, null);
    const standing = async () => {
      const [read] = value(await act(w, asserted, { document: item, limit: 10 })).containment;
      return [read?.judgment?.verdict, read?.judgment?.by, read?.judgment?.reason, read?.grade];
    };
    assert.deepEqual(await standing(), ["confirmed", actor("ann"), "printed under it", C]);
    w.clock.advance(1000);
    value(
      await act(w, judgeFileMembership, { connection: held.id, verdict: "rejected", reason: "wrong item" }, w.ctx.ada),
    );
    assert.deepEqual(await standing(), ["rejected", actor("ada"), "wrong item", C]);
    const [recorded] = value(
      await act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(hidden) }] }),
    ).written;
    assert.deepEqual([recorded?.id, recorded?.judgment?.verdict], [held.id, "rejected"]);
    refusedWith(
      await act(w, judgeFileMembership, { connection: held.id, verdict: "maybe", reason: "x" }),
      "verdict_unknown",
    );
    refusedWith(
      await act(w, judgeFileMembership, { connection: held.id, verdict: "confirmed", reason: " " }),
      "text_malformed",
    );
    refusedWith(
      await act(w, judgeFileMembership, { connection: held.id, verdict: "confirmed", reason: "x" }, w.ctx.bo),
      "connection_unknown",
    );
    refusedWith(
      await act(w, judgeFileMembership, { connection: held.id, verdict: "confirmed", reason: "x" }, w.ctx.operator),
      "not_a_member",
    );
    refusedWith(await act(w, judgeFileMembership, { connection: held.id }), "arguments_malformed");
  },

  "recording memberships is refused for a malformed one or an end unseen, and holds none with the rule off": async (
    state,
  ) => {
    const w = await world(state);
    const item = capture(w);
    const file = capture(w);
    const hidden = capture(w, { hidden: true });
    refusedWith(
      await act(w, recordFileMemberships, { memberships: [{ item, file: item, basis: onPage(item) }] }),
      "arguments_malformed",
    );
    refusedWith(await act(w, recordFileMemberships, { memberships: [{ item, file }] }), "arguments_malformed");
    refusedWith(
      await act(w, recordFileMemberships, { memberships: [{ item, file: hidden, basis: onPage(file) }] }, w.ctx.bo),
      "end_unknown",
      [hidden],
    );
    value(
      await act(w, editSystemRule, {
        rule: "file_containment",
        enabled: false,
        pairBound: null,
        revises: 1,
        reason: "x",
      }),
    );
    assert.deepEqual(
      value(await act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(file) }] })).written,
      [],
    );
  },

  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  "a membership a new reading no longer gives is marked stale, still stands with its judgment, and is unmarked once recorded again":
    async (state) => {
      const w = await world(state);
      const [item, other, file, secret] = [capture(w), capture(w), capture(w), capture(w, { hidden: true })];
      const [kept, gone, hidden] = [
        { item, file, basis: onPage(file, 1) },
        { item: other, file, basis: onPage(file, 2) },
        { item: secret, file, basis: onPage(file, 3) },
      ];
      const [, held] = value(await act(w, recordFileMemberships, { memberships: [kept, gone, hidden] })).written;
      assert.ok(held !== undefined && !("stale" in held));
      value(await act(w, judgeFileMembership, { connection: held.id, verdict: "confirmed", reason: "It is listed." }));
      const unheld = { ...kept, item: capture(w) };
      const mark = (memberships: readonly unknown[], ctx = w.ctx.scheduler) =>
        act(w, markFileMembershipsStale, { memberships }, ctx);
      assert.deepEqual(value(await mark([hidden], w.ctx.bo)).written, { marked: 0 }, "one he may not see whole");
      assert.deepEqual(value(await mark([gone, unheld, gone])).written, { marked: 1 });
      assert.deepEqual(value(await mark([gone])).written, { marked: 0 });
      const read = async () => {
        const [one] = value(await act(w, asserted, { document: other, limit: 10 })).containment;
        return [one?.id, one?.judgment?.verdict, typeof one?.stale];
      };
      assert.deepEqual(await read(), [held.id, "confirmed", "string"]);
      const [untouched] = value(await act(w, asserted, { document: item, limit: 10 })).containment;
      assert.equal(untouched?.stale, undefined);
      value(await act(w, recordFileMemberships, { memberships: [gone] }));
      assert.deepEqual(await read(), [held.id, "confirmed", "undefined"]);
      refusedWith(await mark([{ item, file }]), "arguments_malformed");
    },
});
