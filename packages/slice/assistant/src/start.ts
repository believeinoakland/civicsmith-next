// Starting: what the composition root gives is judged, what each part of this package registers and provides is taken in,
// and the handle is made. A part adds itself to `PARTS` and nothing here changes.
import { type ItemProducerSpec, registerItemProducer } from "@civicsmith/kernel-notice";
import { describeOp, type OpDescription } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { ALONE } from "./alone.ts";
import { ASKING, ATTENDING } from "./asked.ts";
import type { Provides } from "./provides.ts";
import { State } from "./state.ts";
import { TELLING } from "./told.ts";
import { accept, refuse } from "./values.ts";

/** What one part of this package brings at the start. */
type Part = {
  readonly ops: readonly Provides[];
  readonly consumers: readonly ((state: State) => ConsumerSpec)[];
  readonly producer?: (state: State) => ItemProducerSpec;
};
const PARTS: readonly Part[] = [ASKING, ATTENDING, TELLING, ALONE];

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
  for (const { ops, consumers, producer } of PARTS) {
    if (producer !== undefined) {
      const registered = registerItemProducer(start.items, producer(state));
      if (!registered.ok) return refuse("registration_refused", { of: "kernel/notice", packageCode: registered.code });
    }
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
