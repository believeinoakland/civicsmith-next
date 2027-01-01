// The world of this package's tests: the kernel, the registry of entities, the package itself, and by hand what else
// a leg may name. `tools/world` rests on slices that rest on this package, so it can't be used here.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import { combine, get } from "@civicsmith/found-jurisdictions";
import { CREDENTIALS_PACKAGE, keyStanding } from "@civicsmith/kernel-credentials";
import {
  bindDimensionPackage,
  createDimensions,
  dimensionsReader,
  registerDimension,
} from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  parseObjectTypeName,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  provideOp,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  serve,
} from "@civicsmith/kernel-ops";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import {
  bindRecordPackage,
  cascade,
  createRecord,
  declareBundleType,
  deleteBundle,
  heldAndVisible,
  onProject,
  promote,
  RECORD_PACKAGE,
  readBundle,
  recordRebuild,
  registerEveryProjectReader,
  registerFocusReader,
  registerProjectReader,
  registerRowKind,
  registerTeamReader,
} from "@civicsmith/kernel-record";
import {
  start as begin,
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindEveryScope,
  bindPackage,
  openFiles,
  openStore,
  type PackageDeclaration,
  parsePackageName,
  parseStoreName,
  projectStore,
  purge,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  leftWordsTakers,
  registerRunReads,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity, ENTITIES_PACKAGE, startEntities } from "@civicsmith/substrate-entities";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { publishedFamilyRebuilds, startPublishedFamily } from "@civicsmith/world-published";
import {
  type EntryFacts,
  newKey,
  nextEntry,
  paperOf,
  placeEntry,
  publishCase,
  soundCase,
} from "@civicsmith/world-published/publishers";
import {
  type HeldQuestion,
  heldQuestion,
  INQUIRY_TYPES,
  QUESTION_KEEPING_PACKAGE,
  type QuestionKeepingStart,
  questionKeepingRebuild,
  startQuestionKeeping,
} from "../../contract.ts";

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const id = (text: string): Id<string> => text as Id<string>;
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
/** Bo's own matter: hidden, and joined by nobody else. */
export const MINE = id("PROJ-2026-cccccccccccccccc");
const PROJECTS: Readonly<Record<string, readonly string[]>> = {
  [TIPS]: ["ann", "bo"],
  [DUES]: ["ann", "cy"],
  [MINE]: ["bo"],
};

const DOCUMENT_ID = value(declareIdKind("INFO", "opaque", null, false));
const EVENT_ID = value(declareIdKind("EVT", "opaque", null, false));
const DOCUMENT = value(parseObjectTypeName("information"));
const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));
const declared = <S extends "corpus" | "meaning">(
  words: string,
  scope: S,
  idKinds: PackageDeclaration["idKinds"],
): PackageDeclaration<S> => ({
  name: packageName(words),
  scope,
  tables: [],
  idKinds,
  dependsOn: [],
});
/** What stands for the packages whose things a leg names: documents, in the corpus; and rows of this scope that are held in
 *  `rows`, whose owner gives the lines of the registry too. */
const BENEATH = declared("world-beneath", "corpus", [DOCUMENT_ID]);
const LINES = declared("substrate-organisations", "meaning", [EVENT_ID]);
/** What stands for the packages of a project, whose documents may cite a question from the project's own scope. */
const SELECTION_ID = value(declareIdKind("SELN", "opaque", null, false));
const SELECTION = value(parseObjectTypeName("test_selection"));
const SELECTING = { ...declared("world-project", "meaning", [SELECTION_ID]), scope: "project" } as const;
/** The names organisations gives its lines in the registry, of a post held and of a schooling. */
const HOLDS = "line_holds_elected";
const EDUCATED = "line_educated_at";

/** The front matter of a new document of a type, whose ids begin with the letters given. */
const fieldsOf = (type: string, prefix: string, at: Instant) => ({
  id: `${prefix}-2026-0000000000000000`,
  object_type: type,
  schema: `${type}@1`,
  title: "A document",
  current_state: "held",
  prior_state: null,
  created: at,
  last_updated: at,
  produced_by: "world-beneath@0.1.0",
  group: "oakland-team",
  references: [],
  state_history: [],
  annotations_open: 0,
  reeval_pending: false,
  visuals: [],
});

export async function world(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName("oakland-team"));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  /** Whether a litigation hold stands, which a test sets. */
  const law: { hold: boolean } = { hold: false };
  value(registerHoldCheck(store, async () => law.hold));
  const at = (): Instant => instantAt(clock.now(), "millisecond");

  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (who) => ({
      ok: true,
      value:
        who === "scheduler"
          ? { caller: "scheduler" as Actor, class: "scheduler", actsFor: null, session: null }
          : who === "assistant"
            ? {
                caller: "assistant" as Actor,
                class: "assistant",
                actsFor: "ann" as Actor,
                session: null,
                run: { id: "RUN-1" as never, context: { kind: "record" } },
              }
            : { caller: who as Actor, class: "interface", actsFor: who as Actor, session: `s-${who}` as never },
    })),
  );
  value(
    registerSightProducer(ops, ({ actsFor }) => ({
      ok: true,
      value: {
        projects:
          actsFor === null
            ? "all"
            : Object.entries(PROJECTS).flatMap(([project, members]) =>
                members.includes(actsFor) ? [id(project)] : [],
              ),
        skeleton: [],
        administers: false,
      },
    })),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  const owners = (project: Id<string>) => {
    const by = [(project === MINE ? "bo" : "ann") as Actor];
    return project in PROJECTS ? { owners: by, active: by } : null;
  };
  const record = createRecord(clock, randomness);
  const team = () => "oakland-team" as TeamSlug;
  value(registerTeamReader(record, team));
  value(registerProjectReader(record, owners));
  value(registerEveryProjectReader(record, () => Object.keys(PROJECTS).map(id)));

  const beneath = value(bindPackage(store, BENEATH));
  const heldSchema = {
    version: 1,
    headings: [],
    machine: { states: ["held"], legacyStates: [], transitions: [], retired: [], lowest: "held" },
  } as const;
  const documents = value(declareBundleType(DOCUMENT, DOCUMENT_ID, [heldSchema]));
  const selecting = value(bindPackage(store, SELECTING));
  const selections = value(
    bindRecordPackage(record, scopes.project, SELECTING, [
      value(declareBundleType(SELECTION, SELECTION_ID, [heldSchema])),
    ]),
  );
  const hold = value(bindRecordPackage(record, scopes.corpus, BENEATH, [documents]));
  value(registerFocusReader(hold, DOCUMENT, () => ({ ok: true, value: [] })));
  /** The rows held now, each with the projects whose members alone may see it. */
  const rows = new Map<string, readonly Id<string>[] | null>();
  const sees = (ctx: CallContext, limited: readonly Id<string>[] | null | undefined) =>
    limited !== undefined &&
    (limited === null ||
      ctx.sight.projects === "all" ||
      limited.some((one) => (ctx.sight.projects as readonly string[]).includes(one)));

  const profile = get("test-port-ellery" as never) ?? assert.fail("the test profile is gone");
  const place = combine([profile]);
  if (!place.ok) assert.fail("the test profile does not combine");
  const dimensions = createDimensions();
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      (() => ({ view: place.view, conflicts: place.conflicts })) as never,
      (ctx, document) => heldAndVisible(hold, ctx, document as never).ok,
      clock,
    ),
  );
  /** The lines held, which a test adds to. */
  const lines: { readonly from: string; readonly to: string; readonly kind: typeof HOLDS | typeof EDUCATED }[] = [];
  const owner = value(bindPackage(store, LINES));
  const ofRows = value(bindRecordPackage(record, scopes.meaning, LINES, []));
  value(registerRowKind(ofRows, EVENT_ID, (row, ctx) => sees(ctx, rows.get(row))));
  value(
    registerDimension(value(bindDimensionPackage(dimensions, LINES)), {
      recordTypes: [],
      relationshipKinds: [HOLDS, EDUCATED].map((name) => ({ name, graded: true, hubBound: 1000 })),
      removed: () => [],
      neighbours: (_ctx, { node }) => ({
        ok: true,
        value: {
          items: lines.flatMap((line, n) =>
            line.from === node || line.to === node
              ? [
                  {
                    ...line,
                    id: `LINE-${n}`,
                    owner: LINES.name,
                    valid: { valid: { from: "2026-01-01", to: null, precision: "day", zone: "UTC" } },
                    grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: "B" } },
                    undeterminedAt: false,
                  },
                ]
              : [],
          ) as never,
          next: null,
          hub: null,
        },
      }),
    }),
  );

  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      { get: async () => null, set: async () => undefined, remove: async () => undefined },
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60 * 60_000,
    ),
  );

  const files = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const family = startPublishedFamily({
    holds: (of) => ({
      store: value(bindPackage(store, of)),
      ops: value(bindOpsPackage(ops, of)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
    files: value(openFiles(timeless(env.FILES), files, "published")),
    clock,
    team,
    displayName: () => "Oakland Team",
    projects: owners,
  });
  const { docket, publication } = family;

  const work = createWork(randomness);
  /** Who may not see all that the assistant's runs had read. */
  const blind = new Set<string>();
  value(
    registerRunReads(work, {
      seen:
        ({ caller }) =>
        () =>
          !blind.has(caller),
    }),
  );
  let whole: CallContext | null = null;
  /** The rows whose owner can't tell how they stand. */
  const untold = new Set<string>();
  const stands: OutsideReader = (asked) =>
    standsOutside(own.record, {
      EVT:
        ({ within }) =>
        (row) =>
          untold.has(row) ? null : rows.get(row)?.every((one) => within.includes(one)) ? "hidden" : "apart",
    })(asked);
  const own = {
    store: value(bindPackage(store, QUESTION_KEEPING_PACKAGE)),
    record: value(bindRecordPackage(record, scopes.meaning, QUESTION_KEEPING_PACKAGE, INQUIRY_TYPES)),
  };
  const start: QuestionKeepingStart = {
    ...own,
    scheduler: value(bindSchedulerPackage(scheduler, QUESTION_KEEPING_PACKAGE)),
    work: value(bindWorkPackage(work, QUESTION_KEEPING_PACKAGE.name, [])),
    dimensions: dimensionsReader(dimensions),
    entities,
    publication,
    stands,
    everyProject: () => Object.keys(PROJECTS).map(id) as never,
    fence: (ctx, project) => (sees(ctx, [project]) ? "open" : "fenced"),
    hidden: (project) => (project in PROJECTS ? { hidden: true, lastHidden: null } : null),
    owners,
    activeMember: () => true,
    ownMatter: (project) => project === MINE,
    clock,
    randomness,
    whole: () => whole ?? assert.fail("the whole record was asked for before it was started"),
  };
  // The one key there is is taken as the signer's.
  const key = await newKey();
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async () => ({ ok: true, value: { accepted: true, why: null } }),
      null,
      null,
    ),
  );
  const { held, writing } = value(startQuestionKeeping(start));
  whole = value(await admitCaller(ops, "scheduler"));
  await begin(scheduler);

  const as = async (who: string): Promise<CallContext> => value(await admitCaller(ops, who));
  const attributed = { producedBy: { component: BENEATH.name, version: "0.1.0" }, actor: "ann" as Actor } as const;
  return {
    held,
    writing,
    start,
    store,
    clock,
    as,
    law,
    blind,
    /** What this package gave to remove an AI's words, once something the run had read is expunged. */
    forget: wordsForgetters(work)[0]?.forget ?? assert.fail("nothing was given that removes them"),
    /** What it gave to take what a hold kept of them. */
    takeLeft: leftWordsTakers(work)[0]?.take ?? assert.fail("nothing was given that takes what is left"),
    rows,
    untold,
    lines,
    HOLDS,
    EDUCATED,
    /** Does an act on questions in the transaction of another package, as every caller does. A refusal undoes it. */
    act: <T, C extends string>(who: CallContext, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> =>
      transact(owner, { ...attributed, actor: who.caller }, work),
    /** Writes in a transaction of this package's own. */
    itself: <T, C extends string>(who: CallContext, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> =>
      transact(own.store, { ...attributed, actor: who.caller }, work),
    /** The question as the call sees it held now. */
    read(ctx: CallContext, question: Id<string>): HeldQuestion {
      return value(heldQuestion(held, ctx, question));
    },
    /** The edges a question holds, as the record has them. */
    edges: (question: Id<string>) => value(readBundle(own.record, whole ?? assert.fail("not started"), question)).edges,
    /** Publishes a case, or its next edition, of which the question is the one finding. */
    async publish(question: Id<string>, of?: Id<"CASE">): Promise<Id<"CASE">> {
      clock.advance(1000);
      const all = { docket, publication, clock, team: team() };
      const paper = paperOf(id("INFO-2026-pppppppppppppppp"));
      const doc = soundCase(all, of ?? value(drawCaseId(publication)), { project: TIPS, question, papers: [paper] });
      await publishCase(all, { ctx: await as("ann"), member: "ann" as Actor, key }, doc);
      return doc.case;
    },
    /** Places an entry on a case's docket, about its first edition unless told otherwise. */
    async place(of: Id<"CASE">, body: Parameters<typeof nextEntry>[2], facts: EntryFacts, edition = 1): Promise<void> {
      clock.advance(1000);
      const all = { ...family, clock, team: team() };
      const by = { ctx: await as("ann"), member: "ann" as Actor, key };
      await placeEntry(all, by, nextEntry(all, of, body, { edition }), facts);
    },
    /** What every package does over its tables once a copy is put back in this world. */
    rebuilds: () => [
      recordRebuild(scopes, () => Object.keys(PROJECTS).map(id), randomness),
      ...publishedFamilyRebuilds(family),
      questionKeepingRebuild(held),
    ],
    /** Keeps in a project, by one of its members, something that cites a question, as a project's selection does. */
    async select(project: Id<string>, question: Id<string>, by: string): Promise<Id<string>> {
      const member = await as(by);
      const references = [{ kind: "cites", target: question, status: "confirmed", note: "" }];
      const fields = { ...fieldsOf("test_selection", "SELN", at()), references };
      const landed = value(
        transact(projectStore(selecting, project), attributed, (tx) =>
          promote(onProject(selections, project), tx, member, {
            target: { create: SELECTION, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text: writeDocument(fields, ""), sha256: null }],
            resolves: [],
          }),
        ),
      );
      return landed.bundle;
    },
    /** Keeps a document that the members of some projects alone may see, whoever brings it in among them, or everybody. */
    async document(limited: readonly Id<string>[] | null, by = "ann"): Promise<Id<string>> {
      const member = await as(by);
      const fields = fieldsOf("information", "INFO", at());
      const landed = value(
        transact(beneath, attributed, (tx) =>
          promote(hold, tx, member, {
            target: {
              create: DOCUMENT,
              year: 2026,
              slug: null,
              ...(limited === null ? {} : { restrictedTo: limited }),
            },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text: writeDocument(fields, ""), sha256: null }],
            resolves: [],
          }),
        ),
      );
      return landed.bundle;
    },
    /** Has every consumer that is due do its work, once. */
    fire: () => fire(scheduler),
    /** Has the package that owns a row set off a cascade from it. */
    async moved(row: string): Promise<void> {
      const ann = await as("ann");
      const event = { cause: "date_moved", source: id(row) } as const;
      value(transact(owner, attributed, (tx) => cascade(ofRows, tx, ann, event)));
    },
    async remove(document: Id<string>): Promise<void> {
      const ann = await as("ann");
      const { version } = value(readBundle(hold, ann, document));
      value(
        transact(beneath, attributed, (tx) =>
          deleteBundle(hold, tx, ann, { bundle: document, base: version, reason: "Gone." }),
        ),
      );
    },
    /** Purges a document, or everything. */
    async purge(document: Id<string> | null): Promise<void> {
      value(await purge(store, name, document === null ? { form: "whole" } : { form: "bundle", bundle: document }));
    },
    async entity(kind: string, label: string): Promise<string> {
      const answer = await serve(ops, {
        op: createEntity.description.name,
        args: { kind, label, aliases: [] },
        credential: "ann",
        dryRun: undefined,
        target: undefined,
        source: "192.0.2.1",
      } as never);
      return (value(answer as never) as { readonly written: { readonly entity: string } }).written.entity;
    },
  };
}
