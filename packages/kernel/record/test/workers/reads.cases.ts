// Reads under sight, a project's own hold, edges read from their target's side, history and the change feed by page.
import assert from "node:assert/strict";
import { type ObjectTypeName, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  annotate,
  annotationsOf,
  bundleHistory,
  changesAfter,
  classifyDivergence,
  deleteBundle,
  dependentsOf,
  type FeedPosition,
  flagOn,
  onProject,
  type Promoted,
  promote,
  readBundle,
  readFile,
  registerFileReferences,
  type VersionKey,
} from "../../contract.ts";
import {
  bindTerms,
  caseStore,
  changesIn,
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

const NOTE = "note" as ObjectTypeName;
const CASE = "case" as ObjectTypeName;
const TERM = "term" as ObjectTypeName;

function note(w: World, fields: Fields = {}, extra: Parameters<typeof promote>[3]["files"] = []): Promoted {
  return value(
    inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", fields)), ...extra],
        resolves: [],
      }),
    ),
  ) as Promoted;
}

function caseOf(w: World, fields: Fields = {}, project = PROJECT_A) {
  return inTx(caseStore(w, project), (tx) =>
    promote(onProject(w.casesHold, project), tx, w.ctx.ann, {
      target: { create: CASE, year: 2026, slug: null },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("case", { schema: "case@1", ...fields }))],
      resolves: [],
    }),
  );
}

export const Cases = casesObject({
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a project's bundle is read only by a caller who participates in it, and only through its project's hold": async (
    s,
  ) => {
    const w = await world(s);
    const landed = value(caseOf(w)) as Promoted;
    const view = value(readBundle(w.cases, w.ctx.ann, landed.bundle));
    assert.equal(view.project, PROJECT_A);
    refusedWith(readBundle(w.cases, w.ctx.bo, landed.bundle), "bundle_unknown", "a skeleton project is out of sight");
    assert.equal(value(readBundle(w.cases, w.ctx.scheduler, landed.bundle)).id, landed.bundle);
    refusedWith(
      readBundle(onProject(w.casesHold, PROJECT_B), w.ctx.scheduler, landed.bundle),
      "bundle_unknown",
      "another project's hold does not reach it",
    );
    refusedWith(readBundle(w.casesHold, w.ctx.scheduler, landed.bundle), "bundle_unknown", "a hold not opened");
    refusedWith(flagOn(w.casesHold, w.ctx.scheduler, note(w).bundle), "bundle_unknown", "nor its flag, a note's too");
    assert.throws(
      () =>
        inTx(caseStore(w), (tx) =>
          promote(w.casesHold, tx, w.ctx.ann, {
            target: { create: CASE, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("case", { schema: "case@1" }))],
            resolves: [],
          }),
        ),
      /opened on a project/,
    );
    assert.equal(onProject(w.notes, PROJECT_A), w.notes, "a team-wide hold is returned as it is");
    const noteLanded = note(w);
    assert.equal(value(readBundle(w.notes, w.ctx.bo, noteLanded.bundle)).project, null, "team-wide, seen by all");
  },

  // canon:aj9ta0 — Every edge's target resolves
  // canon:qa6me6 — An edge is written on the object that depends on its target
  "a project's bundle cites team-wide material, which reads its dependents across scopes": async (s) => {
    const w = await world(s);
    const source = note(w);
    const landed = value(caseOf(w, { references: [cites(source.bundle)] })) as Promoted;
    // From a team-wide hold, a citation held in a project's scope is not read: the record lists no project, so it is
    // read only through a hold opened on that project.
    assert.deepEqual(value(dependentsOf(w.notes, w.ctx.scheduler, source.bundle)), []);
    const citer = note(w, { references: [cites(source.bundle)] });
    assert.deepEqual(value(dependentsOf(w.notes, w.ctx.bo, source.bundle)), [
      { from: citer.bundle, edge: { kind: "cites", target: source.bundle, status: "confirmed", note: "rests on it" } },
    ]);
    assert.deepEqual(value(dependentsOf(w.cases, w.ctx.ann, landed.bundle)), []);
    refusedWith(dependentsOf(w.notes, w.ctx.ann, id("NOTE-2026-0404")), "bundle_unknown");
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:s12nnt — The record keeps one set of bundle tables in each scope
  // canon:qa6me6 — An edge is written on the object that depends on its target
  "a hold reads a bundle and its dependents in every team-wide scope, and in its own project, under the call's sight":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      value(registerFileReferences(w.notes, NOTE, () => []));
      const source = note(w, {}, [
        inline("notes.txt", "seen"),
        { held: "large", path: "scan.pdf", sha256: sha256("not held anywhere"), bytes: 123_456 },
      ]);
      const view = value(readBundle(terms.hold, w.ctx.bo, source.bundle));
      assert.deepEqual(
        [view.id, view.type, view.project],
        [source.bundle, NOTE, null],
        "a corpus bundle, from meaning",
      );
      assert.equal(value(readFile(terms.hold, w.ctx.bo, source.bundle, "notes.txt")).text, "seen");
      refusedWith(readFile(terms.hold, w.ctx.bo, source.bundle, "scan.pdf"), "file_large", "from another scope");
      refusedWith(readFile(terms.hold, w.ctx.bo, source.bundle, "absent.txt"), "file_unknown", "from another scope");
      assert.deepEqual(value(annotationsOf(terms.hold, w.ctx.bo, source.bundle)), []);
      const annotation = value(
        inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, source.bundle, "Check the date.")),
      );
      assert.deepEqual(
        value(annotationsOf(terms.hold, w.ctx.bo, source.bundle)),
        [annotation],
        "the annotation held beside the bundle, read from another scope",
      );
      assert.deepEqual(
        value(bundleHistory(terms.hold, w.ctx.bo, source.bundle, 0, 10)).revisions.map((one) => one.version),
        [source.version],
      );
      const termCiter = value(
        inTx(terms.store, (tx) =>
          promote(terms.hold, tx, w.ctx.ann, {
            target: { create: TERM, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("term", { references: [cites(source.bundle)] }))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      const noteCiter = note(w, { references: [cites(source.bundle)] });
      const kase = value(caseOf(w, { references: [cites(source.bundle)] })) as Promoted;
      const edge = (from: string) => ({
        from,
        edge: { kind: "cites", target: source.bundle, status: "confirmed", note: "rests on it" },
      });
      assert.deepEqual(
        value(dependentsOf(terms.hold, w.ctx.ann, source.bundle)),
        [edge(termCiter.bundle), edge(noteCiter.bundle)],
        "where the hold is, then each team-wide scope",
      );
      assert.deepEqual(
        value(dependentsOf(w.cases, w.ctx.ann, source.bundle)),
        [edge(kase.bundle), edge(noteCiter.bundle), edge(termCiter.bundle)],
        "a hold opened on a project reads that project's dependents beside the team-wide ones",
      );
      assert.deepEqual(
        value(dependentsOf(w.cases, w.ctx.bo, source.bundle)),
        [edge(noteCiter.bundle), edge(termCiter.bundle)],
        "a dependent in a project out of the caller's sight is left out",
      );
      refusedWith(readBundle(w.casesHold, w.ctx.scheduler, source.bundle), "bundle_unknown", "a hold not opened");
      refusedWith(dependentsOf(w.casesHold, w.ctx.scheduler, source.bundle), "bundle_unknown", "a hold not opened");
      const hidden = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.bo, {
            target: { create: NOTE, year: 2026, slug: null, restrictedTo: [PROJECT_B] },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note"))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.bo, hidden.bundle)).restrictedTo, [PROJECT_B]);
      for (const [refused, why] of [
        [readBundle(terms.hold, w.ctx.ann, hidden.bundle), "read"],
        [readFile(terms.hold, w.ctx.ann, hidden.bundle, "bundle.md"), "file"],
        [annotationsOf(terms.hold, w.ctx.ann, hidden.bundle), "annotations"],
        [dependentsOf(terms.hold, w.ctx.ann, hidden.bundle), "dependents"],
        [bundleHistory(terms.hold, w.ctx.ann, hidden.bundle, 0, 10), "history"],
      ] as const) {
        refusedWith(refused as Outcome<unknown, string>, "bundle_unknown", `restricted, out of ann's sight: ${why}`);
      }
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, {
            bundle: noteCiter.bundle,
            base: noteCiter.version,
            reason: "A duplicate.",
          }),
        ),
      );
      refusedWith(readBundle(terms.hold, w.ctx.ann, noteCiter.bundle), "bundle_unknown", "removed by a gated deletion");
      assert.equal(
        value(bundleHistory(terms.hold, w.ctx.ann, noteCiter.bundle, 0, 10)).deletion?.reason,
        "A duplicate.",
        "a deleted bundle's history is read from another team-wide scope",
      );
    },

  // canon:z4nmy2 — A project's citations are bounded by the size of its state surface
  "a write past the bound on a project's citations is refused before anything is written": async (s) => {
    const w = await world(s);
    const source = note(w);
    const many = Array.from({ length: 12_001 }, () => cites(source.bundle));
    const refused = caseOf(w, { references: many });
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["citations_over_bound"]);
    assert.equal(value(caseOf(w, { references: many.slice(0, 12_000) })).landed, "promoted");
  },

  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  // canon:ftnt87 — A large file's bytes are not checked for existence at the write
  "a file is read inline with its digest; a large one is named, never read": async (s) => {
    const w = await world(s);
    value(registerFileReferences(w.notes, NOTE, () => []));
    const landed = note(w, {}, [
      { held: "large", path: "scan.pdf", sha256: sha256("not held anywhere"), bytes: 123_456 },
      inline("notes.txt", "seen"),
    ]);
    refusedWith(readFile(w.notes, w.ctx.ann, landed.bundle, "scan.pdf"), "file_large");
    refusedWith(readFile(w.notes, w.ctx.ann, landed.bundle, "absent.txt"), "file_unknown");
    refusedWith(readFile(w.notes, w.ctx.ann, id("NOTE-2026-0404"), "notes.txt"), "bundle_unknown");
    assert.deepEqual(value(readFile(w.notes, w.ctx.ann, landed.bundle, "notes.txt")), {
      file: { held: "inline", path: "notes.txt", sha256: sha256("seen"), bytes: 4 },
      text: "seen",
    });
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    assert.deepEqual(
      view.files.find((file) => file.path === "scan.pdf"),
      { held: "large", path: "scan.pdf", sha256: sha256("not held anywhere"), bytes: 123_456 },
    );
  },

  // canon:w31zh2 — Why the team has something is always answerable from the record's own state
  "a bundle's history is read newest first, by page, and refused as a read is": async (s) => {
    const w = await world(s);
    const landed = note(w);
    let base = landed.version;
    const versions = [landed.version];
    for (let i = 0; i < 4; i++) {
      w.clock.advance(1000);
      const revised = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: landed.bundle, base },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { title: `Take ${i}` }))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      base = revised.version;
      versions.push(base);
    }
    const first = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 2));
    assert.deepEqual(
      first.revisions.map((revision) => revision.version),
      [versions[4], versions[3]],
    );
    assert.equal(first.revisions[0]?.by, "ann");
    assert.equal(first.revisions[0]?.class, "interface");
    assert.equal(first.deletion, null);
    const second = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, first.next, 10));
    assert.deepEqual(
      second.revisions.map((revision) => revision.version),
      [versions[2], versions[1], versions[0]],
    );
    assert.deepEqual(value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, second.next, 10)).revisions, []);
    refusedWith(bundleHistory(w.notes, w.ctx.ann, id("NOTE-2026-0404"), 0, 10), "bundle_unknown");
    const caseLanded = value(caseOf(w)) as Promoted;
    refusedWith(bundleHistory(w.cases, w.ctx.bo, caseLanded.bundle, 0, 10), "bundle_unknown");
  },

  // canon:ytjr6q — The divergence classifier has one implementation
  "the classifier answers for a kept branch, and refuses a live version or an unknown key": async (s) => {
    const w = await world(s);
    const landed = note(w);
    const revise = (base: VersionKey, title: string) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: landed.bundle, base },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title }))],
          resolves: [],
        }),
      );
    value(revise(landed.version, "Live"));
    const branch = value(revise(landed.version, "Branch"));
    assert.ok(branch.landed === "diverged");
    assert.deepEqual(value(classifyDivergence(w.notes, w.ctx.ann, landed.bundle, branch.branch)), branch.divergence);
    refusedWith(classifyDivergence(w.notes, w.ctx.ann, landed.bundle, landed.version), "branch_unknown");
    refusedWith(classifyDivergence(w.notes, w.ctx.ann, landed.bundle, "nope" as VersionKey), "branch_unknown");
    refusedWith(classifyDivergence(w.notes, w.ctx.ann, id("NOTE-2026-0404"), branch.branch), "bundle_unknown");
  },

  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  // canon:g38qjw — The change feed is emitted from the first version
  "the change feed reads a scope's changes in commit order, by page, each project's apart": async (s) => {
    const w = await world(s);
    const a = note(w);
    const b = note(w);
    const read = (after: FeedPosition | null, limit: number) => changesAfter(w.notes, after, limit, w.ctx.scheduler);
    const first = read(null, 1);
    assert.equal(first.changes.length, 1);
    assert.deepEqual(
      { ...first.changes[0], position: undefined },
      {
        position: undefined,
        bundle: a.bundle,
        type: "note",
        change: "created",
        version: a.version,
        writer: { writer: "authored" },
        by: "ann",
        class: "interface",
        at: "2026-12-21T09:30:00.250Z",
        restrictedTo: null,
      },
    );
    const second = read(first.next, 10);
    assert.deepEqual(
      second.changes.map((change) => change.bundle),
      [b.bundle],
    );
    assert.deepEqual(read(second.next, 10), { changes: [], next: second.next });
    value(caseOf(w, {}, PROJECT_A));
    value(caseOf(w, {}, PROJECT_B));
    assert.equal(changesIn(w, { project: PROJECT_A }).length, 1);
    assert.equal(changesIn(w, { project: PROJECT_B }).length, 1);
    assert.deepEqual(read(null, 0), { changes: [], next: null });
  },

  // canon:td726h — An annotation's states
  "annotations are read oldest first, and refused as a read is": async (s) => {
    const w = await world(s);
    const landed = note(w);
    assert.deepEqual(value(annotationsOf(w.notes, w.ctx.ann, landed.bundle)), []);
    refusedWith(annotationsOf(w.notes, w.ctx.ann, id("NOTE-2026-0404")), "bundle_unknown");
  },
});
