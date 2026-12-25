// Starting: what this package registers with those below it, every op provided, and its handle made; and the slot the
// assistant fills.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { askHold } from "@civicsmith/kernel-store";
import { registerObservationForgetter } from "@civicsmith/slice-content";
import type {
  RegistrationRefused,
  Standing,
  StandingReader,
  StandingReaderRegistered,
  StandingStart,
} from "../contract.ts";
import * as acts from "./acts.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { forgetterOf } from "./forget.ts";
import { producersOf } from "./items.ts";
import { PACKAGE_NAME } from "./names.ts";
import { standingNews } from "./news.ts";
import { accept, refuse } from "./outcome.ts";
import { ownQuestion } from "./question.ts";
import { settleNews } from "./reading.ts";
import { StandingState } from "./state.ts";
import { plain } from "./values.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startStanding(start: StandingStart): Outcome<Standing, RegistrationRefused | ProvisionCode, Detail> {
  const state = new StandingState(start);
  const registered = register(state);
  if (registered !== null) return refuse("registration_refused", registered);
  const refused = provide(state);
  const handle: object = state;
  return refused === null ? accept(handle as Standing) : refuse(refused);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: StandingState): Detail | null {
  const { withholding, contents, items, scheduler } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    ["slice-content", () => registerObservationForgetter(contents, PACKAGE_NAME, forgetterOf(state))],
    ...consumersOf(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
    ...producersOf(state).map((one) => ["kernel-notice", () => registerItemProducer(items, one)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

// ---- the slot ----

// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export function registerStandingReader(
  standing: Standing,
  reader: StandingReader,
): Outcome<true, StandingReaderRegistered> {
  const state = StandingState.of(standing);
  if (state.reader !== null) return refuse("standing_reader_registered");
  state.reader = reader;
  reader.ended(async (question, news, came) => settleNews(state, question, news, came));
  return accept(true);
}

// ---- the ops ----

/** What an act finds against it in the question as it stands, or `null`. */
type Check<C extends string> = (ctx: CallContext, question: string) => Promise<C | null>;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: StandingState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  /** Provides an op of a member's own signed-in session. What its check finds is also what is published of it before it
   *  is asked. */
  // canon:yzad1w — The member stops it at any time
  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  const own = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C | "not_a_session", N>,
    check: Check<NoInfer<C>> | null,
    run: (ctx: CallContext, args: A) => Outcome<T, NoInfer<C>> | Promise<Outcome<T, NoInfer<C>>>,
  ): void => {
    const isOwn = (ctx: CallContext): boolean => ctx.session !== null && !ctx.away;
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) =>
        (isOwn(ctx) ? await run(ctx, args) : refuse("not_a_session")) as Outcome<T, C | "not_a_session">,
      null,
      check === null
        ? null
        : async (ctx, question) => {
            const code = isOwn(ctx) ? await check(ctx, question) : "not_a_session";
            return code === null ? [] : [{ code }];
          },
    );
    if (!provided.ok) refusals.push(provided.code);
  };
  const runs: Check<"standing_unknown" | "standing_ended"> = async (ctx, question) => {
    const found = acts.running(state, ctx, question);
    return found.ok ? null : found.code;
  };

  own(D.askStanding, null, async (ctx, args) => told(await acts.askStanding(state, ctx, args)));
  own(D.changeStanding, runs, async (ctx, args) => told(await acts.changeStanding(state, ctx, args)));
  own(D.readStanding, runs, async (ctx, args) => told(await acts.readStanding(state, ctx, args)));
  own(
    D.stopStanding,
    async (ctx, question) => (ownQuestion(state, ctx, question) === null ? "standing_unknown" : null),
    async (ctx, args) => told(await acts.stopStanding(state, ctx, args)),
  );
  own(
    D.clearStanding,
    async (ctx, question) => {
      const found = acts.clearRefused(state, ctx, question);
      return found.ok ? askHold(state.given.store, acts.holdOver(found.value), acts.heldBy) : found.code;
    },
    (ctx, args) => acts.clearStanding(state, ctx, args),
  );
  own(D.standingQuestions, null, (ctx, args) => told(acts.standingQuestions(state, ctx, args)));
  own(D.standingNews, null, (ctx, args) => told(standingNews(state, ctx, args)));
  return refusals[0] ?? null;
}

/** An answer as the JSON an op gives. */
const told = <T, C extends string>(answer: Outcome<T, C>): Outcome<T & JsonValue, C> =>
  answer.ok ? accept(plain(answer.value)) : answer;
