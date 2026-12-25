// The one write path: creations, replays, revisions, accretive adds and migrations, what the record computes, the
// producing team, and every refusal `promote` names, each leaving nothing written.
import assert from "node:assert/strict";
import { type ObjectTypeName, readDocument, type Slug, sha256 } from "@civicsmith/kernel-grammar";
import { bindPackage, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindRecordPackage,
  bundleHistory,
  changeState,
  declareMechanicalOperation,
  INLINE_MAX,
  judge,
  type Promoted,
  type Promotion,
  promote,
  readBundle,
  readFile,
  registerCheck,
  registerFileReferences,
  type StateName,
  type VersionKey,
} from "../../contract.ts";
import {
  attribution,
  caseStore,
  changesIn,
  cites,
  documentOf,
  type Fields,
  id,
  inline,
  inTx,
  PAPER_TYPE,
  PAPERS,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const create = (w: World, fields: Fields = {}, extra: Promotion["files"] = [], body?: string): Promoted => {
  const landed = value(
    inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE_NAME, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", fields, body)), ...extra],
        resolves: [],
      }),
    ),
  );
  assert.equal(landed.landed, "promoted");
  return landed as Promoted;
};

const NOTE_NAME = "note" as ObjectTypeName;

const writer = { writer: "authored" } as const;

const revise = (w: World, bundle: string, base: VersionKey, fields: Fields = {}, ctx = w.ctx.ann, body?: string) =>
  inTx(w.notesStore, (tx) =>
    promote(w.notes, tx, ctx, {
      target: { bundle: id(bundle), base },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("note", fields, body))],
      resolves: [],
    }),
  );

const feedOf = (w: World) => changesIn(w).map((change) => change.change);

export const Cases = casesObject({
  // canon:y3v11t — A canonical id is assigned at creation and never changes
  // canon:q7cwva — A promotion's instant is the real time of the write
  // canon:nh7zae — A stored digest is of the stored bytes
  "a creation is given its id, the real instant, and digests and sizes the record computes": async (state) => {
    const w = await world(state);
    value(registerFileReferences(w.notes, "note" as ObjectTypeName, () => []));
    const landed = create(w, {}, [inline("data/table.json", '{"a":1}')]);
    assert.equal(landed.bundle, "NOTE-2026-0001");
    assert.equal(landed.at, "2026-12-21T09:30:00.250Z");
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    assert.equal(view.fields.id, "NOTE-2026-0001");
    assert.equal(view.fields.created, "2026-12-21T09:30:00Z");
    assert.equal(view.fields.last_updated, "2026-12-21T09:30:00Z");
    assert.equal(view.version, landed.version);
    assert.equal(view.state, "draft");
    assert.deepEqual(view.stamp, { type: "note", version: 1 });
    const table = value(readFile(w.notes, w.ctx.ann, landed.bundle, "data/table.json"));
    assert.equal(table.text, '{"a":1}');
    assert.equal(table.file.sha256, sha256('{"a":1}'));
    assert.equal(table.file.bytes, 7);
    const document = value(readFile(w.notes, w.ctx.ann, landed.bundle, "bundle.md"));
    assert.equal(document.file.sha256, sha256(document.text));
    assert.deepEqual(feedOf(w), ["created"]);
  },

  // canon:xvg0vd — The store's recorded producing team governs
  "a creation carries the recorded producing team over the team its document states": async (state) => {
    const w = await world(state);
    const landed = create(w, { group: "other-team" });
    assert.equal(value(readBundle(w.notes, w.ctx.ann, landed.bundle)).fields.group, "oakland-team");
  },

  // canon:xvg0vd — The store's recorded producing team governs
  // canon:vp9bes — A write that must name its producing team is never given a default
  "while no team is recorded a creation keeps its document's team, and one stating none or a malformed one is refused":
    async (state) => {
      const w = await world(state);
      w.team.current = null;
      const landed = create(w, { group: "stated-team" });
      assert.equal(value(readBundle(w.notes, w.ctx.ann, landed.bundle)).fields.group, "stated-team");
      for (const [group, code] of [
        [null, "team_unstated"],
        ["", "team_unstated"],
        ["Not A Slug", "team_slug_malformed"],
      ] as const) {
        const refused = inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { create: NOTE_NAME, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { group }))],
            resolves: [],
          }),
        );
        refusedWith(refused, code, String(group));
      }
    },

  // canon:xvg0vd — The store's recorded producing team governs
  // canon:n69qqm — Documents already written under a wrong team are not rewritten
  "a revision keeps the team its creation wrote, whatever the document or the recorded team now says": async (
    state,
  ) => {
    const w = await world(state);
    w.team.current = null;
    const landed = create(w, { group: "first-team" });
    w.team.current = "oakland-team" as unknown as typeof w.team.current;
    const revised = value(revise(w, landed.bundle, landed.version, { group: "other-team", title: "Renamed" }));
    assert.equal(revised.landed, "promoted");
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    assert.equal(view.fields.group, "first-team");
    assert.equal(view.fields.title, "Renamed");
  },

  // canon:xvg0vd — The store's recorded producing team governs
  "with no team reader registered every creation and revision is refused": async (state) => {
    const w = await world(state, { reader: false });
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE_NAME, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf())],
        resolves: [],
      }),
    );
    refusedWith(refused, "team_unreadable");
    const replayed = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.operator, {
          target: { replay: NOTE_NAME, id: id("NOTE-2025-0007") },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { id: "NOTE-2025-0007" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    refusedWith(revise(w, replayed.bundle, replayed.version), "team_unreadable");
  },

  // canon:5mzwff — A replayed creation carries the past's bytes verbatim
  "a replayed creation is written byte for byte, its team included, and its id is never taken again": async (state) => {
    const w = await world(state);
    const past = documentOf("note", { id: "NOTE-2025-0007", group: "old-team", created: "2025-03-01T10:00:00Z" });
    const replay = (bundle: string) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.operator, {
          target: { replay: NOTE_NAME, id: id(bundle) },
          writer: { writer: "authored" },
          files: [inline("bundle.md", past)],
          resolves: [],
        }),
      );
    const landed = value(replay("NOTE-2025-0007")) as Promoted;
    assert.equal(value(readFile(w.notes, w.ctx.ann, landed.bundle, "bundle.md")).text, past);
    refusedWith(replay("NOTE-2025-0007"), "id_held");
    const created = create(w);
    refusedWith(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.operator, {
          target: { replay: NOTE_NAME, id: created.bundle },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { id: created.bundle, group: "old-team" }))],
          resolves: [],
        }),
      ),
      "id_held",
    );
  },

  // canon:a7ncz0 — The id grammar
  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a type whose ids are now opaque is given one that counts nothing, and still replays one written with a sequence and a slug":
    async (state) => {
      const w = await world(state);
      const store = value(bindPackage(w.store, PAPERS()));
      const papers = value(bindRecordPackage(w.record, w.stores.corpus, PAPERS(), [PAPER_TYPE]));
      const paper = "paper" as ObjectTypeName;
      const write = (target: Promotion["target"], stated: string) =>
        inTx(store, (tx) =>
          promote(papers, tx, w.ctx.operator, {
            target,
            writer,
            files: [inline("bundle.md", documentOf("paper", { id: stated }))],
            resolves: [],
          }),
        );
      const made = value(write({ create: paper, year: 2026, slug: null }, "any")) as Promoted;
      assert.match(made.bundle, /^PAPER-2026-[a-z0-9]{16}$/);
      refusedWith(write({ create: paper, year: 2026, slug: "open-data" as Slug }, "any"), "id_unallocated");
      const old = "PAPER-2025-0420-open-data";
      const replayed = value(write({ replay: paper, id: id(old) }, old)) as Promoted;
      assert.equal(value(readBundle(papers, w.ctx.bo, replayed.bundle)).id, old);
      refusedWith(write({ replay: paper, id: id(old) }, old), "id_held");
    },

  // canon:5dx1qg — A promotion lands whole or not at all
  "a refusal writes nothing, and the caller's transaction leaves nothing either": async (state) => {
    const w = await world(state);
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE_NAME, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", { references: [cites("NOTE-2026-0099")] }))],
        resolves: [],
      }),
    );
    refusedWith(refused, "checks_failed");
    assert.deepEqual(changesIn(w), []);
    refusedWith(readBundle(w.notes, w.ctx.ann, id("NOTE-2026-0001")), "bundle_unknown");
    assert.equal(create(w).bundle, "NOTE-2026-0001", "the refused creation spent no id");
  },

  // canon:nh7zae — A stored digest is of the stored bytes
  "a given digest that names other bytes is refused, naming the path": async (state) => {
    const w = await world(state);
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE_NAME, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [
          inline("bundle.md", documentOf()),
          { held: "inline", path: "a.txt", text: "abc", sha256: sha256("abd") },
          { held: "inline", path: "b.txt", text: "abc", sha256: sha256("abc") },
        ],
        resolves: [],
      }),
    );
    refusedWith(refused, "digest_mismatch");
    assert.deepEqual(!refused.ok && refused.paths, ["a.txt"]);
  },

  "paths that are empty, repeated, absolute or climb are refused": async (state) => {
    const w = await world(state);
    for (const paths of [[""], ["a.txt", "a.txt"], ["/a.txt"], ["x/../a.txt"], ["x//a.txt"], ["x\\a.txt"]]) {
      const refused = inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf()), ...paths.map((path) => inline(path, "x"))],
          resolves: [],
        }),
      );
      refusedWith(refused, "path_malformed", paths.join(","));
    }
  },

  "an inline file larger than INLINE_MAX bytes is refused, naming the path": async (state) => {
    const w = await world(state);
    assert.equal(INLINE_MAX, 1_048_576);
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE_NAME, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf()), inline("big.txt", "é".repeat(INLINE_MAX / 2 + 1))],
        resolves: [],
      }),
    );
    refusedWith(refused, "file_oversize");
    assert.deepEqual(!refused.ok && refused.paths, ["big.txt"]);
    create(w, {}, [inline("edge.txt", "é".repeat(INLINE_MAX / 2))]);
  },

  "a document is held to INLINE_MAX as the record completes it, so its own text can be given back": async (state) => {
    const w = await world(state);
    const target = { create: NOTE_NAME, year: 2026, slug: null };
    const sized = (bytes: number) => {
      const text = documentOf("note", { group: null });
      const files = [inline("bundle.md", text + "x".repeat(bytes - text.length))];
      return inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.ann, { target, writer, files, resolves: [] }));
    };
    const refused = sized(INLINE_MAX);
    refusedWith(refused, "file_oversize");
    assert.deepEqual(!refused.ok && refused.paths, ["bundle.md"]);
    const { bundle, version, files } = value(sized(INLINE_MAX - 30)) as Promoted;
    assert.ok((files[0]?.bytes ?? 0) > INLINE_MAX - 30);
    const change = { bundle, base: version, to: "verified" as StateName, reason: "It was checked." };
    const moved = inTx(w.notesStore, (tx) => changeState(w.notes, tx, w.ctx.ann, change));
    refusedWith(moved, "checks_failed");
    assert.deepEqual(!moved.ok && moved.findings?.map(({ code }) => code), ["document_oversize"]);
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "front matter the record could not write again is refused, and one replayed takes no change of state": async (
    state,
  ) => {
    const w = await world(state);
    const tiny = documentOf("note", { id: "NOTE-2020-0007", extra: 1 }).replace("extra: 1", "extra: 0.0000001");
    const given = (target: Promotion["target"]): Promotion => ({
      target,
      writer,
      files: [inline("bundle.md", tiny)],
      resolves: [],
    });
    const created = given({ create: NOTE_NAME, year: 2026, slug: null });
    refusedWith(
      inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.ann, created)),
      "document_unreadable",
    );
    refusedWith(judge(w.notes, w.ctx.ann, created), "document_unreadable");
    const past = given({ replay: NOTE_NAME, id: id("NOTE-2020-0007") });
    const { bundle, version } = value(
      inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.scheduler, past)),
    ) as Promoted;
    const change = { bundle, base: version, to: "verified" as StateName, reason: "It was checked." };
    const moved = inTx(w.notesStore, (tx) => changeState(w.notes, tx, w.ctx.ann, change));
    refusedWith(moved, "checks_failed");
  },

  // canon:aj9ta0 — Every edge's target resolves
  "a creation citing the placeholder it is judged under is refused as one citing any id not held": async (state) => {
    const w = await world(state);
    for (const target of ["NOTE-2026-0000", "NOTE-2026-0001"]) {
      const files = [inline("bundle.md", documentOf("note", { references: [cites(target)] }))];
      const write = { target: { create: NOTE_NAME, year: 2026, slug: null }, writer, files, resolves: [] };
      const refused = inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.ann, write));
      refusedWith(refused, "checks_failed", target);
      const judged = value(judge(w.notes, w.ctx.ann, write));
      assert.deepEqual(
        judged.map(({ code }) => code),
        ["edge_target_unresolved"],
      );
    }
  },

  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  "a write with no readable bundle.md is refused before anything is judged": async (state) => {
    const w = await world(state);
    const attempt = (files: Promotion["files"]) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer: { writer: "authored" },
          files,
          resolves: [],
        }),
      );
    refusedWith(attempt([inline("other.md", documentOf())]), "document_missing");
    refusedWith(attempt([inline("bundle.md", "no front matter")]), "document_unreadable");
    refusedWith(attempt([{ held: "large", path: "bundle.md", sha256: sha256("x"), bytes: 1 }]), "document_unreadable");
    const withoutTitle = documentOf().replace(/^title: .*\n/m, "");
    const refused = attempt([inline("bundle.md", withoutTitle)]);
    refusedWith(refused, "document_unreadable");
    assert.ok(!refused.ok && refused.frontMatter?.some((finding) => finding.key === "title"));
    const withoutComputed = documentOf()
      .split("\n")
      .filter((line) => !/^(id|created|last_updated|group|annotations_open|reeval_pending):/.test(line))
      .join("\n");
    assert.equal(value(attempt([inline("bundle.md", withoutComputed)])).landed, "promoted");
  },

  // canon:067m39 — Field names are canonical and exclusive
  "a known alias is written under its canonical name": async (state) => {
    const w = await world(state);
    const aliased = documentOf().replace(/^current_state:/m, "status:");
    const landed = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", aliased)],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const text = value(readFile(w.notes, w.ctx.ann, landed.bundle, "bundle.md")).text;
    assert.match(text, /^current_state: draft$/m);
    assert.doesNotMatch(text, /^status:/m);
  },

  "a write naming a type its package does not own, or a bundle of one, is refused": async (state) => {
    const w = await world(state);
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: "case" as typeof NOTE_NAME, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("case"))],
        resolves: [],
      }),
    );
    refusedWith(refused, "type_not_owned");
  },

  "a revision of a bundle the hold does not reach is refused as unknown": async (state) => {
    const w = await world(state);
    refusedWith(revise(w, "NOTE-2026-0042", "NOTE-2026-0042#1" as VersionKey), "bundle_unknown");
  },

  // canon:qntnsa — Written files are complete documents, never diffs
  "a revision carries forward every file it does not name, and the version it replaces stays in history": async (
    state,
  ) => {
    const w = await world(state);
    value(registerFileReferences(w.notes, "note" as ObjectTypeName, () => []));
    const landed = create(w, {}, [inline("data/a.json", "[1]")]);
    w.clock.advance(1000);
    const revised = value(revise(w, landed.bundle, landed.version, { title: "Second" })) as Promoted;
    assert.deepEqual(
      revised.files.map((file) => file.path),
      ["bundle.md", "data/a.json"],
    );
    assert.equal(value(readFile(w.notes, w.ctx.ann, landed.bundle, "data/a.json")).text, "[1]");
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    assert.equal(view.fields.created, "2026-12-21T09:30:00Z");
    assert.equal(view.fields.last_updated, "2026-12-21T09:30:01Z");
    const history = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10));
    assert.deepEqual(
      history.revisions.map((revision) => [revision.version, revision.base]),
      [
        [revised.version, landed.version],
        [landed.version, null],
      ],
    );
    assert.deepEqual(feedOf(w), ["created", "revised"]);
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:ytjr6q — The divergence classifier has one implementation
  "a revision over a stale base is kept as a branch, classified, and the live version is untouched": async (state) => {
    const w = await world(state);
    const landed = create(w, {}, [inline("data/a.json", "[1]")]);
    const live = value(revise(w, landed.bundle, landed.version, { title: "Live" })) as Promoted;
    const disjoint = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.bo, {
          target: { bundle: landed.bundle, base: landed.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf()), inline("data/a.json", "[2]")],
          resolves: [],
        }),
      ),
    );
    assert.equal(disjoint.landed, "diverged");
    assert.ok(disjoint.landed === "diverged");
    assert.equal(disjoint.live, live.version);
    assert.deepEqual(disjoint.divergence, { divergence: "disjoint" });
    const overlapping = value(revise(w, landed.bundle, landed.version, { title: "Other" }, w.ctx.bo));
    assert.ok(overlapping.landed === "diverged");
    assert.deepEqual(overlapping.divergence, { divergence: "overlapping", paths: ["bundle.md"] });
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    assert.equal(view.version, live.version);
    assert.equal(view.fields.title, "Live");
    const history = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10));
    assert.deepEqual(
      history.branches.map((branch) => [branch.version, branch.base]),
      [
        [overlapping.branch, landed.version],
        [disjoint.branch, landed.version],
      ],
    );
    assert.deepEqual(feedOf(w), ["created", "revised", "diverged", "diverged"]);
    const resolved = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: landed.bundle, base: live.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Merged by hand" }))],
          resolves: [overlapping.branch, disjoint.branch],
        }),
      ),
    );
    assert.equal(resolved.landed, "promoted");
    refusedWith(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: landed.bundle, base: (resolved as Promoted).version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf())],
          resolves: [live.version],
        }),
      ),
      "branch_unknown",
    );
  },

  // canon:m3y9mz — Accretive adds need no base check
  // canon:7k1wtx — Accretive add
  "an accretive add names no base, and one that changes what is held is refused": async (state) => {
    const w = await world(state);
    const landed = create(w, {}, [inline("log.md", "one\n")]);
    value(revise(w, landed.bundle, landed.version, { title: "Moved on" }));
    const accrete = (fields: Fields, body: string | undefined, extra: Promotion["files"]) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: landed.bundle, accretive: true },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Moved on", ...fields }, body)), ...extra],
          resolves: [],
        }),
      );
    const added = value(
      accrete({ visuals: ["chart"] }, "## Question\nWhy is the sky blue?\nMore.\n", [
        inline("log.md", "one\ntwo\n"),
        inline("new.md", "x"),
      ]),
    );
    assert.equal(added.landed, "promoted");
    const refused = accrete({ title: "Changed" }, undefined, [inline("log.md", "rewritten\n")]);
    refusedWith(refused, "not_accretive");
    assert.deepEqual(!refused.ok && refused.paths, ["title", "visuals", "body", "log.md"]);
    assert.deepEqual(feedOf(w), ["created", "revised", "accreted"]);
  },

  // canon:ws7h4n — Migrating a bundle to a new schema is an explicit, history-preserving rewrite
  "only a migration changes a bundle's stamp, to a newer version its type declares": async (state) => {
    const w = await world(state);
    const landed = create(w);
    refusedWith(revise(w, landed.bundle, landed.version, { schema: "note@2" }), "stamp_changed");
    const migrate = (to: number, schema: string) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: landed.bundle, base: landed.version, migrateTo: to },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { schema }))],
          resolves: [],
        }),
      );
    refusedWith(migrate(1, "note@1"), "stamp_changed", "not newer");
    refusedWith(migrate(3, "note@3"), "stamp_changed", "not declared");
    refusedWith(migrate(2, "note@1"), "stamp_changed", "the document states another");
    const migrated = value(migrate(2, "note@2")) as Promoted;
    assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, landed.bundle)).stamp, { type: "note", version: 2 });
    const history = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10));
    assert.deepEqual(
      history.revisions.map((revision) => revision.version),
      [migrated.version, landed.version],
    );
  },

  // canon:343836 — A write over a stale base is never silently applied
  "work begun before a migration is kept as a branch, whether it revises or migrates": async (state) => {
    const w = await world(state);
    const landed = create(w);
    const over = { bundle: landed.bundle, base: landed.version };
    const live = value(writeNote(w, { target: { ...over, migrateTo: 2 }, fields: { schema: "note@2" } })) as Promoted;
    const stale = value(writeNote(w, { target: over, fields: { title: "Begun before" } }));
    const again = value(writeNote(w, { target: { ...over, migrateTo: 2 }, fields: { schema: "note@2" } }));
    assert.deepEqual([stale.landed, again.landed], ["diverged", "diverged"]);
    refusedWith(writeNote(w, { target: over, fields: { schema: "note@2" } }), "stamp_changed");
    assert.equal(value(readBundle(w.notes, w.ctx.ann, landed.bundle)).version, live.version);
  },

  // canon:ja743p — A mechanical write changes only its operation's declared fields
  // canon:4pjs1g — Mechanical writer
  "a mechanical write changes only its operation's fields, and creates only at the lowest state": async (state) => {
    const w = await world(state);
    const operation = value(declareMechanicalOperation(w.notes, "refresh_title", ["title"]));
    const landed = create(w);
    const mechanical = (fields: Fields, body?: string) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.scheduler, {
          target: { bundle: landed.bundle, base: value(readBundle(w.notes, w.ctx.ann, landed.bundle)).version },
          writer: { writer: "mechanical", operation },
          files: [inline("bundle.md", documentOf("note", fields, body))],
          resolves: [],
        }),
      );
    const refused = mechanical({ title: "New", produced_by: "robot" }, "## Question\nChanged.\n");
    refusedWith(refused, "fields_undeclared");
    assert.deepEqual(!refused.ok && refused.fields, ["body", "produced_by"]);
    assert.equal(value(mechanical({ title: "New" })).landed, "promoted");
    const creating = (current_state: string) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.scheduler, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer: { writer: "mechanical", operation },
          files: [inline("bundle.md", documentOf("note", { current_state }))],
          resolves: [],
        }),
      );
    refusedWith(creating("verified"), "creation_not_lowest");
    assert.equal(value(creating("draft")).landed, "promoted");
    const history = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10));
    assert.deepEqual(history.revisions[0]?.writer, { writer: "mechanical", operation });
    assert.equal(history.revisions[0]?.class, "scheduler");
  },

  // canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
  "no machine writes an authored correction onto a bundle a member authored": async (state) => {
    const w = await world(state);
    const landed = create(w);
    for (const ctx of [w.ctx.assistant, w.ctx.scheduler, w.ctx.operator]) {
      refusedWith(revise(w, landed.bundle, landed.version, { title: "Corrected" }, ctx), "correction_unauthored");
    }
    assert.equal(value(revise(w, landed.bundle, landed.version, { title: "Corrected" }, w.ctx.bo)).landed, "promoted");
  },

  // canon:63d8g8 — The checks run against what was written, before anything is presented or promoted
  // canon:8cyw13 — The vocabulary of edge kinds is closed
  // canon:aj9ta0 — Every edge's target resolves
  // canon:mcxve1 — Prose section headings are literal constants per type
  "the record's own checks refuse an unregistered kind, a dangling target and a missing heading": async (state) => {
    const w = await world(state);
    const target = create(w);
    const attempt = (fields: Fields, body?: string) =>
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", fields, body))],
          resolves: [],
        }),
      );
    const codes = (outcome: ReturnType<typeof attempt>) =>
      outcome.ok ? [] : (outcome.findings ?? []).map((finding) => finding.code);
    assert.deepEqual(codes(attempt({ references: [{ ...cites(target.bundle), kind: "invented" }] })), [
      "edge_kind_unknown",
    ]);
    assert.deepEqual(codes(attempt({ references: [cites("NOTE-2026-0099")] })), ["edge_target_unresolved"]);
    assert.deepEqual(codes(attempt({ references: [{ kind: "cites" }] })), ["edge_malformed"]);
    assert.deepEqual(codes(attempt({}, "## Other\n")), ["heading_missing"]);
    assert.deepEqual(codes(attempt({ current_state: "invented" })), ["state_illegal"]);
    assert.deepEqual(codes(attempt({ current_state: "pending" })), ["state_illegal"], "a legacy state is not entered");
    assert.deepEqual(codes(attempt({ schema: "note@9" })), ["stamp_disagrees"]);
    assert.equal(value(attempt({ references: [cites(target.bundle)] })).landed, "promoted");
  },

  // canon:2psv4g — There is one check codebase
  // canon:9dh0gq — Checks are versioned with schema stamps
  "a registered check runs on writes of the stamps and scopes it names, its errors refusing and warnings reported":
    async (state) => {
      const w = await world(state);
      value(
        registerCheck(w.notes, {
          name: "title_short",
          invariant: 14,
          appliesTo: [{ type: NOTE_NAME, version: 1 }],
          scopes: ["corpus"],
          readsAcross: [],
          codes: ["title_long", "title_shouting"],
          judge: (subject) => {
            const title = String(subject.fields.title);
            return [
              ...(title.length > 10
                ? [{ code: "title_long" as const, severity: "error" as const, path: "bundle.md" }]
                : []),
              ...(title.toUpperCase() === title
                ? [{ code: "title_shouting" as const, severity: "warning" as const, path: null }]
                : []),
            ];
          },
        }),
      );
      const refused = inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Much too long a title" }))],
          resolves: [],
        }),
      );
      refusedWith(refused, "checks_failed");
      assert.deepEqual(!refused.ok && refused.findings, [
        {
          check: "@civicsmith/slice-notes#title_short",
          invariant: 14,
          code: "title_long",
          severity: "error",
          path: "bundle.md",
        },
      ]);
      const landed = create(w, { title: "LOUD" });
      assert.deepEqual(
        landed.warnings.map((finding) => finding.code),
        ["title_shouting"],
      );
      const migrated = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: landed.bundle, base: landed.version, migrateTo: 2 },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { schema: "note@2", title: "A TITLE TOO LONG" }))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      assert.deepEqual(migrated.warnings, [], "a check of version 1 does not judge version 2");
    },

  "an id that cannot be allocated is refused with the store's code": async (state) => {
    const w = await world(state);
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE_NAME, year: 2026, slug: "a-slug" as Slug },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf())],
        resolves: [],
      }),
    );
    refusedWith(refused, "id_unallocated");
    assert.equal(!refused.ok && refused.storeCode, "slug_mismatch");
  },

  // canon:rbywqt — Where the gate runs
  "judge gives the findings promote would, having written nothing": async (state) => {
    const w = await world(state);
    const write: Promotion = {
      target: { create: NOTE_NAME, year: 2026, slug: null },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("note", { references: [cites("NOTE-2026-0099")] }))],
      resolves: [],
    };
    const findings = value(judge(w.notes, w.ctx.ann, write));
    assert.deepEqual(
      findings.map((finding) => finding.code),
      ["edge_target_unresolved"],
    );
    assert.deepEqual(changesIn(w), []);
    refusedWith(judge(w.notes, w.ctx.ann, { ...write, files: [inline("x.md", "")] }), "document_missing");
    refusedWith(judge(w.notes, w.ctx.ann, { ...write, files: [inline("bundle.md", "plain")] }), "document_unreadable");
    refusedWith(
      judge(w.notes, w.ctx.ann, { ...write, target: { bundle: id("NOTE-2026-0005"), base: "x" as VersionKey } }),
      "bundle_unknown",
    );
    const landed = create(w);
    refusedWith(
      judge(w.notes, w.ctx.ann, {
        ...write,
        target: { bundle: landed.bundle, base: landed.version },
        files: [inline("bundle.md", documentOf("note", { schema: "note@2" }))],
      }),
      "stamp_changed",
    );
    const fine = value(judge(w.notes, w.ctx.ann, { ...write, files: [inline("bundle.md", documentOf())] }));
    assert.deepEqual(fine, []);
    assert.equal(readDocument(documentOf()).fields?.id, "NOTE-2026-0000");
  },
  // canon:5dx1qg — A promotion lands whole or not at all
  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a refused creation spends no id even when its caller commits its own work": async (state) => {
    const w = await world(state);
    const commitAfter = (write: Promotion, ctx = w.ctx.ann) => {
      let refused: ReturnType<typeof promote> | undefined;
      value(
        transact(w.notesStore, attribution(), (tx) => {
          refused = promote(w.notes, tx, ctx, write);
          return { ok: true as const, value: null };
        }),
      );
      return refused;
    };
    const dangling = [inline("bundle.md", documentOf("note", { references: [cites("NOTE-2026-0099")] }))];
    const created = commitAfter({
      target: { create: NOTE_NAME, year: 2026, slug: null },
      writer,
      files: dangling,
      resolves: [],
    });
    refusedWith(created as ReturnType<typeof promote>, "checks_failed");
    assert.equal(create(w).bundle, "NOTE-2026-0001", "the refused creation spent no id");
    const replay = (files: Promotion["files"]): Promotion => ({
      target: { replay: NOTE_NAME, id: id("NOTE-2025-0007") },
      writer,
      files,
      resolves: [],
    });
    const past = documentOf("note", { id: "NOTE-2025-0007", references: [cites("NOTE-2026-0099")] });
    refusedWith(
      commitAfter(replay([inline("bundle.md", past)]), w.ctx.operator) as ReturnType<typeof promote>,
      "checks_failed",
    );
    const corrected = documentOf("note", { id: "NOTE-2025-0007" });
    const landed = value(
      inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.operator, replay([inline("bundle.md", corrected)]))),
    );
    assert.equal(landed.landed, "promoted", "the refused replay recorded no id");
  },

  // canon:5dx1qg — A promotion lands whole or not at all
  // canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
  "an owner refusing after a write landed leaves neither the version nor its feed row": async (state) => {
    const w = await world(state);
    let landed: Promoted | undefined;
    const outcome = transact(w.notesStore, attribution(), (tx) => {
      landed = value(
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE_NAME, year: 2026, slug: null },
          writer,
          files: [inline("bundle.md", documentOf())],
          resolves: [],
        }),
      ) as Promoted;
      return { ok: false as const, code: "owner_refused" as const };
    });
    refusedWith(outcome, "owner_refused");
    assert.ok(landed !== undefined);
    refusedWith(readBundle(w.notes, w.ctx.ann, landed.bundle), "bundle_unknown");
    refusedWith(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10), "bundle_unknown");
    assert.deepEqual(changesIn(w), []);
  },

  // canon:s12nnt — The record keeps one set of bundle tables in each scope
  // canon:p832q6 — No transaction spans two scopes
  "a write through a transaction opened in another scope or on another project throws": async (state) => {
    const w = await world(state);
    const write: Promotion = {
      target: { create: "case" as ObjectTypeName, year: 2026, slug: null },
      writer,
      files: [inline("bundle.md", documentOf("case", { schema: "case@1" }))],
      resolves: [],
    };
    assert.throws(() => transact(w.notesStore, attribution(), (tx) => promote(w.cases, tx, w.ctx.ann, write)));
    assert.throws(() =>
      transact(caseStore(w, PROJECT_B), attribution(), (tx) => promote(w.cases, tx, w.ctx.ann, write)),
    );
    assert.deepEqual(changesIn(w, { project: PROJECT_A }), []);
  },

  // canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
  "a machine's landing on a member's bundle does not lift the guard against authored corrections": async (state) => {
    const w = await world(state);
    const operation = value(declareMechanicalOperation(w.notes, "refresh_title", ["title"]));
    const landed = create(w);
    const refreshed = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.scheduler, {
          target: { bundle: landed.bundle, base: landed.version },
          writer: { writer: "mechanical", operation },
          files: [inline("bundle.md", documentOf("note", { title: "Refreshed" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const corrected = revise(
      w,
      landed.bundle,
      refreshed.version,
      { title: "Refreshed" },
      w.ctx.assistant,
      "## Question\nCorrected.\n",
    );
    refusedWith(corrected, "correction_unauthored");
  },

  // canon:7k1wtx — Accretive add
  // canon:m3y9mz — Accretive adds need no base check
  "an accretive add by a machine onto a member's bundle is not refused as a correction": async (state) => {
    const w = await world(state);
    const landed = create(w);
    const added = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.assistant, {
        target: { bundle: landed.bundle, accretive: true },
        writer,
        files: [inline("bundle.md", documentOf("note", {}, "## Question\nWhy is the sky blue?\nAnd at dusk?\n"))],
        resolves: [],
      }),
    );
    assert.equal(value(added).landed, "promoted");
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a base that is not a version of its bundle is refused, and judging passes over it": async (state) => {
    const w = await world(state);
    const landed = create(w);
    const other = create(w);
    refusedWith(revise(w, landed.bundle, other.version, { title: "Moved" }), "base_unknown");
    refusedWith(revise(w, landed.bundle, "nothing#1" as VersionKey, { title: "Moved" }), "base_unknown");
    const findings = value(
      judge(w.notes, w.ctx.ann, {
        target: { bundle: landed.bundle, base: other.version },
        writer,
        files: [inline("bundle.md", documentOf())],
        resolves: [],
      }),
    );
    assert.deepEqual(findings, []);
  },
});
