// The start: what is registered with the packages beneath, the handlers of the ops, and the slots others fill.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFileReferences } from "@civicsmith/kernel-record";
import { registerLife } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { namedBy } from "./acts.ts";
import * as D from "./declare.ts";
import { actIn, registerEdges } from "./documents.ts";
import { closeRun, isOpen, lifeNow, projectLifeRun, reopenRun } from "./life.ts";
import { objectiveHistoryRun, setConditionRun, stateObjectiveRun } from "./objective.ts";
import { caseReadinessRun, projectStageRun } from "./stage.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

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
        return asked.ok ? await work(state, ctx, asked.value) : (asked as Outcome<never, K>);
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
