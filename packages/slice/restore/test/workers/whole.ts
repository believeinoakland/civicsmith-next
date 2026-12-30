// Every merged package that keeps tables, bound over one store as the composition root would, each that rebuilds some of
// its own started, with a row or more of each written by its own acts where a call here can make one; and export and
// restore over them all. Of intake, capture and the packages that share its work are started, and hold a page somebody
// gave; fetch is started, and no address answers it; file safety's tables are bound alone, so every file here is in use
// without a scan, and so are those of acquisition's family, so none is read. Sources are not among them.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type ProfileId } from "@civicsmith/found-jurisdictions";
import { partLocks } from "@civicsmith/found-part-locks";
import { ATTESTATIONS_PACKAGE, ATTESTATIONS_READINGS, startAttestations } from "@civicsmith/intake-attestations";
import { type Capturing, useJudged } from "@civicsmith/intake-capture";
import {
  FETCH_PACKAGE,
  FETCH_READINGS,
  registerMandateReader,
  registerUnattendedGate,
  startFetch,
} from "@civicsmith/intake-fetch";
import { FILE_SAFETY_PACKAGE, FILE_SAFETY_READINGS } from "@civicsmith/intake-file-safety";
import { archiveEntries, beginUpload, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments, type Reviewing } from "@civicsmith/intake-review";
import {
  SOURCE_PARTS_ITEMS,
  SOURCE_PARTS_PACKAGE,
  SOURCE_PARTS_READINGS,
  startSourceParts,
} from "@civicsmith/intake-source-parts";
import { approveRedaction, redactDocument } from "@civicsmith/intake-withholding";
import {
  AUTHORITY_PACKAGE,
  AUTHORITY_READINGS,
  activeMemberReader,
  claim,
  contributeReader,
  createProject,
  custodyReader,
  enroll,
  everyProjectReader,
  installClaim,
  inviteMember,
  memberContributesReader,
  type ProjectId,
  positionReader,
  projectReader,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  requestToJoin,
  startAuthority,
} from "@civicsmith/kernel-authority";
import {
  awayCredentials,
  CREDENTIALS_PACKAGE,
  CREDENTIALS_READINGS,
  firstEntry,
  signIn,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  declareIdKind,
  type Heading,
  type IdKind,
  type JsonValue,
  type ObjectTypeName,
  type Sha256Hex,
  sha256,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import { INSTANCE_PACKAGE, INSTANCE_READINGS } from "@civicsmith/kernel-instance";
import {
  activeMembersReader,
  lastDepartureReader,
  MEMBERS_PACKAGE,
  MEMBERS_READINGS,
  startMembers,
} from "@civicsmith/kernel-members";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type Op,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
} from "@civicsmith/kernel-ops";
import { registerNewerDocumentsReader } from "@civicsmith/kernel-passages";
import {
  PROVENANCE_PACKAGE,
  PROVENANCE_READINGS,
  recordReceipt,
  registerActReader,
  registerBytes,
  startProvenance,
} from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  deleteBundle,
  heldAndVisible,
  onProject,
  openProjector,
  type Promoted,
  promote,
  RECORD_PACKAGE,
  RECORD_READINGS,
  type RecordHold,
  recordRebuild,
  registerEdgeKind,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
} from "@civicsmith/kernel-record";
import { bindSchedulerPackage, createScheduler, fire, SCHEDULER_PACKAGE, start } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  append,
  bindEveryScope,
  bindPackage,
  nameExporter,
  nameRestorer,
  type OwnerReadings,
  type OwnerRebuild,
  openFiles,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  type ProjectScopes,
  parseActor,
  parseStoreName,
  projectStore,
  putFile,
  type Row,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
import { AI_ACCOUNTS_PACKAGE, AI_ACCOUNTS_READINGS } from "@civicsmith/slice-ai-accounts";
import { AI_CATALOG_PACKAGE, AI_CATALOG_READINGS } from "@civicsmith/slice-ai-catalog";
import { AI_USE_PACKAGE, AI_USE_READINGS } from "@civicsmith/slice-ai-use";
import { ASSISTANT_PACKAGE, ASSISTANT_READINGS } from "@civicsmith/slice-assistant";
import {
  adoptBiasSet,
  BIAS_BUNDLE,
  BIAS_PACKAGE,
  BIAS_READINGS,
  biasRebuild,
  createBiasSet,
  moveBiasSet,
  POLICY_STATEMENTS_WORK,
  startBias,
} from "@civicsmith/slice-bias";
import {
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  registerLeftOut,
  registerOwnerReadings,
  startExport,
} from "@civicsmith/slice-export";
import {
  adoptGuide,
  GUIDE_WORK_KINDS,
  GUIDES_PACKAGE,
  GUIDES_READINGS,
  guidesRebuild,
  startGuides,
  writeGuide,
} from "@civicsmith/slice-guides";
import {
  LOOKS_PACKAGE,
  LOOKS_READINGS,
  leadsLeftOut,
  looksRebuild,
  recordLead,
  recordLeadLook,
  shareLead,
  startLooks,
} from "@civicsmith/slice-looks";
import { NETWORK_PACKAGE, NETWORK_READINGS, NETWORK_REBUILD, startNetwork } from "@civicsmith/slice-network";
import { PLAN_REPLIES_PACKAGE, PLAN_REPLIES_READINGS } from "@civicsmith/slice-plan-replies";
import { PUBLIC_DOCKET_PACKAGE } from "@civicsmith/slice-public-docket";
import {
  PUBLIC_READ_ITEMS,
  PUBLIC_READ_PACKAGE,
  PUBLIC_READ_READINGS,
  publicReadRebuild,
  startPublicRead,
} from "@civicsmith/slice-public-read";
import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";
import { RUN_WEB_PACKAGE, RUN_WEB_READINGS } from "@civicsmith/slice-run-web";
import { ANALYSIS_PACKAGE, ANALYSIS_READINGS } from "@civicsmith/substrate-analysis";
import { ANALYSIS_PROPOSALS_PACKAGE, ANALYSIS_PROPOSALS_READINGS } from "@civicsmith/substrate-analysis-proposals";
import { CONTRACTS_PACKAGE, CONTRACTS_READINGS } from "@civicsmith/substrate-contracts";
import { DATASETS_PACKAGE, DATASETS_READINGS } from "@civicsmith/substrate-datasets";
import { createEntity, ENTITIES_PACKAGE, ENTITIES_READINGS, startEntities } from "@civicsmith/substrate-entities";
import { INTEREST_CHECKS_PACKAGE, INTEREST_CHECKS_READINGS } from "@civicsmith/substrate-interest-checks";
import { JUDGMENTS_PACKAGE, JUDGMENTS_READINGS } from "@civicsmith/substrate-judgments";
import { MONEY_PACKAGE, MONEY_READINGS } from "@civicsmith/substrate-money";
import { MONEY_SUMS_PACKAGE, MONEY_SUMS_READINGS } from "@civicsmith/substrate-money-sums";
import { NORM_BINDING_PACKAGE, NORM_BINDING_READINGS } from "@civicsmith/substrate-norm-binding";
import { NORMS_PACKAGE, NORMS_READINGS } from "@civicsmith/substrate-norms";
import { OBLIGATIONS_PACKAGE, OBLIGATIONS_READINGS } from "@civicsmith/substrate-obligations";
import { ORGANISATIONS_PACKAGE, ORGANISATIONS_READINGS } from "@civicsmith/substrate-organisations";
import { PATTERNS_PACKAGE, PATTERNS_READINGS } from "@civicsmith/substrate-patterns";
import { PEOPLE_PACKAGE, PEOPLE_READINGS } from "@civicsmith/substrate-people";
import { TIES_PACKAGE, TIES_READINGS } from "@civicsmith/substrate-ties";
import {
  holdEvent,
  registerHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_READINGS,
  TIME_WORK_KIND,
  timeRebuild,
} from "@civicsmith/substrate-time";
import { ACQUISITION_FAMILY, ACQUISITION_FAMILY_READINGS } from "@civicsmith/world-acquisition";
import {
  CAPTURE_FAMILY,
  CAPTURE_FAMILY_READINGS,
  captureFamilyRebuilds,
  startCaptureFamily,
} from "@civicsmith/world-capture";
import { PUBLISHED_FAMILY_READINGS, publishedFamilyRebuilds, startPublishedFamily } from "@civicsmith/world-published";
import {
  RESTORE_ITEMS,
  RESTORE_PACKAGE,
  RESTORE_READINGS,
  registerOwnerRebuild,
  registerRestoredReadings,
  startRestore,
} from "../../contract.ts";
import { apart, pkg, testClock, value, type World } from "./support.ts";

export const OPERATOR = "an operator's token of these cases only";
export const PASSWORD = "a long enough password";
export const WEEK = 7 * 86_400_000;
const ONE_TIME = "the one-time password of the install";
const TEAM = "harbor-team" as never;
const actor = (name: string): Actor => value(parseActor(name));

/** The packages whose tables are bound here and that are not started. They keep nothing rebuilt from another table, but
 *  for `FOUND_BY`. */
const KEPT: readonly (readonly [PackageDeclaration, OwnerReadings])[] = [
  [INSTANCE_PACKAGE, INSTANCE_READINGS],
  [AI_CATALOG_PACKAGE, AI_CATALOG_READINGS],
  [AI_ACCOUNTS_PACKAGE, AI_ACCOUNTS_READINGS],
  [AI_USE_PACKAGE, AI_USE_READINGS],
  [RUN_WEB_PACKAGE, RUN_WEB_READINGS],
  [FILE_SAFETY_PACKAGE, FILE_SAFETY_READINGS],
  ...ACQUISITION_FAMILY.map((one, n) => [one, ACQUISITION_FAMILY_READINGS[n] as OwnerReadings] as const),
  [ANALYSIS_PACKAGE, ANALYSIS_READINGS],
  [ANALYSIS_PROPOSALS_PACKAGE, ANALYSIS_PROPOSALS_READINGS],
  [DATASETS_PACKAGE, DATASETS_READINGS],
  [PATTERNS_PACKAGE, PATTERNS_READINGS],
  [PLAN_REPLIES_PACKAGE, PLAN_REPLIES_READINGS],
  [ASSISTANT_PACKAGE, ASSISTANT_READINGS],
  [CONTRACTS_PACKAGE, CONTRACTS_READINGS],
  [INTEREST_CHECKS_PACKAGE, INTEREST_CHECKS_READINGS],
  [JUDGMENTS_PACKAGE, JUDGMENTS_READINGS],
  [MONEY_PACKAGE, MONEY_READINGS],
  [MONEY_SUMS_PACKAGE, MONEY_SUMS_READINGS],
  [NORMS_PACKAGE, NORMS_READINGS],
  [NORM_BINDING_PACKAGE, NORM_BINDING_READINGS],
  [OBLIGATIONS_PACKAGE, OBLIGATIONS_READINGS],
  [ORGANISATIONS_PACKAGE, ORGANISATIONS_READINGS],
  [PEOPLE_PACKAGE, PEOPLE_READINGS],
  [TIES_PACKAGE, TIES_READINGS],
];
/** The tables of theirs that are made again from others, by which names and data are found, which are empty here. */
const FOUND_BY: OwnerRebuild = {
  owner: pkg("intake-interpretation"),
  tables: ["name_words", "data_said"],
  rebuild: () => null,
};

const documentKind = value(declareIdKind("DOC", "sequential", null, false));
const noteKind = value(declareIdKind("NOTE", "opaque", null, false));
const typeOf = (name: string, kind: IdKind<string>) =>
  value(
    declareBundleType(name as ObjectTypeName, kind, [
      {
        version: 1,
        headings: ["## Body" as Heading],
        machine: {
          states: ["draft", "retired"],
          legacyStates: [],
          transitions: [{ from: "draft", to: "retired", binds: false }],
          retired: ["retired"],
          lowest: "draft",
        },
      },
    ]),
  );
const DOCS: PackageDeclaration<"corpus"> = {
  name: pkg("slice-docs"),
  scope: "corpus",
  tables: [],
  idKinds: [documentKind],
  dependsOn: [],
};
const NOTES: PackageDeclaration<"project"> = {
  name: pkg("slice-notes"),
  scope: "project",
  tables: [],
  idKinds: [noteKind],
  dependsOn: [],
};

export type Whole = Omit<World, "ctx" | "probe"> & {
  readonly ctx: Record<"operator" | "admin" | "member", CallContext>;
  readonly probe: PackageStore;
  /** The rebuild each package offers, as it was registered. */
  readonly rebuilds: readonly OwnerRebuild[];
  /** Signs a member in, and answers a call's context for them. */
  readonly signedIn: (handle: string, password?: string) => Promise<CallContext>;
  readonly stranger: () => Promise<CallContext>;
  readonly installed: () => void;
  /** Fires the scheduler once, every consumer that is due. The edition held here has no case file to archive and no
   *  service gives a timestamp, so the consumers of both end by throwing, after what they wrote. */
  readonly fired: () => Promise<void>;
  readonly stores: {
    readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
    readonly notes: { readonly store: ProjectScopes; readonly hold: RecordHold };
    readonly docket: PackageStore;
    readonly publication: PackageStore;
  };
  readonly provenance: ReturnType<typeof provenanceOf>;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
};
const provenanceOf = (...given: Parameters<typeof startProvenance>) => value(startProvenance(...given));

/** The copy as its composition root starts it, over the case's object as it stands. */
export async function whole(
  state: DurableObjectState,
  env: { readonly FILES: R2Bucket },
  named: string,
): Promise<Whole> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(named));
  const database = value(openStore(state.storage, name, clock, randomness));
  value(registerHoldCheck(database, async () => false));
  const stores = value(bindEveryScope(database, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  const ops = createOps<never, never>(clock);
  const bound = async <D extends PackageDeclaration>(declared: D) => {
    await apart();
    return {
      store: value(bindPackage(database, declared)) as PackageStore,
      ops: value(bindOpsPackage(ops, declared)),
    };
  };

  const members = value(
    startMembers(...(Object.values(await bound(MEMBERS_PACKAGE)) as [PackageStore, never]), clock, randomness),
  );
  const authority = value(
    startAuthority(
      ...(Object.values(await bound(AUTHORITY_PACKAGE)) as [PackageStore, never]),
      clock,
      randomness,
      members.asked,
    ),
  );
  const { root } = authority;
  const credentials = value(
    startCredentials(
      ...(Object.values(await bound(CREDENTIALS_PACKAGE)) as [PackageStore, never]),
      clock,
      randomness,
      OPERATOR,
    ),
  );
  value(registerClassResolver(ops, credentials.resolver as never));
  value(registerSightProducer(ops, authority.sight as never));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerMemberSecrets(members.root, credentials.secrets));
  value(registerKeepAway(root, () => ({ team: false, projects: [] })));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(members.root, kind, async () => []));
  value(registerConfidentialReader(members.root, async () => 0));

  const ownersOf = projectReader(root);
  value(registerTeamReader(record, () => TEAM));
  value(registerProjectReader(record, (project) => ownersOf(project)));
  value(registerUseReader(record, () => ({ use: "released" })));
  const docs = {
    store: value(bindPackage(database, DOCS)),
    hold: value(bindRecordPackage(record, stores.corpus, DOCS, [typeOf("document", documentKind)])),
  };
  const notes = {
    store: value(bindPackage(database, NOTES)),
    hold: value(bindRecordPackage(record, stores.project, NOTES, [typeOf("note", noteKind)])),
  };
  const held = await bound(PROVENANCE_PACKAGE);
  const provenance = provenanceOf(
    held.store,
    value(bindRecordPackage(record, stores.corpus, PROVENANCE_PACKAGE, [])),
    held.ops,
    clock,
  );
  let alarm: number | null = null;
  const clockwork = await bound(SCHEDULER_PACKAGE);
  const scheduler = value(
    createScheduler(
      clockwork.ops,
      credentials.scheduler,
      clock,
      {
        get: async () => alarm,
        set: async (at) => void (alarm = at),
        remove: async () => void (alarm = null),
      },
      clockwork.store,
      10_000,
    ),
  );
  const combined = combine(["test-port-ellery" as ProfileId]);
  if (!combined.ok) assert.fail(JSON.stringify(combined));
  const current: Jurisdiction = combined;
  const dimensions = createDimensions();
  const dimension = (declared: PackageDeclaration<"meaning">) => value(bindDimensionPackage(dimensions, declared));
  const work = createWork(randomness);
  const recordOf = (declared: PackageDeclaration, types: readonly never[] = []) =>
    value(
      bindRecordPackage(record, stores[declared.scope as "meaning"], declared as PackageDeclaration<"meaning">, types),
    );
  const contribute = contributeReader(members.root);

  const known = await bound(ENTITIES_PACKAGE);
  const entities = value(
    startEntities(
      known.store,
      known.ops,
      dimension(ENTITIES_PACKAGE),
      () => current,
      (ctx, document) => heldAndVisible(docs.hold, ctx, document).ok,
      clock,
    ),
  );
  const time = value(
    startTime({
      ...(await bound(TIME_PACKAGE)),
      dimension: dimension(TIME_PACKAGE),
      record: recordOf(TIME_PACKAGE),
      scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: () => current,
      clock,
    }),
  );
  value(registerHypothesisTest(time, () => false));
  const bias = value(
    startBias({
      ...(await bound(BIAS_PACKAGE)),
      record: recordOf(BIAS_PACKAGE, [BIAS_BUNDLE as never]),
      scheduler: value(bindSchedulerPackage(scheduler, BIAS_PACKAGE)),
      work: value(bindWorkPackage(work, BIAS_PACKAGE.name, [POLICY_STATEMENTS_WORK as never])),
      entities,
      projects: (project) => ownersOf(project),
      position: (ctx, project) => positionReader(root)(ctx, project),
      active: activeMemberReader(members.root),
      contribute,
      jurisdiction: () => current,
      clock,
      randomness,
    }),
  );
  const guides = value(
    startGuides({
      ...(await bound(GUIDES_PACKAGE)),
      work: value(bindWorkPackage(work, GUIDES_PACKAGE.name, GUIDE_WORK_KINDS)),
      contribute,
      jurisdiction: () => combined,
      actionKinds: () => ["records_request"],
      team: () => TEAM,
      clock,
      randomness,
    }),
  );
  const looks = value(
    startLooks({
      ...(await bound(LOOKS_PACKAGE)),
      record: recordOf(LOOKS_PACKAGE),
      provenance,
      joined: (ctx, project) => {
        const at = positionReader(root)(ctx, project);
        return ctx.session !== null && (at === "owner" || at === "joined");
      },
      demandKnown: () => false,
      clock,
      randomness,
    }),
  );
  const files = {
    captured: value(openFiles(env.FILES, name, "captured")),
    published: value(openFiles(env.FILES, name, "published")),
    imported: value(openFiles(env.FILES, name, "imported")),
  };
  const active = activeMemberReader(members.root);
  const ownBrowser = {} as never;
  const fetching = value(
    startFetch({
      ...(await bound(FETCH_PACKAGE)),
      contribute,
      activeMember: active,
      memberContributes: memberContributesReader(members.root),
      ownHosts: () => [],
      locale: () => null,
      ownNetwork: async () => ({ unanswered: "unreachable" }),
      browser: ownBrowser,
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  value(registerUnattendedGate(fetching, () => true));
  const items = createItemCatalog();
  const signIns = value(
    startMemberSignIns({
      ...(await bound(MEMBER_SIGN_INS_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, MEMBER_SIGN_INS_PACKAGE)),
      fetching,
      contribute,
      activeMember: active,
      lastDeparture: lastDepartureReader(members.root),
      browser: ownBrowser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      ...(await bound(ATTESTATIONS_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, ATTESTATIONS_PACKAGE)),
      provenance,
      fetching,
      signIns,
      activeMember: active,
      signingKey: undefined,
      clock,
      randomness,
    }),
  );
  const captureBound = new Map<string, Awaited<ReturnType<typeof bound>>>();
  for (const declared of CAPTURE_FAMILY) captureBound.set(declared.name, await bound(declared));
  const captureFamily = startCaptureFamily({
    holds: (of) => ({
      ...(captureBound.get(of.name) ?? assert.fail(`${of.name} is not bound`)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of, types) => recordOf(of, types as readonly never[]),
    itemsOf: (of, kinds) => value(bindItemPackage(items, of.name, kinds)),
    derivedOf: (of) => value(openFiles(env.FILES, name, "derived", of.name)),
    captured: files.captured,
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: value(
      registerEdgeKind(recordOf(TIES_PACKAGE) as never, "links_to", "the source of one links to the other"),
    ),
    contribute,
    activeMember: active,
    joined: () => true,
    owners: (project) => ownersOf(project),
    everyProject: everyProjectReader(root),
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => false,
    redactor: null,
    largeArchives: null,
    forgetters: [],
    resting: [],
    clock,
    randomness,
  });
  const { reviewing } = captureFamily;
  value(captureFamily.registerFileUse(() => ({ use: "released" })));
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));
  const onTheDocket = await bound(PUBLIC_DOCKET_PACKAGE);
  const published = await bound(PUBLICATION_PACKAGE);
  const family = startPublishedFamily({
    holds: (of) => ({
      ...(of === PUBLICATION_PACKAGE ? published : onTheDocket),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of) => recordOf(of),
    files: files.published,
    clock,
    team: () => TEAM,
    displayName: () => null,
    projects: (project) => ownersOf(project),
  });
  const { docket, publication } = family;
  const network = value(
    startNetwork({
      ...(await bound(NETWORK_PACKAGE)),
      record: recordOf(NETWORK_PACKAGE),
      projector: value(openProjector(record, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
      worked: {
        steps: () => [],
        drafts: () => () => [],
        preparations: () => ({ evidence: () => [], checks: () => [], prepared: () => [] }),
        understanding: () => [],
        aspirations: () => [],
        cures: () => [],
        actions: () => [],
        dates: () => [],
      },
      scheduler: value(bindSchedulerPackage(scheduler, NETWORK_PACKAGE)),
      publication,
      projects: everyProjectReader(root),
      team: () => TEAM,
      attesting: {} as never,
      clock,
      randomness,
    }),
  );
  const door = value(
    startPublicRead({
      ...(await bound(PUBLIC_READ_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, PUBLIC_READ_PACKAGE)),
      clock,
      items: value(bindItemPackage(items, PUBLIC_READ_PACKAGE.name, PUBLIC_READ_ITEMS)),
      publication,
      docket,
      network,
      team: () => TEAM,
      keys: { owners: () => [], revoked: () => false },
      fetching: {} as never,
      origin: () => null,
      checker: {} as never,
    }),
  );

  const rebuilds: readonly OwnerRebuild[] = [
    publicReadRebuild(door),
    NETWORK_REBUILD,
    ...publishedFamilyRebuilds(family),
    ...captureFamilyRebuilds(captureFamily),
    looksRebuild(looks),
    guidesRebuild(guides),
    biasRebuild(bias),
    timeRebuild(time),
    recordRebuild(stores, everyProjectReader(root), randomness),
  ];
  const unread = {} as never;
  const sent = await bound(EXPORT_PACKAGE);
  const parts = value(
    startSourceParts({
      ...(await bound(SOURCE_PARTS_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, SOURCE_PARTS_PACKAGE)),
      items: value(bindItemPackage(items, SOURCE_PARTS_PACKAGE.name, SOURCE_PARTS_ITEMS)),
      away: awayCredentials(credentials.root),
      activeMember: active,
      activeMembers: activeMembersReader(members.root),
      locks: partLocks(randomness),
      clock,
      randomness,
    }),
  );
  const exporting = value(
    startExport({
      ...sent,
      exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),
      items: value(bindItemPackage(items, EXPORT_PACKAGE.name, EXPORT_ITEMS)),
      ...files,
      team: () => TEAM,
      entities,
      time,
      money: unread,
      organisations: unread,
      people: unread,
      clock,
      sourceParts: parts,
      custody: custodyReader(members.root),
      keys: { revoked: () => null },
      zone: () => "UTC",
    }),
  );
  const restoring = value(
    startRestore({
      ...(await bound(RESTORE_PACKAGE)),
      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),
      items: value(bindItemPackage(items, RESTORE_PACKAGE.name, RESTORE_ITEMS)),
      ...files,
      firstEntry: firstEntry(credentials.root, custodyReader(members.root)),
      sourceParts: parts,
      clock,
    }),
  );
  for (const [declared] of KEPT) {
    await apart();
    value(bindPackage(database, declared));
  }
  for (const readings of [
    ...KEPT.map(([, read]) => read),
    MEMBERS_READINGS,
    AUTHORITY_READINGS,
    CREDENTIALS_READINGS,
    RECORD_READINGS,
    PROVENANCE_READINGS,
    FETCH_READINGS,
    ATTESTATIONS_READINGS,
    ...CAPTURE_FAMILY_READINGS,
    SOURCE_PARTS_READINGS,
    ENTITIES_READINGS,
    TIME_READINGS,
    BIAS_READINGS,
    GUIDES_READINGS,
    LOOKS_READINGS,
    ...PUBLISHED_FAMILY_READINGS,
    NETWORK_READINGS,
    PUBLIC_READ_READINGS,
    EXPORT_READINGS,
    RESTORE_READINGS,
  ]) {
    value(registerOwnerReadings(exporting, readings));
    value(registerRestoredReadings(restoring, readings));
  }
  value(registerLeftOut(exporting, leadsLeftOut(looks)));
  for (const rebuild of [...rebuilds, FOUND_BY]) value(registerOwnerRebuild(restoring, rebuild));

  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [
        MEMBERS_PACKAGE,
        AUTHORITY_PACKAGE,
        CREDENTIALS_PACKAGE,
        ENTITIES_PACKAGE,
        TIME_PACKAGE,
        BIAS_PACKAGE,
        GUIDES_PACKAGE,
        LOOKS_PACKAGE,
        ...CAPTURE_FAMILY,
        EXPORT_PACKAGE,
        RESTORE_PACKAGE,
      ].map((declared) => declared.name),
    }),
  );
  await start(scheduler);
  const stranger = async () => value(await admitCaller(ops, undefined));
  const operator = value(await admitCaller(ops, OPERATOR));
  return {
    clock,
    database,
    catalog: items,
    probe: docs.store,
    restoring,
    scheduler,
    parts,
    files,
    caller,
    ctx: { operator, admin: operator, member: operator },
    rebuilds,
    signedIn: async (handle, password = PASSWORD) => {
      const answer = value(await call(caller, await stranger(), signIn, { handle, password }));
      return value(await admitCaller(ops, answer.written.session));
    },
    stranger,
    fired: async () => void (await fire(scheduler)),
    installed: () => void value(installClaim(members.root, ONE_TIME)),
    stores: { docs, notes, docket: onTheDocket.store, publication: published.store },
    provenance,
    capturing: captureFamily.capturing,
    reviewing,
  };
}

// ---- a record with a row of each ----

export const made = async <A, T extends JsonValue, C extends string>(
  w: Whole,
  ctx: CallContext,
  op: Op<A, T, C, "authored">,
  args: unknown,
): Promise<T> => {
  await apart();
  return value(await call(w.caller, ctx, op, args as A)).written;
};

const textOf = (type: string, cites: readonly string[]): string =>
  writeDocument(
    {
      id: "X-2026-0000",
      object_type: type,
      schema: `${type}@1`,
      title: "A document",
      current_state: "draft",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: TEAM,
      references: cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Body\nText.\n",
  );

/** Runs the work as the package that owns the bundles, and answers what it made. */
function owned<T>(store: PackageStore, work: (tx: Transaction) => T): T {
  let answer: T | undefined;
  value(
    transact(store, { producedBy: { component: DOCS.name, version: "1.0.0" }, actor: actor("fay") }, (tx) => {
      answer = work(tx);
      return { ok: true as const, value: true };
    }),
  );
  return answer as T;
}

/** A letter somebody gave, captured, citing what it is given. */
async function letter(w: Whole, ctx: CallContext, words: string, cites: readonly string[] = []): Promise<Promoted> {
  const bytes = new TextEncoder().encode(words);
  const digest = sha256(bytes);
  value(await putFile(w.files.captured, digest, bytes));
  const { store, hold } = w.stores.docs;
  return owned(store, (tx) => {
    const landed = value(
      promote(hold, tx, ctx, {
        target: { create: "document" as ObjectTypeName, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text: textOf("document", cites), sha256: null },
          { held: "large", path: "capture.bin", sha256: digest, bytes: bytes.length },
        ],
        capture: "capture.bin",
        resolves: [],
      }),
    ) as Promoted;
    value(registerBytes(w.provenance, tx, ctx, digest, landed.bundle, []));
    const source = { source: "stated" as const, giver: "Dana Ortiz, city clerk" };
    const locator = { locator: "in_hand" as const, custody: "handed over at the counter" };
    value(
      recordReceipt(w.provenance, tx, ctx, digest, landed.bundle, "document", { route: "upload", locator, source }),
    );
    return landed;
  });
}

/** Holds an edition signed elsewhere, as publication's own tables hold one, and one entry of its docket, as the docket's
 *  do. */
function edition(w: Whole, project: string, document: string, capture: Sha256Hex): void {
  const empty = { looks: [], levels: {} };
  const facts = {
    ...{ case: "CASE-2026-aaaaaaaaaaaaaaaa", edition: 1, project, title: "The harbor lease", addressed: null },
    ...{ previous: null, publisher: null, statementWriter: { by: null }, statements: {}, searched: empty },
    ...{
      acknowledgments: { read: [], draft: null },
      stakes: { team: null, matter: null },
      lens: { sets: [], statements: [] },
    },
    ...{ timeline: { theyDid: [], weDid: [] }, account: [], actions: [], calculations: [], comments: [] },
    ...{
      contradictions: [],
      determinations: [],
      outcomes: [],
      exclusions: [],
      machineDrafts: [],
      people: [],
      relatedWork: [],
      thinking: [],
      ties: [],
    },
    findings: [{ key: "lease", role: "relied_on", edition: 1 }],
    chain: [
      {
        ...{ key: "lease", inquiry: "INQ-2026-0001", claim: "The lease was approved without a vote", grounds: [] },
        ...{
          appliedToClaim: [],
          dividedFrom: null,
          independence: { state: "not_asked", shared: [] },
          againstOffice: null,
        },
        legs: [
          {
            target: { kind: "content", document },
            version: { capture },
            passages: [],
            facts: { independentOf: [], applied: [] },
          },
        ],
      },
    ],
    materials: [
      {
        sha256: capture,
        document,
        text: null,
        travels: { as: "fingerprint" },
        attestations: [],
        custody: [],
        origin: null,
      },
    ],
  };
  const signed = `The harbor lease\n${canonicalJson(facts as unknown as JsonValue)}\n`;
  const entry = {
    ...{ format: "civicsmith-docket/1", team: TEAM, case: facts.case, entry: 1, previous: null, date: "2026-12-22" },
    ...{ edition: 1, body: { kind: "disclosure", shelf: "listed", says: "We learned more.", captured: null } },
  };
  const texts = [signed, "a signature", "a manifest", "a complete edition"] as const;
  const [document_, signature, manifest, complete_edition] = texts.map((text) => sha256(text)) as [
    Sha256Hex,
    Sha256Hex,
    Sha256Hex,
    Sha256Hex,
  ];
  const said = canonicalJson(entry as JsonValue);
  const size = (text: string): number => new TextEncoder().encode(text).length;
  const textRow = (text: string): readonly [string, Row] => {
    const bytes = size(text);
    return ["texts", { sha256: sha256(text), piece: 0, starts: 0, bytes, piece_sha256: sha256(text), text }];
  };
  const at = "2026-12-22T09:30:00.000Z";
  const by = { case_id: facts.case, signing_key: "a key", published_at: at, delivered: "by_signer", signature };
  const ofTheEdition: readonly (readonly [string, Row])[] = [
    ...texts.map(textRow),
    [
      "editions",
      {
        ...by,
        ...{ edition: 1, project, document: document_, signed_at: at, display_name: null, manifest },
        ...{ manifest_bytes: "a manifest".length, complete_edition },
      },
    ],
    ["signing_keys", { signing_key: "a key" }],
  ];
  const ofTheEntry: readonly (readonly [string, Row])[] = [
    ...[said, "a signature"].map(textRow),
    [
      "entries",
      {
        ...by,
        ...{ entry: 1, text_sha256: sha256(said), text_bytes: size(said), date: "2026-12-22" },
        ...{ kind: "disclosure", target: null, ground: null },
        ...{ captured_document: null, captured_named: null, captured_sha256: null, captured_bytes: null },
      },
    ],
    ["signing_keys", { signing_key: "a key" }],
  ];
  for (const [store, { tables }, rows] of [
    [w.stores.publication, PUBLICATION_PACKAGE, ofTheEdition],
    [w.stores.docket, PUBLIC_DOCKET_PACKAGE, ofTheEntry],
  ] as const)
    owned(store, (tx) => {
      for (const [name, row] of rows) {
        const table = tables.find((one) => one.name === name);
        assert.ok(table, name);
        value(append(tx, table, row));
      }
    });
}

/** An upload of a file somebody handed over, whose bytes are all given; answers it. */
async function begun(w: Whole, ctx: CallContext, bytes: Uint8Array, name: string, mediaType: string): Promise<string> {
  const { upload } = await made(w, ctx, beginUpload, {
    ...{ sha256: sha256(bytes), bytes: bytes.length, name, mediaType },
    ...{ arrival: { came: "given", from: "a clerk at the counter", where: null }, evidence: "document", letter: "B" },
    weighing: { classification: "fact", criticality: "supporting" },
    ...{ purpose: { question: null, project: null }, limitedTo: null },
  });
  await made(w, ctx, putUploadPart, { upload, index: 0, bytes });
  return upload;
}
/** A page, an archive of one file, and a redacted copy of the page, brought in through the ops of capture's pieces;
 *  answers their documents. */
async function given(w: Whole, ctx: CallContext) {
  const minutes = (said: string) =>
    new TextEncoder().encode(
      `<!doctype html><title>Minutes</title><p>${said}</p><a href="https://port.example.gov/">the port</a>`,
    );
  const bring = async (bytes: Uint8Array, name: string, mediaType: string): Promise<string> => {
    const { document } = await made(w, ctx, finishUpload, { upload: await begun(w, ctx, bytes, name, mediaType) });
    // Whoever judges files, which isn't started here, says so once it is.
    useJudged(w.capturing, [document]);
    return document;
  };
  const page = await bring(minutes("The board met."), "minutes.html", "text/html");
  const packed = new Blob(["The tides of June."]).stream().pipeThrough(new CompressionStream("gzip"));
  const archive = await bring(
    new Uint8Array(await new Response(packed).arrayBuffer()),
    "tides.txt.gz",
    "application/gzip",
  );
  const upload = await begun(w, ctx, minutes("It met."), "copy.html", "text/html");
  const { redaction } = await made(w, ctx, redactDocument, {
    document: page,
    removals: [{ place: { at: "page", page: 0 }, class: "other", reason: "It names a body." }],
    copy: { made: "by_member", upload },
  });
  const copyTo = { copyTo: "team", reason: "Nothing is named." } as const;
  const { approved } = await made(w, ctx, approveRedaction, { redaction, ...copyTo });
  const copy = String(approved?.document);
  useJudged(w.capturing, [copy as never]);
  return { page, archive, copy };
}

/** The team, and a row or more of every package that rebuilds tables of its own; answers the project and the lead. */
export async function filled(
  w: Whole,
): Promise<{ readonly project: ProjectId; readonly lead: string } & Awaited<ReturnType<typeof given>>> {
  w.installed();
  await made(w, await w.stranger(), claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD });
  const fay = await w.signedIn("fay");
  const invited = await made(w, fay, inviteMember, { cover: "Ann of the port", capabilities: ["contribute"] });
  await made(w, await w.stranger(), enroll, { invitation: invited.secret, handle: "ann", password: PASSWORD });
  const { project } = await made(w, fay, createProject, { name: "Harbor lease", sight: "discoverable" });
  const ann = await w.signedIn("ann");
  await made(w, ann, requestToJoin, { project, comment: null });

  const first = await letter(w, fay, "the lease of pier one");
  const second = await letter(w, fay, "the minutes of the port board", [first.bundle]);
  const gone = await letter(w, fay, "a duplicate", [first.bundle]);
  const { docs, notes } = w.stores;
  owned(docs.store, (tx) =>
    value(deleteBundle(docs.hold, tx, fay, { bundle: gone.bundle, base: gone.version, reason: "A duplicate." })),
  );
  owned(projectStore(notes.store, project), (tx) =>
    value(
      promote(onProject(notes.hold, project), tx, fay, {
        target: { create: "note" as ObjectTypeName, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [{ held: "inline", path: "bundle.md", text: textOf("note", [second.bundle]), sha256: null }],
        resolves: [],
      }),
    ),
  );

  const { entity } = await made(w, fay, createEntity, { kind: "body", label: "The Port Board", aliases: [] });
  const attestation = { testimony: { basis: "I was there.", date: "2026-12-01" } };
  const told = { status: "scheduled", attestation, where: null, concerns: [], within: null };
  await made(w, fay, holdEvent, { kind: "meeting", ...told });

  const statement = {
    ...{ id: null, kind: "scrutiny", effect: null, subject: entity, text: "Read its figures twice.", locked: false },
    ...{
      justification: "They were revised.",
      citations: [],
      overrides: null,
      measure: null,
      drafted: { text: null, justification: null },
    },
  };
  const content = {
    ...{ title: "How we read the record", opening: null, statements: [statement], doesNotEnforce: "No headline." },
    ...{ source: null, drafted: { title: null, opening: null, doesNotEnforce: null } },
  };
  const { set } = await made(w, fay, createBiasSet, { project: null, content, standsAt: "proposed" });
  await made(w, fay, moveBiasSet, { set, revision: 1, to: "adopted", reason: "Agreed." });
  await made(w, fay, adoptBiasSet, { set, revision: 1, project: null, reason: "It is how we work." });

  const body = {
    ...{ purpose: "reading", document: { by: "named", name: "A lease" } },
    items: [{ label: "Term", lookFor: "Look for how long it runs", where: "the first page" }],
  };
  const guide = await made(w, ann, writeGuide, { body, basedOn: null, draft: null });
  await made(w, ann, adoptGuide, { guide: guide.id });

  const { lead } = await made(w, fay, recordLead, { words: "a towing contract", locator: "the clerk has it" });
  await made(w, fay, shareLead, { lead, project, reason: "It is ours." });
  await made(w, fay, recordLeadLook, { lead, at: null, state: "looked_absent", result: null, words: "Asked." });

  const brought = await given(w, fay);
  edition(w, project, first.bundle, sha256("the lease of pier one"));
  // Publishing is not called here, so what the texts of an edition and an entry give is read by each package from them.
  for (const { owner, rebuild } of w.rebuilds)
    if (owner === PUBLICATION_PACKAGE.name || owner === PUBLIC_DOCKET_PACKAGE.name)
      for (let after = rebuild(null); after !== null; after = rebuild(after));
  w.clock.advance(WEEK);
  await w.fired();
  const { entries } = value(
    await call(w.caller, fay, archiveEntries, {
      document: brought.archive,
      state: "filed",
      after: null,
      limit: 9,
    }),
  );
  useJudged(
    w.capturing,
    entries.items.flatMap(({ state }) => (state.entry === "filed" ? (state.document ?? []) : [])),
  );
  await w.fired();
  return { project, lead, ...brought };
}
