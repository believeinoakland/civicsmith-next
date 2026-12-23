// Starting find: what it registers with the packages below, every op provided, its handle made, and what other packages
// then declare to it.
import { registerTextIndex } from "@civicsmith/intake-acquisition";
import { registerDocumentForgetter } from "@civicsmith/intake-capture";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
import type {
  Finding,
  FindStart,
  FocusReader,
  FocusReaderRegistered,
  LaneNameTaken,
  MarksReader,
  MarksReaderRegistered,
  RegistrationRefused,
  TeamFieldMalformed,
  TeamText,
  TeamTextTaken,
  TeamTypeReserved,
} from "../contract.ts";
import { browsed } from "./browse.ts";
import { checked, remake } from "./checking.ts";
import { consumers } from "./consuming.ts";
import * as D from "./declare.ts";
import { foundIn, withRows } from "./find-in.ts";
import { forgetFound } from "./forget.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { DOCUMENT_TYPE } from "./reading.ts";
import { answered, counted, valuesCounted } from "./search.ts";
import { hold, mine, readOne, release } from "./selections.ts";
import { FindState, fill } from "./state.ts";
import { textIndex } from "./text-index.ts";
import { answering, badField, isReservedType, judgeLanes, shownWords, wordsOfAll } from "./vocabulary.ts";

type Detail = { readonly package?: string; readonly packageCode?: string; readonly name?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startFind(
  start: FindStart,
): Outcome<Finding, RegistrationRefused | LaneNameTaken | ProvisionCode, Detail> {
  const state = new FindState(start);
  const handle: object = state;
  const finding = handle as Finding;
  const lanes = judgeLanes(state);
  if (!lanes.ok) return lanes;
  // Drawn here, since no look writes.
  state.drawSecret();
  const registered = register(state, finding);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  return provided === null ? accept(finding) : refuse(provided);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: FindState, finding: Finding): Detail | null {
  const { acquiring, capturing, scheduler } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    ["intake-acquisition", () => registerTextIndex(acquiring, textIndex(state))],
    [
      "intake-capture",
      () =>
        registerDocumentForgetter(capturing, PACKAGE_NAME, (tx, document, ground, by) =>
          forgetFound(finding, tx, document, ground, by),
        ),
    ],
    ...consumers(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

type Ran<T, C extends string> = Outcome<T, C> | Promise<Outcome<T, C>>;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: FindState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    run: (ctx: CallContext, args: A) => Ran<T, NoInfer<C>>,
  ): void => {
    const provided = provideOp(state.given.ops, given, async (ctx, args) => run(ctx, args), null, null);
    if (!provided.ok) refusals.push(provided.code);
  };
  /** Provides an op of a member's own signed-in session. */
  const own = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C | "not_a_session", N>,
    run: (ctx: CallContext, args: A) => Ran<T, NoInfer<C>>,
  ): void =>
    op(given, (ctx, args) => (ctx.session === null || ctx.away ? refuse("not_a_session") : run(ctx, args)) as never);

  op(D.vocabulary, () => {
    state.isServing = true;
    return accept(shownWords(wordsOfAll(state)) as never);
  });
  op(D.search, (ctx, args) => answered(state, ctx, args));
  op(D.countMatches, (ctx, args) => counted(state, ctx, args));
  op(D.countValues, (ctx, args) => valuesCounted(state, ctx, args));
  op(D.browse, (ctx, args) => browsed(state, ctx, args));
  op(D.findInThis, async (ctx, args) => {
    const found = foundIn(state, ctx, args);
    return found.ok ? accept(await withRows(state, ctx, found.value)) : found;
  });
  own(D.holdSelection, (ctx, args) => hold(state, ctx, args));
  own(D.readSelection, (ctx, args) => readOne(state, ctx, args));
  own(D.mySelections, (ctx) => mine(state, ctx));
  own(D.releaseSelection, (ctx, args) => release(state, ctx, args));
  op(D.checkIndex, (ctx, args) => checked(state, ctx, args));
  op(D.remakeIndex, (ctx) => remake(state, ctx));
  return refusals[0] ?? null;
}

// ---- the slots ----

export const registerFocus = (finding: Finding, reader: FocusReader): Outcome<true, FocusReaderRegistered> =>
  fill(finding, "focus", reader, "focus_reader_registered");

export const registerMarks = (finding: Finding, reader: MarksReader): Outcome<true, MarksReaderRegistered> =>
  fill(finding, "marks", reader, "marks_reader_registered");

// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export function registerTeamText(
  finding: Finding,
  text: TeamText,
): Outcome<true, TeamTextTaken | TeamTypeReserved | TeamFieldMalformed, { readonly field?: string }> {
  const state = FindState.of(finding);
  if (state.isServing) throw new TypeError("find: a team's text is declared at startup, before the first search");
  const { type, fields } = text;
  const reserved = isReservedType(state, type);
  if (reserved !== null) return refuse(reserved);
  const isAnswered = answering(state).some(({ recordTypes }) => recordTypes.includes(type));
  if (state.texts.has(type) || isAnswered || type === DOCUMENT_TYPE) return refuse("team_text_taken");
  const field = badField(fields);
  if (field !== null) return refuse("team_field_malformed", { field });
  state.texts.set(type, text);
  return accept(true);
}
