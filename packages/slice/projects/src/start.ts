// Starting projects: what it registers with the record, its producer of items, its consumers, every op provided, and its
// handle made; and the slots the packages above fill.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type Op, provideOp, type StandingCheck } from "@civicsmith/kernel-ops";
import { declareMechanicalOperation, registerEdgeKind, registerFileReferences } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import * as A from "./accounts.ts";
import { barsRun, declareRun } from "./bar.ts";
import { consumers } from "./consumers.ts";
import * as D from "./declare.ts";
import { EDGE_MEANING } from "./edges.ts";
import { expungeRun, wordsRun } from "./expunge.ts";
import { TYPES } from "./ids.ts";
import { producer } from "./items.ts";
import { leavesRun } from "./leaving.ts";
import * as L from "./life.ts";
import * as M from "./milestones.ts";
import * as O from "./objective.ts";
import { accept, refuse } from "./outcome.ts";
import { keepRun, ownRun } from "./own-words.ts";
import * as P from "./page.ts";
import * as R from "./reads.ts";
import { draftRun } from "./report-draft.ts";
import type { RunOf } from "./runs.ts";
import * as S from "./selection.ts";
import { PARSE, type Parser } from "./shapes.ts";
import { actsAs, joinedAs, ownsAs } from "./sight.ts";
import { readinessRun, stageRun } from "./stage.ts";
import * as Q from "./standing.ts";
import { startRun } from "./start-from.ts";
import { type Edges, ProjectsState } from "./state.ts";

/** The front matter field that says how often words of a bundle's acts were removed. */
const WORDS_GONE = "words_gone";

/** Registers with the record each kind of edge, that the files of these bundles are given to nobody but by this
 *  package's own reads, and the one write that no member makes. */
function registerWithRecord(state: ProjectsState): { readonly code: string } | null {
  const { record } = state.given;
  const kinds: Record<string, unknown> = {};
  for (const [name, meaning] of Object.entries(EDGE_MEANING)) {
    const kind = registerEdgeKind(record, name, meaning);
    if (!kind.ok) return kind;
    kinds[name] = kind.value;
  }
  for (const { name } of Object.values(TYPES)) {
    const files = registerFileReferences(record, name, () => null);
    if (!files.ok) return files;
  }
  const forgetting = declareMechanicalOperation(record, "forget_words", [WORDS_GONE]);
  if (!forgetting.ok) return forgetting;
  state.registered(kinds as Edges, forgetting.value);
  return null;
}

type Gate = typeof actsAs | typeof joinedAs | typeof ownsAs;
/** What stands in the way of an act for a caller, by their part in the project alone. */
// canon:9vkpjy — Every act on a project checks the actor's own position
const standing =
  (state: ProjectsState, gate: Gate): StandingCheck<string> =>
  async (ctx, project) => {
    const may = gate(state, ctx, project);
    return may.ok ? [] : [{ code: may.code }];
  };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startProjects: typeof C.startProjects = (start) => {
  const state = new ProjectsState(start);
  const refusedBy = (name: string, refused: { readonly code: string }) =>
    refuse("registration_refused", { package: name, packageCode: refused.code });
  const unregistered = registerWithRecord(state);
  if (unregistered !== null) return refusedBy("kernel/record", unregistered);
  for (const spec of consumers(state)) {
    const registered = registerConsumer(start.scheduler, spec);
    if (!registered.ok) return refusedBy("kernel/scheduler", registered);
  }
  const told = registerItemProducer(start.items, producer(state));
  if (!told.ok) return refusedBy("kernel/notice", told);

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: Parser<A>,
    run: RunOf<Op<A, T, Codes, N>>,
    gate: Gate | null = null,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx: CallContext, given: unknown) => {
        const args = parse(given);
        // A parser's one refusal is among every op's codes.
        return args.ok
          ? (run as (...given: unknown[]) => Promise<Outcome<T, Codes, { readonly items?: readonly Id<string>[] }>>)(
              state,
              ctx,
              args.value,
            )
          : (args as unknown as Outcome<T, Codes>);
      },
      null,
      gate === null ? null : (standing(state, gate) as StandingCheck<Codes>),
    );
  const provisions = [
    provide(D.closeProject, PARSE.closeProject, L.closeRun, ownsAs),
    provide(D.reopenProject, PARSE.reopenProject, L.reopenRun, ownsAs),
    provide(D.projectLife, PARSE.projectLife, L.lifeRun),
    provide(D.projectStage, PARSE.projectStage, stageRun),
    provide(D.caseReadiness, PARSE.caseReadiness, readinessRun),
    provide(D.stateObjective, PARSE.stateObjective, O.stateRun, actsAs),
    provide(D.setCondition, PARSE.setCondition, O.conditionRun, actsAs),
    provide(D.objectiveHistory, PARSE.objectiveHistory, O.historyRun),
    provide(D.progressOf, PARSE.progressOf, O.progressRun),
    provide(D.instancesOf, PARSE.instancesOf, O.instancesRun),
    provide(D.gapsOf, PARSE.gapsOf, O.gapsRun),
    provide(D.declareBar, PARSE.declareBar, declareRun, ownsAs),
    provide(D.projectBar, PARSE.projectBar, barsRun),
    provide(D.drawOn, PARSE.drawOn, Q.drawRun, actsAs),
    provide(D.setStance, PARSE.setStance, Q.setRun, actsAs),
    provide(D.standOn, PARSE.standOn, Q.standRun, actsAs),
    provide(D.conclude, PARSE.conclude, Q.concludeRun, actsAs),
    provide(D.withdrawConclusion, PARSE.withdrawConclusion, Q.withdrawRun, actsAs),
    provide(D.lookedAgain, PARSE.lookedAgain, Q.lookedRun, actsAs),
    provide(D.applyInProject, PARSE.applyInProject, Q.applyRun, actsAs),
    provide(D.stances, PARSE.stances, R.stancesRun),
    provide(D.readStance, PARSE.readStance, R.readRun),
    provide(D.whereEvidenceStands, PARSE.whereEvidenceStands, R.evidenceRun),
    provide(D.flagsOn, PARSE.flagsOn, P.flagsRun),
    provide(D.lookedAtFlag, PARSE.lookedAtFlag, P.lookedAtRun, actsAs),
    provide(D.changeSelection, PARSE.changeSelection, S.changeRun, actsAs),
    provide(D.undoSelection, PARSE.undoSelection, S.undoRun, actsAs),
    provide(D.selection, PARSE.selection, S.selectionRun),
    provide(D.selectionHistory, PARSE.selectionHistory, S.changesRun),
    provide(D.projectSkeleton, PARSE.projectSkeleton, S.skeletonRun),
    provide(D.setMilestone, PARSE.setMilestone, M.setRun, actsAs),
    provide(D.takeOffMilestone, PARSE.takeOffMilestone, M.takeOffRun, actsAs),
    provide(D.remindMeOfMilestone, PARSE.remindMeOfMilestone, M.remindRun, joinedAs),
    provide(D.milestones, PARSE.milestones, M.milestonesRun),
    provide(D.draftReport, PARSE.draftReport, draftRun),
    provide(D.keepReport, PARSE.keepReport, A.reportRun, actsAs),
    provide(D.reports, PARSE.reports, A.reportsRun),
    provide(D.keepInterview, PARSE.keepInterview, A.interviewRun, actsAs),
    provide(D.shareNote, PARSE.shareNote, A.shareRun, actsAs),
    provide(D.recordClaim, PARSE.recordClaim, A.claimRun, actsAs),
    provide(D.tieToClaim, PARSE.tieToClaim, A.tieRun, actsAs),
    provide(D.withdrawAccount, PARSE.withdrawAccount, A.withdrawRun, joinedAs),
    provide(D.accounts, PARSE.accounts, A.accountsRun),
    provide(D.keepOwnWords, PARSE.keepOwnWords, keepRun, actsAs),
    provide(D.ownWords, PARSE.ownWords, ownRun),
    provide(D.watchWork, PARSE.watchWork, P.watchRun, actsAs),
    provide(D.readProject, PARSE.readProject, P.readRun),
    provide(D.startFrom, PARSE.startFrom, startRun, ownsAs),
    provide(D.ifTheyLeave, PARSE.ifTheyLeave, leavesRun),
    provide(D.projectWordsKept, PARSE.projectWordsKept, wordsRun),
    provide(D.expungeFromProject, PARSE.expungeFromProject, expungeRun, actsAs),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  const held: object = state;
  return accept(held as C.Projects);
};

/** Fills one of the slots, once. */
function fill<K extends "checker" | "evaluations" | "noneExists" | "opened" | "confidential">(
  projects: C.Projects,
  slot: K,
  filler: NonNullable<ProjectsState[K]>,
): Outcome<true, C.SlotFilled> {
  const state = ProjectsState.of(projects);
  if (state[slot] !== null) return refuse("slot_filled");
  (state as { -readonly [Slot in K]: ProjectsState[Slot] })[slot] = filler as ProjectsState[K];
  return accept(true);
}
export const registerOwnWordsChecker: typeof C.registerOwnWordsChecker = (projects, checker) =>
  fill(projects, "checker", checker);
export const registerEvaluations: typeof C.registerEvaluations = (projects, reader) =>
  fill(projects, "evaluations", reader);
export const registerNoneExists: typeof C.registerNoneExists = (projects, reader) =>
  fill(projects, "noneExists", reader);
export const registerOpened: typeof C.registerOpened = (projects, reader) => fill(projects, "opened", reader);
export const registerConfidential: typeof C.registerConfidential = (projects, reader) =>
  fill(projects, "confidential", reader);
