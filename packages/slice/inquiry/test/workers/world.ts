// The world of this package's tests: the kernel, entities, norms, the published family and question-keeping, each really
// started, and this package over them. `tools/world` and `tools/world-questions` rest on this package, so neither can be
// used here. Members, projects and authority's readers are `here`, which a test may change at any moment.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import { combine, get } from "@civicsmith/found-jurisdictions";
import { CREDENTIALS_PACKAGE, keyStanding } from "@civicsmith/kernel-credentials";
import {
  bindDimensionPackage,
  createDimensions,
  dimensionsReader,
  type RelationshipKindName,
  registerDimension,
} from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  parseObjectTypeName,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import {
  bindItemPackage,
  createItemCatalog,
  itemReader,
  type ProducerReading,
  type ReadItem,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  type Nature,
  type OffendingItems,
  type Op,
  provideOp,
  type RunSubject,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  serve,
} from "@civicsmith/kernel-ops";
import { readPassage, registerPassageReader, standsOutside } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  heldAndVisible,
  promote,
  RECORD_PACKAGE,
  recordRebuild,
  registerEveryProjectReader,
  registerFocusReader,
  registerProjectReader,
  registerTeamReader,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  start as startScheduler,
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
  type Scope,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRunReads, wordsForgetters } from "@civicsmith/kernel-work";
import { drawCaseId } from "@civicsmith/slice-publication";
import {
  heldQuestion,
  INQUIRY_TYPES,
  QUESTION_KEEPING_PACKAGE,
  questionKeepingRebuild,
  startQuestionKeeping,
} from "@civicsmith/slice-question-keeping";
import { createEntity, ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import { declareNorm, holdPortion, openNorms, registerLayer } from "@civicsmith/substrate-norms";
import { registerHypothesisTest, startTime, TIME_PACKAGE, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { startNormsFamily } from "@civicsmith/world-norms";
import { publishedFamilyRebuilds, startPublishedFamily } from "@civicsmith/world-published";
import { newKey, paperOf, publishCase, soundCase } from "@civicsmith/world-published/publishers";
import { INQUIRY_ITEMS, INQUIRY_PACKAGE, inquiryRebuild, startInquiry } from "../../contract.ts";

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const id = (text: string): Id<string> => text as Id<string>;
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
/** Hidden, and not one member's alone. */
export const QUIET = id("PROJ-2026-bbbbbbbbbbbbbbbb");
/** Bo's own matter: hidden, and joined by nobody else. */
export const MINE = id("PROJ-2026-cccccccccccccccc");

type Project = { readonly owner: string; readonly joined: Set<string>; readonly hidden: boolean; ownMatter: boolean };
/** Who calls: a member by name, in a session they signed in to; the assistant, in a run over something; or the
 *  scheduler. */
export type Who = string | { readonly ai: string; readonly over: RunSubject } | { readonly scheduler: true };
export const aiIn = (project: Id<string>, ai = "ann"): Who => ({ ai, over: { kind: "project", item: project } });
export const aiOver = (question: Id<string>, ai = "ann"): Who => ({ ai, over: { kind: "question", item: question } });
export const AI: Who = { ai: "ann", over: { kind: "record" } };

const DOCUMENT_ID = value(declareIdKind("INFO", "opaque", null, false));
const DOCUMENT = value(parseObjectTypeName("information"));
const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));
/** What stands for the packages that keep documents, and for the one whose lines say who held which post. */
const BENEATH: PackageDeclaration<"corpus"> = {
  name: packageName("world-beneath"),
  scope: "corpus",
  tables: [],
  idKinds: [DOCUMENT_ID],
  dependsOn: [],
};
const ORGANISATIONS = { name: packageName("substrate-organisations") } as PackageDeclaration;

export async function world(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const at = (): Instant => instantAt(clock.now(), "millisecond");
  const team = () => "oakland-team" as TeamSlug;

  // ---- members and projects ----

  const here = {
    active: new Set(["ann", "bo", "cy"]),
    contributes: new Set(["ann", "bo", "cy"]),
    /** Who may not see all that the assistant's runs had read. */
    blind: new Set<string>(),
    projects: new Map<string, Project>([
      [TIPS, { owner: "ann", joined: new Set(["ann", "bo"]), hidden: false, ownMatter: false }],
      [QUIET, { owner: "ann", joined: new Set(["ann", "bo"]), hidden: true, ownMatter: false }],
      [MINE, { owner: "bo", joined: new Set(["bo"]), hidden: true, ownMatter: true }],
    ]),
  };
  const sees = (ctx: CallContext, project: Id<string>) =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project);
  const owners = (project: Id<string>) => {
    const one = here.projects.get(project);
    if (one === undefined) return null;
    const by = [one.owner as Actor];
    return { owners: by, active: by.filter((owner) => here.active.has(owner)) };
  };
  const everyProject = () => [...here.projects.keys()].map(id);

  // ---- the kernel ----

  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const who = presented as Who;
      if (typeof who === "string")
        return {
          ok: true,
          value: { caller: who as Actor, class: "interface", actsFor: who as Actor, session: `s-${who}` as never },
        };
      if ("scheduler" in who)
        return { ok: true, value: { caller: "scheduler" as Actor, class: "scheduler", actsFor: null, session: null } };
      const run = { id: "RUN-1" as never, context: who.over };
      return {
        ok: true,
        value: { caller: "ai-1" as Actor, class: "assistant", actsFor: who.ai as Actor, session: null, run },
      };
    }),
  );
  value(
    registerSightProducer(ops, ({ actsFor }) => ({
      ok: true,
      value: {
        projects:
          actsFor === null
            ? "all"
            : [...here.projects].flatMap(([project, { joined }]) => (joined.has(actsFor) ? [id(project)] : [])),
        skeleton: [],
        administers: false,
      },
    })),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, team));
  value(registerProjectReader(record, owners));
  value(registerEveryProjectReader(record, everyProject));
  value(registerPassageReader(record, () => ({ ok: true, within: "inside" }) as never));
  const dimensions = createDimensions();
  const work = createWork(randomness);
  value(
    registerRunReads(work, {
      seen:
        ({ caller }) =>
        () =>
          !here.blind.has(caller),
    }),
  );
  const catalog = createItemCatalog();
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      { scheduler: true },
      clock,
      {
        get: async () => alarm,
        set: async (instant) => {
          alarm = instant;
        },
        remove: async () => {
          alarm = null;
        },
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60 * 60_000,
    ),
  );
  const storeOf = <S extends Scope>(of: PackageDeclaration<S>) => value(bindPackage(store, of));
  const opsOf = (of: PackageDeclaration) => value(bindOpsPackage(ops, of));
  const schedulerOf = (of: PackageDeclaration) => value(bindSchedulerPackage(scheduler, of));
  const dimensionOf = (of: PackageDeclaration) => value(bindDimensionPackage(dimensions, of));

  // ---- what it rests on ----

  const beneath = storeOf(BENEATH);
  const documents = value(
    declareBundleType(DOCUMENT, DOCUMENT_ID, [
      {
        version: 1,
        headings: [],
        machine: { states: ["held"], legacyStates: [], transitions: [], retired: [], lowest: "held" },
      },
    ]),
  );
  const papers = value(bindRecordPackage(record, scopes.corpus, BENEATH, [documents]));
  value(registerFocusReader(papers, DOCUMENT, () => ({ ok: true, value: [] })));

  const profile = get("test-port-ellery" as never) ?? assert.fail("the test profile is gone");
  const place = combine([profile]);
  if (!place.ok) assert.fail("the test profile does not combine");
  const jurisdiction = (() => ({ view: place.view, conflicts: place.conflicts })) as never;
  const entities = value(
    startEntities(
      storeOf(ENTITIES_PACKAGE),
      opsOf(ENTITIES_PACKAGE),
      dimensionOf(ENTITIES_PACKAGE),
      jurisdiction,
      (ctx, document) => heldAndVisible(papers, ctx, document as never).ok,
      clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const read = await readPassage(papers, ctx, passage as never, null);
        return read.ok ? { ok: true, value: { bounds: read.value.bounds } } : (read as never);
      },
      (ctx, document) => ({ inUse: heldAndVisible(papers, ctx, document).ok, heldFor: null }),
    ),
  );
  /** Who held a post, by the names organisations gives its lines. */
  const lines: { readonly from: string; readonly to: string }[] = [];
  const HOLDS = "line_holds_elected";
  value(
    registerDimension(dimensionOf(ORGANISATIONS), {
      recordTypes: [],
      relationshipKinds: [{ name: HOLDS, graded: true, hubBound: 1000 }],
      removed: () => [],
      neighbours: (_ctx, { node }) => ({
        ok: true,
        value: {
          items: lines.flatMap((line, n) =>
            line.from !== node && line.to !== node
              ? []
              : [
                  {
                    ...line,
                    kind: HOLDS as RelationshipKindName,
                    id: `LINE-${n}`,
                    owner: ORGANISATIONS.name,
                    valid: { valid: { from: "2026-01-01", to: null, precision: "day", zone: "UTC" } },
                    grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: "B" } },
                    undeterminedAt: false,
                  },
                ],
          ) as never,
          next: null,
          hub: null,
        },
      }),
    }),
  );
  const time = value(
    startTime({
      store: storeOf(TIME_PACKAGE),
      ops: opsOf(TIME_PACKAGE),
      dimension: dimensionOf(TIME_PACKAGE),
      record: value(bindRecordPackage(record, scopes.meaning, TIME_PACKAGE, [])),
      scheduler: schedulerOf(TIME_PACKAGE),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND])),
      entities,
      jurisdiction,
      clock,
    }),
  );
  value(registerHypothesisTest(time, () => false));
  const provenance = value(
    startProvenance(
      storeOf(PROVENANCE_PACKAGE),
      value(bindRecordPackage(record, scopes.corpus, PROVENANCE_PACKAGE, [])),
      opsOf(PROVENANCE_PACKAGE),
      clock,
    ),
  );
  const { norms } = startNormsFamily({
    storeOf,
    opsOf,
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.meaning, of, types)),
    dimensionOf,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction,
    clock,
  });
  value(
    registerLayer(norms, {
      layer: packageName("substrate-law"),
      kinds: [{ kind: "statute", imposes: true, restrictable: false, textKeptInTeam: null }],
      roles: [],
      own: [],
      detail: {},
    }),
  );
  value(openNorms(norms));
  const family = startPublishedFamily({
    holds: (of) => ({ store: storeOf(of), ops: opsOf(of), scheduler: schedulerOf(of) }),
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
    files: value(
      openFiles(timeless(env.FILES), value(parseStoreName(`team-${state.id.toString().toLowerCase()}`)), "published"),
    ),
    clock,
    team,
    displayName: () => "Oakland Team",
    projects: owners,
  });
  const { docket, publication } = family;

  // ---- questions ----

  let scheduled: CallContext | null = null;
  const whole = () => scheduled ?? assert.fail("the whole record was asked for before it was started");
  const hidden = (project: Id<string>) => {
    const one = here.projects.get(project);
    return one === undefined ? null : { hidden: one.hidden, lastHidden: null };
  };
  const authority = {
    hidden,
    fence: (ctx: CallContext, project: Id<string>) =>
      sees(ctx, project) || here.projects.get(project)?.hidden === false ? ("open" as const) : ("fenced" as const),
    activeMember: (member: Actor) => here.active.has(member),
  };
  const keeping = storeOf(QUESTION_KEEPING_PACKAGE);
  const questions = value(bindRecordPackage(record, scopes.meaning, QUESTION_KEEPING_PACKAGE, INQUIRY_TYPES));
  const { held, writing } = value(
    startQuestionKeeping({
      store: keeping,
      record: questions,
      scheduler: schedulerOf(QUESTION_KEEPING_PACKAGE),
      work: value(bindWorkPackage(work, QUESTION_KEEPING_PACKAGE.name, [])),
      dimensions: dimensionsReader(dimensions),
      entities,
      publication,
      stands: standsOutside(questions, {}),
      everyProject: everyProject as never,
      ...authority,
      owners,
      ownMatter: (project) => here.projects.get(project)?.ownMatter ?? true,
      clock,
      randomness,
      whole,
    }),
  );
  const own = storeOf(INQUIRY_PACKAGE);
  const inquiries = value(
    startInquiry({
      store: own,
      held,
      writing,
      ops: opsOf(INQUIRY_PACKAGE),
      scheduler: schedulerOf(INQUIRY_PACKAGE),
      items: value(bindItemPackage(catalog, INQUIRY_PACKAGE.name, INQUIRY_ITEMS)),
      norms,
      named: async (ctx, id) =>
        heldAndVisible(papers, ctx, id as never).ok ? { kind: "document", title: "A document" } : null,
      contribute: (ctx) => ctx.class === "interface" && ctx.session !== null && here.contributes.has(ctx.caller),
      position: (ctx, project) => {
        const one = here.projects.get(project);
        if (one === undefined) return null;
        if (one.joined.has(ctx.caller)) return one.owner === ctx.caller ? "owner" : "joined";
        return one.hidden ? null : "uninvited";
      },
      ...authority,
      jurisdiction: jurisdiction as never,
      clock,
      randomness,
      whole,
    }),
  );
  // The one key there is is taken as the signer's.
  const key = await newKey();
  value(
    provideOp(
      opsOf(CREDENTIALS_PACKAGE),
      keyStanding,
      async () => ({ ok: true, value: { accepted: true, why: null } }),
      null,
      null,
    ),
  );
  scheduled = value(await admitCaller(ops, { scheduler: true }));
  await startScheduler(scheduler);

  // ---- calls ----

  const as = async (who: Who): Promise<CallContext> => value(await admitCaller(ops, who));
  /** Calls an op at the door, as a request does. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<
    { readonly ok: true; readonly value: T } | ({ readonly ok: false; readonly code: string } & OffendingItems)
  > {
    const answer = await serve(ops, {
      op: op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      source: "192.0.2.1",
    });
    if (!answer.ok) return answer;
    const got = answer.value as unknown as Answer<T, N>;
    return { ok: true, value: (op.description.nature === "authored" ? (got as { written: T }).written : got) as T };
  }
  async function done<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> {
    return value(await ask(who, op, args));
  }
  /** The code an op refuses with, or "accepted". */
  async function refused<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<string> {
    const answer = await ask(who, op, args);
    return answer.ok ? "accepted" : answer.code;
  }
  async function firing(): Promise<void> {
    const { threw } = await fire(scheduler);
    assert.deepEqual(threw, [], "a consumer threw");
  }
  const attributed = { producedBy: { component: BENEATH.name, version: "0.1.0" }, actor: "ann" as Actor } as const;
  return {
    state,
    store,
    inquiries,
    held,
    writing,
    /** What question-keeping gave to remove an AI's words, once something the run had read is expunged. */
    forget:
      wordsForgetters(work).find(({ owner }) => owner === QUESTION_KEEPING_PACKAGE.name)?.forget ??
      assert.fail("nothing was given that removes them"),
    /** Question-keeping's own holds, by which a test writes what an earlier Civicsmith would have. */
    keeping: { store: keeping, record: questions, attributed },
    clock,
    here,
    as,
    ask,
    done,
    refused,
    firing,
    /** Writes in a transaction on this package's tables, as a package that joins the act of a member does. */
    act: <T>(who: CallContext, work: (tx: Transaction) => { readonly ok: true; readonly value: T }): T =>
      value(transact(own, { ...attributed, actor: who.caller }, work)),
    /** A question as this caller sees it held now. */
    read: async (who: Who, question: Id<string>) => value(heldQuestion(held, await as(who), question)),
    /** The items this caller is told, read two at a time. */
    async items(who: Who): Promise<readonly ReadItem[]> {
      const [ctx, reader] = [await as(who), itemReader(catalog)];
      const items: ReadItem[] = [];
      for (let after: string | null = null; ; ) {
        const read: ProducerReading = value(
          await readItemsAfter(reader, ctx, "inquiry", after, 2, new Promise(() => {})),
        );
        if (!read.answered) assert.fail(`the producer failed: ${read.failure}`);
        items.push(...read.items);
        if (read.next === null) return items;
        after = read.next;
      }
    },
    /** What the packages here do over their tables once a copy is put back in this world. */
    rebuilds: () => [
      recordRebuild(scopes, everyProject, randomness),
      ...publishedFamilyRebuilds(family),
      questionKeepingRebuild(held),
      inquiryRebuild(inquiries),
    ],
    /** Lets time pass, running on the way what falls due. */
    async pass(milliseconds: number): Promise<void> {
      const until = clock.now() + milliseconds;
      for (let i = 0; i < 100 && alarm !== null && alarm <= until; i += 1) {
        if (alarm > clock.now()) clock.advance(alarm - clock.now());
        await firing();
      }
      if (clock.now() < until) clock.advance(until - clock.now());
    },
    entity: async (kind: string, label: string): Promise<string> =>
      (await done("ann", createEntity, { kind, label, aliases: [] })).entity,
    /** Says that a person held an elected post. */
    heldPost: (person: string, office: string): void => void lines.push({ from: person, to: office }),
    /** Keeps a document that the members of some projects alone may see, or everybody. */
    async document(limited: readonly Id<string>[] | null, by = "ann"): Promise<Id<string>> {
      const ctx = await as(by);
      const fields = {
        id: "INFO-2026-0000000000000000",
        object_type: "information",
        schema: "information@1",
        title: "A document",
        current_state: "held",
        prior_state: null,
        created: at(),
        last_updated: at(),
        produced_by: "world-beneath@0.1.0",
        group: "oakland-team",
        references: [],
        state_history: [],
        annotations_open: 0,
        reeval_pending: false,
        visuals: [],
      };
      const restrictedTo = limited === null ? {} : { restrictedTo: limited };
      const landed = value(
        transact(beneath, attributed, (tx) =>
          promote(papers, tx, ctx, {
            target: { create: DOCUMENT, year: 2026, slug: null, ...restrictedTo },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text: writeDocument(fields, ""), sha256: null }],
            resolves: [],
          }),
        ),
      );
      return landed.bundle;
    },
    /** Publishes a case of which the question is the one finding. */
    async publish(question: Id<string>): Promise<void> {
      const all = { docket, publication, clock, team: team() };
      const doc = soundCase(all, value(drawCaseId(publication)), {
        project: TIPS,
        question,
        papers: [paperOf(id("INFO-2026-pppppppppppppppp"))],
      });
      await publishCase(all, { ctx: await as("ann"), member: "ann" as Actor, key }, doc);
    },
    /** Declares a statute held as the text of a document, with one portion. */
    async statute(citation: string, path: string): Promise<string> {
      const text = { document: await this.document(null), extent: { kind: "document", ref: "the document" } };
      const { id: norm } = await done("ann", declareNorm, {
        citation,
        kind: "statute",
        issuer: { name: "The state" },
        held: { state: "text", text: [text] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        basis: null,
        supersedes: null,
        reason: "It binds the port",
        inquiry: null,
        restrictedTo: null,
        detail: null,
      });
      await done("ann", holdPortion, { norm, path, passage: text, requires: [] });
      return norm;
    },
  };
}
export type World = Awaited<ReturnType<typeof world>>;
