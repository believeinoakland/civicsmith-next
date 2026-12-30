// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { type RecordHold, registerCheck, registerEdgeKind, registerFocusReader } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { registerBreachEffects } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { BREACH_EFFECTS_TYPES, onlyByItsActs } from "./bundles.ts";
import * as curing from "./curing.ts";
import * as recording from "./recording.ts";
import { idOf, State } from "./state.ts";
import { ACT } from "./tables.ts";
import { effectsOf } from "./told.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** Registers all that the record is told. The project of a record is that of any act on it. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
function toldToRecord(state: State, record: RecordHold): readonly (() => Registered)[] {
  const focus = (bundle: string) => {
    const row = state.row(sql`SELECT project FROM ${ACT} WHERE on_bundle = ${bundle} ORDER BY n LIMIT 1`);
    return row === null ? refuse("focus_unknown") : accept([idOf(row.project)]);
  };
  return [
    ...BREACH_EFFECTS_TYPES.map(
      ({ name }) =>
        () =>
          registerFocusReader(record, name, focus),
    ),
    () => registerCheck(record, onlyByItsActs(state)),
    // canon:8cyw13 — The vocabulary of edge kinds is closed
    () =>
      registerEdgeKind(record, "cures", "the act this records put right the breach that the determination named finds"),
  ];
}

export const startBreachEffects: typeof C.startBreachEffects = (start) => {
  const state = new State(start);
  const handle: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ...toldToRecord(state, start.record).map((register) => ["kernel/record", register] as const),
    ["slice/determinations", () => registerBreachEffects(start.determinations, effectsOf(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  const provided: readonly ReturnType<typeof provideOp>[] = [
    provide(state, recording.recordConsequence, recording.PARSE.record, recording.runRecord),
    provide(state, recording.reviseConsequence, recording.PARSE.revise, recording.runRevise),
    provide(state, recording.stateAddressed, recording.PARSE.state, recording.runState),
    provide(state, recording.consequencesOf, recording.PARSE.read, recording.runRead),
    provide(state, curing.linkCure, curing.PARSE.link, curing.runLink),
    provide(state, curing.endCure, curing.PARSE.end, curing.runEnd),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(handle as C.BreachEffects);
};

/** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
export const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
  state: State,
  op: Op<A, T, K, N>,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
) =>
  provideOp(
    state.given.ops,
    op,
    async (ctx, given) => {
      const args = parse(given);
      return args.ok ? run(state.during(ctx), ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
    },
    null,
    null,
  );
