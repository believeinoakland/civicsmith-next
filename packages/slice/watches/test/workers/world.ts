// The world of this package's cases: the real packages beneath it, started once over the case's own kernel, and itself
// over them. Plans and standing questions, whose packages rest on this one, are stood in for by what a case says of them;
// and so are the team's questions and what the text of a document names, whose packages rest on much that nothing else
// here needs.
import assert from "node:assert/strict";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { captureHold, holdingOf } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { beginUpload, captureAddress, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { registerTextIndex } from "@civicsmith/intake-text";
import { passageToldOf, registerSentLetters } from "@civicsmith/intake-withholding";
import { AUTHORITY_PACKAGE, projectStanding } from "@civicsmith/kernel-authority";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps, provideOp } from "@civicsmith/kernel-ops";
import { registerNewerDocumentsReader, registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import { heldAndVisible, recordRebuild, registerUseReader } from "@civicsmith/kernel-record";
import { fileKey, type OwnerRebuild, type PackageDeclaration } from "@civicsmith/kernel-store";
import { FOLLOW_READINGS_PACKAGE, followReadingsRebuild, startFollowReadings } from "@civicsmith/slice-follow-readings";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  followingRebuild,
  startFollowing,
} from "@civicsmith/slice-following";
import { LOOKS_PACKAGE, looksRebuild, startLooks } from "@civicsmith/slice-looks";
import {
  drawingsOf,
  QUESTION_READING_PACKAGE,
  type QuestionListed,
  questions as questionsListed,
  questionsNaming,
  readQuestion,
  restingOn,
} from "@civicsmith/slice-question-reading";
import { CALENDAR_PACKAGE, calendarRebuild, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { createEntity, ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import * as Money from "@civicsmith/substrate-money";
import { type KindRegistration, openNorms, registerLayer } from "@civicsmith/substrate-norms";
import * as Duties from "@civicsmith/substrate-obligations";
import * as Organisations from "@civicsmith/substrate-organisations";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { linksTo, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import * as Time from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_FAMILY_FORGETTERS,
  acquisitionFamilyRebuilds,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { captureFamilyRebuilds, startCaptureFamily } from "@civicsmith/world-capture";
import { startNormsFamily } from "@civicsmith/world-norms";
import {
  STANDING_ACTS_FAMILY_FORGETTERS,
  standingActsFamilyRebuilds,
  startStandingActsFamily,
} from "@civicsmith/world-standing-acts";
import {
  type LimitedLooker,
  type PlanReader,
  registerGovernmentReader,
  registerLimitedLooker,
  registerPlanReader,
  registerStandingQuestions,
  registerSubjectsReader,
  type StandingQuestions,
  startWatches,
  WATCHES_ITEMS,
  WATCHES_PACKAGE,
  watchesRebuild,
} from "../../contract.ts";
import { at, begin, bytesOf, packageName, value, type Who } from "./kernel.ts";

export * from "./kernel.ts";

/** The zone the team's days are read in. */
export const ZONE = "America/Los_Angeles";

/** A plan as a case has it: its project, its matters, each with the projects by which it is seen, and the instants at
 *  which it was closed and at which its promises were met. */
export type Plan = {
  project: Id<string> | null;
  matters: Record<string, readonly Id<string>[] | null>;
  closed: Instant | null;
  met: Instant | null;
};
/** A standing question as a case has it; the code its keeper refuses every act on it with, `null` for none; whether the
 *  program stops as it acts, before or after what it does; and what else is done as it acts, `null` for nothing. */
export type Question = {
  member: string;
  until: string | null;
  ended: boolean;
  refuses: string | null;
  breaks: "before" | "after" | null;
  meanwhile?: (() => Promise<void>) | null;
};

/** A question of the team as a case has it: its words; its state; the entities it is about; the documents its legs rest
 *  on; and the projects that draw on it. */
export type Asked = {
  words: string;
  state: QuestionListed["state"];
  about: readonly string[];
  /** The documents it is about, beside those. */
  documents?: readonly string[];
  cites: readonly string[];
  draws: readonly Id<string>[];
};

const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
const kind = (k: KindRegistration["kind"]): KindRegistration => ({
  kind: k,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
});

export function world(state: DurableObjectState, env: CasesEnv) {
  const k = begin(state, env);
  const { clock, randomness, jurisdiction } = k;
  const { contribute, position, owners, activeMember, memberContributes, joined, everyProject, activeProject, cover } =
    k.authority;
  const { demandKnown } = k;
  const view = () => jurisdiction().view;
  const zone = () => ZONE;
  const custody = () => ({
    administrators: [...k.here.members]
      .filter(([, one]) => one.administers && one.active)
      .map(([name]) => name as never),
    founder: null,
  });
  const bound = (of: PackageDeclaration) => {
    const { store, ops, scheduler } = k.holds(of);
    return { store, ops, scheduler } as never as Record<"store" | "ops" | "scheduler", never>;
  };
  const recordOf = (of: PackageDeclaration, types: readonly unknown[] = []) => k.holds(of).record(types as never);
  const workOf = (of: PackageDeclaration, kinds: readonly unknown[]) => k.holds(of).work(kinds);
  const itemsOf = (of: PackageDeclaration, kinds: readonly unknown[]) => k.holds(of).items(kinds);

  // ---- the meaning scope ----

  const dimensions = createDimensions();
  const dimension = (of: PackageDeclaration) => value(bindDimensionPackage(dimensions, of));
  /** What nearly every package of the meaning scope is given. */
  const meaning = (of: PackageDeclaration) => ({
    ...bound(of),
    dimension: dimension(of),
    record: recordOf(of),
    jurisdiction: jurisdiction as never,
    clock,
  });
  const entities = value(
    startEntities(
      k.holds(ENTITIES_PACKAGE).store,
      k.holds(ENTITIES_PACKAGE).ops,
      dimension(ENTITIES_PACKAGE),
      jurisdiction as never,
      (ctx, document) => heldAndVisible(k.reader, ctx, document as never).ok,
      clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      async (ctx, { document }) =>
        heldAndVisible(k.reader, ctx, document).ok
          ? { ok: true, value: { bounds: { ok: true, within: "inside" } } }
          : ({ ok: false, code: "passage_unknown" } as never),
      () => ({ inUse: true, heldFor: null }),
    ),
  );
  const time = value(
    Time.startTime({ ...meaning(Time.TIME_PACKAGE), work: workOf(Time.TIME_PACKAGE, [Time.TIME_WORK_KIND]), entities }),
  );
  value(Time.registerHypothesisTest(time, () => false));
  const traverse = value(startTraverse(k.holds(TRAVERSE_PACKAGE).ops, dimensionsReader(dimensions)));
  const calendar = value(startCalendar({ ...meaning(CALENDAR_PACKAGE), entities, time, traverse }));
  const ties = value(
    startTies({
      ...meaning(TIES_PACKAGE),
      work: workOf(TIES_PACKAGE, [THEME_PLACEMENT_WORK]),
      entities,
      traverse,
      origin: () => ({ origin: null }),
    }),
  );
  const money = value(
    Money.startMoney({
      ...meaning(Money.MONEY_PACKAGE),
      work: workOf(Money.MONEY_PACKAGE, Money.MONEY_WORK_KINDS),
      entities,
      time,
      traverse,
      fiscalYear: () => null,
      position,
      fence: k.authority.fence,
    }),
  );
  value(Money.registerHypothesisTest(money, () => false));
  const organisations = value(
    Organisations.startOrganisations({
      ...meaning(Organisations.ORGANISATIONS_PACKAGE),
      work: workOf(Organisations.ORGANISATIONS_PACKAGE, Organisations.ORGANISATIONS_WORK_KINDS),
      entities,
      time,
      money,
      cover,
      randomness,
    }),
  );
  value(Money.registerLineReader(money, Organisations.lineReader(organisations)));
  value(Organisations.registerHypothesisTest(organisations, () => false));
  const provenance = value(
    startProvenance(
      k.holds(PROVENANCE_PACKAGE).store,
      recordOf(PROVENANCE_PACKAGE),
      k.holds(PROVENANCE_PACKAGE).ops,
      clock,
    ),
  );
  value(registerActReader(provenance, "run", () => true));
  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => k.holds(of).store,
    opsOf: (of) => k.holds(of).ops,
    recordOf,
    dimensionOf: dimension,
    workOf,
    provenance,
    entities,
    time,
    jurisdiction,
    clock,
  });
  const layer = { roles: [], own: [], detail: {} };
  value(
    registerLayer(norms, {
      ...layer,
      layer: packageName("substrate-law"),
      kinds: [kind("statute"), kind("ordinance"), kind("court")],
    }),
  );
  value(registerLayer(norms, { ...layer, layer: packageName("substrate-judgments"), kinds: [kind("agency")] }));
  value(startPolicies(k.holds(POLICIES_PACKAGE).ops, norms, jurisdiction, entities, k.authority.sees));
  value(openNorms(norms));
  const contracts = value(
    startContracts(
      k.holds(CONTRACTS_PACKAGE).store,
      k.holds(CONTRACTS_PACKAGE).ops,
      recordOf(CONTRACTS_PACKAGE, [CONTRACT_BUNDLE]),
      dimension(CONTRACTS_PACKAGE),
      entities,
      jurisdiction,
      clock,
    ),
  );
  const obligations = value(
    Duties.startObligations({
      ...meaning(Duties.OBLIGATIONS_PACKAGE),
      work: workOf(Duties.OBLIGATIONS_PACKAGE, Duties.OBLIGATIONS_WORK_KINDS),
      entities,
      time,
      calendar,
      money,
      organisations,
      norms,
      bindings,
      contracts,
      position,
    }),
  );
  value(Duties.registerHypothesisTest(obligations, () => false));

  // ---- the corpus ----

  /** What each address answers now, `null` for one that is gone; one that isn't here can't be reached. */
  const pages = new Map<string, Uint8Array | null>();
  const browser = new Proxy(
    {
      send: async ({ address }: { readonly address: string }) => {
        const body = pages.get(address);
        if (body === undefined) return { ok: false, code: "unreachable" };
        const headers = [{ name: "content-type", value: "text/plain" }];
        const status = body === null ? 404 : 200;
        return { ok: true, status, headers, body: new Response(body ?? "Not found.").body, at: at(clock.now()) };
      },
    },
    { get: (target, name) => Reflect.get(target, name) ?? unreachable },
  ) as never;
  const fetching = value(
    startFetch({
      ...bound(FETCH_PACKAGE),
      contribute,
      activeMember,
      memberContributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  value(registerMandateReader(fetching, "run", () => null));
  const looks = value(
    startLooks({
      ...bound(LOOKS_PACKAGE),
      record: recordOf(LOOKS_PACKAGE),
      provenance,
      joined: k.authority.sees,
      demandKnown,
      clock,
      randomness,
    }),
  );
  const signIns = value(
    startMemberSignIns({
      ...bound(MEMBER_SIGN_INS_PACKAGE),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      ...bound(ATTESTATIONS_PACKAGE),
      provenance,
      fetching,
      signIns,
      activeMember,
      signingKey: undefined,
      clock,
      randomness,
    }),
  );
  const capture = startCaptureFamily({
    holds: bound,
    recordOf,
    itemsOf,
    derivedOf: (of) => k.files("derived", of.name),
    captured: k.files("captured"),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: linksTo(ties),
    contribute,
    activeMember,
    joined,
    owners,
    everyProject: everyProject as never,
    fence: k.authority.fence as never,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      ...STANDING_ACTS_FAMILY_FORGETTERS,
      FOLLOW_READINGS_PACKAGE.name,
      WATCHES_PACKAGE.name,
    ],
    resting: [],
    clock,
    randomness,
  });
  const { capturing, gathering, reviewing, withholding } = capture;
  // No text is read here by its passages, so whether one lies inside its document can't be told; it is cited all the same.
  value(registerPassageReader(k.recordKernel, () => ({}) as never));
  value(registerNewerDocumentsReader(k.recordKernel, newerDocuments(reviewing)));
  value(registerWentReader(k.recordKernel, (ctx, letter, until) => passageToldOf(withholding, ctx, letter, until)));
  /** The documents that are letters the team sent. */
  const letters = new Set<string>();
  value(registerSentLetters(withholding, (document) => letters.has(document)));
  const { sealed } = value(
    startCredentials(
      k.holds(CREDENTIALS_PACKAGE).store,
      value(bindOpsPackage(createOps<string, string>(clock), CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(({ digest }) => ({
        result: "clean",
        digest,
        tool: "clamav",
        engine: "clamav",
        engineFamily: ["clamav"],
        engineVersion: "1.0",
        signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
        definitionsAt: null,
        scannedAt: at(clock.now()),
        latencyMs: 5,
        reference: null,
      })),
    }),
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const safety = value(
    startFileSafety({
      ...bound(FILE_SAFETY_PACKAGE),
      keeping: capture.keeping,
      capturing,
      withholding,
      raw: capture.rawFiles,
      derived: k.files("derived", FILE_SAFETY_PACKAGE.name),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(k.filesName, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(k.filesName, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as never,
      record: recordOf(FILE_SAFETY_PACKAGE),
      secrets: value(bindSecretsPackage(sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: itemsOf(FILE_SAFETY_PACKAGE, FILE_SAFETY_ITEMS),
      provenance,
      contribute,
      activeMember,
      figures: null,
      clock,
      randomness,
    }),
  );
  value(registerUseReader(k.recordKernel, useReader(safety)));
  const acquisition = startAcquisitionFamily({
    holds: bound,
    recordOf,
    workOf,
    itemsOf,
    capture,
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    view,
    contribute,
    position,
    clock,
    randomness,
  });
  const nothing = (): void => undefined;
  value(registerTextIndex(acquisition.text, { take: nothing, drop: nothing, current: nothing }));
  const standingActs = startStandingActsFamily({
    holds: bound,
    recordOf,
    workOf,
    itemsOf,
    capture,
    acquisition,
    fetching,
    safety,
    provenance,
    looks,
    contribute: (ctx) => {
      if (k.here.breaks) throw new Error("the program stopped");
      return contribute(ctx);
    },
    position,
    owners,
    custody,
    activeMember,
    demandKnown,
    zone,
    clock,
  });
  const { acts, operating } = standingActs;
  const readings = value(
    startFollowReadings({
      ...bound(FOLLOW_READINGS_PACKAGE),
      record: recordOf(FOLLOW_READINGS_PACKAGE),
      fetching,
      capturing,
      gathering,
      reviewing,
      withholding,
      safety,
      text: acquisition.text,
      acquiring: acquisition.acquiring,
      provenance,
      looks,
      acts,
      operating,
      entities,
      time,
      view,
      zone,
      contribute,
      position,
      activeProject,
      clock,
      randomness,
    }),
  );
  const following = value(
    startFollowing({
      ...bound(FOLLOWING_PACKAGE),
      readings,
      record: recordOf(FOLLOWING_PACKAGE, [FOLLOW_BUNDLE]),
      work: workOf(FOLLOWING_PACKAGE, [FOLLOW_WORK]),
      items: itemsOf(FOLLOWING_PACKAGE, FOLLOWING_ITEMS),
      fetching,
      capturing,
      acts,
      entities,
      time,
      norms,
      zone,
      contribute,
      position,
      owners,
      activeMember,
      demandKnown,
      clock,
      randomness,
    }),
  );
  const watches = value(
    startWatches({
      ...bound(WATCHES_PACKAGE),
      following,
      record: recordOf(WATCHES_PACKAGE),
      items: itemsOf(WATCHES_PACKAGE, WATCHES_ITEMS),
      capturing,
      reviewing,
      withholding,
      acts,
      operating,
      entities,
      time,
      calendar,
      obligations,
      view,
      zone,
      contribute,
      position,
      joined,
      owners,
      custody,
      hidden: k.authority.hidden,
      everyProject,
      whole: k.whole,
      activeMember,
      demandKnown,
      clock,
      randomness,
    }),
  );

  // ---- what stands above ----

  const plans = new Map<string, Plan>();
  const sees = (ctx: Parameters<PlanReader["seen"]>[0], projects: readonly Id<string>[] | null) =>
    projects === null || projects.some((project) => k.authority.sees(ctx, project));
  value(
    registerPlanReader(watches, {
      seen: (ctx, plan) => {
        const held = plans.get(plan);
        return held !== undefined && sees(ctx, held.project === null ? null : [held.project]);
      },
      mattersSeen: (ctx, plan) =>
        Object.entries(plans.get(plan)?.matters ?? {})
          .filter(([, seenBy]) => sees(ctx, seenBy))
          .map(([matter]) => matter as Id<string>),
      standing: (plan) => {
        const held = plans.get(plan);
        if (held === undefined) return null;
        const matters = Object.entries(held.matters).map(([matter, seenBy]) => ({
          matter: matter as Id<string>,
          seenBy,
        }));
        return { project: held.project, matters, closed: held.closed };
      },
      met: (plan) => plans.get(plan)?.met ?? null,
    }),
  );
  const questions = new Map<string, Question>();
  const own = async (question: string, change: (one: Question) => void) => {
    const one = questions.get(question) ?? assert.fail(`${question} is not kept`);
    if (one.refuses !== null) return { ok: false, code: one.refuses } as never;
    if (one.breaks === "before") throw new Error("the program stopped");
    await one.meanwhile?.();
    change(one);
    if (one.breaks === "after") throw new Error("the program stopped");
    return { ok: true, value: true } as const;
  };
  const keeper: StandingQuestions = {
    read: (ctx, question) => {
      const one = questions.get(question);
      return one === undefined || ctx.caller !== one.member || ctx.class !== "interface"
        ? null
        : { member: one.member as never, until: one.until, ended: one.ended };
    },
    keep: (_ctx, question, until) =>
      own(question, (one) => {
        one.until = until;
      }),
    stop: (_ctx, question) =>
      own(question, (one) => {
        one.ended = true;
      }),
  };
  value(registerStandingQuestions(watches, keeper));

  /** The team's questions, by their ids, as `slice/question-reading` answers them; all of them asked as the world began. */
  const asked = new Map<string, Asked>();
  const listedAs = (question: string, { words, state, about, documents = [] }: Asked): QuestionListed =>
    ({
      question,
      words,
      state,
      origin: { from: "member" },
      askedBy: "cy",
      at: at(clock.now()),
      limited: false,
      about: [...about.map((entity) => ({ entity })), ...documents.map((document) => ({ document }))],
      claim: null,
      published: false,
    }) as never;
  const about = (entity: string) => [...asked].filter(([, one]) => one.about.includes(entity));
  const reading = k.holds(QUESTION_READING_PACKAGE).ops;
  const page = <T>(items: readonly T[]) => ({ ok: true, value: { items, next: null } }) as never;
  value(
    provideOp(
      reading,
      questionsNaming,
      async (_, { about: of }) =>
        ({
          ok: true,
          value: of.map((one) => ({
            questions: "entity" in one ? about(one.entity).length : 0,
            more: false,
            newest: null,
          })),
        }) as never,
      null,
      null,
    ),
  );
  value(
    provideOp(
      reading,
      questionsListed,
      async (_, { states, about: of }) =>
        page(
          about(of !== null && "entity" in of ? of.entity : "")
            .filter(([, { state }]) => states === null || states.includes(state))
            .map(([question, one]) => listedAs(question, one)),
        ),
      null,
      null,
    ),
  );
  value(
    provideOp(
      reading,
      readQuestion,
      async (_, { question }) => {
        const one = asked.get(question);
        return (one ? { ok: true, value: listedAs(question, one) } : { ok: false, code: "question_unknown" }) as never;
      },
      null,
      null,
    ),
  );
  value(
    provideOp(
      reading,
      restingOn,
      async (_, { on }) =>
        page([...asked].filter(([, one]) => one.cites.includes(on)).map(([question]) => ({ question, live: true }))),
      null,
      null,
    ),
  );
  value(
    provideOp(
      reading,
      drawingsOf,
      async (ctx, { question }) =>
        page(
          (asked.get(question)?.draws ?? [])
            .filter((project) => k.authority.fence(ctx, project) === "open")
            .map((project) => ({ project, drawing: null })),
        ),
      null,
      null,
    ),
  );
  value(
    provideOp(
      k.holds(AUTHORITY_PACKAGE).ops,
      projectStanding,
      async (ctx, { project }) =>
        (k.authority.fence(ctx, project) === "open"
          ? { ok: true, value: { project, name: `The project ${project.slice(-1)}` } }
          : { ok: false, code: "project_absent" }) as never,
      null,
      null,
    ),
  );
  /** Which entities the text of each document names, as `slice/find` finds them, and the documents asked for, in the order
   *  asked. */
  const names = new Map<string, readonly { readonly entity: string; readonly name: string }[]>();
  const looked: string[] = [];
  value(
    registerSubjectsReader(watches, (_, documents) =>
      documents.map(({ document, was }) => {
        looked.push(document);
        const named = names.get(document) ?? [];
        const stands = JSON.stringify(named);
        return { document, stands, named: stands === was ? null : (named as never) };
      }),
    ),
  );

  /** The institutions that are governments. */
  const governments = new Set<string>();
  value(registerGovernmentReader(watches, async (_, institution) => governments.has(institution)));

  /** What an AI's look finds and does here, as a case has it: whether an AI is tested; the units of each document's text,
   *  a document without any having none read; whether a machine read them and whether the file hides them; the projects that say "no AI"; the changed questions, in order; and what the
   *  AI answers. Each asking is kept as it was sent. */
  type Asking = Parameters<LimitedLooker["look"]>[1];
  const ai = {
    tested: false,
    texts: new Map<string, readonly string[]>(),
    marks: { machineRead: false, hidden: false },
    isWhole: true,
    noAi: new Set<string>(),
    changed: [] as Id<string>[],
    askings: [] as Asking[],
    answers: async (_: Asking): ReturnType<LimitedLooker["look"]> =>
      ({ ok: false, code: "provider_down" }) as { readonly ok: false; readonly code: never },
  };
  const standsAs = (document: string) => {
    const units = ai.texts.get(document);
    return units === undefined ? null : sha256(JSON.stringify(units));
  };
  const mayRead = (projects: readonly string[]) => !projects.some((one) => ai.noAi.has(one));
  value(
    registerLimitedLooker(watches, {
      isTested: () => ai.tested,
      holder: (document) => holdingOf(captureHold(capturing), document).holder,
      mayRead: (projects) => (mayRead(projects) ? "yes" : "no"),
      stands: standsAs,
      text: (document) => {
        const stands = standsAs(document);
        const units = (ai.texts.get(document) ?? []).map(({ length }, unit) => ({
          unit,
          page: unit,
          characters: length,
        }));
        return stands === null ? null : { stands, units, isWhole: ai.isWhole };
      },
      open: () => [...asked].flatMap(([question, { state }]) => (state === "open" ? [question as Id<string>] : [])),
      asked: (question) => {
        const one = asked.get(question);
        const projects = (one?.draws ?? [])
          .filter((project) => k.authority.hidden(project)?.hidden === false)
          .map((project) => ({ project, forAi: mayRead([project]) }));
        return one?.state !== "open" || projects.length === 0 ? null : { question, words: one.words, projects };
      },
      changed: (after, limit) => {
        const questions = ai.changed.slice(after ?? 0, (after ?? 0) + limit);
        return { questions, next: (after ?? 0) + questions.length };
      },
      unit: (_, document, unit) => {
        const text = ai.texts.get(document)?.[unit];
        return text === undefined ? null : { place: { kind: "pdf-page", page: unit }, text, ...ai.marks };
      },
      look: async (_, asking) => {
        ai.askings.push(asking);
        return ai.answers(asking);
      },
    }),
  );

  /** What the packages here do over their tables once a team's copy is put back, each after those it is made from. */
  const rebuilds = (): readonly OwnerRebuild[] => [
    recordRebuild(k.scopes, everyProject, randomness),
    Time.timeRebuild(time),
    calendarRebuild(calendar),
    looksRebuild(looks),
    ...captureFamilyRebuilds(capture),
    ...acquisitionFamilyRebuilds(acquisition),
    ...standingActsFamilyRebuilds(standingActs),
    followingRebuild(following),
    followReadingsRebuild(readings),
    watchesRebuild(watches),
  ];
  const w = {
    ...k,
    watches,
    entities,
    capturing,
    withholding,
    letters,
    asked,
    names,
    looked,
    governments,
    ai,
    following,
    operating,
    acts,
    plans,
    questions,
    pages,
    rebuilds,
  };
  return w;
}
export type World = ReturnType<typeof world>;

/** Puts a body, an office or a place in the registry, and answers its id. */
export const entity = async (w: World, kind: string, label: string): Promise<string> =>
  (await w.done("ann", createEntity, { kind, label, aliases: [] })).entity;

/** Has a member capture an address that serves this text, and answers the document. */
export async function capture(w: World, address: string, text: string, who: Who = "ann"): Promise<Id<string>> {
  w.pages.set(address, bytesOf(text));
  const ended = await w.done(who, captureAddress, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
  });
  if (ended.outcome !== "captured" && ended.outcome !== "already_held")
    assert.fail(`not captured: ${JSON.stringify(ended)}`);
  await w.settle();
  return ended.document;
}

/** Has a member bring in a text that is limited to a project, and answers the document. */
export async function bringLimited(w: World, project: Id<string>, text: string, who: Who = "ann"): Promise<Id<string>> {
  const bytes = bytesOf(text);
  const { upload } = await w.done(who, beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name: "given.txt",
    mediaType: null,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: [project],
  });
  await w.done(who, putUploadPart, { upload, index: 0, bytes });
  const { document } = await w.done(who, finishUpload, { upload });
  await w.settle();
  return document;
}
