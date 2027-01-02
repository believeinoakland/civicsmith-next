// What `slice/assistant` is given beside its tools: the kinds of work it takes, the fields it drafts for, the acts it may
// offer a member, and what is read of a thing for it; and what the packages beneath are given of it, once it has started.
import type { Acquiring } from "@civicsmith/intake-acquisition";
import { registerTranscriber } from "@civicsmith/intake-acquisition";
import { type Capturing, documentFacts, holdersOf, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Fetching, registerMandateReader } from "@civicsmith/intake-fetch";
import { type Gathering, registerRunReader } from "@civicsmith/intake-gathering";
import { askForReading, cellsIn, contentOf, READING_WORK, type ReadingWork } from "@civicsmith/intake-interpretation";
import { heldDocument } from "@civicsmith/intake-review";
import { besideText, readText, unreadOf } from "@civicsmith/intake-text";
import { documentsGone, type WithholdingActs } from "@civicsmith/intake-withholding";
import type { KeepAwayReader, PositionReader } from "@civicsmith/kernel-authority";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import { setTeamDescription } from "@civicsmith/kernel-instance";
import { type CallContext, type Ops, registerAssistantGate, sightWithin } from "@civicsmith/kernel-ops";
import { type Provenance, registerActReader } from "@civicsmith/kernel-provenance";
import { heldAndVisible, originalsGone, type RecordHold, wholeRestriction } from "@civicsmith/kernel-record";
import type { Clock } from "@civicsmith/kernel-store";
import { registerRoute, registerRunReads, type WorkKernel } from "@civicsmith/kernel-work";
import { correspondence, createAction } from "@civicsmith/slice-action";
import { ACTION_WORK, askAboutAction, clocks, readAction } from "@civicsmith/slice-action-dates";
import { actionOf, type HeldActions } from "@civicsmith/slice-action-keeping";
import type { AccountExploring, SuggestionsReader as SwitchReader } from "@civicsmith/slice-ai-accounts";
import {
  type Assistant,
  type AssistantStart,
  assistantGate,
  assistantRoute,
  type ExploringAccount,
  measuredAtJudging,
  measuredFalseAlarms,
  replyRuns,
  runMandate,
  runMember,
  runReads,
  runSeen,
  runsUnderLens,
  standingReading,
  transcriber,
  translator,
} from "@civicsmith/slice-assistant";
import { askForPolicyReading, type Bias, POLICY_STATEMENTS_WORK, registerWorkProducts } from "@civicsmith/slice-bias";
import { askForDrafting, DRAFTING_WORK, startDraft, writeDraft } from "@civicsmith/slice-case-drafts";
import { askForVersions, citeLeg, VERSION_WORK } from "@civicsmith/slice-citing";
import { markCitable, readContent, recordObservation } from "@civicsmith/slice-content";
import { readCandidate } from "@civicsmith/slice-contradiction";
import {
  askForJudgments,
  askForRespects,
  type ContradictionActs,
  exploreRespect,
  JUDGMENT_WORK,
  MACHINE_INSTRUCTIONS,
  mayHandOver,
  pairsToJudge,
  RECOMMENDATION_WORK,
  registerMeasured,
} from "@civicsmith/slice-contradiction-acts";
import { askForTheories, assemblePacket, THEORIES_WORK } from "@civicsmith/slice-counsel-packets";
import {
  askForComparison,
  COMPARISON_WORK,
  type Determinations,
  determinationLine,
  determinationSight,
  readDetermination,
} from "@civicsmith/slice-determinations";
import { askForResponses, RESPONSE_WORK } from "@civicsmith/slice-docket-inbox";
import { writeTemplate } from "@civicsmith/slice-filing-templates";
import {
  actionOfFiling,
  askForFilings,
  FILINGS_WORK,
  type Filings,
  holdNotice,
  prepareText,
  readOutgoing,
  reviseText,
} from "@civicsmith/slice-filings";
import { search } from "@civicsmith/slice-find";
import { askForFollow, FOLLOW_WORK, followSubject } from "@civicsmith/slice-following";
import { GUIDE_WORK_KINDS, procedureGuides } from "@civicsmith/slice-guides";
import { type Inquiries, openQuestion, projectsDrawing, setWait } from "@civicsmith/slice-inquiry";
import { type Looks, registerAuthority } from "@civicsmith/slice-looks";
import { askForMissing, readNormAnswers } from "@civicsmith/slice-norm-answers";
import { plantRequest } from "@civicsmith/slice-operations";
import {
  askForOptions,
  legalBeside,
  PLAN_WORK,
  type PlanReplies,
  planTimeline,
  registerReplyRuns,
} from "@civicsmith/slice-plan-replies";
import {
  openPlan,
  type PlanAt,
  type Plans,
  planAt,
  planReader,
  plans as plansHeld,
  readActionPlan,
  saveReport,
} from "@civicsmith/slice-plans";
import { keepReport } from "@civicsmith/slice-project-journal";
import { drawOn } from "@civicsmith/slice-project-stances";
import { readProject } from "@civicsmith/slice-projects";
import { type HeldQuestions, heldQuestion } from "@civicsmith/slice-question-keeping";
import { readQuestion, restingOn, strengthOf } from "@civicsmith/slice-question-reading";
import { askForRegisters, REGISTER_WORK } from "@civicsmith/slice-register-imports";
import { type Renditions, registerTranslator } from "@civicsmith/slice-renditions";
import type { DraftField, WorkTaken } from "@civicsmith/slice-run-kinds";
import { registerStandingReader, type Standing } from "@civicsmith/slice-standing";
import { askForSteps, planStep, STEP_WORK, setStepWait } from "@civicsmith/slice-steps";
import { askForStanding, draftSweep, STANDING_WORK } from "@civicsmith/slice-sweeps";
import {
  askForHypotheses,
  HYPOTHESIS_WORK,
  holdHypothesis,
  registerFalseAlarms,
  type Understanding,
  writeNote,
} from "@civicsmith/slice-understanding";
import { flagSecondLook } from "@civicsmith/slice-watches";
import { readCalculation, readWorkbook, trialEvaluation } from "@civicsmith/substrate-analysis";
import { ANALYSIS_WORK_KINDS, askForAnalysis, type SuggestionsReader } from "@civicsmith/substrate-analysis-proposals";
import { countedThrough, type Datasets, readTable } from "@civicsmith/substrate-datasets";
import { readEntity, subjectsNamed } from "@civicsmith/substrate-entities";
import { readProvision } from "@civicsmith/substrate-law";
import { MONEY_WORK_KINDS, readFact } from "@civicsmith/substrate-money";
import { bindsAt, NORMS_WORK_KIND, readNorm } from "@civicsmith/substrate-norm-binding";
import { normsIn } from "@civicsmith/substrate-norms";
import { OBLIGATIONS_WORK_KINDS, occurrencesOf, readObligation } from "@civicsmith/substrate-obligations";
import { OFFICE_ACTS_WORK_KIND, readOfficeActs } from "@civicsmith/substrate-office-acts";
import { holderAt, ORGANISATIONS_WORK_KINDS } from "@civicsmith/substrate-organisations";
import { THEME_PLACEMENT_WORK } from "@civicsmith/substrate-ties";
import { readEvent, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import { counting, type IdStands, type Known, type Way } from "./named.ts";
import { ofJudging, ofRegisters } from "./tools.ts";

/** A kind of work, whatever it asks and proposes, with the part of the assistant that it is. */
const work = (part: WorkTaken["part"], ...kinds: readonly unknown[]): readonly WorkTaken[] =>
  kinds.map((kind) => ({ kind: kind as WorkTaken["kind"], part, told: null, only: null }));
/** One that sees the two sides alone, by the one op that shows them, told in the words its judge was measured by. */
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
const judging = (kind: unknown, told: WorkTaken["told"], sees: unknown): WorkTaken => ({
  kind: kind as WorkTaken["kind"],
  part: "check",
  told,
  only: [sees as NonNullable<WorkTaken["only"]>[number]],
});
/** One that may use these ops alone, and what receives it: what it is to go by is held, and never fetched for it. */
const within = (part: WorkTaken["part"], kind: unknown, ...ops: readonly unknown[]): WorkTaken => ({
  ...{ kind: kind as WorkTaken["kind"], part, told: null, only: ops as unknown as WorkTaken["only"] },
});
const [RECIPE_WORK, TABLE_WORK, LINT_WORK] = ANALYSIS_WORK_KINDS;
// The third kind, which asks whether two records are of one person, is taken from nobody.
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
const [PERSON_WORK, LINE_WORK] = ORGANISATIONS_WORK_KINDS;
/** The kinds of work it takes. Each is the part that is asked for the like of it: what is read out of a document is
 *  extracting; what looks for more is investigating; what a member asks for in their own words, as a follow or a guide
 *  for reading, is asked; the rest is checking and planning, a guide for a procedure among it, whose routes rest on
 *  law. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const WORK_TAKEN: readonly WorkTaken[] = [
  ...work("extract", READING_WORK, ...MONEY_WORK_KINDS, NORMS_WORK_KIND, TIME_WORK_KIND),
  // The policy comes whole with the request, and its sentences are told to the whole team. So its run looks nowhere: a
  // sentence of a limited document could else come as one of the policy's.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  within("extract", POLICY_STATEMENTS_WORK),
  ...work("extract", ...OBLIGATIONS_WORK_KINDS, PERSON_WORK, LINE_WORK, THEME_PLACEMENT_WORK, RESPONSE_WORK),
  ...work("investigate", VERSION_WORK, HYPOTHESIS_WORK),
  ...work("ask", FOLLOW_WORK, STANDING_WORK, ...ofRegisters(REGISTER_WORK), GUIDE_WORK_KINDS[0]),
  ...work("check", GUIDE_WORK_KINDS[1], STEP_WORK, COMPARISON_WORK, ACTION_WORK, FILINGS_WORK, THEORIES_WORK),
  ...work("case_account", DRAFTING_WORK),
  // Options come from the plan's matters, what the active profiles set beside a legal one, and the plans the team had
  // before. What reads a plan is told to this work alone, in the place of what only another kind of checking needs.
  // canon:t5hfra — Suggested options come from reasoning over the matter, the profile's routes and the team's earlier plans; there is no fixed catalog
  within(
    ...([
      "check",
      PLAN_WORK,
      readActionPlan,
      plansHeld,
      planTimeline,
      legalBeside,
      search,
      readText,
      readContent,
    ] as const),
    ...[heldDocument, subjectsNamed, readEntity, holderAt, readEvent, readQuestion, restingOn, strengthOf, readProject],
    ...[readDetermination, readNormAnswers, readNorm, normsIn, bindsAt, readProvision, readObligation, occurrencesOf],
    ...[readAction, correspondence, clocks, readOutgoing, procedureGuides],
  ),
  // What a document says of an office's acts: it reads the document and the acts that were named, and searches nothing.
  // canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
  within(
    ...(["extract", OFFICE_ACTS_WORK_KIND, readText, besideText, unreadOf, heldDocument] as const),
    ...[readEntity, readEvent, readObligation, readOfficeActs],
  ),
  // In analysis what is suggested comes from what a member brought or chose: from what the request and what the run is
  // over name, and what those name. So none of it searches, lists what is held, or looks beyond the record.
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  // canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
  within(
    ...(["investigate", RECIPE_WORK, readText, readContent, heldDocument, readEntity, readQuestion] as const),
    ...[readTable, readFact, readCalculation, trialEvaluation],
  ),
  within(
    ...(["extract", TABLE_WORK, readText, besideText, cellsIn, contentOf, unreadOf, heldDocument] as const),
    readTable,
  ),
  within("check", LINT_WORK, readWorkbook, readCalculation, readText, cellsIn, heldDocument),
  ...ofJudging(
    judging(JUDGMENT_WORK, MACHINE_INSTRUCTIONS.judgment, pairsToJudge),
    judging(RECOMMENDATION_WORK, MACHINE_INSTRUCTIONS.recommendation, readCandidate),
  ),
];

/** The fields a draft may be made for, each an argument of the act that keeps its words. A field that states a member's
 *  reason for an act is none of them, as a lead's words are, nor one that holds such a field within, as each statement
 *  of a bias set has its justification; nor is one that says what the member did or how they know something, or what
 *  the team has at stake, which it alone knows. What an option states may hold why nobody is addressed yet, a reason,
 *  so options are proposed and none is drafted. */
// canon:hvxmph — Assembling what a member already wrote is allowed; generating new words for a justification is forbidden
// canon:7rprh4 — "Help me write this" never adds a fact, is never offered in a reason or on a refused or irreversible act
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const DRAFTED: readonly DraftField[] = (
  [
    [setTeamDescription, "description"],
    [recordObservation, "words"],
    [plantRequest, "fields"],
    [draftSweep, "fields"],
    [openQuestion, "question"],
    [exploreRespect, "words"],
    [planStep, "work"],
    [holdHypothesis, "statement"],
    [writeNote, "text"],
    [keepReport, "text"],
    [createAction, "asks"],
    [prepareText, "states"],
    [reviseText, "states"],
    [writeTemplate, "words"],
    [writeTemplate, "notes"],
    [holdNotice, "words"],
    [saveReport, "says"],
    [assemblePacket, "brief"],
    [writeDraft, "parts", "case_account"],
  ] as readonly (readonly [op: unknown, field: string, part?: DraftField["part"]])[]
).map(([op, field, part = "draft"]) => ({ op: op as DraftField["op"], field, part }));

/** The acts an answer may offer its member to do next. Each can be undone, and none of them removes, publishes, sends or
 *  concludes anything, or changes who sees what. None has a page captured, or watched as one is, for a public archive may
 *  save it then, which can't be taken back: an address to capture is suggested in the answer itself. A follow has its
 *  source read from then on, until it is ended, and nothing saved elsewhere. Of what an outcome misses a question may be
 *  asked. None begins a determination, or lays, leaves out or says anything before a
 *  norm's question. */
// canon:zjwnw1 — A request to the assistant is to find, to create or to act, each with its own ceremony
export const OFFERED = [
  ...[followSubject, flagSecondLook],
  ...[
    markCitable,
    openQuestion,
    citeLeg,
    askForMissing,
    setWait,
    planStep,
    setStepWait,
    drawOn,
    holdHypothesis,
    writeNote,
  ],
  ...[startDraft, createAction, openPlan],
  ...[askForReading, askForPolicyReading, askForVersions, askForHypotheses, askForSteps, askForComparison],
  ...[askForJudgments, askForRespects, askForDrafting, askForResponses, askAboutAction, askForFilings, askForTheories],
  ...[askForOptions, askForFollow, askForStanding, askForAnalysis, ...ofRegisters(askForRegisters)],
] as unknown as AssistantStart["offers"];

type Read = {
  readonly record: RecordHold;
  readonly whole: () => CallContext;
  readonly position: PositionReader;
  readonly capturing: Capturing;
  readonly datasets: Datasets;
  readonly withholding: WithholdingActs;
  readonly plans: Plans;
  readonly actions: HeldActions;
  readonly filings: Filings;
  readonly determinations: Determinations;
  readonly clock: Clock;
};

/** What a request concerns, as the root can tell it: a plan, an action, a text prepared for one, a
 *  determination, or a document. A plan is limited as whatever it is about is. A question and a project the assistant asks of themselves. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export function requestConcerns(read: Read): AssistantStart["concerns"] {
  const { position, capturing, plans, actions, filings, determinations, record } = read;
  type Told = NonNullable<ReturnType<AssistantStart["concerns"]>>;
  const ofProject = (project: Id<string> | null, limitedTo: readonly Id<string>[] = []): Told => ({
    project: project as Told["project"],
    limitedTo,
  });
  return (ctx, thing) => {
    const plan = planAt(plans, ctx, thing);
    if (plan.ok) {
      const matters = planReader(plans).standing(plan.value.plan)?.matters ?? [];
      return ofProject(plan.value.project, [...new Set(matters.flatMap(({ seenBy }) => seenBy ?? []))]);
    }
    const action = actionOf(actions, ctx, actionOfFiling(filings, thing) ?? thing);
    if (action.ok) return ofProject(action.value.project);
    const determination = determinationSight(determinations, ctx, thing);
    if (determination !== null) return ofProject(determination.gate.project);
    if (!heldAndVisible(record, ctx, thing).ok) return null;
    // A document limited to some projects can be read by a run over one of them alone.
    const [document] = documentFacts(capturing, [thing]);
    const limitedTo = document?.limitedTo ?? [];
    const isIn = (project: Id<string>) => ["joined", "owner"].includes(position(ctx, project) ?? "");
    return ofProject(limitedTo.find(isIn) ?? null, limitedTo);
  };
}

const HOUR = 60 * 60_000;
/** The ids of what names no project where it is told of, though it is of one's work: a plan, an action, a text of
 *  one, and a determination. */
const OF_A_PROJECT = /^(?:PLAN|ACTN|OUTG|DETR)-/u;
/** What tells of an id for what an answer's words are of, by the ways that count (`counting`). */
export function knownIds(read: Read): Known {
  const { record, whole, capturing, datasets, withholding, plans, actions, filings, determinations, clock } = read;
  const isHeld = (id: Id<string>): boolean => heldAndVisible(record, whole(), id).ok;
  /** By what was read in a file that gave way nobody sees anything, and a way doesn't say in which file it was read, so
   *  a document of which one did is never taken for open. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  const stands = (id: Id<string>): IdStands => {
    if (!parseId(INFORMATION_ID, id).ok) return isHeld(id) ? "open" : "held";
    const [facts = null] = documentFacts(capturing, [id]);
    if (facts === null) return "gone";
    return facts.limitedTo === null && originalsGone(record, id).length === 0 ? "open" : "held";
  };
  const alone = (ids: readonly Id<string>[]): Way => ({ project: null, ids });
  return {
    behindKey: (digest) =>
      countedThrough(datasets, digest).flatMap((part) =>
        counting(
          part.map(({ project, ids, stated }) => ({
            project,
            // Of what tells one thing, any one is enough.
            ids: [...ids, ...stated.flatMap((told) => counting(told.map(alone), stands).flatMap((one) => one.ids))],
          })),
          stands,
        ),
      ),
    holding: (file) =>
      counting(
        holdersOf(capturing, file).map(({ document }) => alone([document])),
        stands,
      ).flatMap(({ ids }) => ids),
    isHeld,
    workOf: (id) => {
      if (!OF_A_PROJECT.test(id)) return null;
      const plan = planReader(plans).standing(id);
      if (plan !== null) return plan.project;
      const action = actionOf(actions, whole(), actionOfFiling(filings, id) ?? id);
      if (action.ok) return action.value.project;
      return determinationLine(determinations, id).find(({ determination }) => determination === id)?.project ?? null;
    },
    goneLately: () => {
      const since = clock.now() - HOUR;
      const late = new Set<string>();
      for (let page = documentsGone(withholding, null, 200); page.gone.length > 0; ) {
        for (const { document, at } of page.gone) if (Date.parse(at) >= since) late.add(document);
        if (page.next === null) break;
        page = documentsGone(withholding, page.next, 200);
      }
      return late;
    },
    limitAsGone: (id) => wholeRestriction(record, id),
  };
}

/** The accounts that may explore a question: the team's any, a project's one that the project draws on, and a member's own
 *  only what that member asked. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export function explorersOf(given: {
  readonly exploring: () => readonly AccountExploring[];
  readonly held: HeldQuestions;
  readonly inquiries: Inquiries;
  readonly whole: () => CallContext;
}): AssistantStart["explorers"] {
  return (question) => {
    const accounts = given.exploring();
    if (accounts.length === 0) return [];
    const found = heldQuestion(given.held, given.whole(), question);
    if (!found.ok) return [];
    const asker = found.value.askedBy;
    const drawing = new Set<string>(projectsDrawing(given.inquiries, question).map(({ project }) => project));
    return accounts.flatMap(({ account, owner, setBy }): readonly ExploringAccount[] => {
      if (owner.kind === "member")
        return asker === owner.member ? [{ account, for: { member: owner.member }, project: null, asker }] : [];
      const project = owner.kind === "project" ? owner.project : null;
      return project === null || drawing.has(project)
        ? [{ account, for: { team: true, switchedOnBy: setBy }, project, asker }]
        : [];
    });
  };
}

/** Whether the assistant may suggest something in analysis to a member, for a request or for none: what nobody asked for
 *  goes by their switch; what they asked for themselves passes it, and is then theirs alone while it is off. Who asked is
 *  known of a request whose words were removed too. Of one of which it isn't, as it was removed before that was kept, what
 *  came goes by each member's switch, as it did then: only a member whose own was on could start the assistant on it. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export const suggestionsIn =
  (isOn: SwitchReader, askedBy: (request: string) => Parameters<SwitchReader>[0] | null): SuggestionsReader =>
  (member, request) => {
    if (request === null) return isOn(member);
    const asker = askedBy(request);
    return asker === member || (isOn(member) && (asker === null || isOn(asker)));
  };

/** Whether a request may be handed over now, to a run that sees one project alone or none, and nothing that is limited
 *  to a project whose material is kept from AI too: something is suggested in analysis only for a member whose own
 *  suggestions are on or who asked for it themselves, which no call of the run's could tell, and from what they chose,
 *  which must be there for the run (`stands`); so must a document and the acts of an office that it is read for (`said`); what is to be judged must be there for it, and a document to be read, with the question it is read for;
 *  and a plan must not be closed, and the member one who may act on it, or all proposed for it would be refused.
 *  Every other package's request concerns the very thing its work is of, which the assistant judges itself. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const handOverJudge =
  (
    acts: ContradictionActs,
    record: RecordHold,
    kept: KeepAwayReader,
    suggestions: SuggestionsReader,
    stands: (ctx: CallContext, project: Id<string> | null, ask: unknown) => Promise<boolean>,
    planned: (ctx: CallContext, plan: string) => PlanAt | null,
    said: (ctx: CallContext, project: Id<string> | null, ask: unknown) => Promise<boolean>,
  ): AssistantStart["mayHandOver"] =>
  async (ctx, { id, kind, ask }, project) => {
    if (kind === PLAN_WORK.name) {
      const plan = planned(ctx, (ask as { readonly plan: string }).plan);
      return plan !== null && plan.state !== "closed" && plan.acts.may;
    }
    // Where it can't be read what is kept, the assistant refuses the request itself.
    const keptAway = kept()?.projects ?? [];
    const under = (sight: object) => ({ ...ctx, sight: { ...sight, keptAway } }) as unknown as CallContext;
    if (ANALYSIS_WORK_KINDS.some(({ name }) => name === kind))
      return suggestions(ctx.caller, id) && stands(under(ctx.sight), project, ask);
    if (kind === OFFICE_ACTS_WORK_KIND.name) return said(under(ctx.sight), project, ask);
    if (kind === JUDGMENT_WORK.name || kind === RECOMMENDATION_WORK.name)
      return mayHandOver(acts, under(ctx.sight), project, ask as unknown as Parameters<typeof mayHandOver>[3]);
    if (kind !== READING_WORK.name) return true;
    const { document, for: purpose } = ask as unknown as ReadingWork;
    // Put for the run, which has the project whether or not the call sees it; one that the call only reads is so still.
    const projects = project === null ? [] : [project];
    const alone = under({ ...sightWithin(ctx.sight, projects), projects });
    return [document, purpose?.question ?? null].every(
      (one) => one === null || heldAndVisible(record, alone, one as Id<string>).ok,
    );
  };

type Beneath = {
  readonly ops: Ops<string, string>;
  readonly work: WorkKernel;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly fetching: Fetching;
  readonly gathering: Gathering;
  readonly acquiring: Acquiring;
  readonly renditions: Renditions;
  readonly bias: Bias;
  readonly contradictionActs: ContradictionActs;
  readonly understanding: Understanding;
  readonly standing: Standing;
  readonly planReplies: PlanReplies;
};
/** A plan as the call sees it, `null` for none. */
export const plannedOf =
  (plans: Plans) =>
  (ctx: CallContext, plan: string): PlanAt | null => {
    const at = planAt(plans, ctx, plan);
    return at.ok ? at.value : null;
  };
/** Each slot it fills, as registrations the root makes one after another. What it removed under a hold is registered
 *  with every other package's (`holdFeeds`). */
export const assistantReaders = (assistant: Assistant, given: Beneath) =>
  [
    // canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
    () => registerAssistantGate(given.ops, assistantGate(assistant)),
    () => registerRoute(given.work, assistantRoute(assistant)),
    // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
    () => registerRunReads(given.work, runReads(assistant)),
    () => registerStandingReader(given.standing, standingReading(assistant)),
    () => registerReplyRuns(given.planReplies, replyRuns(assistant)),
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    () => registerAuthority(given.looks, "run", runSeen(assistant)),
    () => registerActReader(given.provenance, "run", runSeen(assistant)),
    () => registerRunReader(given.gathering, runMember(assistant)),
    // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
    () => registerMandateReader(given.fetching, "run", runMandate(assistant)),
    // canon:mfjdra — An AI run records the lens it was formed under
    () => registerWorkProducts(given.bias, "ai_run", runsUnderLens(assistant)),
    // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
    () => registerMeasured(given.contradictionActs, measuredAtJudging(assistant)),
    () => registerFalseAlarms(given.understanding, measuredFalseAlarms(assistant)),
    () => registerTranslator(given.renditions, translator(assistant)),
    () => registerTranscriber(given.acquiring, transcriber(assistant)),
  ] as const;
