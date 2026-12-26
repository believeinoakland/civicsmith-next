// Starting: what the composition root gives is judged, what each part of this package registers and provides is taken in,
// and the handle is made. A part adds itself to `PARTS` and nothing here changes.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  describeOp,
  type Nature,
  type OffendingItems,
  type Op,
  type OpDescription,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import type { Parser } from "./declare.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Provided = ReturnType<typeof provideOp>;
/** An op, its arguments read by its own parser, so that a package's call is held to what a request is. */
export const provides =
  <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: Parser<A>,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
  (state: State, ops: PackageOps): Provided & { readonly op: string } => ({
    op: describeOp(op).name,
    ...provideOp(
      ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    ),
  });

/** What one part of this package brings at the start. */
type Part = {
  readonly ops: readonly ReturnType<typeof provides>[];
  readonly consumers: readonly ((state: State) => ConsumerSpec)[];
};
const PARTS: readonly Part[] = [];

/** Why an op cannot be what it is given as, by a code of this package's own, for whoever composes the program. */
function misgiven(start: C.AssistantStart): { readonly of: string; readonly packageCode: string } | null {
  const beyondUndoing = ({ weight }: OpDescription) =>
    weight !== null && (weight.neverUndone || weight.rung === "attested" || weight.rung === "irreversible");
  const names = new Set<string>();
  for (const { op } of start.tools) {
    const { name, classes } = describeOp(op);
    if (!classes.includes("assistant")) return { of: name, packageCode: "assistant_not_admitted" };
    if (names.has(name)) return { of: name, packageCode: "tool_given_twice" };
    names.add(name);
  }
  // canon:7rprh4 — "Help me write this" never adds a fact, is never offered in a reason or on a refused or irreversible act
  for (const op of [...start.drafts.map((field) => field.op), ...start.offers]) {
    const described = describeOp(op as Parameters<typeof describeOp>[0]);
    if (beyondUndoing(described)) return { of: described.name, packageCode: "beyond_undoing" };
  }
  return null;
}

export const startAssistant: typeof C.startAssistant = (start) => {
  const wrong = misgiven(start);
  if (wrong !== null) return refuse("registration_refused", wrong);
  const state = new State(start);
  for (const { ops, consumers } of PARTS) {
    for (const consumer of consumers) {
      const registered = registerConsumer(start.scheduler, consumer(state));
      if (!registered.ok)
        return refuse("registration_refused", { of: "kernel/scheduler", packageCode: registered.code });
    }
    for (const provide of ops) {
      const provided = provide(state, start.ops);
      if (!provided.ok) return refuse(provided.code, { of: provided.op });
    }
  }
  // Drawn here, since what is worked out from it is asked in open transactions too.
  state.secret();
  const handle: object = state;
  return accept(handle as C.Assistant);
};
