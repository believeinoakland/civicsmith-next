// Starting: what is registered with the record, every op provided, and the two holds made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import {
  type EdgeKind,
  registerCheck,
  registerEdgeKind,
  registerFocusReader,
  registerRowKind,
} from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { claimCheck } from "./bundle.ts";
import * as D from "./declare.ts";
import { placeHeld } from "./held.ts";
import { kindNow as kindOf } from "./kinds.ts";
import { correspondenceRun, projectOf, responsesOfRun } from "./letters.ts";
import { EDGES, State, sightInto, Writing } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startActionKeeping: typeof C.startActionKeeping = (start) => {
  const state = new State(start);
  const { record } = start;
  const kinds = new Map<string, EdgeKind>();
  for (const [name, meaning] of Object.entries(EDGES)) {
    const kind = registerEdgeKind(record, name, meaning);
    if (!kind.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: kind.code });
    kinds.set(name, kind.value);
  }
  state.edges = Object.freeze(Object.fromEntries(kinds)) as State["edges"];
  const registrations = [
    // An entry is seen as its action is.
    () =>
      registerRowKind(record, D.ENTRY_ID, (id, ctx) => {
        const at = placeHeld(state, id);
        return at !== null && sightInto(state, ctx, at.project) !== null;
      }),
    () => registerCheck(record, claimCheck(state)),
    // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
    () =>
      registerFocusReader(record, D.TYPE_NAME, (action) => {
        const of = projectOf(state, action);
        return of === null ? refuse("focus_unknown") : accept(of.project === null ? [] : [of.project]);
      }),
  ];
  for (const register of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: done.code });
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
    provide(D.correspondence, PARSE.correspondence, correspondenceRun),
    provide(D.responsesOf, PARSE.responsesOf, responsesOfRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept({
    held: state as unknown as C.HeldActions,
    writing: new Writing(state) as unknown as C.HeldActionsWriter,
  });
};

export const kindNow: typeof C.kindNow = (held, kind) => kindOf(State.of(held), kind);
