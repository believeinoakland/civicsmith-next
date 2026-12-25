// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type Nature, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { lockMyPartRun, partsAskedRun } from "./choosing.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { makingConsumer } from "./making.ts";
import { openMyPartRun } from "./opening.ts";
import { sourcePartStandingRun } from "./put-back.ts";
import type { RunOf } from "./runs.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startSourceParts: typeof C.startSourceParts = (start) => {
  const state = new State(start);
  const held: object = state;
  const told = registerItemProducer(start.items, producer(state));
  if (!told.ok) return refuse("parts_registration_refused", { package: "kernel/notice", packageCode: told.code });
  const made = registerConsumer(start.scheduler, makingConsumer(state));
  if (!made.ok) return refuse("parts_registration_refused", { package: "kernel/scheduler", packageCode: made.code });

  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: RunOf<Op<A, T, K, N>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K>);
      },
      null,
      null,
    );
  const provided = [
    provide(D.partsAsked, D.PARSE.partsAsked, partsAskedRun),
    provide(D.lockMyPart, D.PARSE.lockMyPart, lockMyPartRun),
    provide(D.sourcePartStanding, D.PARSE.sourcePartStanding, sourcePartStandingRun),
    provide(D.openMyPart, D.PARSE.openMyPart, openMyPartRun),
  ];
  // The ops have no target, so no check of standing can be wanting.
  for (const one of provided) if (!one.ok) return refuse(one.code as "op_not_owned");
  return accept(held as C.SourceParts);
};
