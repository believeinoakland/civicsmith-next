// Expunging a bundle's history: the versions and the texts gone from the record's own tables, what stays, the
// tombstones read with the history, and what is refused.
import assert from "node:assert/strict";
import { type Id, type ObjectTypeName, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import * as kernelStore from "@civicsmith/kernel-store";
import {
  askHold,
  bindPackage,
  type ExpungeGround,
  type PackageDeclaration,
  parseStoreName,
  purge,
  registerHoldCheck,
  tombstones,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  addressAnnotation,
  agedFlags,
  annotate,
  bindRecordPackage,
  bundleHistory,
  bundlesGaveWay,
  classifyDivergence,
  declareMechanicalOperation,
  deleteBundle,
  expungedAt,
  expungedSeen,
  expungeHistory,
  focusOf,
  type HistoryExpunging,
  openVersionReader,
  originalsOf,
  type Promoted,
  type Promotion,
  promote,
  RECORD_PACKAGE,
  readBundle,
  readFile,
  registerFileReferences,
  registerFocusReader,
  registerProjectReader,
  registerUseReader,
  releaseRestriction,
  replaceOriginal,
  type VersionKey,
  wholeExpunging,
} from "../../contract.ts";
import {
  actor,
  bindTerms,
  cites,
  documentOf,
  id,
  inline,
  inTx,
  large,
  MEMO,
  MEMO_TYPE,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;
const ground: ExpungeGround = { ground: "unlawful_to_hold" };

const expunging = (
  w: World,
  asked: Omit<Extract<HistoryExpunging, { readonly ground: ExpungeGround }>, "ground" | "hold">,
  ctx: CallContext = w.ctx.ann,
  on: ExpungeGround = ground,
) =>
  askHold(w.notesStore, { form: "bundle", bundle: asked.bundle }, (hold) =>
    inTx(w.notesStore, (tx) => expungeHistory(w.notes, tx, ctx, { ...asked, ground: on, hold })),
  );

const revise = (w: World, from: Promoted, words: string, files: Parameters<typeof writeNote>[1] = {}) =>
  value(
    writeNote(w, {
      ...files,
      target: { bundle: from.bundle, base: from.version },
      files: [inline("words.txt", words), ...(files.files ?? [])],
    }),
  ) as Promoted;

/** Every row of every table the storage holds, tombstones included, as one text. */
const everythingHeld = (w: World): string => {
  const tables = [...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
    .map((row) => String(row.name))
    .filter((name) => !name.startsWith("_cf") && !name.startsWith("sqlite_"));
  return JSON.stringify(tables.map((name) => [...w.state.storage.sql.exec(`SELECT * FROM "${name}"`)]));
};

const historyOf = (w: World, bundle: string, ctx = w.ctx.ann) => bundleHistory(w.notes, ctx, id(bundle), 0, 10);

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "an earlier version is expunged with the text only it held, its tombstone read with the history": async (s) => {
    const w = await world(s);
    value(registerFileReferences(w.notes, NOTE, () => []));
    value(registerUseReader(w.record, () => ({ use: "released" })));
    const versionOf = value(openVersionReader(w.record));
    const first = value(
      writeNote(w, {
        files: [
          inline("words.txt", "the secret words"),
          inline("kept.txt", "plain words"),
          large("a.pdf", "one"),
          large("b.pdf", "two"),
        ],
      }),
    ) as Promoted;
    const second = revise(w, first, "clean words", { files: [large("a.pdf", "three")] });
    assert.ok(everythingHeld(w).includes("the secret words"));
    w.clock.advance(1000);
    const order: ExpungeGround = { ground: "court_order", order: "Order 14" };
    const done = value(await expunging(w, { bundle: first.bundle, versions: [first.version] }, w.ctx.ann, order));
    assert.deepEqual(done, {
      landed: "history_expunged",
      bundle: first.bundle,
      largeFiles: [sha256("one")],
    });
    assert.ok(!everythingHeld(w).includes("the secret words"));
    const history = value(historyOf(w, first.bundle));
    assert.deepEqual(
      history.revisions.map((one) => one.version),
      [second.version],
    );
    assert.deepEqual(history.expunged, [
      { version: first.version, ground: order, by: "ann", at: "2026-12-21T09:30:01.250Z" },
    ]);
    const read = (path: string) => value(readFile(w.notes, w.ctx.ann, first.bundle, path)).text;
    assert.deepEqual(
      [read("words.txt"), read("kept.txt")],
      ["clean words", "plain words"],
      "what a version left holds",
    );
    assert.equal(
      versionOf(w.notes, w.ctx.ann, first.bundle, first.version),
      null,
      "a passage cited from it is in none",
    );
    refusedWith(writeNote(w, { target: { bundle: first.bundle, base: first.version } }), "base_unknown");
    assert.equal(revise(w, second, "later words").landed, "promoted", "the document goes on");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a bundle's whole history is expunged in the transaction of its gated deletion, whose cascade flags what cites it":
    async (s) => {
      const w = await world(s);
      value(registerFocusReader(w.notes, NOTE, () => ({ ok: true, value: [PROJECT_A] })));
      const first = value(
        writeNote(w, {
          fields: { title: "the secret title" },
          files: [inline("words.txt", "the secret words"), large("a.pdf", "one")],
        }),
      ) as Promoted;
      const second = revise(w, first, "more of the secret");
      const citer = value(writeNote(w, { fields: { references: [cites(first.bundle)] } })) as Promoted;
      const noted = value(
        inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.ann, first.bundle, "the secret, said again")),
      );
      value(
        inTx(w.notesStore, (tx) =>
          addressAnnotation(w.notes, tx, w.ctx.ann, noted.id, "the secret is out of date", false),
        ),
      );
      const both = (reason: string) =>
        askHold(w.notesStore, { form: "bundle", bundle: first.bundle }, (hold) =>
          inTx(w.notesStore, (tx) => {
            const deleted = deleteBundle(w.notes, tx, w.ctx.ann, {
              bundle: first.bundle,
              base: second.version,
              reason: "It may not be held.",
            });
            if (!deleted.ok) return deleted;
            assert.deepEqual(deleted.value.flagged, [citer.bundle]);
            return expungeHistory(w.notes, tx, w.ctx.ann, {
              bundle: first.bundle,
              versions: "every",
              ground: { ground: "court_order", order: reason },
              hold,
            });
          }),
        );
      refusedWith(await both(" "), "ground_incomplete");
      assert.equal(value(readBundle(w.notes, w.ctx.ann, first.bundle)).version, second.version, "nothing was written");
      assert.deepEqual(value(await both("Order 14")).largeFiles, [sha256("one")]);
      assert.ok(!everythingHeld(w).includes("secret"));
      refusedWith(readBundle(w.notes, w.ctx.ann, first.bundle), "bundle_unknown");
      const history = value(historyOf(w, first.bundle));
      assert.deepEqual([history.revisions, history.states, history.branches], [[], [], []]);
      assert.equal(history.deletion?.reason, "It may not be held.");
      assert.deepEqual(
        history.expunged.map((one) => [one.version, one.ground, one.by]),
        [[null, { ground: "court_order", order: "Order 14" }, "ann"]],
      );
      w.clock.advance(1);
      assert.deepEqual(
        agedFlags(w.notes, w.ctx.ann, 0, 0, 10).flags.map((flag) => flag.bundle),
        [citer.bundle],
      );
      assert.deepEqual(value(focusOf(w.notes, first.bundle)), [PROJECT_A], "a litigation hold still reaches it");
      refusedWith(await expunging(w, { bundle: first.bundle, versions: "every" }), "version_unknown", "none is left");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a deleted bundle's annotations go when every version is asked for, though its versions were expunged by name":
    async (s) => {
      const w = await world(s);
      const { bundle, version } = value(writeNote(w)) as Promoted;
      const noted = value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.ann, bundle, "the annotated secret")));
      value(
        inTx(w.notesStore, (tx) => addressAnnotation(w.notes, tx, w.ctx.ann, noted.id, "the answered secret", false)),
      );
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle, base: version, reason: "Not ours." }),
        ),
      );
      value(await expunging(w, { bundle, versions: [version] }));
      assert.ok(everythingHeld(w).includes("the annotated secret"), "an annotation is not of one version");
      assert.deepEqual(value(await expunging(w, { bundle, versions: "every" })).largeFiles, []);
      assert.ok(!everythingHeld(w).includes("secret"));
      assert.deepEqual(
        value(historyOf(w, bundle)).expunged.map((one) => one.version),
        [version],
      );
      refusedWith(await expunging(w, { bundle, versions: "every" }), "version_unknown", "none is left");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an expunging is a member's own, of versions held and not live, on a whole ground, by the bundle's owner": async (
    s,
  ) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const secret = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
    const live = revise(w, secret, "second");
    const { bundle } = secret;
    const versions = [secret.version];
    for (const ctx of [w.ctx.assistant, w.ctx.scheduler, w.ctx.operator]) {
      refusedWith(await expunging(w, { bundle, versions }, ctx), "expunging_unauthored", ctx.class);
    }
    refusedWith(await expunging(w, { bundle, versions }, w.ctx.bo), "bundle_unknown", "out of sight");
    refusedWith(await expunging(w, { bundle: id("NOTE-2026-0404"), versions }), "bundle_unknown");
    refusedWith(await expunging(w, { bundle, versions: [] }), "version_unknown");
    const absent = `${bundle}#9` as VersionKey;
    const refused = await expunging(w, { bundle, versions: [secret.version, absent] });
    refusedWith(refused, "version_unknown");
    assert.equal(!refused.ok && refused.version, absent);
    refusedWith(await expunging(w, { bundle, versions: [secret.version, live.version] }), "version_live");
    refusedWith(await expunging(w, { bundle, versions: "every" }), "version_live");
    refusedWith(
      await expunging(w, { bundle, versions }, w.ctx.ann, {
        ground: "lawful_demand",
        demandKind: "subpoena",
        demand: "",
      }),
      "ground_incomplete",
    );
    const term = value(
      inTx(terms.store, (tx) =>
        promote(terms.hold, tx, w.ctx.ann, {
          target: { create: "term" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("term"))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    refusedWith(
      await expunging(w, { bundle: term.bundle, versions: "every" }),
      "bundle_unknown",
      "held in another scope",
    );
    assert.equal(value(historyOf(w, bundle)).revisions.length, 2, "nothing was removed");
    value(await expunging(w, { bundle, versions }));
    refusedWith(historyOf(w, bundle, w.ctx.bo), "bundle_unknown", "its tombstone is seen as the bundle is");
  },

  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a bundle of another package's type is refused, and one in the published scope stands, on a court's order too, but as unlawful to hold":
    async (s) => {
      const w = await world(s);
      const editions: PackageDeclaration<"published"> = {
        name: pkg("slice-editions"),
        scope: "published",
        tables: [],
        idKinds: [MEMO],
        dependsOn: [],
      };
      const store = value(bindPackage(w.store, editions));
      const hold = value(bindRecordPackage(w.record, w.stores.published, editions, [MEMO_TYPE]));
      const other: PackageDeclaration<"corpus"> = {
        name: pkg("slice-other"),
        scope: "corpus",
        tables: [],
        idKinds: [],
        dependsOn: [],
      };
      const otherStore = value(bindPackage(w.store, other));
      const otherHold = value(bindRecordPackage(w.record, w.stores.corpus, other, []));
      const note = value(writeNote(w)) as Promoted;
      const asked = { bundle: note.bundle, versions: "every", ground } as const;
      refusedWith(
        await askHold(otherStore, { form: "bundle", bundle: note.bundle }, (answer) =>
          inTx(otherStore, (tx) => expungeHistory(otherHold, tx, w.ctx.ann, { ...asked, hold: answer })),
        ),
        "type_not_owned",
      );
      const edition = value(
        inTx(store, (tx) =>
          promote(hold, tx, w.ctx.ann, {
            target: { create: "memo" as ObjectTypeName, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("memo"))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      const removed = (on: ExpungeGround) =>
        askHold(store, { form: "bundle", bundle: edition.bundle }, (answer) =>
          inTx(store, (tx) =>
            expungeHistory(hold, tx, w.ctx.ann, { ...asked, ground: on, bundle: edition.bundle, hold: answer }),
          ),
        );
      const demand: ExpungeGround = { ground: "lawful_demand", demandKind: "subpoena", demand: "No. 12" };
      const order: ExpungeGround = { ground: "court_order", order: "Order 14" };
      for (const on of [{ ground: "confidential" } as const, demand, order])
        refusedWith(await removed(on), "editions_stand");
      refusedWith(await removed(ground), "version_live", "deleted first, as any bundle is");
      value(
        inTx(store, (tx) =>
          deleteBundle(hold, tx, w.ctx.ann, {
            bundle: edition.bundle,
            base: edition.version,
            reason: "It is unlawful.",
          }),
        ),
      );
      value(await removed(ground));
      const history = value(bundleHistory(hold, w.ctx.ann, edition.bundle, 0, 10));
      assert.deepEqual(
        [history.revisions, history.expunged.map((one) => one.ground.ground)],
        [[], ["unlawful_to_hold"]],
      );
    },

  // canon:ytjr6q — The divergence classifier has one implementation
  "a kept branch whose base was expunged is classified as having changed every file": async (s) => {
    const w = await world(s);
    const first = value(writeNote(w)) as Promoted;
    revise(w, first, "live words");
    const branch = value(writeNote(w, { target: { bundle: first.bundle, base: first.version } }));
    if (branch.landed !== "diverged") assert.fail("the write diverged");
    assert.deepEqual(branch.divergence, { divergence: "disjoint" });
    value(await expunging(w, { bundle: first.bundle, versions: [first.version] }));
    assert.deepEqual(value(classifyDivergence(w.notes, w.ctx.ann, first.bundle, branch.branch)), {
      divergence: "overlapping",
      paths: ["bundle.md"],
    });
    value(await expunging(w, { bundle: first.bundle, versions: [branch.branch] }));
    assert.deepEqual(value(historyOf(w, first.bundle)).branches, []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold a history is not expunged as confidential, and is under an order, its tombstones saying the hold stood":
    async (s) => {
      const w = await world(s);
      const standing = { now: true as boolean | null };
      value(registerHoldCheck(w.store, async () => standing.now));
      const first = value(writeNote(w)) as Promoted;
      const second = revise(w, first, "later words");
      const asked = { bundle: first.bundle, versions: [first.version] };
      refusedWith(await expunging(w, asked, w.ctx.ann, { ground: "confidential" }), "hold_in_place");
      standing.now = null;
      refusedWith(await expunging(w, asked, w.ctx.ann, { ground: "confidential" }), "hold_unknown");
      assert.equal(value(historyOf(w, first.bundle)).revisions.length, 2, "nothing was written");
      standing.now = true;
      value(await expunging(w, asked, w.ctx.ann, { ground: "court_order", order: "Order 14" }));
      const over = { form: "bundle", bundle: first.bundle };
      const kept = tombstones(w.stores.corpus, 0, 10).tombstones;
      assert.ok(kept.length > 0);
      for (const { hold } of kept) assert.deepEqual(hold, { over, stands: true });
      assert.equal(value(readBundle(w.notes, w.ctx.ann, first.bundle)).version, second.version);
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:ja743p — A mechanical write changes only its operation's declared fields
  "what a member's bundle read from a document goes by the act that expunged the document, though the scheduler asks and a purge came between":
    async (s) => {
      const w = await world(s);
      value(registerHoldCheck(w.store, async () => false));
      const terms = bindTerms(w);
      const taking = value(declareMechanicalOperation(terms.hold, "take_expunged", ["last_updated"]));
      const [source, other] = [value(writeNote(w)) as Promoted, value(writeNote(w)) as Promoted];
      const written = (ctx: CallContext, given: Pick<Promotion, "target" | "writer">, words: string) =>
        inTx(terms.store, (tx) =>
          promote(terms.hold, tx, ctx, {
            ...given,
            files: [inline("bundle.md", documentOf("term")), inline("words.txt", words)],
            resolves: [],
          }),
        );
      const authored = (target: Promotion["target"], words: string) =>
        value(written(w.ctx.bo, { writer: { writer: "authored" }, target }, words)) as Promoted;
      const created = { create: "term" as ObjectTypeName, year: 2026, slug: null };
      const [first, unrelated] = [authored(created, "words of its own"), authored(created, "words of its own")];
      const { bundle } = first;
      const words = `its secret words, from ${source.bundle} and ${other.bundle}`;
      const term = authored({ bundle, base: first.version }, words);
      const without = (follows: Id<string>, { bundle, version: base }: Promoted = term, left = "from") =>
        written(
          w.ctx.scheduler,
          { writer: { writer: "mechanical", operation: taking }, target: { bundle, base, follows } },
          left,
        );
      const past = (follows: Id<string>, ctx: CallContext) =>
        askHold(terms.store, { form: "bundle", bundle }, (hold) =>
          inTx(terms.store, (tx) => expungeHistory(terms.hold, tx, ctx, { bundle, follows, hold })),
        );
      const order: ExpungeGround = { ground: "court_order", order: "Order 14" };
      for (const { bundle: note, version } of [source, other])
        value(
          inTx(w.notesStore, (tx) =>
            deleteBundle(w.notes, tx, w.ctx.ann, { bundle: note, base: version, reason: "It may not be held." }),
          ),
        );
      value(await expunging(w, { bundle: source.bundle, versions: "every" }, w.ctx.ann, order));
      value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: source.bundle }));

      refusedWith(without(other.bundle), "fields_undeclared", "a document deleted and not expunged");
      refusedWith(await past(other.bundle, w.ctx.scheduler), "expunging_unauthored");
      refusedWith(without(source.bundle, unrelated), "fields_undeclared", "a bundle that never named the document");
      refusedWith(await past(source.bundle, w.ctx.scheduler), "version_unknown", "none but the live one names it");
      refusedWith(without(source.bundle, term, "from other words"), "fields_undeclared", "it only takes out");
      const listed = authored(created, `{"from":"${source.bundle}","said":"one"}`);
      const twice = `{"said":"more","said":"one"}`;
      refusedWith(without(source.bundle, listed, twice), "fields_undeclared", "a name written twice hides nothing");
      value(without(source.bundle, listed, `{"said":"one"}`));
      const clean = value(without(source.bundle)) as Promoted;
      refusedWith(await past(source.bundle, w.ctx.assistant), "expunging_unauthored");
      value(await past(source.bundle, w.ctx.scheduler));
      assert.ok(!everythingHeld(w).includes("its secret words"));
      const { revisions, expunged } = value(bundleHistory(terms.hold, w.ctx.ann, bundle, 0, 10));
      assert.deepEqual(
        revisions.map(({ version, writer, class: by }) => [version, writer.writer, by]),
        [
          [clean.version, "mechanical", "scheduler"],
          [first.version, "authored", "interface"],
        ],
        "no member's revision, and what never named the document stays",
      );
      assert.deepEqual(
        expunged.map(({ version, ground, by }) => [version, ground, by]),
        [[term.version, order, "ann"]],
      );
      const act = wholeExpunging(terms.hold, source.bundle);
      assert.deepEqual([act?.ground, act?.by, wholeExpunging(terms.hold, other.bundle)], [order, "ann", null]);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a bundle read in a file that gave way goes from it and its history by the act that the file gave way by, and what it read in the copy stays":
    async (s) => {
      const w = await world(s);
      let stands = false;
      value(registerHoldCheck(w.store, async () => stands));
      const operationOf = (hold: World["notes"], name: string) =>
        value(declareMechanicalOperation(hold, name, ["last_updated"]));
      const terms = bindTerms(w);
      const [taking, passage] = [operationOf(terms.hold, "take_expunged"), operationOf(w.notes, "take_passage")];
      const source = value(writeNote(w)) as Promoted;
      const deletion = { bundle: source.bundle, base: source.version, reason: "It was given in confidence." };
      value(inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, deletion)));
      const confidential: ExpungeGround = { ground: "confidential" };
      value(await expunging(w, { bundle: source.bundle, versions: "every" }, w.ctx.ann, confidential));

      const sent = { files: [large("letter.pdf", "as it was sent")], capture: "letter.pdf" };
      const letter = (value(writeNote(w, sent)) as Promoted).bundle;
      const reading = (
        target: Promotion["target"],
        said: readonly string[],
        mechanical = false,
        body = "## Question\nOf the copy, and more.\n",
        table = "a table of the copy",
      ) =>
        inTx(terms.store, (tx) =>
          promote(terms.hold, tx, mechanical ? w.ctx.scheduler : w.ctx.bo, {
            target,
            writer: mechanical ? { writer: "mechanical", operation: taking } : { writer: "authored" },
            files: [
              inline("bundle.md", documentOf("term", {}, body)),
              inline("read.json", JSON.stringify(said.map((words) => ({ from: letter, words })))),
              large("table.bin", table),
            ],
            resolves: [],
          }),
        );
      const first = value(
        reading({ create: "term" as ObjectTypeName, year: 2026, slug: null }, ["old secret"]),
      ) as Promoted;
      const { bundle } = first;
      w.clock.advance(1000);
      const file = large("letter.txt", "the copy") as never;
      value(
        await askHold(w.notesStore, { form: "bundle", bundle: letter }, (hold) =>
          inTx(w.notesStore, (tx) =>
            replaceOriginal(w.notes, tx, w.ctx.scheduler, {
              ...{ bundle: letter, follows: source.bundle, file, operation: passage, hold },
            }),
          ),
        ),
      );
      const until = originalsOf(terms.hold, letter).gone[0]?.at ?? assert.fail("its file gave way");
      w.clock.advance(1000);
      const grown = value(reading({ bundle, base: first.version }, ["old secret", "of the copy"])) as Promoted;
      const past = (at?: typeof until) =>
        askHold(terms.store, { form: "bundle", bundle }, (hold) =>
          inTx(terms.store, (tx) =>
            expungeHistory(terms.hold, tx, w.ctx.scheduler, {
              ...{ bundle, follows: letter, hold },
              ...(at !== undefined && { until: at }),
            }),
          ),
        );
      const over = { bundle, base: grown.version, follows: letter };
      const never = first.at;
      refusedWith(reading(over, ["of the copy"], true), "fields_undeclared", "the letter itself was not expunged");
      refusedWith(reading({ ...over, until: never }, ["of the copy"], true), "fields_undeclared");
      refusedWith(reading({ ...over, until }, ["other words"], true), "fields_undeclared", "it only takes out");
      refusedWith(await past(), "expunging_unauthored");
      refusedWith(await past(never), "expunging_unauthored", "no file gave way then");
      const clean = value(reading({ ...over, until }, ["of the copy"], true)) as Promoted;
      const last = value(reading({ bundle, base: clean.version }, ["of the copy", "and more of it"])) as Promoted;
      stands = true;
      refusedWith(await past(until), "hold_in_place");
      stands = false;
      value(await past(until));
      assert.ok(!everythingHeld(w).includes("old secret"));
      const { revisions, expunged } = value(bundleHistory(terms.hold, w.ctx.ann, bundle, 0, 10));
      assert.deepEqual(
        revisions.map(({ version }) => version),
        [last.version, clean.version],
        "a version that read the copy alone stays",
      );
      assert.deepEqual(
        expunged.map(({ version, ground, by }) => [version, ground, by]),
        [first, grown].map(({ version }) => [version, confidential, "ann"]),
      );
      refusedWith(await past(until), "version_unknown", "nothing is left to go");

      // Words in the bundle's own document, and a file that the record can't read, go as the rest does.
      const said = ["of the copy", "and more of it"];
      const on = (base: Promoted) => ({ bundle, base: base.version });
      const worded = value(reading(on(last), said, false, "## Question\nAn older secret.\n")) as Promoted;
      const like = "last_updated: the lease ends in May, says Jane Roe.";
      const lined = value(reading(on(worded), said, false, `## Question\n${like}\n`)) as Promoted;
      const tabled = value(reading(on(lined), said, false, undefined, "an old table")) as Promoted;
      const anew = value(reading(on(tabled), said)) as Promoted;
      value(await past(until));
      const kept = value(bundleHistory(terms.hold, w.ctx.ann, bundle, 0, 10)).revisions.map(({ version }) => version);
      assert.deepEqual(kept, [anew.version, last.version, clean.version]);
      assert.ok(!everythingHeld(w).includes("An older secret"));
      assert.ok(!everythingHeld(w).includes("Jane Roe"), "a line of the body is no field that the record computes");
      const gone = { bundle, base: anew.version, reason: "It is no longer needed." };
      value(inTx(terms.store, (tx) => deleteBundle(terms.hold, tx, w.ctx.bo, gone)));
      value(await past(until));
      assert.ok(!everythingHeld(w).includes("of the copy"), "of a deleted bundle each that names the letter goes");
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "another file takes the original's place by the act that expunged another bundle, and nothing before it is left":
    async (s) => {
      const w = await world(s);
      let stands: boolean | null = false;
      value(registerHoldCheck(w.store, async () => stands));
      const taking = value(declareMechanicalOperation(w.notes, "take_passage", ["last_updated"]));
      const [order, confidential] = [value(writeNote(w)) as Promoted, value(writeNote(w)) as Promoted];
      const files = [large("letter.pdf", "with the passage"), inline("words.txt", "words it had once")];
      const first = value(writeNote(w, { files, capture: "letter.pdf" })) as Promoted;
      const { bundle } = first;
      const now = value(
        writeNote(w, { target: { bundle, base: first.version }, files: [inline("words.txt", "words it has")] }),
      ) as Promoted;
      const replacing = (
        follows: Id<string>,
        ctx: CallContext = w.ctx.scheduler,
        over: Id<string> = bundle,
        words = "without it",
      ) =>
        askHold(w.notesStore, { form: "bundle", bundle: over }, (hold) =>
          inTx(w.notesStore, (tx) =>
            replaceOriginal(w.notes, tx, ctx, {
              ...{ bundle: over, follows, operation: taking, hold },
              file: large("letter.txt", words) as never,
            }),
          ),
        );
      refusedWith(await replacing(order.bundle), "expunging_unauthored", "nothing was expunged");
      for (const [{ bundle: gone, version }, on] of [
        [order, { ground: "court_order", order: "Order 14" }],
        [confidential, { ground: "confidential" }],
      ] as const) {
        const deletion = { bundle: gone, base: version, reason: "It may not be held." };
        value(inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, deletion)));
        value(await expunging(w, { bundle: gone, versions: "every" }, w.ctx.ann, on));
      }
      const plain = value(writeNote(w)) as Promoted;
      refusedWith(
        await replacing(order.bundle, w.ctx.scheduler, plain.bundle),
        "capture_unknown",
        "it has no original",
      );
      refusedWith(await replacing(order.bundle, w.ctx.assistant), "expunging_unauthored");
      stands = true;
      refusedWith(await replacing(confidential.bundle), "hold_in_place");
      assert.equal(value(readBundle(w.notes, w.ctx.ann, bundle)).version, now.version, "a refusal writes nothing");

      const replaced = value(await replacing(order.bundle));
      const held = value(readBundle(w.notes, w.ctx.ann, bundle));
      assert.deepEqual([held.version, held.capture], [replaced.version, "letter.txt"]);
      assert.deepEqual(
        held.files.filter((file) => file.held === "large").map((file) => file.sha256),
        [sha256("without it")],
      );
      const everything = everythingHeld(w);
      for (const gone of [sha256("with the passage"), "words it had once"]) assert.ok(!everything.includes(gone));
      const { revisions, expunged, replaced: went } = value(bundleHistory(w.notes, w.ctx.ann, bundle, 0, 10));
      assert.deepEqual(
        revisions.map(({ version, class: by }) => [version, by]),
        [[replaced.version, "scheduler"]],
      );
      assert.deepEqual(
        expunged,
        [],
        "whose act the other bundle's was, and its ground, are told to no reader of this one",
      );
      const on = String(revisions[0]?.at).slice(0, 10);
      assert.deepEqual(
        went,
        [first, now].map(({ version }) => ({ version, on })),
      );
      const left = tombstones(w.stores.corpus, 0, 20).tombstones;
      assert.deepEqual(
        left
          .filter(({ table, key }) => table === "versions" && key.bundle === bundle)
          .map(({ ground, by }) => [ground.ground, by]),
        [
          ["court_order", "ann"],
          ["court_order", "ann"],
        ],
      );

      // Two that gave way at one instant of the clock are told apart, each with its own act.
      stands = false;
      value(await replacing(confidential.bundle, w.ctx.scheduler, bundle, "without either"));
      const { gone } = originalsOf(w.notes, bundle);
      assert.deepEqual(
        gone.map((one) => one.ground.ground),
        ["court_order", "confidential"],
      );
      assert.ok(Date.parse(String(gone[0]?.at)) < Date.parse(String(gone[1]?.at)));
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "when a bundle expunged whole went is told to whoever could see it then, and to nobody once it is purged, in a copy put back too":
    async (s) => {
      const start = async () => {
        const w = await world(s);
        value(registerHoldCheck(w.store, async () => false));
        value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
        return w;
      };
      const old = await start();
      const note = (restrictedTo?: readonly Id<string>[]) =>
        value(writeNote(old, { ...(restrictedTo && { restrictedTo }), ctx: old.ctx.scheduler })) as Promoted;
      const both = [PROJECT_A, PROJECT_B];
      const [open, limited, keptAway, released, purged] = [note(), note([PROJECT_A]), note(both), note(both), note()];
      const [deleted, inPart, standing] = [note(), note(), note()];
      const giving = { bundle: released.bundle, base: released.version, reason: "It is public." };
      value(inTx(old.notesStore, (tx) => releaseRestriction(old.notes, tx, old.ctx.ann, giving)));
      revise(old, inPart, "later words");
      value(await expunging(old, { bundle: inPart.bundle, versions: [inPart.version] }));

      const all = [open, limited, keptAway, released, purged, deleted, inPart, standing].map(({ bundle }) => bundle);
      const told = (w: World, ctx: CallContext) => all.map((one) => expungedSeen(w.notes, ctx, one));
      const whole = (w: World, ctx: CallContext) => all.map((one) => bundlesGaveWay(w.notes, ctx).has(one));
      assert.deepEqual(whole(old, old.ctx.ann), Array(8).fill(false));
      old.clock.advance(1000);
      const at = "2026-12-21T09:30:01.250Z";
      for (const { bundle, version } of [open, limited, keptAway, released, purged, deleted])
        value(
          inTx(old.notesStore, (tx) =>
            deleteBundle(old.notes, tx, old.ctx.scheduler, { bundle, base: version, reason: "It may not be held." }),
          ),
        );
      old.clock.advance(1000);
      for (const { bundle } of [open, limited, keptAway, released, purged])
        value(
          await askHold(old.notesStore, { form: "bundle", bundle }, (hold) =>
            inTx(old.notesStore, (tx) =>
              expungeHistory(old.notes, tx, old.ctx.ann, { bundle, versions: "every", ground, hold }),
            ),
          ),
        );
      assert.deepEqual(whole(old, old.ctx.ann), [true, true, true, true, true, false, false, false], "in one call");
      assert.deepEqual(told(old, old.ctx.ann), [at, at, at, at, at, null, null, null], "by its deletion's instant");
      const store = value(parseStoreName("oakland-team"));
      value(await purge(old.store, store, { form: "bundle", bundle: purged.bundle }));
      const judged = (w: World) => {
        assert.deepEqual(
          all.map((one) => expungedAt(w.notes, one)),
          [at, at, at, at, null, null, null, null],
        );
        assert.deepEqual(told(w, w.ctx.ann), [at, at, at, at, null, null, null, null]);
        assert.deepEqual(told(w, w.ctx.bo), [at, null, at, at, null, null, null, null]);
        // It sees project A, and what is of project B is kept from it.
        assert.deepEqual(told(w, w.ctx.run), [at, at, null, at, null, null, null, null]);
      };
      judged(old);
      const copy = takeCopy(kernelStore, s, old.store, RECORD_PACKAGE.name);
      await s.storage.deleteAll();
      const w = await start();
      putBack(kernelStore, w.store, RECORD_PACKAGE.name, copy);
      judged(w);
      assert.deepEqual(whole(w, w.ctx.ann), [true, true, true, true, false, false, false, false]);
    },
});
