// Starting: the slot of `slice/action` filled, the consumer and the producers of items registered, every op provided, and
// the handle made.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerLawCites } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { beforeStartingRun } from "./before.ts";
import { datesConsumer } from "./consumer.ts";
import * as dates from "./dates.ts";
import * as D from "./declare.ts";
import { expungeRun, forgetActionWords } from "./expunging.ts";
import { deadlinesFileRun } from "./file.ts";
import { producers } from "./items.ts";
import { recordReceivedRun, recordSentRun } from "./letters.ts";
import * as page from "./page.ts";
import * as proposals from "./proposals.ts";
import { takeLeftWords } from "./resting.ts";
import { State } from "./state.ts";
import { CLOCK } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const startActionDates: typeof C.startActionDates = (start) => {
  const state = new State(start);
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  const cites = registerLawCites(start.actions, (action, law) =>
    state
      .rows(sql`SELECT clock FROM ${CLOCK} WHERE action = ${action} AND law = ${law} ORDER BY write_order`)
      .map((row) => String(row.clock) as Id<string>),
  );
  if (!cites.ok) return refuse("registration_refused", { package: "slice/action", packageCode: cites.code });

  const consumer = registerConsumer(start.scheduler, datesConsumer(state));
  if (!consumer.ok) return refuse("registration_refused", { package: "kernel/scheduler", packageCode: consumer.code });
  const forgets = registerWordsForgetter(start.work, forgetActionWords(state));
  if (!forgets.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: forgets.code });
  const takes = registerLeftWords(start.work, takeLeftWords(state));
  if (!takes.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: takes.code });
  for (const producer of producers(state)) {
    const raised = registerItemProducer(start.items, producer);
    if (!raised.ok) return refuse("registration_refused", { package: "kernel/notice", packageCode: raised.code });
  }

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
  const { PARSE } = D;
  const provided = [
    provide(D.stateClock, PARSE.stateClock, dates.stateClockRun),
    provide(D.settleClock, PARSE.settleClock, dates.settleClockRun),
    provide(D.clocks, PARSE.clocks, dates.clocksRun),
    provide(D.clocksProposed, PARSE.clocksProposed, dates.clocksProposedRun),
    provide(D.remindMe, PARSE.remindMe, dates.remindMeRun),
    provide(D.deadlinesFile, PARSE.deadlinesFile, deadlinesFileRun),
    provide(D.recordSent, PARSE.recordSent, recordSentRun),
    provide(D.recordReceived, PARSE.recordReceived, recordReceivedRun),
    provide(D.readAction, PARSE.readAction, page.readActionRun),
    provide(D.actions, PARSE.actions, page.actionsRun),
    provide(D.actionsAtAGlance, PARSE.actionsAtAGlance, page.actionsAtAGlanceRun),
    provide(D.actionHistory, PARSE.actionHistory, page.actionHistoryRun),
    provide(D.beforeStarting, PARSE.beforeStarting, beforeStartingRun),
    provide(D.askAboutAction, PARSE.askAboutAction, proposals.askAboutRun),
    provide(D.proposeForAction, PARSE.proposeForAction, proposals.proposeRun),
    provide(D.openActionProposals, PARSE.openActionProposals, proposals.openRun),
    provide(D.acceptForAction, PARSE.acceptForAction, proposals.acceptRun),
    provide(D.setActionProposalAside, PARSE.setActionProposalAside, proposals.setAsideRun),
    provide(D.expungeFromAction, PARSE.expungeFromAction, expungeRun),
  ];
  for (const one of provided) {
    if (one.ok) continue;
    if (one.code === "standing_check_mismatch") throw new TypeError("action-dates: no op here has a standing check");
    return refuse(one.code);
  }
  return accept(state as unknown as C.ActionDates);
};
