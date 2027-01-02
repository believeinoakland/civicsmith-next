// Starting: what is registered with the record, every op provided, and the handle made; the slot, filled after it; and
// what packages ask through the handle at once.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { declareMechanicalOperation, registerCheck, registerFocusReader } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { focusReader, onlyFromActs, SUCCESS_TYPE_NAME, WORDED } from "./bundles.ts";
import * as D from "./declare.ts";
import { expungedUnderHold, expungeRun } from "./expunging.ts";
import { carryRun, publishedIn, waitingRun, withdrawRun } from "./outcomes.ts";
import { publishedRun } from "./rules-published.ts";
import { State } from "./state.ts";
import { documentHeld, listRun, readRun, recordRun, successHeld, successRead } from "./successes.ts";
import { accept } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startSuccessRecords: typeof C.startSuccessRecords = (start) => {
  const state = new State(start);
  const held: object = state;
  const refused = (packageCode: string) =>
    ({ ok: false, code: "registration_refused", package: "kernel/record", packageCode }) as const;
  const cut = declareMechanicalOperation(start.record, "success_words_cut", WORDED);
  if (!cut.ok) return refused(cut.code);
  const registrations: readonly (() => Registered)[] = [
    () =>
      registerCheck(start.record, {
        name: "success_from_its_acts",
        invariant: 18,
        appliesTo: [{ type: SUCCESS_TYPE_NAME, version: 1 }],
        scopes: ["meaning"],
        readsAcross: [],
        codes: ["not_from_its_acts"],
        judge: onlyFromActs(state, (success) => {
          const one = successHeld(state, success);
          return one === null ? null : documentHeld(state, one).said;
        }),
      }),
    () =>
      registerFocusReader(
        start.record,
        SUCCESS_TYPE_NAME,
        focusReader((success) => successHeld(state, success)?.project ?? null),
      ),
  ];
  for (const register of registrations) {
    const done = register();
    if (!done.ok) return refused(done.code);
  }
  state.secret();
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
    provide(D.recordSuccess, PARSE.recordSuccess, recordRun),
    provide(D.successRecords, PARSE.successRecords, listRun),
    provide(D.readSuccess, PARSE.readSuccess, readRun),
    provide(D.carryOutcome, PARSE.carryOutcome, carryRun),
    provide(D.withdrawCarried, PARSE.withdrawCarried, withdrawRun),
    provide(D.outcomesCarried, PARSE.outcomesCarried, waitingRun),
    provide(D.rulesPublished, PARSE.rulesPublished, publishedRun),
    provide(D.expungeFromSuccessRecords, PARSE.expungeFromSuccessRecords, (of, ctx, args) =>
      expungeRun(of, ctx, args as Parameters<typeof expungeRun>[2], cut.value),
    ),
  ];
  for (const one of provided) if (!one.ok) return { ok: false, code: one.code };
  return accept(held as C.Successes);
};

export const registerOwnActs: typeof C.registerOwnActs = (successes, reader) => {
  const state = State.of(successes);
  if (state.ownActs !== null) return { ok: false, code: "slot_filled" };
  state.ownActs = reader;
  return accept(true);
};

export const successOf: typeof C.successOf = (successes, ctx, id) => successRead(State.of(successes), ctx, id);

export const outcomesPublished: typeof C.outcomesPublished = (successes, project, carried, as) =>
  publishedIn(State.of(successes), project, carried, as);

export const successesExpungedUnderHold: typeof C.successesExpungedUnderHold = (successes, after, limit) =>
  expungedUnderHold(State.of(successes), after, limit);
