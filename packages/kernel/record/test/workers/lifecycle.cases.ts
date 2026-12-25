// Gated deletion, annotations and the cascade: what each records, what it flags, and what it refuses.
import assert from "node:assert/strict";
import type { AnnotationId, Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addressAnnotation,
  agedFlags,
  annotate,
  annotationsOf,
  bindRecordPackage,
  bundleHistory,
  cascade,
  changeState,
  deleteBundle,
  type Promoted,
  promote,
  readBundle,
  recordReevaluation,
  registerCheck,
  registerEdgeKind,
  type StateName,
  type VersionKey,
} from "../../contract.ts";
import {
  bindTerms,
  changesIn,
  cites,
  citingCase,
  documentOf,
  type Fields,
  id,
  inline,
  inTx,
  MEMO_TYPE,
  MEMOS,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;

function create(w: World, fields: Fields = {}): Promoted {
  return value(
    inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", fields))],
        resolves: [],
      }),
    ),
  ) as Promoted;
}

/** A source, a bundle citing it, one that only severed its edge to it, and one citing the citer: two hops away. */
function graph(w: World) {
  const source = create(w);
  const citer = create(w, { references: [cites(source.bundle)] });
  const severed = create(w, { references: [cites(source.bundle, "severed")] });
  const far = create(w, { references: [cites(citer.bundle)] });
  return { source, citer, severed, far };
}

const remove = (w: World, bundle: { readonly bundle: Id<string>; readonly version: VersionKey }) =>
  inTx(w.notesStore, (tx) =>
    deleteBundle(w.notes, tx, w.ctx.ann, { bundle: bundle.bundle, base: bundle.version, reason: "A duplicate." }),
  );

// Every flag set before now: the clock moves on a millisecond, so a flag set at this instant is older than no time.
const flagsOf = (w: World) => {
  w.clock.advance(1);
  return agedFlags(w.notes, w.ctx.ann, 0, 0, 100).flags;
};

export const Cases = casesObject({
  // canon:y4j8sg — Gated deletion
  // canon:vts0jw — A deletion needs a reason, preservation and a cascade
  // canon:tnxf4b — The removal of cited material is never silent
  "a gated deletion records its reason, keeps every version, leaves the live record and flags what refers to it":
    async (s) => {
      const w = await world(s);
      const { source, citer, severed, far } = graph(w);
      w.clock.advance(5);
      const deleted = value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle: source.bundle, base: source.version, reason: "A duplicate." }),
        ),
      );
      assert.deepEqual(deleted, {
        landed: "deleted",
        entry: {
          bundle: source.bundle,
          version: source.version,
          at: "2026-12-21T09:30:00.255Z",
          by: "ann",
          reason: "A duplicate.",
        },
        flagged: [citer.bundle, severed.bundle].sort(),
        unreached: [],
      });
      refusedWith(readBundle(w.notes, w.ctx.ann, source.bundle), "bundle_unknown");
      const history = value(bundleHistory(w.notes, w.ctx.ann, source.bundle, 0, 10));
      assert.deepEqual(history.deletion, deleted.entry);
      assert.deepEqual(
        history.revisions.map((revision) => revision.version),
        [source.version],
      );
      assert.deepEqual(
        flagsOf(w).map((flag) => [flag.bundle, flag.event]),
        [
          [citer.bundle, { cause: "gated_deletion", source: source.bundle }],
          [severed.bundle, { cause: "gated_deletion", source: source.bundle }],
        ],
      );
      assert.ok(!flagsOf(w).some((flag) => flag.bundle === far.bundle), "one hop and no further");
      const again = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: citer.bundle, base: citer.version },
            writer: { writer: "authored" },
            files: [
              inline("bundle.md", documentOf("note", { references: [cites(source.bundle)], title: "Still here" })),
            ],
            resolves: [],
          }),
        ),
      );
      assert.equal(again.landed, "promoted", "an edge to a deleted bundle still resolves to what history preserves");
      assert.equal(create(w).bundle, "NOTE-2026-0005", "the deleted id is never allocated again");
    },

  "a gated deletion needs a reason and the live base, and reaches only bundles the hold owns": async (s) => {
    const w = await world(s);
    const landed = create(w);
    const remove = (base: VersionKey, reason: string, bundle = landed.bundle) =>
      inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, { bundle, base, reason }));
    refusedWith(remove(landed.version, "  "), "reason_missing");
    refusedWith(remove(landed.version, "Half of a pair: \ud83c"), "reason_missing");
    const refused = remove("NOTE-2026-0001#9" as VersionKey, "A duplicate.");
    refusedWith(refused, "base_stale");
    assert.equal(!refused.ok && refused.live, landed.version);
    refusedWith(remove(landed.version, "A duplicate.", id("NOTE-2026-0404")), "bundle_unknown");
  },

  // canon:td726h — An annotation's states
  // canon:frq7dw — Writing an annotation does not promote its target
  // canon:04ms2j — An annotation is identified by its instant and its author
  "an annotation is held pending in its target without a new version, and the count refreshes at the next write":
    async (s) => {
      const w = await world(s);
      const landed = create(w);
      const annotation = value(
        inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, landed.bundle, "Check the date.")),
      );
      assert.deepEqual(annotation, {
        id: `${landed.bundle}.ann-20261221T093000Z-bo`,
        target: landed.bundle,
        by: "bo",
        at: "2026-12-21T09:30:00.250Z",
        text: "Check the date.",
        state: "pending",
        response: null,
      });
      const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
      assert.equal(view.version, landed.version);
      assert.equal(view.openAnnotations, 0);
      const revised = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: landed.bundle, base: landed.version },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { title: "Dated" }))],
            resolves: [],
          }),
        ),
      );
      assert.equal(revised.landed, "promoted");
      const after = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
      assert.equal(after.openAnnotations, 1);
      assert.equal(after.fields.annotations_open, 1);
      assert.deepEqual(
        changesIn(w).map((change) => change.change),
        ["created", "annotated", "revised"],
      );
    },

  "an empty annotation, and a second by the same author in the same second, are refused": async (s) => {
    const w = await world(s);
    const landed = create(w);
    for (const text of [" ", "half of a pair \ud83d"]) {
      refusedWith(
        inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, landed.bundle, text)),
        "annotation_empty",
        text,
      );
    }
    value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, landed.bundle, "One.")));
    refusedWith(
      inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, landed.bundle, "Two.")),
      "annotation_held",
    );
    value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.ann, landed.bundle, "Mine.")));
    refusedWith(
      inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, id("NOTE-2026-0404"), "x")),
      "bundle_unknown",
    );
  },

  // canon:jzbc4v — Addressing an annotation records the response, when and by whom
  // canon:ddrzt8 — An annotation is never edited or deleted
  "addressing records the response, when and by whom, beside an annotation that is never changed": async (s) => {
    const w = await world(s);
    const landed = create(w);
    const annotation = value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, landed.bundle, "Typo.")));
    w.clock.advance(1000);
    const address = (response: string, which: AnnotationId = annotation.id) =>
      inTx(w.notesStore, (tx) => addressAnnotation(w.notes, tx, w.ctx.ann, which, response, false));
    for (const response of ["", "half \ude00 of a pair"]) refusedWith(address(response), "response_missing", response);
    refusedWith(address("Fixed.", "NOTE-2026-0001.ann-20261221T093000Z-zed" as AnnotationId), "annotation_unknown");
    const addressed = value(address("No change was warranted."));
    assert.deepEqual(addressed, {
      annotation: {
        ...annotation,
        state: "addressed",
        response: {
          response: "No change was warranted.",
          substantive: false,
          at: "2026-12-21T09:30:01.250Z",
          by: "ann",
        },
      },
      flagged: [],
    });
    refusedWith(address("Again."), "annotation_addressed");
    assert.deepEqual(value(annotationsOf(w.notes, w.ctx.ann, landed.bundle)), [addressed.annotation]);
  },

  // canon:aef3q8 — What sets off a cascade
  "a substantive answer runs the cascade over the annotated bundle's dependents": async (s) => {
    const w = await world(s);
    const { source, citer, severed } = graph(w);
    const annotation = value(
      inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, source.bundle, "Wrong figure.")),
    );
    const addressed = value(
      inTx(w.notesStore, (tx) =>
        addressAnnotation(w.notes, tx, w.ctx.ann, annotation.id, "Corrected the figure.", true),
      ),
    );
    assert.deepEqual(addressed.flagged, [citer.bundle, severed.bundle].sort());
    assert.deepEqual(
      flagsOf(w).map((flag) => flag.event.cause),
      ["substantive_annotation", "substantive_annotation"],
    );
  },

  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:byg757 — A cascade goes one hop
  // canon:75741y — Severing an edge discharges support, never connection
  "a cascade flags every direct dependent, severed edges included, one hop, with its instant and event": async (s) => {
    const w = await world(s);
    const { source, citer, severed } = graph(w);
    const flagged = value(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "upstream_retraction", source: source.bundle }),
      ),
    );
    assert.deepEqual(flagged, { flagged: [citer.bundle, severed.bundle].sort(), unreached: [], projectsRead: [] });
    assert.deepEqual(
      flagsOf(w),
      [
        {
          bundle: citer.bundle,
          setAt: "2026-12-21T09:30:00.250Z",
          event: { cause: "upstream_retraction", source: source.bundle },
          later: [],
        },
        {
          bundle: severed.bundle,
          setAt: "2026-12-21T09:30:00.250Z",
          event: { cause: "upstream_retraction", source: source.bundle },
          later: [],
        },
      ].sort((a, b) => a.bundle.localeCompare(b.bundle)),
    );
    refusedWith(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: id("NOTE-2026-0404") }),
      ),
      "bundle_unknown",
    );
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a recorded re-evaluation alone clears the flag": async (s) => {
    const w = await world(s);
    const { source, citer } = graph(w);
    value(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: source.bundle }),
      ),
    );
    const reevaluate = (bundle: string, base: VersionKey, note: string) =>
      inTx(w.notesStore, (tx) => recordReevaluation(w.notes, tx, w.ctx.ann, id(bundle), base, note));
    refusedWith(reevaluate(source.bundle, source.version, "Looked again."), "not_flagged");
    refusedWith(reevaluate(citer.bundle, citer.version, ""), "reason_missing");
    refusedWith(reevaluate(citer.bundle, citer.version, "Half of a pair: \ud83c"), "reason_missing");
    const stale = reevaluate(citer.bundle, "x#1" as VersionKey, "Looked again.");
    refusedWith(stale, "base_stale");
    assert.equal(!stale.ok && stale.live, citer.version);
    const flaggedView = value(readBundle(w.notes, w.ctx.ann, citer.bundle));
    assert.equal(flaggedView.fields.reeval_pending, false, "the flag reaches the document at its next write");
    const landed = value(reevaluate(citer.bundle, citer.version, "Still holds."));
    assert.equal(landed.landed, "promoted");
    assert.ok(!flagsOf(w).some((flag) => flag.bundle === citer.bundle));
    assert.equal(value(readBundle(w.notes, w.ctx.ann, citer.bundle)).fields.reeval_pending, false);
    refusedWith(reevaluate(citer.bundle, landed.version, "Again."), "not_flagged");
    refusedWith(reevaluate("NOTE-2026-0404", citer.version, "x"), "bundle_unknown");
  },

  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  "aged flags are those older than the age given, paged": async (s) => {
    const w = await world(s);
    const { source, citer, severed } = graph(w);
    value(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: source.bundle }),
      ),
    );
    w.clock.advance(10_000);
    assert.deepEqual(agedFlags(w.notes, w.ctx.ann, 20_000, 0, 10).flags, []);
    const first = agedFlags(w.notes, w.ctx.ann, 5_000, 0, 1);
    assert.deepEqual(
      first.flags.map((flag) => flag.bundle),
      [citer.bundle],
    );
    const second = agedFlags(w.notes, w.ctx.ann, 5_000, first.next, 1);
    assert.deepEqual(
      second.flags.map((flag) => flag.bundle),
      [severed.bundle],
    );
    assert.deepEqual(agedFlags(w.notes, w.ctx.ann, 5_000, second.next, 1).flags, []);
  },
  // canon:aj9ta0 — Every edge's target resolves
  // canon:1zq178 — A retired object is not citable by any path
  "a bundle removed by gated deletion is never newly cited": async (s) => {
    const w = await world(s);
    const source = create(w);
    value(remove(w, source));
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", { references: [cites(source.bundle)] }))],
        resolves: [],
      }),
    );
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["edge_target_deleted"]);
  },

  // canon:aj9ta0 — Every edge's target resolves
  "an edge to a deleted bundle stands only as it was held before, severed or not, and none of another kind joins it":
    async (s) => {
      const w = await world(s);
      const supports = value(registerEdgeKind(w.notes, "supports", "The source supports it." as never));
      const source = create(w);
      const holder = create(w, { references: [cites(source.bundle)] });
      value(remove(w, source));
      const codes = (outcome: ReturnType<typeof writeNote>) =>
        outcome.ok ? [] : outcome.findings?.map(({ code }) => code);
      const severed = cites(source.bundle, "severed");
      assert.deepEqual(codes(writeNote(w, { fields: { references: [severed] } })), ["edge_target_deleted"]);
      const target = { bundle: holder.bundle, base: holder.version };
      for (const status of ["confirmed", "severed"]) {
        const joined = [cites(source.bundle), { ...cites(source.bundle, status), kind: supports }];
        assert.deepEqual(codes(writeNote(w, { target, fields: { references: joined } })), ["edge_target_deleted"]);
      }
      assert.deepEqual(codes(writeNote(w, { target, fields: { references: [severed] } })), []);
    },

  // canon:vts0jw — A deletion needs a reason, preservation and a cascade
  // canon:tnxf4b — The removal of cited material is never silent
  "a gated deletion names the dependents held in another team-wide scope, which its commit cannot flag": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const source = create(w);
    const citer = create(w, { references: [cites(source.bundle)] });
    const term = value(
      inTx(terms.store, (tx) =>
        promote(terms.hold, tx, w.ctx.ann, {
          target: { create: "term" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("term", { references: [cites(source.bundle)] }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const kase = citingCase(w, PROJECT_A, source.bundle);
    citingCase(w, PROJECT_B, source.bundle);
    const deleted = value(remove(w, source));
    assert.deepEqual(deleted.flagged, [citer.bundle]);
    assert.deepEqual(deleted.unreached, [kase.bundle, term.bundle].sort(), "and none of a project ann may not see");
  },

  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:tnxf4b — The removal of cited material is never silent
  "an event reaching a bundle already flagged is read beside the event that set the flag": async (s) => {
    const w = await world(s);
    const { source, citer } = graph(w);
    value(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: source.bundle }),
      ),
    );
    w.clock.advance(7);
    const deleted = value(remove(w, source));
    assert.ok(deleted.flagged.includes(citer.bundle));
    const flag = flagsOf(w).find((one) => one.bundle === citer.bundle);
    assert.deepEqual(flag?.event, { cause: "source_status", source: source.bundle });
    assert.equal(flag?.setAt, "2026-12-21T09:30:00.250Z");
    assert.deepEqual(flag?.later, [
      { at: "2026-12-21T09:30:00.257Z", event: { cause: "gated_deletion", source: source.bundle } },
    ]);
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a revision, a state change or an annotation of a flagged bundle keeps its flag and writes it pending": async (s) => {
    const w = await world(s);
    const { source, citer } = graph(w);
    value(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: source.bundle }),
      ),
    );
    const revised = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: citer.bundle, base: citer.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { references: [cites(source.bundle)], title: "Revised" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    assert.equal(value(readBundle(w.notes, w.ctx.ann, citer.bundle)).fields.reeval_pending, true);
    value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, citer.bundle, "Does this still hold?")));
    const moved = value(
      inTx(w.notesStore, (tx) =>
        changeState(w.notes, tx, w.ctx.ann, {
          bundle: citer.bundle,
          base: revised.version,
          to: "verified" as StateName,
          reason: "It was checked.",
        }),
      ),
    );
    const view = value(readBundle(w.notes, w.ctx.ann, citer.bundle));
    assert.equal(view.version, moved.version);
    assert.equal(view.fields.reeval_pending, true);
    assert.ok(
      flagsOf(w).some((flag) => flag.bundle === citer.bundle),
      "only a recorded re-evaluation clears it",
    );
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a re-evaluation of a bundle another package owns, or one the gate finds an error in, is refused": async (s) => {
    const w = await world(s);
    value(
      registerCheck(w.notes, {
        name: "revision_titled",
        invariant: 9,
        appliesTo: "every",
        scopes: ["corpus"],
        readsAcross: [],
        codes: ["untitled"],
        judge: (subject) =>
          subject.replaces !== null && subject.fields.title === "Untitled"
            ? [{ code: "untitled" as const, severity: "error" as const, path: null }]
            : [],
      }),
    );
    const memos = value(bindRecordPackage(w.record, w.stores.corpus, MEMOS(), [MEMO_TYPE]));
    const source = create(w);
    const citer = create(w, { references: [cites(source.bundle)], title: "Untitled" });
    value(
      inTx(w.notesStore, (tx) =>
        cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: source.bundle }),
      ),
    );
    refusedWith(
      inTx(w.notesStore, (tx) => recordReevaluation(memos, tx, w.ctx.ann, citer.bundle, citer.version, "Looked.")),
      "type_not_owned",
    );
    const refused = inTx(w.notesStore, (tx) =>
      recordReevaluation(w.notes, tx, w.ctx.ann, citer.bundle, citer.version, "Looked."),
    );
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["untitled"]);
    assert.ok(flagsOf(w).some((flag) => flag.bundle === citer.bundle));
  },
});
