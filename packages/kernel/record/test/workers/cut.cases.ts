// Cutting the notes of a member's edges in every version that holds them: what goes, what each read then says, and what
// a litigation hold stops.
import assert from "node:assert/strict";
import { type Id, type ObjectTypeName, sha256 } from "@civicsmith/kernel-grammar";
import { askHold, exportTombstones, nameExporter, registerHoldCheck } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bundleHistory,
  changesAfter,
  cutEdgeNotes,
  type Diverged,
  declareMechanicalOperation,
  deleteBundle,
  dependentsOf,
  type EdgeKind,
  expungeHistory,
  type Promoted,
  type Promotion,
  projectedChanges,
  projectedVersion,
  promote,
  RECORD_READINGS,
  readBundle,
  registerEdgeKind,
  withdrawEdges,
} from "../../contract.ts";
import {
  documentOf,
  type Fields,
  inline,
  inTx,
  PROJECT_A,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const LONG = "https://paid.example/search?words=who+paid+him";
const SHORT = "https://paid.example/search";
const member = { writer: "authored" } as const;

/** Every row of every table the storage holds, as one text. */
const everythingHeld = (w: World): string =>
  JSON.stringify(
    [...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map((row) => String(row.name))
      .filter((name) => !name.startsWith("_cf") && !name.startsWith("sqlite_"))
      .map((name) => [...w.state.storage.sql.exec(`SELECT * FROM "${name}"`)]),
  );

const write = (w: World, writer: Promotion["writer"], fields: Fields, over?: Promoted) =>
  value(
    writeNote(w, {
      writer,
      fields,
      ...(over === undefined ? { restrictedTo: [PROJECT_A] } : { target: { bundle: over.bundle, base: over.version } }),
    }),
  );

const cutAs = (
  w: World,
  ctx: World["ctx"]["ann"],
  kind: EdgeKind,
  bundle: Id<string>,
  shorter: (note: string) => string | null = (note) => (note === LONG ? SHORT : null),
) =>
  askHold(w.notesStore, { form: "whole" }, (hold) =>
    inTx(w.notesStore, (tx) => cutEdgeNotes(w.notes, tx, ctx, { kind, bundle, shorter, hold })),
  );

const historyOf = (w: World, bundle: Id<string>) => value(bundleHistory(w.notes, w.ctx.ann, bundle, 0, 10));

export const Cases = casesObject({
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a match's note is cut in every version by who doesn't see it, and the match, its maker and a machine's link stay as they were":
    async (s) => {
      const w = await world(s);
      value(registerHoldCheck(w.store, async () => false));
      const matches = value(registerEdgeKind(w.notes, "matches_posted", "The copies are the same."));
      const links = value(registerEdgeKind(w.notes, "links_to", "The page links to it."));
      const operation = value(declareMechanicalOperation(w.notes, "link", ["references"]));
      const { bundle: target } = value(writeNote(w)) as Promoted;
      const link = { kind: links, target, status: "confirmed", note: "" };
      const match = { kind: matches, target, status: "confirmed", note: LONG };
      const sentence = { ...match, note: `I found it at ${LONG}` };

      const linked = write(w, { writer: "mechanical", operation }, { references: [link] }) as Promoted;
      const matched = write(w, member, { references: [link, match, sentence] }, linked) as Promoted;
      const later = write(w, member, { title: "Read again", references: [link, match, sentence] }, matched) as Promoted;
      const { branch } = write(w, member, { title: "Apart", references: [link, match] }, matched) as Diverged;
      const page = later.bundle;
      const removed = write(w, member, { references: [match] }) as Promoted;
      const base = (write(w, member, { references: [] }, removed) as Promoted).version;
      const deletion = { bundle: removed.bundle, base, reason: "Brought in twice." };
      value(inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, deletion)));

      const whoWrote = (bundle: Id<string>) =>
        historyOf(w, bundle).revisions.map(({ files: _, ...revision }) => revision);
      const long = [page, removed.bundle].flatMap((bundle) =>
        historyOf(w, bundle).revisions.flatMap(({ version, files }) =>
          version === linked.version || version === base ? [] : files.map((file) => file.sha256),
        ),
      );
      assert.equal(long.length, 4);
      const before = [whoWrote(page), whoWrote(removed.bundle), changesAfter(w.notes, null, 20, w.ctx.ann)];
      w.clock.advance(1000);
      assert.equal(value(await cutAs(w, w.ctx.bo, matches, target)), true);

      assert.ok(!everythingHeld(w).replaceAll(sentence.note, "").includes(LONG), "the address alone is held nowhere");
      for (const digest of long)
        assert.ok(!everythingHeld(w).includes(digest), "nor the digest of a text that held it");
      assert.deepEqual(
        [whoWrote(page), whoWrote(removed.bundle), changesAfter(w.notes, null, 20, w.ctx.ann)],
        before,
        "the same versions in their order, by the same writers, and no change told",
      );
      const by = { by: "bo", at: "2026-12-21T09:30:01.250Z" };
      const cut = [matched.version, later.version, branch].map((version) => ({ version, ...by }));
      const told = historyOf(w, page);
      assert.deepEqual([told.cut, told.expunged], [cut, []]);
      const shorter = { ...match, note: SHORT };
      assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, page)).edges, [link, shorter, sentence]);
      assert.deepEqual(
        value(dependentsOf(w.notes, w.ctx.ann, target)).map(({ edge }) => edge),
        [link, shorter, sentence],
      );
      assert.ok(w.projector !== null);
      const old = value(projectedVersion(w.projector, { scope: "corpus" }, page, matched.version));
      assert.deepEqual(old.edges, [link, shorter, sentence]);

      const expunged = projectedChanges(w.projector, { scope: "corpus" }, null, 20).happened.flatMap((one) =>
        one.happened === "expunged" && one.table === "versions" ? [one.key] : [],
      );
      const named = [matched, later, { bundle: page, version: branch }, removed];
      assert.deepEqual(
        expunged,
        named.map(({ bundle, version }) => ({ bundle, version })),
      );
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const left = value(exportTombstones(exporter, "corpus", 0, 20)).tombstones.map(RECORD_READINGS.accounts);
      assert.deepEqual(
        left.flatMap(({ items, texts }) => [...items, ...texts]),
        [],
        "no version went, so none missing is accounted for",
      );

      const withdrawn = { kind: links, to: target, operation };
      value(inTx(w.notesStore, (tx) => withdrawEdges(w.notes, tx, w.ctx.bo, withdrawn)));
      assert.deepEqual(
        value(readBundle(w.notes, w.ctx.ann, page)).edges,
        [shorter, sentence],
        "the machine's link goes",
      );

      const ground = { ground: "confidential" } as const;
      await askHold(w.notesStore, { form: "bundle", bundle: removed.bundle }, (hold) =>
        value(
          inTx(w.notesStore, (tx) =>
            expungeHistory(w.notes, tx, w.ctx.ann, { bundle: removed.bundle, versions: "every", ground, hold }),
          ),
        ),
      );
      const gone = historyOf(w, removed.bundle);
      assert.deepEqual(
        [gone.cut.map(({ version }) => version), gone.expunged.map(({ version, by }) => [version, by])],
        [[removed.version], [[null, "ann"]]],
        "a version cut and then removed is told as each",
      );
    },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
  "after a cut that makes two notes alike, an edge stays a member's or a machine's as it was, a second cut included":
    async (s) => {
      const w = await world(s);
      value(registerHoldCheck(w.store, async () => false));
      const links = value(registerEdgeKind(w.notes, "links_to", "The page links to it."));
      const names = value(registerEdgeKind(w.notes, "names", "The page names it."));
      const operation = value(declareMechanicalOperation(w.notes, "link", ["references"]));
      const machine = { writer: "mechanical", operation } as const;
      const { bundle: target } = value(writeNote(w)) as Promoted;
      const edge = (note: string, kind = links) => ({ kind, target, status: "confirmed", note });
      const written = (...writes: readonly (readonly [Promotion["writer"], Fields])[]) =>
        writes.reduce<Promoted | undefined>(
          (over, [writer, fields]) => write(w, writer, fields, over) as Promoted,
          undefined,
        )?.bundle as Id<string>;

      const words = "who paid him";
      const lengthened = written([machine, { references: [edge(SHORT)] }], [member, { references: [edge(LONG)] }]);
      const emptied = written([machine, { references: [edge(words)] }], [member, { references: [edge("")] }]);
      const carried = written(
        [machine, { references: [edge(LONG)] }],
        [member, { title: "Read again", references: [edge(LONG)] }],
      );
      const beside = [edge("In its text.", names), edge(LONG)];
      const another = written(
        [machine, { references: [edge("In its text.", names)] }],
        [member, { references: beside }],
        [member, { title: "Read again", references: beside }],
      );
      const shorter = new Map([
        [LONG, SHORT],
        [words, ""],
      ]);
      value(await cutAs(w, w.ctx.bo, links, target, (note) => shorter.get(note) ?? null));
      const live = value(readBundle(w.notes, w.ctx.ann, carried)).version;
      const over = { bundle: carried, version: live } as Promoted;
      write(w, member, { title: "Read a third time", references: [edge(SHORT)] }, over);
      const host = "https://paid.example";
      // Bo doesn't see the document that this edge leads from, by which it is cut all the same.
      const shorten = (note: string) => (note === SHORT ? host : null);
      value(await cutAs(w, w.ctx.bo, links, lengthened, shorten));
      refusedWith(readBundle(w.notes, w.ctx.bo, lengthened), "bundle_unknown");
      assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, lengthened)).edges, [edge(host)]);
      refusedWith(await cutAs(w, w.ctx.bo, links, "NOTE-2099-0001" as Id<string>, shorten), "bundle_unknown");
      value(await cutAs(w, w.ctx.bo, links, target, shorten));

      for (const kind of [links, names]) {
        value(inTx(w.notesStore, (tx) => withdrawEdges(w.notes, tx, w.ctx.bo, { kind, to: target, operation })));
      }
      assert.deepEqual(
        [lengthened, emptied, carried, another].map((bundle) => value(readBundle(w.notes, w.ctx.ann, bundle)).edges),
        [[edge(host)], [edge("")], [], [edge(host)]],
      );
    },

  // canon:5mzwff — A replayed creation carries the past's bytes verbatim
  "in a replayed document the note alone is written anew, in quotation marks where the shorter one needs them": async (
    s,
  ) => {
    const w = await world(s);
    value(registerHoldCheck(w.store, async () => false));
    const kind = value(registerEdgeKind(w.notes, "matches_posted", "The copies are the same."));
    const { bundle: target } = value(writeNote(w)) as Promoted;
    const id = "NOTE-2019-0001";
    const references = [{ kind, target, status: "confirmed", note: "1978 paid" }];
    const text = documentOf("note", { id, references })
      .replace(/^title:.*\n/m, "")
      .replace(/^visuals:/m, 'title:   "Old  one"\nvisuals:');
    const { bundle } = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.operator, {
          target: { replay: "note" as ObjectTypeName, id: id as Id<string> },
          writer: member,
          files: [inline("bundle.md", text)],
          resolves: [],
        }),
      ),
    );
    value(await cutAs(w, w.ctx.bo, kind, target, () => "1978"));
    assert.deepEqual(
      historyOf(w, bundle).revisions.flatMap(({ files }) => files.map((file) => file.sha256)),
      [sha256(text.replace("note: 1978 paid", 'note: "1978"'))],
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold, or where none can tell, no note is cut, and it is refused alike where there was none to cut": async (
    s,
  ) => {
    const w = await world(s);
    const standing = { now: true as boolean | null };
    value(registerHoldCheck(w.store, async () => standing.now));
    const kind = value(registerEdgeKind(w.notes, "matches_posted", "The copies are the same."));
    const { bundle: target } = value(writeNote(w)) as Promoted;
    const { bundle: other } = value(writeNote(w)) as Promoted;
    write(w, member, { references: [{ kind, target, status: "confirmed", note: LONG }] });
    const held = everythingHeld(w);
    for (const [now, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      standing.now = now;
      for (const bundle of [target, other]) refusedWith(await cutAs(w, w.ctx.bo, kind, bundle), code);
    }
    assert.equal(everythingHeld(w), held, "nothing was written");
  },
});
