// A projector: one consumer's reads over the scopes it was opened on, carrying every change, what a purge cleared, what
// an expunging removed, and a bundle as each version held it; and the feed's positions, which a purge never gives again.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import {
  append,
  askHold,
  bindPackage,
  declareTable,
  expunge,
  type PackageDeclaration,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Scope,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addressAnnotation,
  annotate,
  type Change,
  cascade,
  changesAfter,
  type Diverged,
  declareMechanicalOperation,
  deleteBundle,
  type FeedPosition,
  focusOf,
  openProjector,
  type Projected,
  type Projector,
  type ProjectorPlace,
  type ProjectorPosition,
  type Promoted,
  projectedBundle,
  projectedChanges,
  projectedVersion,
  promote,
  RECORD_PACKAGE,
  readFile,
  registerProjectReader,
  releaseRestriction,
  type VersionKey,
  type Writer,
} from "../../contract.ts";
import {
  actor,
  attribution,
  caseStore,
  documentOf,
  id,
  inline,
  inTx,
  large,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const FIND = pkg("slice-find");
const CORPUS: ProjectorPlace = { scope: "corpus" };

/** A world with a projector open on the scopes given, and no litigation hold in the way of a purge. */
async function projected(
  s: DurableObjectState,
  scopes: readonly Scope[] = ["corpus", "project"],
): Promise<{ readonly w: World; readonly projector: Projector }> {
  const w = await world(s, { projector: false });
  value(registerHoldCheck(w.store, async () => false));
  return { w, projector: value(openProjector(w.record, FIND, scopes)) };
}

const NAME = value(parseStoreName("oakland-team"));
const purgeOne = async (w: World, bundle: Id<string>) => value(await purge(w.store, NAME, { form: "bundle", bundle }));

const caseOf = (w: World) =>
  value(
    inTx(caseStore(w), (tx) =>
      promote(w.cases, tx, w.ctx.ann, {
        target: { create: "case" as ObjectTypeName, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("case"))],
        resolves: [],
      }),
    ),
  ) as Promoted;

/** Expunges the rows the key names from one of the record's own tables in the corpus scope, as confidential. */
const expungeOwn = async (w: World, name: string, key: Readonly<Record<string, string | null>>) =>
  value(
    await askHold(w.stores.corpus, { form: "whole" }, (hold) =>
      transact(w.stores.corpus, attribution(), (tx) => {
        const table = RECORD_PACKAGE.tables.find((one) => one.name === name);
        assert.ok(table, name);
        return expunge(tx, table, key, { ground: "confidential" }, actor("ann"), hold);
      }),
    ),
  );

/** What happened, each as a short word: a change's kind and bundle, a purged bundle, or an expunged table. */
const told = (happened: readonly Projected[]) =>
  happened.map((one) =>
    one.happened === "changed"
      ? `${one.change.change} ${one.change.bundle}`
      : one.happened === "purged"
        ? `purged ${one.bundle}`
        : `expunged ${one.table}`,
  );

export const Cases = casesObject({
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  "each consumer named has one projector, opened at startup on scopes of its own, and it reads no other place": async (
    s,
  ) => {
    const w = await world(s, { projector: false });
    const seal = pkg("slice-network");
    refusedWith(openProjector(w.record, FIND, []), "scopes_empty");
    const projector = value(openProjector(w.record, FIND, ["corpus", "meaning"]));
    refusedWith(openProjector(w.record, FIND, ["corpus"]), "projector_taken");
    const other = value(openProjector(w.record, seal, ["project"]));
    const note = value(writeNote(w));
    const kase = caseOf(w);
    assert.deepEqual(told(projectedChanges(projector, CORPUS, null, 10).happened), [`created ${note.bundle}`]);
    const inProject = projectedChanges(other, { project: PROJECT_A }, null, 10).happened;
    assert.deepEqual(told(inProject), [`created ${kase.bundle}`]);
    assert.throws(() => projectedChanges(other, CORPUS, null, 10), /not opened on the corpus/);
    assert.throws(() => openProjector(w.record, pkg("slice-looks"), ["corpus"]), TypeError, "after the record serves");
    assert.throws(() => projectedChanges(projector, { project: PROJECT_A }, null, 10), /not opened on the project/);
    assert.throws(() => projectedBundle(projector, { scope: "head" }, note.bundle), /not opened on the head/);
    assert.throws(() => projectedChanges(projector, { scope: "meaning" }, null, 10), /no place bound/);
    assert.throws(() => projectedChanges({} as Projector, CORPUS, null, 10), TypeError);
    assert.throws(() => projectedChanges(projector, CORPUS, "7" as ProjectorPosition, 10), TypeError);
  },

  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a projector reads each place's changes by page, creations and releases with the whole restriction, and its bundles":
    async (s) => {
      const { w, projector } = await projected(s);
      value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
      const both = value(writeNote(w, { restrictedTo: [PROJECT_A, PROJECT_B], ctx: w.ctx.operator })) as Promoted;
      const kase = caseOf(w);
      const first = projectedChanges(projector, CORPUS, null, 1);
      assert.deepEqual(told(first.happened), [`created ${both.bundle}`]);
      const [created] = first.happened;
      assert.deepEqual(created?.happened === "changed" && created.change.restrictedTo, [PROJECT_A, PROJECT_B]);
      assert.deepEqual(value(projectedBundle(projector, CORPUS, both.bundle)).restrictedTo, [PROJECT_A, PROJECT_B]);
      assert.deepEqual(projectedChanges(projector, CORPUS, first.next, 10), { happened: [], next: first.next });
      assert.deepEqual(projectedChanges(projector, CORPUS, first.next, 0), { happened: [], next: first.next });
      value(
        inTx(w.notesStore, (tx) =>
          releaseRestriction(w.notes, tx, w.ctx.ann, { bundle: both.bundle, reason: "It was published." }),
        ),
      );
      const then = projectedChanges(projector, CORPUS, first.next, 10);
      assert.deepEqual(told(then.happened), [`released ${both.bundle}`]);
      assert.equal(then.happened[0]?.happened === "changed" && then.happened[0].change.restrictedTo, null);
      const a: ProjectorPlace = { project: PROJECT_A };
      const b: ProjectorPlace = { project: PROJECT_B };
      assert.deepEqual(told(projectedChanges(projector, a, null, 10).happened), [`created ${kase.bundle}`]);
      assert.deepEqual(projectedChanges(projector, b, null, 10), { happened: [], next: null });
      assert.equal(value(projectedBundle(projector, a, kase.bundle)).project, PROJECT_A);
      refusedWith(projectedBundle(projector, b, kase.bundle), "bundle_unknown", "another project's");
      refusedWith(projectedBundle(projector, CORPUS, kase.bundle), "bundle_unknown", "another scope's");
    },

  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  "a projector reads a bundle as each version held it, live since or not, a kept branch and a deleted bundle's too":
    async (s) => {
      const { w, projector } = await projected(s);
      const cites = (target: string, title: string) =>
        inline(
          "bundle.md",
          documentOf("note", {
            title,
            references: [{ kind: "cites", target, status: "confirmed", note: "It rests." }],
          }),
        );
      const [one, two] = [value(writeNote(w)) as Promoted, value(writeNote(w)) as Promoted];
      const write = (target: Parameters<typeof promote>[3]["target"], file: ReturnType<typeof inline>) =>
        value(
          inTx(w.notesStore, (tx) =>
            promote(w.notes, tx, w.ctx.ann, { target, writer: { writer: "authored" }, files: [file], resolves: [] }),
          ),
        );
      const created = write(
        { create: "note" as ObjectTypeName, year: 2026, slug: null },
        cites(one.bundle, "First"),
      ) as Promoted;
      const target = { bundle: created.bundle, base: created.version };
      const revised = write(target, cites(two.bundle, "Second")) as Promoted;
      const branch = write(target, cites(two.bundle, "Over a stale base")) as Diverged;
      const read = (version: VersionKey) => value(projectedVersion(projector, CORPUS, created.bundle, version));
      const said = (version: VersionKey) => {
        const { becameLive, edges, fields } = read(version);
        return [becameLive, edges.map((edge) => edge.target), fields.title];
      };
      const all = () => {
        assert.deepEqual(said(created.version), [true, [one.bundle], "First"], "though another is live now");
        assert.deepEqual(said(revised.version), [true, [two.bundle], "Second"]);
        assert.deepEqual(said(branch.branch), [false, [two.bundle], "Over a stale base"]);
      };
      all();
      const { by, class: arrived, writer, state, stamp, files, restrictedTo } = read(created.version);
      assert.deepEqual(
        [by, arrived, writer, state, stamp, files.length, restrictedTo],
        ["ann", "interface", { writer: "authored" }, "draft", { type: "note", version: 1 }, 1, null],
      );
      refusedWith(projectedVersion(projector, CORPUS, id("NOTE-2026-0404"), created.version), "bundle_unknown");
      refusedWith(projectedVersion(projector, CORPUS, created.bundle, one.version), "version_unknown");
      refusedWith(
        projectedVersion(projector, { project: PROJECT_A }, created.bundle, created.version),
        "bundle_unknown",
        "another place's",
      );
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, {
            bundle: created.bundle,
            base: revised.version,
            reason: "A duplicate.",
          }),
        ),
      );
      all();
      await expungeOwn(w, "versions", { bundle: created.bundle, version: created.version });
      refusedWith(projectedVersion(projector, CORPUS, created.bundle, created.version), "version_unknown");
      await expungeOwn(w, "texts", { bundle: created.bundle });
      refusedWith(
        projectedVersion(projector, CORPUS, created.bundle, revised.version),
        "version_unknown",
        "its document",
      );
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a version is read with its bundle's whole restriction as it stands now, a deleted bundle's too": async (s) => {
    const { w, projector } = await projected(s);
    value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
    const restrictedTo = [PROJECT_A, PROJECT_B];
    const restricted = () => value(writeNote(w, { restrictedTo, ctx: w.ctx.operator })) as Promoted;
    const [kept, released] = [restricted(), restricted()];
    const revised = value(writeNote(w, { target: { bundle: kept.bundle, base: kept.version } })) as Promoted;
    const limits = () =>
      [kept, revised, released].map(
        ({ bundle, version }) => value(projectedVersion(projector, CORPUS, bundle, version)).restrictedTo,
      );
    assert.deepEqual(limits(), [restrictedTo, restrictedTo, restrictedTo]);
    value(
      inTx(w.notesStore, (tx) =>
        releaseRestriction(w.notes, tx, w.ctx.ann, { bundle: released.bundle, reason: "It was published." }),
      ),
    );
    assert.deepEqual(limits(), [restrictedTo, restrictedTo, null], "released since the version was written");
    for (const { bundle, version } of [revised, released]) {
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle, base: version, reason: "A duplicate." }),
        ),
      );
    }
    assert.deepEqual(limits(), [restrictedTo, restrictedTo, null], "deleted, each as it stood");
  },

  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  // canon:4pjs1g — Mechanical writer
  "a version is read whole: a project's, a capture's, and a mechanical write's": async (s) => {
    const { w, projector } = await projected(s);
    const retitle = value(declareMechanicalOperation(w.notes, "retitle", ["title"]));
    const files = [large("scan.pdf", "a scan")];
    const note = value(writeNote(w, { files, capture: "scan.pdf" })) as Promoted;
    const text = value(readFile(w.notes, w.ctx.ann, note.bundle, "bundle.md")).text;
    const byMachine: Writer = { writer: "mechanical", operation: retitle };
    w.clock.advance(60_000);
    const renamed = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: note.bundle, base: note.version },
          writer: byMachine,
          files: [inline("bundle.md", text.replace("A note", "A renamed note"))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const kase = caseOf(w);
    const body = "## Question\nWhy is the sky blue?\n";
    const read = (place: ProjectorPlace, { bundle, version }: Promoted) => {
      const view = value(projectedVersion(projector, place, bundle, version));
      return [view.id, view.type, view.project, view.version, view.at, view.writer, view.capture, view.body];
    };
    const authored: Writer = { writer: "authored" };
    const [first, then] = ["2026-12-21T09:30:00.250Z", "2026-12-21T09:31:00.250Z"];
    assert.deepEqual(read(CORPUS, note), [note.bundle, "note", null, note.version, first, authored, "scan.pdf", body]);
    assert.deepEqual(read(CORPUS, renamed), [
      note.bundle,
      "note",
      null,
      renamed.version,
      then,
      byMachine,
      "scan.pdf",
      body,
    ]);
    assert.deepEqual(read({ project: PROJECT_A }, kase), [
      kase.bundle,
      "case",
      PROJECT_A,
      kase.version,
      then,
      authored,
      null,
      body,
    ]);
    refusedWith(
      projectedVersion(projector, { project: PROJECT_B }, kase.bundle, kase.version),
      "bundle_unknown",
      "another project's",
    );
  },

  // canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
  // canon:4pjs1g — Mechanical writer
  "a change says how it was written and the version it wrote, or the one live at it; a flag is no write": async (s) => {
    const { w, projector } = await projected(s);
    value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
    const retitle = value(declareMechanicalOperation(w.notes, "retitle", ["title"]));
    const cited = value(writeNote(w)) as Promoted;
    const note = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: "note" as ObjectTypeName, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
          writer: { writer: "authored" },
          files: [
            inline(
              "bundle.md",
              documentOf("note", {
                references: [{ kind: "cites", target: cited.bundle, status: "confirmed", note: "It rests." }],
              }),
            ),
          ],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const held = value(readFile(w.notes, w.ctx.ann, note.bundle, "bundle.md")).text;
    const write = (writer: Writer, base: VersionKey, title: string) =>
      value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: note.bundle, base },
            writer,
            files: [inline("bundle.md", held.replace("A note", title))],
            resolves: [],
          }),
        ),
      );
    const byMachine: Writer = { writer: "mechanical", operation: retitle };
    const machine = write(byMachine, note.version, "A renamed note") as Promoted;
    const branch = write({ writer: "authored" }, note.version, "Another name") as Diverged;
    value(
      inTx(w.notesStore, (tx) => {
        const made = value(annotate(w.notes, tx, w.ctx.ann, note.bundle, "Is it?"));
        value(addressAnnotation(w.notes, tx, w.ctx.ann, made.id, "It is.", false));
        value(releaseRestriction(w.notes, tx, w.ctx.ann, { bundle: note.bundle, reason: "It was published." }));
        value(cascade(w.notes, tx, w.ctx.ann, { cause: "source_status", source: cited.bundle }));
        return deleteBundle(w.notes, tx, w.ctx.ann, { bundle: note.bundle, base: machine.version, reason: "Done." });
      }),
    );
    const authored: Writer = { writer: "authored" };
    const expected: readonly (readonly [string, VersionKey, Writer | null])[] = [
      ["created", note.version, authored],
      ["revised", machine.version, byMachine],
      ["diverged", branch.branch, authored],
      ["annotated", machine.version, authored],
      ["annotation_addressed", machine.version, authored],
      ["released", machine.version, authored],
      ["flagged", machine.version, null],
      ["deleted", machine.version, authored],
    ];
    const ofNote = (changes: readonly Change[]) =>
      changes.filter((change) => change.bundle === note.bundle).map((one) => [one.change, one.version, one.writer]);
    const whole = () =>
      projectedChanges(projector, CORPUS, null, 50).happened.flatMap((one) =>
        one.happened === "changed" ? [one.change] : [],
      );
    assert.deepEqual(ofNote(whole()), expected);
    assert.deepEqual(ofNote(changesAfter(w.notes, null, 50, w.ctx.ann).changes), expected);
    await expungeOwn(w, "versions", { bundle: note.bundle });
    assert.deepEqual(ofNote(whole()), expected, "still told once the versions are expunged");
  },

  // canon:0c6kn6 — Purge
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  "a projector is told of each bundle a purge cleared, a deleted one's too, before any later change": async (s) => {
    const { w, projector } = await projected(s);
    const gone = value(writeNote(w)) as Promoted;
    const deleted = value(writeNote(w)) as Promoted;
    const kase = caseOf(w);
    value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: deleted.bundle, base: deleted.version, reason: "A duplicate." }),
      ),
    );
    const before = projectedChanges(projector, CORPUS, null, 10);
    assert.deepEqual(told(before.happened).at(-1), `deleted ${deleted.bundle}`, "a gated deletion is no purge");
    await purgeOne(w, gone.bundle);
    await purgeOne(w, deleted.bundle);
    await purgeOne(w, kase.bundle);
    const after = value(writeNote(w)) as Promoted;
    const next = projectedChanges(projector, CORPUS, before.next, 10);
    assert.deepEqual(told(next.happened), [
      `purged ${gone.bundle}`,
      `purged ${deleted.bundle}`,
      `created ${after.bundle}`,
    ]);
    const paged: string[] = [];
    let at = before.next;
    for (let page = projectedChanges(projector, CORPUS, at, 1); page.happened.length > 0; ) {
      paged.push(...told(page.happened));
      at = page.next;
      page = projectedChanges(projector, CORPUS, at, 1);
    }
    assert.deepEqual([paged, at], [told(next.happened), next.next], "by page as whole");
    const place: ProjectorPlace = { project: PROJECT_A };
    assert.deepEqual(told(projectedChanges(projector, place, null, 10).happened), [`purged ${kase.bundle}`]);
    refusedWith(projectedBundle(projector, CORPUS, gone.bundle), "bundle_unknown");
  },

  // canon:0c6kn6 — Purge
  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  "a purge gives no position again, so every reader of the feed that kept its place misses no later change": async (
    s,
  ) => {
    const { w, projector } = await projected(s);
    writeNote(w);
    const last = value(writeNote(w)) as Promoted;
    for (const target of ["the last bundle", "the whole store"]) {
      const kept: Readonly<{
        projector: ProjectorPosition | null;
        reader: FeedPosition | null;
      }> = {
        projector: projectedChanges(projector, CORPUS, null, 100).next,
        reader: changesAfter(w.notes, null, 100, w.ctx.ann).next,
      };
      if (target === "the whole store") value(await purge(w.store, NAME, { form: "whole" }));
      else await purgeOne(w, last.bundle);
      const later = value(writeNote(w)) as Promoted;
      const created = `created ${later.bundle}`;
      assert.equal(told(projectedChanges(projector, CORPUS, kept.projector, 100).happened).at(-1), created, target);
      const bundles = (changes: readonly { readonly bundle: string }[]) => changes.map((change) => change.bundle);
      assert.deepEqual(bundles(changesAfter(w.notes, kept.reader, 100, w.ctx.ann).changes), [later.bundle], target);
    }
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a projector is told of what an expunging removed from any package's table in the place's scope": async (s) => {
    const { w, projector } = await projected(s);
    const FACTS = value(
      declareTable({
        name: "facts",
        mode: "append-only",
        key: ["fact"],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [
          { step: 1, statements: (t) => [sql`CREATE TABLE ${t} (fact TEXT NOT NULL, words TEXT NOT NULL)`] },
        ],
      }),
    );
    const owner: PackageDeclaration<"corpus"> = {
      name: pkg("slice-facts"),
      scope: "corpus",
      tables: [FACTS],
      idKinds: [],
      dependsOn: [],
    };
    const store = value(bindPackage(w.store, owner));
    value(
      await askHold(store, { form: "whole" }, (hold) =>
        transact(store, attribution(), (tx) => {
          value(append(tx, FACTS, { fact: "F-1", words: "said in confidence" }));
          return expunge(tx, FACTS, { fact: "F-1" }, { ground: "confidential" }, actor("ann"), hold);
        }),
      ),
    );
    const note = value(writeNote(w)) as Promoted;
    const read = projectedChanges(projector, CORPUS, null, 10);
    assert.deepEqual(read.happened[0], {
      happened: "expunged",
      owner: "@civicsmith/slice-facts",
      table: "facts",
      key: { fact: "F-1" },
    });
    assert.deepEqual(told(read.happened), ["expunged facts", `created ${note.bundle}`]);
    assert.deepEqual(projectedChanges(projector, CORPUS, read.next, 10).happened, []);
    assert.deepEqual(projectedChanges(projector, { project: PROJECT_A }, null, 10).happened, [], "another place's");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  "an expunging of the feed's newest row gives its position to no later change": async (s) => {
    const { w, projector } = await projected(s);
    writeNote(w);
    const newest = value(writeNote(w)) as Promoted;
    const kept = projectedChanges(projector, CORPUS, null, 10).next;
    const reader = changesAfter(w.notes, null, 10, w.ctx.ann).next;
    await expungeOwn(w, "feed", { bundle: newest.bundle });
    const later = value(writeNote(w)) as Promoted;
    assert.deepEqual(told(projectedChanges(projector, CORPUS, kept, 10).happened), [
      "expunged feed",
      `created ${later.bundle}`,
    ]);
    assert.deepEqual(
      changesAfter(w.notes, reader, 10, w.ctx.ann).changes.map((change) => change.bundle),
      [later.bundle],
    );
    await assert.rejects(
      expungeOwn(w, "feed_keys", { project: null }),
      /refused with row_malformed/,
      "what keeps the position stays",
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:0c6kn6 — Purge
  "an expunging of some of the record's rows of a bundle is no purge of it, and a purge after it is one": async (s) => {
    const { w, projector } = await projected(s);
    const live = value(writeNote(w)) as Promoted;
    const torn = value(writeNote(w)) as Promoted;
    const deleted = value(writeNote(w)) as Promoted;
    value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: deleted.bundle, base: deleted.version, reason: "A duplicate." }),
      ),
    );
    const kept = projectedChanges(projector, CORPUS, null, 10).next;
    await expungeOwn(w, "feed", { bundle: live.bundle });
    await expungeOwn(w, "bundles", { id: torn.bundle });
    for (const table of ["removed", "deletions"]) await expungeOwn(w, table, { bundle: deleted.bundle });
    const after = projectedChanges(projector, CORPUS, kept, 10);
    assert.deepEqual(told(after.happened), [
      "expunged feed",
      "expunged bundles",
      "expunged removed",
      "expunged deletions",
    ]);
    assert.equal(value(projectedBundle(projector, CORPUS, live.bundle)).id, live.bundle);
    for (const held of [torn, deleted]) {
      refusedWith(focusOf(w.notes, held.bundle), "focus_unknown", "its versions are held, of a type nobody can say");
    }
    for (const held of [live, torn, deleted]) await purgeOne(w, held.bundle);
    assert.deepEqual(
      told(projectedChanges(projector, CORPUS, after.next, 10).happened).sort(),
      [live, torn, deleted].map((held) => `purged ${held.bundle}`).sort(),
    );
    refusedWith(focusOf(w.notes, deleted.bundle), "bundle_unknown");
  },
});
