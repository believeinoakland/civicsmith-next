// Facts other packages hold as rows, and passages: a row kind registered by its owner is an edge's target that
// resolves, a cascade's source and an id `heldAndVisible` answers, each through its owner's resolver under the call's
// sight; the cascade's further causes, what it could not reach and the project scopes it read; and the one reader of a
// passage, which applies the sight to its document and asks the passage reader whether the version cited, and the
// newest later document of its address, hold it.
import assert from "node:assert/strict";
import type { ExtentBounds } from "@civicsmith/found-passages";
import { declareIdKind, type Id, type ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bindPackage, type PackageDeclaration, type PackageStore } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agedFlags,
  auditPage,
  bindRecordPackage,
  cascade,
  changeState,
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
  readFile,
  readPassage,
  recordReevaluation,
  registerNewerDocumentsReader,
  registerPassageReader,
  registerRowKind,
  type StateName,
  type VersionKey,
} from "../../contract.ts";
import {
  bindTerms,
  caseStore,
  changesIn,
  cites,
  documentOf,
  type Fields,
  INSIDE,
  id,
  inline,
  inTx,
  NOTE,
  OUTSIDE,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  UNTOLD,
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

/** The events' resolver: held, and seen by the context's sight. */
const resolver: RowResolver = (fact, ctx) => {
  if (!(fact in EVENT_ROWS)) return false;
  const only = EVENT_ROWS[fact] ?? null;
  const projects = ctx.sight.projects;
  return only === null || projects === "all" || projects.includes(only);
};

type Events = { readonly store: PackageStore; readonly hold: RecordHold };

/** The events package bound as the composition root would, its row kind registered, with the resolver given, unless
 *  asked otherwise. */
function bindEvents(w: World, options: { readonly register?: boolean; readonly resolve?: RowResolver } = {}): Events {
  const store = value(bindPackage(w.store, EVENTS()));
  const hold = value(bindRecordPackage(w.record, w.stores.meaning, EVENTS(), []));
  if (options.register !== false) value(registerRowKind(hold, EVT, options.resolve ?? resolver));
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
    assert.throws(
      () => registerRowKind(events.hold, EVT, null as unknown as RowResolver),
      TypeError,
      "a resolver that is no function",
    );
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
      const asked: CallContext[] = [];
      bindEvents(w, {
        resolve: (fact, ctx) => {
          asked.push(ctx);
          return resolver(fact, ctx);
        },
      });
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
      const operators = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.operator, {
            target: { create: NOTE_TYPE, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { references: [cites(BS)] }))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      asked.length = 0;
      const audit = await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50);
      assert.deepEqual(
        audit.findings.filter((found) => found.bundle === landed.bundle || found.bundle === operators.bundle),
        [],
        "the audit resolves the rows as the gate did, one out of ann's sight included",
      );
      assert.ok(asked.length > 0);
      assert.deepEqual(
        asked.filter((ctx) => ctx !== w.ctx.scheduler),
        [],
        "the resolver is given the auditor's context",
      );
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a row seen through a restricted document is seen only by a call that sees the document, at the gate, in judging, the cascade, held and visible and the audit":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const attested = id("EVT-2026-0005");
      let document: Id<string> | null = null;
      const asked: CallContext[] = [];
      const events = bindEvents(w, {
        resolve: (fact, ctx) => {
          asked.push(ctx);
          if (fact !== attested) return resolver(fact, ctx);
          return document !== null && heldAndVisible(events.hold, ctx, document).ok;
        },
      });
      document = term(w, terms, {}, [PROJECT_B], w.ctx.bo).bundle;
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, attested), "id_unknown", "ann does not see the document");
      assert.equal(value(heldAndVisible(w.notes, w.ctx.bo, attested)).held, "row");
      assert.equal(value(heldAndVisible(w.notes, w.ctx.operator, attested)).held, "row");
      const write = (references: Fields["references"]) => ({
        target: { create: NOTE_TYPE, year: 2026, slug: null },
        writer: { writer: "authored" as const },
        files: [inline("bundle.md", documentOf("note", { references }))],
        resolves: [],
      });
      const refused = inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.ann, write([cites(attested)])));
      refusedWith(refused, "checks_failed");
      assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["edge_target_unresolved"]);
      assert.deepEqual(
        value(judge(w.notes, w.ctx.ann, write([cites(attested)]))).map((finding) => finding.code),
        ["edge_target_unresolved"],
      );
      assert.deepEqual(value(judge(w.notes, w.ctx.bo, write([cites(attested)]))), []);
      const bos = value(
        inTx(w.notesStore, (tx) => promote(w.notes, tx, w.ctx.bo, write([cites(attested)]))),
      ) as Promoted;
      refusedWith(
        inTx(w.notesStore, (tx) => cascade(w.notes, tx, w.ctx.ann, { cause: "date_moved", source: attested })),
        "bundle_unknown",
        "a cascade's source ann may not see, named by a package that does not own it",
      );
      assert.deepEqual(
        value(
          inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source: attested })),
        ),
        { flagged: [], unreached: [bos.bundle], projectsRead: [] },
        "its owner names its own row whether or not ann sees it; ann is told only of the dependent she sees",
      );
      assert.deepEqual(
        value(
          inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.bo, { cause: "date_moved", source: attested })),
        ),
        { flagged: [], unreached: [bos.bundle], projectsRead: [] },
      );
      asked.length = 0;
      const audit = await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50);
      assert.deepEqual(
        audit.findings.filter((found) => found.bundle === bos.bundle),
        [],
      );
      assert.ok(asked.length > 0 && asked.every((ctx) => ctx === w.ctx.scheduler), "the auditor's context");
    },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:byg757 — A cascade goes one hop
  // canon:tnxf4b — The removal of cited material is never silent
  "a moved event flags every direct dependent where the hold is, names those seen in another scope, and reads no project":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
      const terms = bindTerms(w);
      const citer = term(w, terms, { references: [cites(HELD)] });
      const severed = term(w, terms, { references: [cites(HELD, "severed")] });
      const far = term(w, terms, { references: [cites(citer.bundle)] });
      const hidden = term(w, terms, { references: [cites(HELD)] }, [PROJECT_A]);
      const elsewhere = value(note(w, { references: [cites(HELD)] })) as Promoted;
      // A dependent in another scope restricted to a project bo does not see is not named to bo.
      value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { create: NOTE_TYPE, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { references: [cites(HELD)] }))],
            resolves: [],
          }),
        ),
      );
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
  // canon:tnxf4b — The removal of cited material is never silent
  "a cascade from a row nothing rests on flags nothing and changes no bundle; one its owner does not answer is refused to another package, never to its owner":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
      const terms = bindTerms(w);
      term(w, terms, { references: [cites(BS)] }, undefined, w.ctx.operator);
      const before = changesIn(w, { scope: "meaning" }).length;
      assert.deepEqual(
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source: OTHER }))),
        { flagged: [], unreached: [], projectsRead: [] },
      );
      assert.equal(changesIn(w, { scope: "meaning" }).length, before);
      for (const [source, why] of [
        [NOT_HELD, "not held"],
        [BS, "held, out of ann's sight"],
        [id("ZZZ-2026-0001"), "of no registered row kind"],
      ] as const) {
        refusedWith(
          inTx(terms.store, (tx) => cascade(terms.hold, tx, w.ctx.ann, { cause: "date_moved", source })),
          "bundle_unknown",
          `named by a package that does not own it: ${why}`,
        );
      }
      refusedWith(
        inTx(events.store, (tx) =>
          cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source: id("ZZZ-2026-0001") }),
        ),
        "bundle_unknown",
        "of no registered row kind, named by the package that declares the kind",
      );
      assert.deepEqual(flagsOf(w, terms.hold), [], "a refused cascade flags nothing");
      assert.equal(
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source: BS })))
          .flagged.length,
        1,
        "its owner names a row ann does not see, and the dependent ann sees is flagged",
      );
      assert.equal(flagsOf(w, terms.hold).length, 1);
      assert.deepEqual(
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.bo, { cause: "date_moved", source: BS })))
          .flagged.length,
        1,
        "bo sees the event, and its dependent is flagged",
      );
    },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  // canon:cqpe2q — A cascade flags every direct dependent
  "a cascade through a hold opened on a project reads that project's dependents and says so; a team-wide one does not":
    async (s) => {
      const w = await world(s);
      const events = bindEvents(w);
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
      assert.deepEqual(
        value(inTx(events.store, (tx) => cascade(events.hold, tx, w.ctx.ann, { cause: "date_moved", source: HELD }))),
        { flagged: [], unreached: [], projectsRead: [] },
        "a team-wide hold reads no project: the case is neither flagged nor named, and the answer says so",
      );
      assert.deepEqual(flagsOf(w, w.cases), []);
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
        inUse: true,
        heldFor: null,
      });
      assert.deepEqual(value(heldAndVisible(w.notes, w.ctx.ann, secret.bundle)), {
        held: "bundle",
        type: TERM_TYPE,
        project: null,
        inUse: true,
        heldFor: null,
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
        inUse: true,
        heldFor: null,
      });
      refusedWith(heldAndVisible(w.cases, w.ctx.bo, kase.bundle), "id_unknown", "a project bo does not see");
      refusedWith(heldAndVisible(w.notes, w.ctx.ann, kase.bundle), "id_unknown", "not through a hold on the project");
      // A project-scoped hold not opened on a project reaches no bundle, as `onProject` promises; a row is answered.
      for (const [bundle, why] of [
        [shown.bundle, "a team-wide bundle"],
        [kase.bundle, "the project's own"],
      ] as const) {
        refusedWith(heldAndVisible(w.casesHold, w.ctx.ann, bundle), "id_unknown", `a hold not opened: ${why}`);
      }
      assert.equal(value(heldAndVisible(w.casesHold, w.ctx.ann, HELD)).held, "row", "a row, through any hold");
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
    assert.throws(
      () => registerPassageReader(w.record, "a reader" as unknown as PassageReader),
      TypeError,
      "a reader that is no function",
    );
    refusedWith(
      await readPassage(w.notes, w.ctx.ann, { document: shown.bundle, extent: { kind: "document" } }, null),
      "passages_unreadable",
    );
    const reader: PassageReader = () => INSIDE;
    assert.throws(() => registerPassageReader(w.record, reader), TypeError, "after the record serves");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a passage is answered under the call's sight, with whether the version cited and the newer document hold it": async (
    s,
  ) => {
    const w = await world(s);
    const terms = bindTerms(w);
    // The passage reader the test registers: what each version holds, by extent, answered later for an extent that
    // asks so; to any other it gives an answer of no shape it promised.
    const answers = new Map<string, unknown>();
    const asked: string[] = [];
    const reader: PassageReader = (passage, version) => {
      const key = `${version.version}|${JSON.stringify(passage.extent)}`;
      asked.push(`${version.bundle}|${key}|${version.files.length}`);
      const answer = answers.get(key) as ExtentBounds;
      const later = typeof passage.extent === "object" && passage.extent !== null && "later" in passage.extent;
      return later ? Promise.resolve(answer) : answer;
    };
    assert.equal(value(registerPassageReader(w.record, reader)), true);
    refusedWith(registerPassageReader(w.record, reader), "passage_reader_registered", "there is one");
    const later = new Map<string, readonly Id<string>[]>();
    value(registerNewerDocumentsReader(w.record, (document) => later.get(document) ?? []));
    const first = value(note(w)) as Promoted;
    const at = (para: number): PassageRef => ({ document: first.bundle, extent: { kind: "doc-para", para } });
    answers.set(`${first.version}|${JSON.stringify(at(3).extent)}`, INSIDE);
    assert.deepEqual(value(await readPassage(terms.hold, w.ctx.bo, at(3), null)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      bounds: INSIDE,
      newer: null,
      historyRead: true,
    });
    assert.deepEqual(asked, [`${first.bundle}|${first.version}|${JSON.stringify(at(3).extent)}|1`]);
    const live = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: first.bundle, base: first.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { title: "Revised" }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const second = value(note(w, { title: "A newer capture" })) as Promoted;
    later.set(first.bundle, [second.bundle]);
    answers.set(`${second.version}|${JSON.stringify(at(3).extent)}`, OUTSIDE);
    assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, at(3), first.version)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      bounds: INSIDE,
      newer: { document: second.bundle, version: second.version, holds: false, bounds: OUTSIDE },
      historyRead: true,
    });
    // The record then holds no fact of the document, its kind included.
    const nothing: ExtentBounds = { ok: true, within: "undetermined", level: "container_kind", why: "not_held" };
    const asked9 = `${first.version}|${JSON.stringify(at(9).extent)}`;
    for (const [answer, bounds] of [
      [UNTOLD, UNTOLD],
      [undefined, nothing],
      [null, nothing],
      [false, nothing],
      [true, nothing],
      [{ ok: true }, nothing],
      [{ ok: true, within: "undetermined" }, nothing],
      [{ ok: false }, nothing],
      [{ ok: false, code: "content_unread" }, nothing],
      [{ ok: false, code: "toString" }, nothing],
      [{ ok: false, code: "extent_outside" }, nothing],
      [{ ok: false, code: "extent_outside", field: "page", value: 12 }, nothing],
      [{ ok: false, code: "extent_outside", field: "page", value: 12, figure: "9" }, nothing],
      [{ ok: false, code: "extent_wrong_container", kind: "pdf-page", container: null }, nothing],
      [{ ok: false, code: "extent_field_invalid", field: "page", fault: "because" }, nothing],
      [{ ...OUTSIDE, ok: true }, nothing],
      [{ ...UNTOLD, level: "moon" }, nothing],
      [{ ...UNTOLD, why: "because" }, nothing],
    ] as const) {
      answers.set(asked9, answer);
      assert.deepEqual(
        value(await readPassage(w.notes, w.ctx.ann, at(9), first.version)),
        {
          document: first.bundle,
          version: first.version,
          holds: null,
          bounds,
          newer: { document: second.bundle, version: second.version, holds: null, bounds: nothing },
          historyRead: true,
        },
        `a reader that cannot tell is never read as not held: ${JSON.stringify(answer)}`,
      );
    }
    answers.set(asked9, OUTSIDE);
    const outside = value(await readPassage(w.notes, w.ctx.ann, at(9), first.version));
    assert.deepEqual([outside.holds, outside.bounds], [false, OUTSIDE], "refused by name, with the figure");
    const refusals: readonly ExtentBounds[] = [
      { ok: false, code: "extent_outside", field: "sheet", value: "Budget", figure: null },
      { ok: false, code: "extent_wrong_container", kind: "pdf-page", container: "word-processing" },
      { ok: false, code: "extent_not_a_container" },
      { ok: false, code: "extent_no_image_painted", page: 3 },
      { ok: false, code: "extent_unreadable" },
      { ok: false, code: "extent_unproduced", kind: "node" },
      { ok: false, code: "extent_field_invalid", field: "at.para", fault: "not_whole" },
      { ok: false, code: "extent_not_user_space", space: "image" },
      { ok: false, code: "extent_ref_missing" },
    ];
    for (const refusal of refusals) {
      answers.set(asked9, { ...refusal, passage: "what the reader read" });
      const read = value(await readPassage(w.notes, w.ctx.ann, at(9), first.version));
      assert.deepEqual([read.holds, read.bounds], [false, refusal], "each refusal of the grammar, its own fields only");
    }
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
    refusedWith(await readPassage(w.notes, w.ctx.ann, at(3), branch.branch), "passage_unknown", "a kept branch");
    refusedWith(await readPassage(w.notes, w.ctx.ann, at(3), "NOTE-2026-0404#1" as VersionKey), "passage_unknown");
    refusedWith(
      await readPassage(w.notes, w.ctx.ann, { document: id("NOTE-2026-0404"), extent: null }, null),
      "passage_unknown",
    );
    refusedWith(await readPassage(w.notes, w.ctx.ann, null as unknown as PassageRef, null), "passage_unknown");
    const secret = term(w, terms, {}, [PROJECT_A]);
    const inSecret: PassageRef = { document: secret.bundle, extent: { kind: "document" } };
    assert.equal(value(await readPassage(w.notes, w.ctx.ann, inSecret, null)).version, secret.version);
    const before = asked.length;
    refusedWith(
      await readPassage(w.notes, w.ctx.bo, inSecret, null),
      "passage_unknown",
      "a restricted document bo may not see",
    );
    assert.equal(asked.length, before, "the reader is not asked of what the caller may not see");
    value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: first.bundle, base: live.version, reason: "A duplicate." }),
      ),
    );
    refusedWith(await readPassage(w.notes, w.ctx.ann, at(3), null), "passage_unknown", "removed by a gated deletion");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  "a later version of a document is no newer capture; the reader is shown each version's text, and may answer later":
    async (s) => {
      const w = await world(s);
      const texts: (string | null)[] = [];
      const reader: PassageReader = async (_passage, version) => {
        texts.push(version.text("bundle.md"), version.text("absent.md"));
        return version.text("bundle.md")?.includes("It is green.") ? INSIDE : OUTSIDE;
      };
      value(registerPassageReader(w.record, reader));
      const first = value(note(w)) as Promoted;
      const passage: PassageRef = { document: first.bundle, extent: { kind: "document" } };
      const verified = value(
        inTx(w.notesStore, (tx) =>
          changeState(w.notes, tx, w.ctx.ann, {
            bundle: first.bundle,
            base: first.version,
            to: "verified" as StateName,
            reason: "It was checked.",
          }),
        ),
      );
      assert.deepEqual(
        value(await readPassage(w.notes, w.ctx.ann, passage, first.version)),
        {
          document: first.bundle,
          version: first.version,
          holds: false,
          bounds: OUTSIDE,
          newer: null,
          historyRead: false,
        },
        "a state change captures nothing",
      );
      const document = value(readFile(w.notes, w.ctx.ann, first.bundle, "bundle.md")).text;
      const second = value(
        inTx(w.notesStore, (tx) =>
          promote(w.notes, tx, w.ctx.ann, {
            target: { bundle: first.bundle, base: verified.version },
            writer: { writer: "authored" },
            files: [inline("bundle.md", document.replace("Why is the sky blue?", "It is green."))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      assert.equal(second.landed, "promoted");
      assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, passage, first.version)), {
        document: first.bundle,
        version: first.version,
        holds: false,
        bounds: OUTSIDE,
        newer: null,
        historyRead: false,
      });
      assert.equal(
        value(await readPassage(w.notes, w.ctx.ann, passage, null)).holds,
        true,
        "the live version's own text",
      );
      texts.length = 0;
      await readPassage(w.notes, w.ctx.ann, passage, null);
      assert.equal(texts.length, 2);
      assert.ok(texts[0]?.includes("It is green."), "the version's own inline text");
      assert.equal(texts[1], null, "a path the version does not hold");
    },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a passage in a project's document is read through a hold opened on that project, by a caller who sees it": async (
    s,
  ) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => INSIDE));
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
    const passage: PassageRef = { document: kase.bundle, extent: { kind: "document" } };
    assert.deepEqual(value(await readPassage(w.cases, w.ctx.ann, passage, null)), {
      document: kase.bundle,
      version: kase.version,
      holds: true,
      bounds: INSIDE,
      newer: null,
      historyRead: false,
    });
    refusedWith(await readPassage(w.cases, w.ctx.bo, passage, null), "passage_unknown", "a project bo does not see");
    refusedWith(await readPassage(w.notes, w.ctx.ann, passage, null), "passage_unknown", "not through the project");
    const shown = value(note(w)) as Promoted;
    for (const document of [kase.bundle, shown.bundle]) {
      refusedWith(
        await readPassage(w.casesHold, w.ctx.ann, { document, extent: { kind: "document" } }, null),
        "passage_unknown",
        "a project-scoped hold not opened on a project reaches no document",
      );
    }
    assert.equal(
      value(await readPassage(w.notes, w.ctx.ann, { document: shown.bundle, extent: { kind: "document" } }, null))
        .holds,
      true,
    );
  },

  // canon:aj9ta0 — Every edge's target resolves
  "a resolver that asks again about a row it is judging is its owner's defect, thrown rather than recursed": async (
    s,
  ) => {
    const w = await world(s);
    let hold: RecordHold | null = null;
    // Each of two rows is judged through the other: a loop with no end but the record's.
    const through: Readonly<Record<string, Id<string>>> = { [HELD]: OTHER, [OTHER]: HELD };
    const events = bindEvents(w, {
      resolve: (fact, ctx) => {
        const other = through[fact];
        return other === undefined || hold === null ? resolver(fact, ctx) : heldAndVisible(hold, ctx, other).ok;
      },
    });
    hold = events.hold;
    for (const fact of [HELD, OTHER]) {
      assert.throws(
        () => heldAndVisible(w.notes, w.ctx.ann, fact),
        new RegExp(`record: a row resolver asked again about the row ${fact} it is judging`),
      );
    }
    assert.equal(
      value(heldAndVisible(w.notes, w.ctx.bo, BS)).held,
      "row",
      "after a throw, the next row is judged afresh",
    );
  },
});
