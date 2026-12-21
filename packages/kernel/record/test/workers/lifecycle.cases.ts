// Gated deletion, annotations and the cascade: what each records, what it flags, and what it refuses.
import assert from "node:assert/strict";
import type { AnnotationId, ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addressAnnotation,
  agedFlags,
  annotate,
  annotationsOf,
  bundleHistory,
  cascade,
  changesAfter,
  deleteBundle,
  type Promoted,
  promote,
  readBundle,
  recordReevaluation,
  type VersionKey,
} from "../../contract.ts";
import { cites, documentOf, type Fields, id, inline, inTx, refusedWith, value, type World, world } from "./support.ts";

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
        changesAfter(w.notes, null, 10).changes.map((change) => change.change),
        ["created", "annotated", "revised"],
      );
    },

  "an empty annotation, and a second by the same author in the same second, are refused": async (s) => {
    const w = await world(s);
    const landed = create(w);
    refusedWith(
      inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, landed.bundle, " ")),
      "annotation_empty",
    );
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
    refusedWith(address(""), "response_missing");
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
    assert.deepEqual(flagged, [citer.bundle, severed.bundle].sort());
    assert.deepEqual(
      flagsOf(w),
      [
        {
          bundle: citer.bundle,
          setAt: "2026-12-21T09:30:00.250Z",
          event: { cause: "upstream_retraction", source: source.bundle },
        },
        {
          bundle: severed.bundle,
          setAt: "2026-12-21T09:30:00.250Z",
          event: { cause: "upstream_retraction", source: source.bundle },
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
});
