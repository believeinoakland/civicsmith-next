// A team-wide bundle whose sight is restricted to named projects (harvest map §6 item 272): a confidential policy's
// norm bundle in the meaning scope, seen only by a caller who sees one of its projects, through every read, its
// history and dependents, the change feed, the flags and citations a write names, and the audit.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PackageStore } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agedFlags,
  annotate,
  annotationsOf,
  auditPage,
  bundleHistory,
  cascade,
  changeState,
  changesAfter,
  classifyDivergence,
  type Diverged,
  deleteBundle,
  dependentsOf,
  judge,
  onProject,
  type Promoted,
  promote,
  type RecordHold,
  readBundle,
  readFile,
  registerAuditCheck,
  type StateName,
  type VersionKey,
} from "../../contract.ts";
import {
  bindTerms,
  caseStore,
  cites,
  documentOf,
  type Fields,
  id,
  inline,
  inTx,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
  type World,
  world,
} from "./support.ts";

const TERM = "term" as ObjectTypeName;
const NOTE = "note" as ObjectTypeName;
const CASE = "case" as ObjectTypeName;

type Terms = { readonly store: PackageStore; readonly hold: RecordHold };

/** A term written by the caller given, restricted to the projects given (none when absent). */
function term(
  w: World,
  terms: Terms,
  restrictedTo?: readonly Id<string>[],
  fields: Fields = {},
  ctx: CallContext = w.ctx.ann,
) {
  return inTx(terms.store, (tx) =>
    promote(terms.hold, tx, ctx, {
      target:
        restrictedTo === undefined
          ? { create: TERM, year: 2026, slug: null }
          : { create: TERM, year: 2026, slug: null, restrictedTo },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("term", { schema: "term@1", ...fields }))],
      resolves: [],
    }),
  );
}

const landed = (outcome: ReturnType<typeof term>): Promoted => value(outcome) as Promoted;

function note(w: World, fields: Fields = {}): Promoted {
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

function revise(w: World, terms: Terms, bundle: Id<string>, base: VersionKey, ctx: CallContext) {
  return inTx(terms.store, (tx) =>
    promote(terms.hold, tx, ctx, {
      target: { bundle, base },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: bundle, title: "Revised" }))],
      resolves: [],
    }),
  );
}

export const Cases = casesObject({
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a team-wide bundle restricted to named projects is read only by a caller who sees one of them": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const open = landed(term(w, terms));
    const secret = landed(term(w, terms, [PROJECT_A]));
    const both = landed(term(w, terms, [PROJECT_B, PROJECT_A]));

    assert.equal(value(readBundle(terms.hold, w.ctx.bo, open.bundle)).restrictedTo, null);
    const seen = value(readBundle(terms.hold, w.ctx.ann, secret.bundle));
    assert.deepEqual(seen.restrictedTo, [PROJECT_A]);
    assert.equal(seen.project, null, "still team-wide, recorded under no project");
    assert.deepEqual(value(readBundle(terms.hold, w.ctx.scheduler, secret.bundle)).restrictedTo, [PROJECT_A]);
    refusedWith(
      readBundle(terms.hold, w.ctx.bo, secret.bundle),
      "bundle_unknown",
      "a skeleton of the project is not sight",
    );
    assert.deepEqual(value(readBundle(terms.hold, w.ctx.bo, both.bundle)).restrictedTo, [PROJECT_B, PROJECT_A]);
    assert.equal(value(readBundle(terms.hold, w.ctx.ann, both.bundle)).id, both.bundle);

    assert.equal(value(readFile(terms.hold, w.ctx.ann, secret.bundle, "bundle.md")).file.path, "bundle.md");
    refusedWith(readFile(terms.hold, w.ctx.bo, secret.bundle, "bundle.md"), "bundle_unknown");
    assert.deepEqual(value(annotationsOf(terms.hold, w.ctx.ann, secret.bundle)), []);
    refusedWith(annotationsOf(terms.hold, w.ctx.bo, secret.bundle), "bundle_unknown");
    assert.equal(value(bundleHistory(terms.hold, w.ctx.ann, secret.bundle, 0, 10)).revisions.length, 1);
    refusedWith(bundleHistory(terms.hold, w.ctx.bo, secret.bundle, 0, 10), "bundle_unknown");
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a restriction is fixed at creation: a revision keeps it, a replayed creation may carry it, and its history after a gated deletion is seen as the bundle was":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const secret = landed(term(w, terms, [PROJECT_A]));
      const revised = landed(revise(w, terms, secret.bundle, secret.version, w.ctx.ann));
      const view = value(readBundle(terms.hold, w.ctx.ann, secret.bundle));
      assert.equal(view.version, revised.version);
      assert.deepEqual(view.restrictedTo, [PROJECT_A]);
      refusedWith(readBundle(terms.hold, w.ctx.bo, secret.bundle), "bundle_unknown");

      const replayed = landed(
        inTx(terms.store, (tx) =>
          promote(terms.hold, tx, w.ctx.scheduler, {
            target: { replay: TERM, id: id("TERM-2020-0007"), restrictedTo: [PROJECT_A] },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: "TERM-2020-0007" }))],
            resolves: [],
          }),
        ),
      );
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.ann, replayed.bundle)).restrictedTo, [PROJECT_A]);
      refusedWith(readBundle(terms.hold, w.ctx.bo, replayed.bundle), "bundle_unknown");

      value(
        inTx(terms.store, (tx) =>
          deleteBundle(terms.hold, tx, w.ctx.ann, {
            bundle: secret.bundle,
            base: revised.version,
            reason: "Withdrawn by its source.",
          }),
        ),
      );
      refusedWith(readBundle(terms.hold, w.ctx.ann, secret.bundle), "bundle_unknown", "deleted");
      const history = value(bundleHistory(terms.hold, w.ctx.ann, secret.bundle, 0, 10));
      assert.equal(history.deletion?.reason, "Withdrawn by its source.");
      assert.equal(history.revisions.length, 2);
      refusedWith(bundleHistory(terms.hold, w.ctx.bo, secret.bundle, 0, 10), "bundle_unknown");
      assert.equal(value(bundleHistory(terms.hold, w.ctx.operator, secret.bundle, 0, 10)).revisions.length, 2);
    },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a caller who may not see a restricted bundle can write nothing to it, as if it were not held": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const secret = landed(term(w, terms, [PROJECT_A]));
    refusedWith(revise(w, terms, secret.bundle, secret.version, w.ctx.bo), "bundle_unknown", "a revision");
    refusedWith(
      inTx(terms.store, (tx) => annotate(terms.hold, tx, w.ctx.bo, secret.bundle, "Is this current?")),
      "bundle_unknown",
      "an annotation",
    );
    refusedWith(
      inTx(terms.store, (tx) =>
        changeState(terms.hold, tx, w.ctx.bo, {
          bundle: secret.bundle,
          base: secret.version,
          to: "retired" as StateName,
          reason: "No longer used.",
        }),
      ),
      "bundle_unknown",
      "a state change",
    );
    refusedWith(
      inTx(terms.store, (tx) =>
        deleteBundle(terms.hold, tx, w.ctx.bo, { bundle: secret.bundle, base: secret.version, reason: "Gone." }),
      ),
      "bundle_unknown",
      "a gated deletion",
    );
    refusedWith(
      inTx(terms.store, (tx) => cascade(terms.hold, tx, w.ctx.bo, { cause: "source_status", source: secret.bundle })),
      "bundle_unknown",
      "a cascade from it",
    );
    refusedWith(
      judge(terms.hold, w.ctx.bo, {
        target: { bundle: secret.bundle, base: secret.version },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: secret.bundle }))],
        resolves: [],
      }),
      "bundle_unknown",
      "judging a revision",
    );
    landed(revise(w, terms, secret.bundle, secret.version, w.ctx.ann));
    const branch = value(revise(w, terms, secret.bundle, secret.version, w.ctx.ann)) as Diverged;
    assert.equal(branch.landed, "diverged");
    assert.equal(
      value(classifyDivergence(terms.hold, w.ctx.ann, secret.bundle, branch.branch)).divergence,
      "overlapping",
    );
    refusedWith(classifyDivergence(terms.hold, w.ctx.bo, secret.bundle, branch.branch), "bundle_unknown");
    assert.equal(value(readBundle(terms.hold, w.ctx.ann, secret.bundle)).openAnnotations, 0, "nothing was written");
  },

  // canon:qa6me6 — An edge is written on the object that depends on its target
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:tnxf4b — The removal of cited material is never silent
  "a restricted dependent is named, among dependents, citations and flags, only to a caller who may see it, and is flagged all the same":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const source = note(w);
      const shared = landed(term(w, terms));
      const citer = landed(term(w, terms, [PROJECT_A], { references: [cites(source.bundle), cites(shared.bundle)] }));

      const from = (edges: readonly { readonly from: Id<string> }[]) => edges.map((edge) => edge.from);
      assert.deepEqual(from(value(dependentsOf(w.notes, w.ctx.ann, source.bundle))), [citer.bundle]);
      assert.deepEqual(from(value(dependentsOf(w.notes, w.ctx.bo, source.bundle))), []);
      assert.deepEqual(from(value(dependentsOf(terms.hold, w.ctx.ann, shared.bundle))), [citer.bundle]);
      assert.deepEqual(from(value(dependentsOf(terms.hold, w.ctx.bo, shared.bundle))), []);

      const retire = (ctx: CallContext) =>
        inTx(terms.store, (tx) =>
          changeState(terms.hold, tx, ctx, {
            bundle: shared.bundle,
            base: shared.version,
            to: "retired" as StateName,
            reason: "No longer used.",
          }),
        );
      const refusedBo = retire(w.ctx.bo);
      assert.deepEqual(refusedBo.ok ? null : [refusedBo.code, refusedBo.citedBy], ["retirement_cited", []]);
      const refusedAnn = retire(w.ctx.ann);
      assert.deepEqual(refusedAnn.ok ? null : [refusedAnn.code, refusedAnn.citedBy], [
        "retirement_cited",
        [citer.bundle],
      ]);

      // In the same scope: flagged, and named only to a caller who may see it.
      const flaggedFor = (ctx: CallContext) =>
        value(
          inTx(terms.store, (tx) => cascade(terms.hold, tx, ctx, { cause: "source_status", source: shared.bundle })),
        );
      assert.deepEqual(flaggedFor(w.ctx.bo), []);
      assert.deepEqual(flaggedFor(w.ctx.ann), [citer.bundle]);
      w.clock.advance(1000);
      const flags = (ctx: CallContext) => agedFlags(terms.hold, ctx, 0, 0, 100).flags.map((flag) => flag.bundle);
      assert.deepEqual(flags(w.ctx.scheduler), [citer.bundle], "flagged by bo's cascade too");
      assert.deepEqual(flags(w.ctx.bo), []);
      assert.deepEqual(flags(w.ctx.ann), [citer.bundle]);

      // In another scope: named as unreached only to a caller who may see it.
      const removed = value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.bo, { bundle: source.bundle, base: source.version, reason: "A duplicate." }),
        ),
      );
      assert.deepEqual([removed.flagged, removed.unreached], [[], []]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "a gated deletion names a restricted dependent in another scope to a caller who may see it": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const source = note(w);
    const citer = landed(term(w, terms, [PROJECT_A], { references: [cites(source.bundle)] }));
    const removed = value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: source.bundle, base: source.version, reason: "A duplicate." }),
      ),
    );
    assert.deepEqual([removed.flagged, removed.unreached], [[], [citer.bundle]]);
  },

  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "the change feed carries each bundle's restriction, and read under a context passes over what it may not see": async (
    s,
  ) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const open = landed(term(w, terms));
    const secret = landed(term(w, terms, [PROJECT_A]));
    const after = landed(term(w, terms));

    const all = changesAfter(terms.hold, null, 10);
    assert.deepEqual(
      all.changes.map((change) => [change.bundle, change.restrictedTo]),
      [
        [open.bundle, null],
        [secret.bundle, [PROJECT_A]],
        [after.bundle, null],
      ],
    );
    const forBo = changesAfter(terms.hold, null, 10, w.ctx.bo);
    assert.deepEqual(
      forBo.changes.map((change) => change.bundle),
      [open.bundle, after.bundle],
    );
    assert.equal(forBo.next, all.next);
    assert.deepEqual(
      changesAfter(terms.hold, null, 10, w.ctx.ann).changes.map((change) => change.bundle),
      [open.bundle, secret.bundle, after.bundle],
    );
    // A page holding only rows it may not see is empty, and its position still moves past them.
    const first = changesAfter(terms.hold, null, 1, w.ctx.bo);
    const skipped = changesAfter(terms.hold, first.next, 1, w.ctx.bo);
    assert.deepEqual(skipped.changes, []);
    assert.ok((skipped.next ?? 0) > (first.next ?? 0));
    assert.deepEqual(
      changesAfter(terms.hold, skipped.next, 1, w.ctx.bo).changes.map((change) => change.bundle),
      [after.bundle],
    );
  },

  // canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
  "the audit's findings on a restricted bundle carry its restriction": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    value(
      registerAuditCheck(terms.hold, {
        name: "every_term",
        invariant: 12,
        appliesTo: "every",
        scopes: ["meaning"],
        readsAcross: [],
        codes: ["seen"],
        judge: async () => [{ code: "seen", severity: "warning", path: null }],
      }),
    );
    const open = landed(term(w, terms));
    const secret = landed(term(w, terms, [PROJECT_A, PROJECT_B]));
    const page = await auditPage(w.record, async (_: Sha256Hex) => true, [], 0, 50);
    const mine = page.findings.filter((found) => found.finding.code === "seen");
    assert.deepEqual(
      mine.map((found) => [found.bundle, found.restrictedTo]).sort(),
      [
        [open.bundle, null],
        [secret.bundle, [PROJECT_A, PROJECT_B]],
      ].sort(),
    );
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a restriction is asked only of a team-wide creation, naming at least one project, each once; a refusal writes nothing":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      refusedWith(
        inTx(caseStore(w), (tx) =>
          promote(onProject(w.casesHold, PROJECT_A), tx, w.ctx.ann, {
            target: { create: CASE, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("case", { schema: "case@1" }))],
            resolves: [],
          }),
        ),
        "restriction_misplaced",
      );
      const malformed: [string, unknown][] = [
        ["no project", []],
        ["a project twice", [PROJECT_A, PROJECT_A]],
        ["an empty id", [""]],
        ["an id with surrounding space", [` ${PROJECT_A}`]],
        ["an id that is no string", [7]],
        ["no list", PROJECT_A],
        ["null", null],
      ];
      for (const [why, restrictedTo] of malformed) {
        refusedWith(term(w, terms, restrictedTo as never), "restriction_malformed", why);
      }
      // Judging writes nothing and passes over what only a landing write is refused for, as it does for every refusal.
      const judged = judge(terms.hold, w.ctx.ann, {
        target: { create: TERM, year: 2026, slug: null, restrictedTo: [] },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("term", { schema: "term@1" }))],
        resolves: [],
      });
      assert.ok(judged.ok);
      assert.deepEqual(changesAfter(terms.hold, null, 10).changes, [], "nothing was written");
      // The first creation after them takes the first id: no refusal spent one.
      assert.equal(landed(term(w, terms, [PROJECT_A])).bundle, "TERM-2026-0001");
    },
});
