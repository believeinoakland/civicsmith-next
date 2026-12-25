// What the record does over its own tables once a team's copy is put back.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { askHold, parseStoreName, purge, registerHoldCheck } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  annotate,
  bundleHeld,
  cascade,
  cascadesSetOff,
  changesAfter,
  deleteBundle,
  expungeHistory,
  onProject,
  type Promoted,
  promote,
  purgedBundle,
  RECORD_PACKAGE,
  type RecordHold,
  recordRebuild,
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
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NAME = value(parseStoreName("oakland-team"));
const BY = RECORD_PACKAGE.name;
const PROJECTS = [PROJECT_A, PROJECT_B];

const create = (w: World, store: Parameters<typeof inTx>[0], hold: RecordHold, type: string, fields: Fields) =>
  value(
    inTx(store, (tx) =>
      promote(hold, tx, w.ctx.scheduler, {
        target: { create: type as never, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf(type, fields))],
        resolves: [],
      }),
    ),
  ) as Promoted;

/** The world with its third owning package, in the scope no other is in. */
async function started(s: DurableObjectState) {
  const w = await world(s);
  value(registerHoldCheck(w.store, async () => false));
  return { w, terms: bindTerms(w) };
}

/** The randomness a rebuild is given: one byte over and over, so that a key drawn from it is known by its form. */
const RANDOMNESS = { fill: (bytes: Uint8Array) => bytes.fill(0xa7) };
const rebuild = (w: World) => recordRebuild(w.stores, () => PROJECTS, RANDOMNESS);

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:qa6me6 — An edge is written on the object that depends on its target
  "in a copy put back every scope's edges are those its documents hold, and a deleted bundle's purge is still seen":
    async (s) => {
      const { w: old, terms } = await started(s);
      const note = value(writeNote(old)) as Promoted;
      const other = value(writeNote(old)) as Promoted;
      const edges = (...targets: readonly string[]) => ({ references: targets.map((target) => cites(target)) });
      const moved = value(writeNote(old, { fields: edges(note.bundle) })) as Promoted;
      value(
        writeNote(old, {
          target: { bundle: moved.bundle, base: moved.version },
          fields: { references: [cites(other.bundle, "severed"), cites(note.bundle, "proposed")] },
        }),
      );
      for (let n = 0; n < 120; n += 1) value(writeNote(old, { fields: edges(note.bundle, moved.bundle) }));
      create(old, terms.store, terms.hold, "term", edges(note.bundle));
      for (const project of PROJECTS)
        create(old, caseStore(old, project), onProject(old.casesHold, project), "case", edges(moved.bundle));
      const gone = value(writeNote(old, { fields: edges(note.bundle) })) as Promoted;
      const removed = { bundle: gone.bundle, base: gone.version, reason: "A duplicate." };
      value(inTx(old.notesStore, (tx) => deleteBundle(old.notes, tx, old.ctx.ann, removed)));

      const copy = takeCopy(kernelStore, s, old.store, BY);
      assert.equal(copy.held["corpus/kernel-record/edges"]?.length, 242);
      await s.storage.deleteAll();
      const { w } = await started(s);
      putBack(kernelStore, w.store, BY, copy);
      assert.deepEqual(differing(s, copy), [
        "corpus/kernel-record/edges",
        "corpus/kernel-record/removed",
        "meaning/kernel-record/edges",
        "project/kernel-record/edges",
      ]);
      assert.equal(rebuilt(rebuild(w)), 7, "each scope and project by itself, a batch of bundles at a time");
      assert.deepEqual(differing(s, copy), []);
      rebuilt(rebuild(w));
      assert.deepEqual(differing(s, copy), [], "done again, it comes to the same");

      value(await purge(w.store, NAME, { form: "bundle", bundle: gone.bundle }));
      assert.equal(purgedBundle(w.notes, gone.bundle), true);
    },

  "whether a bundle is held live is told with no sight, alike of every one that is not, and by a copy put back as before":
    async (s) => {
      const { w: old, terms } = await started(s);
      const note = (options = {}) => value(writeNote(old, options)) as Promoted;
      const [open, deleted, expunged, purged] = [note(), note(), note(), note()];
      const limited = note({ restrictedTo: [PROJECT_A] });
      const kase = create(old, caseStore(old, PROJECT_A), onProject(old.casesHold, PROJECT_A), "case", {});
      const ids = [open, limited, deleted, expunged, purged, kase].map(({ bundle }) => bundle);
      const told = (hold: RecordHold) => [...ids, id("NOTE-2026-0404")].map((one) => bundleHeld(hold, one));
      assert.deepEqual(
        told(old.notes),
        [true, true, true, true, true, false, false],
        "another project's is not reached",
      );
      for (const { bundle, version } of [deleted, expunged])
        value(
          inTx(old.notesStore, (tx) => {
            const gone = deleteBundle(old.notes, tx, old.ctx.ann, { bundle, base: version, reason: "A duplicate." });
            assert.equal(bundleHeld(old.notes, bundle), false, "seen in the transaction that removes it");
            return gone;
          }),
        );
      const every = { bundle: expunged.bundle, versions: "every", ground: { ground: "confidential" } } as const;
      value(
        await askHold(old.notesStore, { form: "bundle", bundle: expunged.bundle }, (hold) =>
          inTx(old.notesStore, (tx) => expungeHistory(old.notes, tx, old.ctx.ann, { ...every, hold })),
        ),
      );
      value(await purge(old.store, NAME, { form: "bundle", bundle: purged.bundle }));
      const left = [true, true, false, false, false];
      assert.deepEqual(told(old.notes), [...left, false, false]);
      assert.deepEqual(told(terms.hold), [...left, false, false], "through a hold in another scope");
      assert.deepEqual(told(old.cases), [...left, true, false], "through the project's own hold");
      assert.deepEqual(told(old.casesHold), Array(7).fill(false), "a hold opened on no project reaches none");
      const copy = takeCopy(kernelStore, s, old.store, BY);
      await s.storage.deleteAll();
      const { w } = await started(s);
      putBack(kernelStore, w.store, BY, copy);
      rebuilt(rebuild(w));
      assert.deepEqual(told(w.notes), [...left, false, false]);
    },

  // canon:g38qjw — The change feed is emitted from the first version
  // canon:0c6kn6 — Purge
  "a place kept in the change feed is read in a copy put back as it was, and no position is given a second time":
    async (s) => {
      const { w: old } = await started(s);
      const first = value(writeNote(old)) as Promoted;
      const kept = changesAfter(old.notes, null, 10, old.ctx.ann).next;
      const second = value(writeNote(old)) as Promoted;
      const last = value(writeNote(old)) as Promoted;
      const ahead = changesAfter(old.notes, null, 10, old.ctx.ann).next;
      value(await purge(old.store, NAME, { form: "bundle", bundle: last.bundle }));
      const copy = takeCopy(kernelStore, s, old.store, BY);
      await s.storage.deleteAll();
      const { w } = await started(s);
      putBack(kernelStore, w.store, BY, copy);
      rebuilt(rebuild(w));
      assert.deepEqual(differing(s, copy), ["corpus/kernel-record/purged"], "what was purged is not told by a copy");
      const since = (after: typeof kept): readonly Id<string>[] =>
        changesAfter(w.notes, after, 10, w.ctx.ann).changes.map(({ bundle }) => bundle);
      assert.deepEqual([since(null), since(kept), since(ahead)], [[first.bundle, second.bundle], [second.bundle], []]);
      const next = value(writeNote(w)) as Promoted;
      assert.deepEqual(since(ahead), [next.bundle], "the change last purged held a position that is not given again");
    },

  // canon:g38qjw — The change feed is emitted from the first version
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "where a copy did not carry the last position given, changes go on past every position its rows hold": async (s) => {
    const { w: old } = await started(s);
    const written = [1, 2, 3].map(() => (value(writeNote(old)) as Promoted).bundle);
    const event = { cause: "source_status", source: written[0] as Id<string> } as const;
    value(inTx(old.notesStore, (tx) => cascade(old.notes, tx, old.ctx.ann, event)));
    const { rows, ...copy } = takeCopy(kernelStore, s, old.store, BY);
    const carried = Object.fromEntries(Object.entries(rows).filter(([table]) => !table.endsWith("/feed_keys")));
    assert.equal(rows["corpus/kernel-record/feed_keys"]?.length, 1);
    await s.storage.deleteAll();
    const { w } = await started(s);
    putBack(kernelStore, w.store, BY, { ...copy, rows: carried });
    rebuilt(rebuild(w));
    const [drawn] = s.storage.sql.exec("SELECT key FROM corpus__kernel_record__feed_keys").toArray();
    assert.equal(drawn?.key, "a7".repeat(32), "the new key comes from the randomness the rebuild was given");
    // Its feeds are read before anything new is written, and what makes no version is written too.
    const told = () => changesAfter(w.notes, null, 10, w.ctx.ann).changes.map(({ bundle }) => bundle);
    assert.deepEqual(told(), written);
    assert.equal(value(cascadesSetOff(w.notes, w.ctx.scheduler, "corpus", null, 10)).cascades.length, 1);
    const [first] = written;
    assert.ok(first !== undefined);
    value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.ann, first, "Is it so?")));
    written.push(first);
    written.push((value(writeNote(w)) as Promoted).bundle);
    const positions = s.storage.sql
      .exec("SELECT position FROM corpus__kernel_record__feed ORDER BY position")
      .toArray();
    assert.deepEqual(
      positions.map(({ position }) => position),
      [1, 2, 3, 5, 6],
    );
    assert.deepEqual(told(), written);
  },
});
