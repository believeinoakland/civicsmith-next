// Starting: what is registered with other packages, every op provided, and the handle made.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFocusReader, registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { registerDaysMissing } from "@civicsmith/slice-action-dates";
import { registerWorkReader } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { changeRun, openRun } from "./changing.ts";
import { closeRun } from "./closing.ts";
import { plansConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunge.ts";
import { historyRun } from "./history.ts";
import { producer } from "./items.ts";
import { commentRun, notesRun, prepareRun, reportRun, reviewRun, takeUpRun } from "./keeping.ts";
import { asideRun, judgeRun, layRun } from "./laying.ts";
import { daysMissing, remindRun } from "./option-dates.ts";
import { decideRun, writeRun } from "./options.ts";
import { plansRun, readRun, whereRun } from "./reading.ts";
import { rowsOf, rowsOfMatter } from "./rows.ts";
import { doorOf } from "./sight.ts";
import { beforeRun, startRun } from "./starting.ts";
import { State } from "./state.ts";
import { PLAN_TYPES } from "./surface.ts";
import { MATTER } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** Whether the call sees a matter, taken off since or not: with its plan and what it is about. */
const seesMatter = (state: State, ctx: CallContext, id: string): boolean => {
  const door = doorOf(state, ctx, rowsOfMatter(state, id)?.plan);
  const matter = door?.rows.matter(id) ?? null;
  return door !== null && matter !== null && door.eyes.seesMatter(matter);
};

export const startPlans: typeof C.startPlans = (start) => {
  const state = new State(start);
  const { record } = start;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/record", () => registerRowKind(record, D.MATTER_ID, (id, ctx) => seesMatter(state, ctx, id))],
    ...PLAN_TYPES.map(
      ({ name }) =>
        [
          "kernel/record",
          () =>
            registerFocusReader(record, name, (bundle) => {
              const rows = rowsOf(state, bundle);
              if (rows === null) return refuse("focus_unknown");
              return accept<readonly Id<string>[]>(rows.project === null ? [] : [rows.project]);
            }),
        ] as const,
    ),
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, plansConsumer(state))],
    ["slice/action-dates", () => registerDaysMissing(start.dates, (action) => daysMissing(state, action))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  // A matter names its question by no edge; one taken off, or determined since, still names it.
  registerWorkReader(
    start.inquiries,
    D.PACKAGE_NAME,
    (question) => state.rows(sql`SELECT 1 FROM ${MATTER} WHERE question = ${question} LIMIT 1`).length > 0,
  );
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: D.Parser<A>,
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
    provide(D.openPlan, D.PARSE.openPlan, openRun),
    provide(D.changePlan, D.PARSE.changePlan, changeRun),
    provide(D.writeOption, D.PARSE.writeOption, writeRun),
    provide(D.decideOptions, D.PARSE.decideOptions, decideRun),
    provide(D.remindMeOfOption, D.PARSE.remindMeOfOption, remindRun),
    provide(D.beforeStartingOption, D.PARSE.beforeStartingOption, beforeRun),
    provide(D.startOption, D.PARSE.startOption, startRun),
    provide(D.layOutScenario, D.PARSE.layOutScenario, layRun),
    provide(D.setScenarioAside, D.PARSE.setScenarioAside, asideRun),
    provide(D.judgeCheckpoint, D.PARSE.judgeCheckpoint, judgeRun),
    provide(D.closePlan, D.PARSE.closePlan, closeRun),
    provide(D.prepareOption, D.PARSE.prepareOption, prepareRun),
    provide(D.takeUpItem, D.PARSE.takeUpItem, takeUpRun),
    provide(D.recordReview, D.PARSE.recordReview, reviewRun),
    provide(D.commentOnPlan, D.PARSE.commentOnPlan, commentRun),
    provide(D.saveReport, D.PARSE.saveReport, reportRun),
    provide(D.planNotes, D.PARSE.planNotes, notesRun),
    provide(D.readActionPlan, D.PARSE.readActionPlan, readRun),
    provide(D.plans, D.PARSE.plans, plansRun),
    provide(D.whereItStands, D.PARSE.whereItStands, whereRun),
    provide(D.planHistory, D.PARSE.planHistory, historyRun),
    provide(D.expungeFromPlan, D.PARSE.expungeFromPlan, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(state.handle);
};
