// Starting: what is registered with other packages, every op provided, and the handle made.
import { type RelationshipKindName, registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { INQUIRY_TYPES, registerQuestionWake } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import * as D from "./declare.ts";
import { drawingsRun } from "./drawings.ts";
import { questionsFound } from "./find.ts";
import { historyRun } from "./history.ts";
import { hunchesRun, hunchNeighbours } from "./hunches.ts";
import { lettersConsumer } from "./letters.ts";
import { namingRun, questionRun, questionsRun } from "./listed.ts";
import { restingRun } from "./resting.ts";
import { State } from "./state.ts";
import { strengthRun, whatIfRun } from "./strength.ts";
import { accept, refuse } from "./values.ts";

/** How many hunches one node may have before a walk is told their number instead. */
const HUB_BOUND = 1000;

export const startQuestionReading: typeof C.startQuestionReading = (start) => {
  const state = new State(start);
  const held: object = state;
  let kind: RelationshipKindName | null = null;
  const dimension = registerDimension(start.dimension, {
    recordTypes: INQUIRY_TYPES.map((one) => one.name),
    relationshipKinds: [{ name: "hunch", graded: false, hubBound: HUB_BOUND, class: "hunch" }],
    neighbours: hunchNeighbours(state, () => kind as RelationshipKindName),
    // A hunch is a member's leg, seen still by how what it names stood when that went (`targetsSeen`).
    // canon:tnxf4b — The removal of cited material is never silent
    removed: () => [],
    find: questionsFound(state),
  });
  if (!dimension.ok)
    return refuse("registration_refused", { package: "kernel/dimension", packageCode: dimension.code });
  const consumer = registerConsumer(start.scheduler, lettersConsumer(state));
  if (!consumer.ok) return refuse("registration_refused", { package: "kernel/scheduler", packageCode: consumer.code });
  registerQuestionWake(start.held, D.PACKAGE_NAME, async () => void (await arm(start.scheduler)));
  kind = dimension.value[0] ?? null;

  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const provided = [
    provide(D.hunchesToClear, D.PARSE.hunchesToClear, hunchesRun),
    provide(D.strengthOf, D.PARSE.strengthOf, strengthRun),
    provide(D.whatIf, D.PARSE.whatIf, whatIfRun),
    provide(D.drawingsOf, D.PARSE.drawingsOf, drawingsRun),
    provide(D.readQuestion, D.PARSE.readQuestion, questionRun),
    provide(D.questions, D.PARSE.questions, questionsRun),
    provide(D.questionsNaming, D.PARSE.questionsNaming, namingRun),
    provide(D.questionHistory, D.PARSE.questionHistory, historyRun),
    provide(D.restingOn, D.PARSE.restingOn, restingRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  // Drawn now where none is held, since a flag may be read within a transaction, where none can be.
  state.secret();
  return accept(held as C.QuestionReading);
};

export const registerSuggestedVersions: typeof C.registerSuggestedVersions = (reading, reader) => {
  const state = State.of(reading);
  if (state.suggested !== null) return refuse("suggested_versions_registered");
  state.suggested = reader;
  return accept(true);
};

export const registerAcceptedFindings: typeof C.registerAcceptedFindings = (reading, reader) => {
  const state = State.of(reading);
  if (state.accepted !== null) return refuse("accepted_findings_registered");
  state.accepted = reader;
  return accept(true);
};
