// Facts other packages hold as rows, and passages (FOLLOW-UPS.md items 1 to 4): a row kind registered by its owner is
// an edge's target that resolves, a cascade's source and an id `heldAndVisible` answers, each through its owner's
// resolver under the call's sight; the cascade's further causes, what it could not reach and the project scopes it read;
// and the one reader of a passage, which applies the sight to its document and asks the passage reader whether the
// version cited, and a later one, hold it.
import assert from "node:assert/strict";
import { declareIdKind, type Id, type ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import { bindPackage, type PackageDeclaration, type PackageStore } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agedFlags,
  auditPage,
  bindRecordPackage,
  cascade,
  changesForProjection,
  type Diverged,
  deleteBundle,
  heldAndVisible,
  judge,
  type PassageReader,
  type PassageRef,
  type Promoted,
  promote,
  type RecordHold,
  type RowResolver,
  readBundle,
  readPassage,
  recordReevaluation,
  registerPassageReader,
  registerRowKind,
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
  NOTE,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  value,
  type World,
  world,
} from "./support.ts";

const NOTE_TYPE = "note" as ObjectTypeName;
const TERM_TYPE = "term" as ObjectTypeName;
const CASE_TYPE = "case" as ObjectTypeName;

/** The events' id kind, whose facts the events package holds as rows of its own tables. */
const EVT = value(declareIdKind("EVT", "sequential", null, false));
const UNREGISTERED = value(declareIdKind("ZZZ", "sequential", null, false));

const EVENTS = (): PackageDeclaration<"meaning"> => ({
  name: pkg("substrate-events"),
  scope: "meaning",
  tables: [],
  idKinds: [EVT, UNREGISTERED],
  dependsOn: [],
});

/** The events the test holds: each id with the project its sight is limited to, or `null` for every caller. */
const EVENT_ROWS: Readonly<Record<string, Id<string> | null>> = {
  "EVT-2026-0001": null,
  "EVT-2026-0002": null,
  "EVT-2026-0003": PROJECT_B,
};
const HELD = id("EVT-2026-0001");
const OTHER = id("EVT-2026-0002");
const BS = id("EVT-2026-0003");
const NOT_HELD = id("EVT-2026-0404");

/** The events' resolver: held, and seen by the sight given (every one, to the record's own read). */
const resolver: RowResolver = (fact, sight: Sight | null) => {
  if (!(fact in EVENT_ROWS)) return false;
  const only = EVENT_ROWS[fact] ?? null;
  return only === null || sight === null || sight.projects === "all" || sight.projects.includes(only);
};

type Events = { readonly store: PackageStore; readonly hold: RecordHold };

/** The events package bound as the composition root would, its row kind registered unless asked otherwise. */
function bindEvents(w: World, options: { readonly register?: boolean } = {}): Events {
  const store = value(bindPackage(w.store, EVENTS()));
  const hold = value(bindRecordPackage(w.record, w.stores.meaning, EVENTS(), []));
  if (options.register !== false) value(registerRowKind(hold, EVT, resolver));
  return { store, hold };
}

const note = (w: World, fields: Fields = {}) =>
  inTx(w.notesStore, (tx) =>
    promote(w.notes, tx, w.ctx.ann, {
      target: { create: NOTE_TYPE, year: 2026, slug: null },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("note", fields))],
      resolves: [],
    }),
  );

const term = (
  w: World,
  terms: Events,
  fields: Fields = {},
  restrictedTo?: readonly Id<string>[],
  ctx: CallContext = w.ctx.ann,
) =>
  value(
    inTx(terms.store, (tx) =>
      promote(terms.hold, tx, ctx, {
        target: { create: TERM_TYPE, year: 2026, slug: null, ...(restrictedTo === undefined ? {} : { restrictedTo }) },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("term", fields))],
        resolves: [],
      }),
    ),
  ) as Promoted;

const flagsOf = (w: World, hold: RecordHold) => {
  w.clock.advance(1);
  return agedFlags(hold, w.ctx.scheduler, 0, 0, 100).flags;
};

export const Cases = casesObject({
  // canon:aj9ta0 — Every edge's target resolves
  "a row kind is registered once, at startup, by the package that declares it, and never a bundle type's kind": async (
    s,
  ) => {
    const w = await world(s);
    const events = bindEvents(w, { register: false });
    refusedWith(registerRowKind(events.hold, NOTE, resolver), "kind_not_declared", "a kind another package declares");
    refusedWith(
      registerRowKind(w.notes, NOTE, resolver),
      "row_kind_taken",
      "a kind whose bundles are a type's is not a row kind",
    );
    assert.equal(value(registerRowKind(events.hold, EVT, resolver)), true);
    refusedWith(registerRowKind(events.hold, EVT, resolver), "row_kind_taken", "registered twice");
    readBundle(w.notes, w.ctx.ann, id("NOTE-2026-0001"));
    assert.throws(() => registerRowKind(events.hold, UNREGISTERED, resolver), TypeError, "after the record serves");
  },

  // canon:aj9ta0 — Every edge's target resolves
  // canon:thagh6 — An answer's figure is accepted only when it is a money fact or a calculation
  "an edge to a row resolves when its owner answers it held and seen by the caller, at the gate, in judging and in the audit":
    async (s) => {
      const w = await world(s);
      bindEvents(w);
      const landed = value(note(w, { references: [cites(HELD), cites(OTHER, "proposed")] })) as Promoted;
      assert.deepEqual(landed.warnings, []);
      const codes = (outcome: ReturnType<typeof note>) =>
        !outcome.ok && outcome.code === "checks_failed" ? outcome.findings?.map((finding) => finding.code) : outcome;
      assert.deepEqual(codes(note(w, { references: [cites(NOT_HELD)] })), ["edge_target_unresolved"], "not held");
      assert.deepEqual(
        codes(note(w, { references: [cites(BS)] })),
        ["edge_target_unresolved"],
        "held, and out of ann's sight: as an id not held",
      );
      assert.deepEqual(
        codes(note(w, { references: [cites("ZZZ-2026-0001")] })),
        ["edge_target_unresolved"],
        "an id of a kind no package registered as a row kind",
      );
      const write = (references: Fields["references"]) => ({
        target: { create: NOTE_TYPE, year: 2026, slug: null },
        writer: { writer: "authored" as const },
        files: [inline("bundle.md", documentOf("note", { references }))],
        resolves: [],
      });
      assert.deepEqual(
        value(judge(w.notes, w.ctx.operator, write([cites(BS)]))),
        [],
        "the operator sees every project",
      );
      assert.deepEqual(
        value(judge(w.notes, w.ctx.ann, write([cites(BS)]))).map((finding) => finding.code),
        ["edge_target_unresolved"],
      );
      const audit = await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50);
      assert.deepEqual(
        audit.findings.filter((found) => found.bundle === landed.bundle),
        [],
        "the audit resolves the row as the gate did",
      );
    },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:byg757 — A cascade goes one hop
  // canon:tnxf4b — The removal of cited material is never silent
  "a moved event flags every direct dependent where the hold is, names those in another scope, and reads no project":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
      const terms = bindTerms(w);
      const citer = term(w, terms, { references: [cites(HELD)] });
      const severed = term(w, terms, { references: [cites(HELD, "severed")] });
      const far = term(w, terms, { references: [cites(citer.bundle)] });
      const hidden = term(w, terms, { references: [cites(HELD)] }, [PROJECT_A]);
      const elsewhere = value(note(w, { references: [cites(HELD)] })) as Promoted;
      const reached = value(
        inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.bo, { cause: "date_moved", source: HELD })),
      );
      assert.deepEqual(reached, {
        flagged: [citer.bundle, severed.bundle].sort(),
        unreached: [elsewhere.bundle],
        projectsRead: [],
      });
      const flagged = flagsOf(w, events.hold);
      assert.deepEqual(
        flagged.map((flag) => flag.bundle),
        [citer.bundle, hidden.bundle, severed.bundle].sort(),
        "the restricted dependent bo may not see is flagged all the same; the citer's own citer is not",
      );
      assert.ok(!flagged.some((flag) => flag.bundle === far.bundle));
      assert.deepEqual(
        flagged.find((flag) => flag.bundle === citer.bundle)?.event,
        { cause: "date_moved", source: HELD },
        "the flag names the event and what set it",
      );
      // Flagging rewrites nothing: the dependent keeps its live version.
      assert.equal(value(readBundle(terms.hold, w.ctx.ann, citer.bundle)).version, citer.version);
    },

  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a corrected participant reaches a flagged dependent beside its first event, and flags it again after re-evaluation":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
      const terms = bindTerms(w);
      const citer = term(w, terms, { references: [cites(HELD)] });
      const run = (cause: "date_moved" | "participant_corrected") =>
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.scheduler, { cause, source: HELD })));
      run("date_moved");
      w.clock.advance(5);
      run("participant_corrected");
      const flag = flagsOf(w, terms.hold).find((one) => one.bundle === citer.bundle);
      assert.deepEqual(flag?.event, { cause: "date_moved", source: HELD });
      assert.deepEqual(flag?.later, [
        { at: "2026-12-21T09:30:00.255Z", event: { cause: "participant_corrected", source: HELD } },
      ]);
      value(
        inTx(terms.store, (tx) =>
          recordReevaluation(terms.hold, tx, w.ctx.ann, citer.bundle, citer.version, "The finding still holds."),
        ),
      );
      assert.deepEqual(flagsOf(w, terms.hold), []);
      assert.deepEqual(run("participant_corrected").flagged, [citer.bundle], "a later change flags it again");
    },

  // canon:aef3q8 — What sets off a cascade
  "a cascade from a row nothing rests on flags nothing and writes nothing; one its owner does not answer is refused":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
      const terms = bindTerms(w);
      term(w, terms, { references: [cites(BS)] }, undefined, w.ctx.operator);
      const before = changesForProjection(terms.hold, null, 100).changes.length;
      assert.deepEqual(
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source: OTHER }))),
        { flagged: [], unreached: [], projectsRead: [] },
      );
      assert.equal(changesForProjection(terms.hold, null, 100).changes.length, before);
      for (const [source, why] of [
        [NOT_HELD, "not held"],
        [BS, "held, out of ann's sight"],
        [id("ZZZ-2026-0001"), "of no registered row kind"],
      ] as const) {
        refusedWith(
          inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source })),
          "bundle_unknown",
          why,
        );
      }
      assert.deepEqual(flagsOf(w, terms.hold), [], "a refused cascade flags nothing");
      assert.deepEqual(
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.bo, { cause: "date_moved", source: BS })))
          .flagged.length,
        1,
        "bo sees the event, and its dependent is flagged",
      );
    },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  // canon:cqpe2q — A cascade flags every direct dependent
  "a cascade through a hold opened on a project reads that project's dependents and says so": async (s) => {
    const w = await world(s);
    bindEvents(w);
    const kase = value(
      inTx(caseStore(w), (tx) =>
        promote(w.cases, tx, w.ctx.ann, {
          target: { create: CASE_TYPE, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case", { references: [cites(HELD)] }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const reached = value(
      inTx(caseStore(w), (tx) => cascade(w.cases, tx, w.ctx.ann, { cause: "date_moved", source: HELD })),
    );
    assert.deepEqual(reached, { flagged: [kase.bundle], unreached: [], projectsRead: [PROJECT_A] });
    refusedWith(
      inTx(caseStore(w), (tx) => cascade(w.cases, tx, w.ctx.bo, { cause: "date_moved", source: HELD })),
      "bundle_unknown",
      "a caller who does not see the hold's project",
    );
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "held and visible answers a bundle in any team-wide scope or the hold's project, or a row, under the call's sight":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
      const terms = bindTerms(w);
      const shown = value(note(w)) as Promoted;
      const secret = term(w, terms, {}, [PROJECT_A]);
      assert.deepEqual(value(heldAndVisible(events.hold, w.ctx.bo, shown.bundle)), {
        held: "bundle",
        type: NOTE_TYPE,
        project: null,
      });
      assert.deepEqual(value(heldAndVisible(w.notes, w.ctx.ann, secret.bundle)), {
        held: "bundle",
        type: TERM_TYPE,
        project: null,
      });
      refusedWith(heldAndVisible(w.notes, w.ctx.bo, secret.bundle), "id_unknown", "restricted, out of bo's sight");
      assert.deepEqual(value(heldAndVisible(w.notes, w.ctx.ann, HELD)), {
        held: "row",
        owner: pkg("substrate-events"),
      });
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, BS), "id_unknown", "a row out of ann's sight");
      assert.equal(value(heldAndVisible(w.notes, w.ctx.bo, BS)).held, "row");
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, NOT_HELD), "id_unknown");
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, id("")), "id_unknown");
      const kase = value(
        inTx(caseStore(w), (tx) =>
          promote(w.cases, tx, w.ctx.ann, {
            target: { create: CASE_TYPE, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("case"))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      assert.deepEqual(value(heldAndVisible(w.cases, w.ctx.ann, kase.bundle)), {
        held: "bundle",
        type: CASE_TYPE,
        project: PROJECT_A,
      });
      refusedWith(heldAndVisible(w.cases, w.ctx.bo, kase.bundle), "id_unknown", "a project bo does not see");
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, kase.bundle), "id_unknown", "not through a hold on the project");
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle: shown.bundle, base: shown.version, reason: "A duplicate." }),
        ),
      );
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, shown.bundle), "id_unknown", "removed by a gated deletion");
    },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a passage is unreadable until the passage reader is registered, which is registered at startup": async (s) => {
    const w = await world(s);
    const shown = value(note(w)) as Promoted;
    refusedWith(
      readPassage(w.notes, w.ctx.ann, { document: shown.bundle, extent: { kind: "document" } }, null),
      "passages_unreadable",
    );
    const reader: PassageReader = () => true;
    assert.throws(() => registerPassageReader(w.record, reader), TypeError, "after the record serves");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a passage is answered under the call's sight, with whether the version cited and the newer one hold it": async (
    s,
  ) => {
    const w = await world(s);
    const terms = bindTerms(w);
    // The passage reader the test registers: what each version holds, by extent; anything else it cannot tell.
    const answers = new Map<string, boolean | null>();
    const asked: string[] = [];
    const reader: PassageReader = (passage, version) => {
      const key = `${version.version}|${JSON.stringify(passage.extent)}`;
      asked.push(`${version.bundle}|${key}|${version.files.length}`);
      return answers.has(key) ? (answers.get(key) ?? null) : (7 as unknown as boolean);
    };
    assert.equal(value(registerPassageReader(w.record, reader)), true);
    refusedWith(registerPassageReader(w.record, reader), "passage_reader_registered", "there is one");
    const first = value(note(w)) as Promoted;
    const at = (para: number): PassageRef => ({ document: first.bundle, extent: { kind: "doc-para", para } });
    answers.set(`${first.version}|${JSON.stringify(at(3).extent)}`, true);
    assert.deepEqual(value(readPassage(terms.hold, w.ctx.bo, at(3), null)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      newer: null,
    });
    assert.deepEqual(asked, [`${first.bundle}|${first.version}|${JSON.stringify(at(3).extent)}|1`]);
    const second = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: first.bundle, base: first.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "A newer capture" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    answers.set(`${second.version}|${JSON.stringify(at(3).extent)}`, false);
    assert.deepEqual(value(readPassage(w.notes, w.ctx.ann, at(3), first.version)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      newer: { version: second.version, holds: false },
    });
    assert.deepEqual(
      value(readPassage(w.notes, w.ctx.ann, at(9), first.version)),
      { document: first.bundle, version: first.version, holds: null, newer: { version: second.version, holds: null } },
      "a reader that cannot tell, or answers no boolean, is never read as not held",
    );
    const branch = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: first.bundle, base: first.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Over a stale base" }))],
          resolves: [],
        }),
      ),
    ) as Diverged;
    assert.equal(branch.landed, "diverged");
    refusedWith(readPassage(w.notes, w.ctx.ann, at(3), branch.branch), "passage_unknown", "a kept branch");
    refusedWith(readPassage(w.notes, w.ctx.ann, at(3), "NOTE-2026-0404#1" as VersionKey), "passage_unknown");
    refusedWith(
      readPassage(w.notes, w.ctx.ann, { document: id("NOTE-2026-0404"), extent: null }, null),
      "passage_unknown",
    );
    refusedWith(readPassage(w.notes, w.ctx.ann, null as unknown as PassageRef, null), "passage_unknown");
    const secret = term(w, terms, {}, [PROJECT_A]);
    const inSecret: PassageRef = { document: secret.bundle, extent: { kind: "document" } };
    assert.equal(value(readPassage(w.notes, w.ctx.ann, inSecret, null)).version, secret.version);
    const before = asked.length;
    refusedWith(
      readPassage(w.notes, w.ctx.bo, inSecret, null),
      "passage_unknown",
      "a restricted document bo may not see",
    );
    assert.equal(asked.length, before, "the reader is not asked of what the caller may not see");
    value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: first.bundle, base: second.version, reason: "A duplicate." }),
      ),
    );
    refusedWith(readPassage(w.notes, w.ctx.ann, at(3), null), "passage_unknown", "removed by a gated deletion");
  },
});
