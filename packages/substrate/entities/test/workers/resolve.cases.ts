// The recognizer, testimony and reports that a resolution is wrong, seen through the ops a reading slice calls.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addAlias,
  addIdentifier,
  concerns,
  declareRelation,
  markReferencesStale,
  type Resolution,
  reportWrongResolution,
  resolutionsFor,
  resolve,
  testify,
  type Unresolved,
  withdrawAlias,
  withdrawIdentifier,
} from "../../contract.ts";
import { act, entity, ref, refusedWith, value, world } from "./support.ts";

const D1 = "DOC-2026-0001";
const D2 = "DOC-2026-0002";

const resolved = (items: readonly (Resolution | Unresolved)[]) =>
  items.flatMap((item) => ("unresolved" in item ? [] : [item]));
const unresolved = (items: readonly (Resolution | Unresolved)[]) =>
  items.flatMap((item) => ("unresolved" in item ? [item.reference.text] : []));

export const Cases = casesObject({
  // canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
  // canon:v3sqap — A resolution is a judgment with a method, and the method is the grade
  // canon:phsvyt — Alias
  "the recognizer: A on a scheme identifier, else B on the key written exactly as an alias, else C on the text, key or name folding as an alias, else unresolved; every entity at the first tier any matches":
    async (s) => {
      const w = await world(s);
      const held = await entity(w, "contract", "Paving");
      value(await act(w, addIdentifier, { entity: held, space: "project", value: "C11111", valid: null, basis: null }));
      const byKey = await entity(w, "ordinance", "Ord Two", ["26-2"]);
      const byKey2 = await entity(w, "fund", "Other", ["26-2"]);
      const byText = await entity(w, "ordinance", "Ord One", ["ord:26-1"]);
      const byName = await entity(w, "office", "Harbour Office");
      const loser = await entity(w, "office", "Clerk");
      const answer = value(
        await act(w, resolve, {
          document: D1,
          references: [
            ref(D1, "C11111", null, "Clerk"),
            ref(D1, "ord:26-2", "26-2", "Harbour Office"),
            ref(D1, "ORD:26-1", "x-1", null),
            ref(D1, "doc:9", "9", "harbour  OFFICE"),
            ref(D1, "doc:10", "10", "nobody"),
            ref(D1, "doc:11", "26 2", null),
          ],
        }),
      ).written;
      const got = resolved(answer).map((r) => [r.reference.text, r.entity, r.method, r.grade.letter, r.matched]);
      assert.deepEqual(got, [
        ["C11111", held, "source_identifier", "A", "C11111"],
        ["ord:26-2", byKey, "exact_identifier", "B", "26-2"],
        ["ord:26-2", byKey2, "exact_identifier", "B", "26-2"],
        ["ORD:26-1", byText, "correspondence", "C", "ORD:26-1"],
        ["doc:9", byName, "correspondence", "C", "harbour  OFFICE"],
        ["doc:11", byKey, "correspondence", "C", "26 2"],
        ["doc:11", byKey2, "correspondence", "C", "26 2"],
      ]);
      assert.ok(!got.some(([, e]) => e === loser), "an A on one entity leaves no C for another");
      assert.deepEqual(unresolved(answer), ["doc:10"]);
      for (const r of resolved(answer)) {
        assert.equal(r.grade.scale, "connection");
        assert.deepEqual([r.basis, r.disputed, r.at], [null, null, "2026-12-21T09:30:00.250Z"]);
      }
    },

  // canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
  // canon:phsvyt — Alias
  "a name is a correspondence: a reference whose text is a name two entities share resolves to both at C, never A":
    async (s) => {
      const w = await world(s);
      const one = await entity(w, "person", "Pat Lee");
      const two = await entity(w, "person", "Patricia Lee", ["Pat Lee"]);
      const answer = value(await act(w, resolve, { document: D1, references: [ref(D1, "Pat Lee")] })).written;
      assert.deepEqual(
        resolved(answer).map((r) => [r.entity, r.method, r.grade.letter]),
        [
          [one, "correspondence", "C"],
          [two, "correspondence", "C"],
        ],
      );
    },

  // canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
  "an identifier held by two entities over different periods resolves a reference to neither at A, since the reference states no date":
    async (s) => {
      const w = await world(s);
      const early = await entity(w, "contract", "Paving 2010");
      const late = await entity(w, "contract", "Paving 2013");
      const period = (from: string, to: string) => ({ valid: { from, to } });
      value(
        await act(w, addIdentifier, {
          entity: early,
          space: "project",
          value: "C12345",
          valid: period("2010-01-01", "2012-12-31"),
          basis: null,
        }),
      );
      value(
        await act(w, addIdentifier, {
          entity: late,
          space: "project",
          value: "C12345",
          valid: period("2013-01-01", "2030-12-31"),
          basis: null,
        }),
      );
      const answer = value(await act(w, resolve, { document: D1, references: [ref(D1, "x", "C12345", null)] })).written;
      assert.deepEqual(unresolved(answer), ["x"]);
      const named = value(
        await act(w, resolve, { document: D1, references: [ref(D1, "y", "C12345", "Paving 2013")] }),
      ).written;
      assert.deepEqual(
        resolved(named).map((r) => [r.entity, r.grade.letter]),
        [[late, "C"]],
        "the name may still correspond",
      );
    },

  // canon:9h9mg8 — From readings to entities
  "the same reference pushed twice in one call is answered once": async (s) => {
    const w = await world(s);
    const fund = await entity(w, "fund", "Alpha");
    const reading = ref(D1, "alpha");
    const answer = value(await act(w, resolve, { document: D1, references: [reading, reading] })).written;
    assert.deepEqual(
      answer.map((item) => ("unresolved" in item ? null : item.entity)),
      [fund],
    );
  },

  // canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
  "a scheme identifier an entity holds, recognized in the reference's text or key, resolves it at A; a withdrawn one does not":
    async (s) => {
      const w = await world(s);
      const project = await entity(w, "contract", "Paving");
      value(
        await act(w, addIdentifier, { entity: project, space: "project", value: "C12345", valid: null, basis: null }),
      );
      const answer = value(
        await act(w, resolve, { document: D1, references: [ref(D1, "Project #c12345 budget", "c 12345", "Paving")] }),
      ).written;
      assert.deepEqual(
        resolved(answer).map((r) => [r.entity, r.method, r.matched]),
        [[project, "source_identifier", "c 12345"]],
      );
      value(await act(w, withdrawIdentifier, { entity: project, space: "project", value: "C12345", reason: "wrong" }));
      const later = value(await act(w, resolve, { document: D2, references: [ref(D2, "x", "C12345", null)] })).written;
      assert.deepEqual(unresolved(later), ["x"]);
    },

  // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
  "a declared relation never resolves a reference, and a withdrawn alias matches nothing new": async (s) => {
    const w = await world(s);
    const movement = await entity(w, "movement", "Harbor Forward");
    const leader = await entity(w, "person", "Pat Lee", ["Lee"]);
    value(
      await act(w, declareRelation, {
        from: leader,
        to: movement,
        kind: "proxy_for",
        justification: "leads",
        cites: null,
      }),
    );
    const answer = value(
      await act(w, resolve, { document: D1, references: [ref(D1, "t", null, "Harbor Forward")] }),
    ).written;
    assert.deepEqual(
      resolved(answer).map((r) => r.entity),
      [movement],
    );
    value(await act(w, withdrawAlias, { entity: leader, alias: "Lee", reason: "too common" }));
    assert.deepEqual(
      unresolved(value(await act(w, resolve, { document: D2, references: [ref(D2, "t", null, "Lee")] })).written),
      ["t"],
    );
  },

  // canon:r5ex3z — Grade is improvable
  "a resolution is raised in place by a stronger method, and an equal or weaker one is not kept; a testimony never lowers it":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Port Office");
      const reading = ref(D1, "po:1", "1", "Port Office");
      const first = resolved(value(await act(w, resolve, { document: D1, references: [reading] })).written);
      assert.deepEqual(
        first.map((r) => r.grade.letter),
        ["C"],
      );
      w.clock.advance(1000);
      const same = resolved(value(await act(w, resolve, { document: D1, references: [reading] })).written);
      assert.deepEqual(same, first, "an equal grade is kept as it was");
      value(await act(w, addAlias, { entity: office, alias: "1" }));
      const raised = resolved(value(await act(w, resolve, { document: D1, references: [reading] })).written);
      assert.deepEqual(
        raised.map((r) => [r.grade.letter, r.method, r.at]),
        [["B", "exact_identifier", "2026-12-21T09:30:01.250Z"]],
      );
      const kept = value(
        await act(w, testify, { document: D1, reference: reading, entity: office, basis: "I was there" }),
      );
      assert.deepEqual([kept.written.grade.letter, kept.written.basis], ["B", null], "testimony after a B keeps the B");
      assert.equal(
        resolved(value(await act(w, resolutionsFor, { document: D1 }))).length,
        1,
        "never a second resolution",
      );
    },

  // canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
  "a member's testimony is held at D with its author, date and stated basis, beside each other member's, and only a stronger method raises it":
    async (s) => {
      const w = await world(s);
      const person = await entity(w, "person", "Pat");
      const reading = ref(D1, "x:1", null, "unrelated");
      const base = { document: D1, reference: reading, entity: person, basis: " I saw it " };
      refusedWith(
        await act(w, testify, { ...base, reference: { ...reading, passage: { ...reading.passage, document: D2 } } }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, testify, { ...base, document: "DOC-2026-0404", reference: ref("DOC-2026-0404", "x:1") }),
        "document_unknown",
      );
      refusedWith(await act(w, testify, { ...base, entity: "ENT-2026-0404" }), "entity_unknown");
      refusedWith(await act(w, testify, { ...base, basis: "   " }), "text_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await act(w, testify, { ...base, basis: "https://db.example.com/?q=jane doe" }), "text_malformed");
      const held = value(await act(w, testify, base));
      assert.deepEqual(held.written, {
        reference: reading,
        entity: person,
        method: "testimony",
        grade: { scale: "testimony", letter: "D", author: "ann" },
        matched: "x:1",
        at: "2026-12-21T09:30:00.250Z",
        basis: "I saw it",
        disputed: null,
      });
      const bos = value(await act(w, testify, { ...base, basis: "minutes, page 3" }, w.ctx.bo));
      assert.deepEqual(
        [bos.written.grade, bos.written.basis],
        [{ scale: "testimony", letter: "D", author: "bo" }, "minutes, page 3"],
        "another member's testimony is held as theirs",
      );
      const again = value(await act(w, testify, { ...base, basis: "again" }));
      assert.deepEqual(again.written, held.written, "the same member's again is not kept");
      assert.deepEqual(resolved(value(await act(w, resolutionsFor, { document: D1 }))), [held.written, bos.written]);
    },

  "resolving refuses malformed references, a document the call may not see, then more than 500 references": async (
    s,
  ) => {
    const w = await world(s);
    refusedWith(await act(w, resolve, { document: D1, references: [{ text: "x" }] }), "arguments_malformed");
    refusedWith(await act(w, resolve, { document: D1, references: [ref(D2, "x")] }), "arguments_malformed");
    refusedWith(
      await act(w, resolve, { document: D1, references: [{ ...ref(D1, "x"), extra: 1 }] }),
      "arguments_malformed",
    );
    refusedWith(await act(w, resolve, { document: D1, references: [ref(D1, "   ")] }), "arguments_malformed");
    refusedWith(await act(w, resolve, { document: "has space", references: [] }), "arguments_malformed");
    refusedWith(await act(w, resolve, { document: "DOC-2026-0404", references: [] }), "document_unknown");
    w.hidden.add(D1);
    refusedWith(await act(w, resolve, { document: D1, references: [] }, w.ctx.bo), "document_unknown");
    const many = Array.from({ length: 501 }, (_, i) => ref(D1, `r${i}`));
    refusedWith(await act(w, resolve, { document: D1, references: many }), "references_over");
    assert.equal(value(await act(w, resolve, { document: D1, references: many.slice(0, 500) })).written.length, 500);
    refusedWith(await act(w, resolve, { document: D1, references: [] }, w.ctx.assistant), "assistant_fenced");
  },

  // canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
  "a report that a resolution is wrong keeps the resolution and its grade, read with the latest report until it is made again":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w, "office", "Clerk");
      const other = await entity(w, "person", "Pat");
      const reading = ref(D1, "c:1", "k-1", "Clerk");
      value(await act(w, resolve, { document: D1, references: [reading] }));
      const base = { document: D1, reference: reading, entity: clerk, reason: "a different clerk" };
      refusedWith(await act(w, reportWrongResolution, { ...base, entity: other }), "resolution_unknown");
      refusedWith(await act(w, reportWrongResolution, { ...base, reference: ref(D1, "c:2") }), "resolution_unknown");
      refusedWith(await act(w, reportWrongResolution, { ...base, entity: "nonsense" }), "resolution_unknown");
      refusedWith(await act(w, reportWrongResolution, { ...base, reason: "" }), "text_malformed");
      w.clock.advance(1000);
      assert.deepEqual(value(await act(w, reportWrongResolution, base)).written, { reported: true });
      w.clock.advance(1000);
      value(await act(w, reportWrongResolution, { ...base, reason: "still wrong" }, w.ctx.bo));
      const [read] = resolved(value(await act(w, resolutionsFor, { document: D1 })));
      assert.deepEqual(
        [read?.grade.letter, read?.disputed],
        ["C", { by: "bo", at: "2026-12-21T09:30:02.250Z", reason: "still wrong" }],
      );
      w.hidden.add(D1);
      refusedWith(
        await act(w, reportWrongResolution, base, w.ctx.bo),
        "document_unknown",
        undefined,
        "an unseen document",
      );
      refusedWith(
        await act(w, reportWrongResolution, {
          ...base,
          document: "DOC-2099-0001",
          reference: ref("DOC-2099-0001", "c:1"),
        }),
        "document_unknown",
        undefined,
        "a document the record does not hold",
      );
      w.clock.advance(1000);
      value(await act(w, addAlias, { entity: clerk, alias: "k-1" }));
      const [remade] = resolved(value(await act(w, resolve, { document: D1, references: [reading] })).written);
      assert.deepEqual([remade?.grade.letter, remade?.disputed], ["B", null], "made again by a stronger method");
    },

  "a report stands until a member testifies after it that the reference names another entity": async (s) => {
    const w = await world(s);
    const clerk = await entity(w, "office", "Clerk");
    const other = await entity(w, "person", "Pat");
    const reading = ref(D1, "c:1", null, "Clerk");
    value(await act(w, resolve, { document: D1, references: [reading] }));
    value(await act(w, reportWrongResolution, { document: D1, reference: reading, entity: clerk, reason: "wrong" }));
    w.clock.advance(1000);
    value(await act(w, testify, { document: D1, reference: reading, entity: other, basis: "the minutes name Pat" }));
    const read = resolved(value(await act(w, resolutionsFor, { document: D1 })));
    assert.deepEqual(
      read.map((r) => [r.entity, r.grade.letter, r.disputed]),
      [
        [clerk, "C", null],
        [other, "D", null],
      ],
    );
  },

  "a document's resolutions and unresolved references are read in the order first pushed, each reference's strongest first":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "fund", "Alpha");
      const b = await entity(w, "fund", "Beta", ["b-key"]);
      value(
        await act(w, resolve, {
          document: D1,
          references: [ref(D1, "nobody"), ref(D1, "both", "b-key", "Alpha"), ref(D1, "alpha", null, null)],
        }),
      );
      value(
        await act(w, testify, { document: D1, reference: ref(D1, "both", "b-key", "Alpha"), entity: a, basis: "seen" }),
      );
      const read = value(await act(w, resolutionsFor, { document: D1 }));
      assert.deepEqual(
        read.map((item) => ("unresolved" in item ? [item.reference.text, null] : [item.reference.text, item.entity])),
        [
          ["nobody", null],
          ["both", b],
          ["both", a],
          ["alpha", a],
        ],
      );
      assert.deepEqual(value(await act(w, resolutionsFor, { document: D2 })), [], "a document with nothing pushed");
      refusedWith(await act(w, resolutionsFor, { document: "DOC-2026-0404" }), "document_unknown");
      w.hidden.add(D1);
      refusedWith(await act(w, resolutionsFor, { document: D1 }, w.ctx.bo), "document_unknown");
    },

  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a reference a new reading no longer gives is marked stale, still resolves in every read, and is unmarked once given again":
    async (s) => {
      const w = await world(s);
      const person = await entity(w, "person", "Pat Lee", ["Pat Lee"]);
      const [named, unknown] = [ref(D1, "Pat Lee"), ref(D1, "Nobody Known")];
      value(await act(w, resolve, { document: D1, references: [named, unknown] }));
      const marks = async () =>
        value(await act(w, resolutionsFor, { document: D1 })).map((held) => ["unresolved" in held, held.stale]);
      assert.deepEqual(await marks(), [
        [false, undefined],
        [true, undefined],
      ]);
      const gone = { document: D1, references: [named, unknown, ref(D1, "never held")] };
      const mark = await act(w, markReferencesStale, gone, w.ctx.scheduler);
      assert.deepEqual(value(mark).written, { document: D1, marked: 2 });
      const [[, at] = []] = await marks();
      assert.ok(typeof at === "string");
      assert.deepEqual(await marks(), [
        [false, at],
        [true, at],
      ]);
      w.clock.advance(1000);
      assert.equal(value(await act(w, markReferencesStale, gone)).written.marked, 0, "one marked keeps its instant");
      const [concerned] = value(await act(w, concerns, { entity: person, after: null, limit: 10 })).items;
      assert.deepEqual([concerned?.document, concerned?.strongest.stale], [D1, at]);
      value(await act(w, resolve, { document: D1, references: [named] }));
      assert.deepEqual(await marks(), [
        [false, undefined],
        [true, at],
      ]);
      const many = { document: D1, references: Array.from({ length: 501 }, () => named) };
      refusedWith(await act(w, markReferencesStale, many), "references_over");
      refusedWith(
        await act(w, markReferencesStale, { document: D1, references: [ref(D2, "x")] }),
        "arguments_malformed",
      );
      refusedWith(await act(w, markReferencesStale, { document: "DOC-2026-9999", references: [] }), "document_unknown");
    },
});
