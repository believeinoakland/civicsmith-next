// A passage is cited only from a document released for use and only inside it: every op that cites one asks the
// registered judge, admits what the judge cannot tell as unchecked, and refuses while no judge is registered.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addIdentifier,
  concerns,
  declareRelation,
  entitiesByAlias,
  readEntity,
  referencesIn,
  registerPassageJudge,
  relationsHeld,
  relationsOf,
  reportWrongResolution,
  resolutionsFor,
  resolve,
  testify,
} from "../../contract.ts";
import { act, entity, OUTSIDE, onPage, ref, refusedWith, UNCHECKED, value, type World, world } from "./support.ts";

const DOC = "DOC-2026-0001";

/** Each op that cites a passage, called on two entities with a citation in `DOC`. */
async function citing(w: World) {
  const person = await entity(w, "person", "Pat Lee", ["Pat Lee"]);
  const body = await entity(w, "body", "Harbor Council");
  return {
    person,
    relation: (cites: unknown = onPage(DOC, 0)) =>
      act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits on it", cites }),
    identifier: (basis: unknown = onPage(DOC, 0)) =>
      act(w, addIdentifier, { entity: person, space: "vendor", value: "V-000012", valid: null, basis }),
    resolved: () => act(w, resolve, { document: DOC, references: [ref(DOC, "Pat Lee"), ref(DOC, "Nobody Known")] }),
    testified: () =>
      act(w, testify, { document: DOC, reference: ref(DOC, "the chair"), entity: person, basis: "I was there" }),
  };
}

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a passage of a document not released for use, or outside its document, is not cited and nothing is written": async (
    state,
  ) => {
    const w = await world(state);
    const acts = await citing(w);
    const { ok: _, ...outside } = OUTSIDE;
    for (const [answer, why] of [
      ["held", { code: "document_not_in_use", items: [DOC], heldFor: "awaiting_scan" }],
      ["outside", { code: "passage_outside", items: [DOC], outside }],
    ] as const) {
      w.judged.set(DOC, answer);
      for (const cite of [acts.relation, acts.identifier, acts.resolved, acts.testified])
        assert.deepEqual(await cite(), { ok: false, ...why });
    }
    assert.deepEqual(value(await act(w, relationsOf, { entity: acts.person })), []);
    assert.deepEqual(value(await act(w, readEntity, { entity: acts.person })).identifiers, []);
    assert.deepEqual(value(await act(w, resolutionsFor, { document: DOC })), []);
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage the judge cannot tell of is cited, and every read of the fact says it is unchecked": async (state) => {
    const w = await world(state);
    const acts = await citing(w);
    w.judged.set(DOC, "untold");
    assert.deepEqual(value(await acts.identifier()).written.identifier.unchecked, UNCHECKED);
    value(await acts.relation());
    const pushed = value(await acts.resolved()).written;
    assert.deepEqual(
      pushed.map((held) => ["unresolved" in held, held.unchecked]),
      [
        [false, UNCHECKED],
        [true, UNCHECKED],
      ],
    );
    assert.deepEqual(value(await acts.testified()).written.unchecked, UNCHECKED);
    w.judged.clear();
    const [relation] = value(await act(w, relationsOf, { entity: acts.person }));
    // A package that works something out by itself, with no member asking, reads the same.
    assert.deepEqual(value(relationsHeld(w.entities, w.ctx.scheduler, acts.person)), [relation]);
    assert.deepEqual(relation?.unchecked, UNCHECKED);
    assert.deepEqual(value(await act(w, readEntity, { entity: acts.person })).identifiers[0]?.unchecked, UNCHECKED);
    assert.deepEqual(
      value(await act(w, resolutionsFor, { document: DOC })).map((held) => held.unchecked),
      [UNCHECKED, UNCHECKED, UNCHECKED],
    );
    const [concerned] = value(await act(w, concerns, { entity: acts.person, after: null, limit: 10 })).items;
    assert.deepEqual(concerned?.strongest.unchecked, UNCHECKED);
    // A citation the call may not see is not told of, and neither is that it went unchecked.
    w.hidden.add(DOC);
    const [unseen] = value(await act(w, relationsOf, { entity: acts.person }, w.ctx.bo));
    assert.deepEqual([unseen?.cites, unseen !== undefined && "unchecked" in unseen], [null, false]);
    const [held] = value(await act(w, readEntity, { entity: acts.person }, w.ctx.bo)).identifiers;
    assert.deepEqual([held?.basis, held !== undefined && "unchecked" in held], [null, false]);
  },

  "a passage found inside its document is cited with no mark": async (state) => {
    const w = await world(state);
    const acts = await citing(w);
    const [resolved] = value(await acts.resolved()).written;
    assert.ok(resolved !== undefined && !("unchecked" in resolved));
    value(await acts.relation());
    const [relation] = value(await act(w, relationsOf, { entity: acts.person }));
    assert.ok(relation !== undefined && relation.cites !== null && !("unchecked" in relation));
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "with no judge registered every citation is refused, and an act citing nothing is done": async (state) => {
    const w = await world(state, { passageJudge: false });
    const acts = await citing(w);
    for (const cite of [acts.relation, acts.identifier, acts.resolved, acts.testified])
      refusedWith<unknown, string, object>(await cite(), "passages_unreadable");
    value(await acts.relation(null));
    value(await acts.identifier(null));
    value(
      registerPassageJudge(
        w.entities,
        async () => ({ ok: true, value: { bounds: { ok: true, within: "inside" } } }),
        () => ({ inUse: true, heldFor: null }),
      ),
    );
    value(await acts.resolved());
    assert.deepEqual(
      registerPassageJudge(
        w.entities,
        async () => ({ ok: true, value: { bounds: { ok: true, within: "inside" } } }),
        () => ({ inUse: true, heldFor: null }),
      ),
      { ok: false, code: "passage_judge_registered" },
    );
  },

  "a document withdrawn from use keeps its facts read, and one of them may still be reported wrong": async (state) => {
    const w = await world(state);
    const acts = await citing(w);
    value(await acts.resolved());
    w.judged.set(DOC, "held");
    const held = value(await act(w, resolutionsFor, { document: DOC }));
    assert.equal(held.length, 2);
    // The same through the handle, and nothing to a call that may not see the document.
    assert.deepEqual(referencesIn(w.entities, w.ctx.ann, DOC as never), held);
    w.hidden.add(DOC);
    assert.deepEqual(referencesIn(w.entities, w.ctx.bo, DOC as never), []);
    w.hidden.delete(DOC);
    assert.equal(value(await act(w, concerns, { entity: acts.person, after: null, limit: 10 })).items.length, 1);
    value(
      await act(w, reportWrongResolution, {
        document: DOC,
        reference: ref(DOC, "Pat Lee"),
        entity: acts.person,
        reason: "another Pat Lee",
      }),
    );
  },

  // canon:9h9mg8 — From readings to entities
  "the scheduler resolves a document's references in the background, and testifies to none": async (state) => {
    const w = await world(state);
    const person = await entity(w, "person", "Pat Lee", ["Pat Lee"]);
    const [held] = value(
      await act(w, resolve, { document: DOC, references: [ref(DOC, "Pat Lee")] }, w.ctx.scheduler),
    ).written;
    assert.ok(held !== undefined && "entity" in held && held.entity === person);
    refusedWith(
      await act(
        w,
        testify,
        { document: DOC, reference: ref(DOC, "the chair"), entity: person, basis: "x" },
        w.ctx.scheduler,
      ),
      "class_refused",
    );
    assert.equal(value(await act(w, entitiesByAlias, { alias: "pat lee" })).length, 1);
  },

  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  "an extent the passage grammar does not read is malformed": async (state) => {
    const w = await world(state);
    const acts = await citing(w);
    for (const extent of [
      { kind: "pdf-page", ref: "page 1" },
      { kind: "pdf-page", ref: "page 1", page: -1 },
      { kind: "document", ref: " " },
    ])
      refusedWith(await acts.relation({ document: DOC, extent }), "arguments_malformed");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document withdrawn from use while its passages are read is not cited": async (state) => {
    const w = await world(state, { passageJudge: false });
    const acts = await citing(w);
    const withdrawn = new Set<string>();
    value(
      registerPassageJudge(
        w.entities,
        async (_ctx, { document }) => {
          withdrawn.add(document);
          return { ok: true, value: { bounds: { ok: true, within: "inside" } } };
        },
        (_ctx, document) =>
          withdrawn.has(document) ? { inUse: false, heldFor: "scan_failed" } : { inUse: true, heldFor: null },
      ),
    );
    for (const cite of [acts.relation, acts.identifier, acts.resolved, acts.testified])
      assert.deepEqual(await cite(), {
        ok: false,
        code: "document_not_in_use",
        items: [DOC],
        heldFor: "scan_failed",
      });
    assert.deepEqual(value(await act(w, relationsOf, { entity: acts.person })), []);
    assert.deepEqual(value(await act(w, readEntity, { entity: acts.person })).identifiers, []);
    assert.deepEqual(value(await act(w, resolutionsFor, { document: DOC })), []);
  },
});
