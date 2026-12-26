// The start: what is registered with the packages beneath, the handlers of the ops, and the slots others fill.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFileReferences } from "@civicsmith/kernel-record";
import { arm, type ConsumerSpec, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerLife } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { namedBy } from "./acts.ts";
import { startFromRun } from "./begin.ts";
import * as D from "./declare.ts";
import { actIn, registerEdges } from "./documents.ts";
import { expungeRun, wordsKeptRun } from "./expunge.ts";
import { flagsRun, lookedAtFlagRun } from "./flags.ts";
import { gapsConsumer } from "./gaps.ts";
import { producer } from "./items.ts";
import { closeRun, isOpen, lifeNow, projectLifeRun, reopenRun } from "./life.ts";
import { movesConsumer } from "./moves.ts";
import { objectiveHistoryRun, setConditionRun, stateObjectiveRun } from "./objective.ts";
import { readProjectRun } from "./page.ts";
import { gapsRun, instancesRun, progressRun } from "./progress.ts";
import { draftRun } from "./report.ts";
import { caseReadinessRun, projectStageRun } from "./stage.ts";
import { stakesConsumer } from "./stake.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { watchRun } from "./watching.ts";

type Answered<T, K extends string> = Outcome<T, K, OffendingItems>;
type Refusal = { readonly ok: false; readonly code: string };

export const startProjects: typeof C.startProjects = (start) => {
  const state = new State(start);
  const refused = (package_: string, { code }: Refusal) =>
    refuse("registration_refused", { package: package_, packageCode: code });

  const edges = registerEdges(start.record);
  if (!edges.ok) return refused("kernel/record", edges);
  // A file is given to a call that sees all it names. Its words are judged by this package's own reads alone.
  const files = registerFileReferences(start.record, D.WORK_TYPE.name, ({ path, text }) =>
    path.startsWith("acts/") ? namedBy(actIn(text).body).map((id) => ({ id })) : [],
  );
  if (!files.ok) return refused("kernel/record", files);
  const life = registerLife(start.stancesJoining, (project) => {
    const now = lifeNow(state, project);
    return now === null ? null : isOpen(state, project) ? "open" : "closed";
  });
  if (!life.ok) return refused("slice/project-stances", life);

  const consumers: readonly ConsumerSpec[] = [movesConsumer(state), gapsConsumer(state), stakesConsumer(state)];
  for (const consumer of consumers) {
    const registered = registerConsumer(start.scheduler, consumer);
    if (!registered.ok) return refused("kernel/scheduler", registered);
  }

  const items = registerItemProducer(start.items, producer(state));
  if (!items.ok) return refused("kernel/notice", items);

  /** Provides an op by its work, whose arguments a call of another package's brings unparsed. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    work: (state: State, ctx: CallContext, args: A) => Answered<T, K> | Promise<Answered<T, K>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, args) => {
        const asked = parse(args);
        if (!asked.ok) return asked as Outcome<never, K>;
        const answer = await work(state, ctx, asked.value);
        // An act leaves something for a consumer to read again.
        if (answer.ok && op.description.nature === "authored") await arm(start.scheduler);
        return answer;
      },
      null,
      null,
    );
  const provided = [
    provide(D.closeProject, D.PARSE.closeProject, closeRun),
    provide(D.reopenProject, D.PARSE.reopenProject, reopenRun),
    provide(D.projectLife, D.PARSE.projectLife, projectLifeRun),
    provide(D.projectStage, D.PARSE.projectStage, projectStageRun),
    provide(D.caseReadiness, D.PARSE.caseReadiness, caseReadinessRun),
    provide(D.stateObjective, D.PARSE.stateObjective, stateObjectiveRun),
    provide(D.setCondition, D.PARSE.setCondition, setConditionRun),
    provide(D.objectiveHistory, D.PARSE.objectiveHistory, objectiveHistoryRun),
    provide(D.progressOf, D.PARSE.progressOf, progressRun),
    provide(D.instancesOf, D.PARSE.instancesOf, instancesRun),
    provide(D.gapsOf, D.PARSE.gapsOf, gapsRun),
    provide(D.draftReport, D.PARSE.draftReport, draftRun),
    provide(D.watchWork, D.PARSE.watchWork, watchRun),
    provide(D.readProject, D.PARSE.readProject, readProjectRun),
    provide(D.flagsOn, D.PARSE.flagsOn, flagsRun),
    provide(D.lookedAtFlag, D.PARSE.lookedAtFlag, lookedAtFlagRun),
    provide(D.startFrom, D.PARSE.startFrom, startFromRun),
    provide(D.wordsKept, D.PARSE.wordsKept, wordsKeptRun),
    provide(D.expungeFromProject, D.PARSE.expungeFromProject, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return one;
  return accept(state as unknown as C.Projects);
};

export const registerEvaluations: typeof C.registerEvaluations = (projects, reader) => {
  const state = State.of(projects);
  if (state.evaluations !== null) return refuse("slot_filled");
  state.evaluations = reader;
  return accept(true);
};
export const registerNoneExists: typeof C.registerNoneExists = (projects, reader) => {
  const state = State.of(projects);
  if (state.noneExists !== null) return refuse("slot_filled");
  state.noneExists = reader;
  return accept(true);
};
