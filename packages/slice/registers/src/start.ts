// Starting: what is registered with other packages, the ops provided, and the handle made.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerRegisterUse } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { betweenRun } from "./between.ts";
import { rowsConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { citeDifferenceRun, citeRun, matchRun } from "./evidence.ts";
import { forgetter } from "./forgetting.ts";
import { useOf } from "./held.ts";
import { readRun } from "./reading.ts";
import { removeRun } from "./removing.ts";
import { searchRun } from "./search.ts";
import { filesRun, settleRun } from "./settling.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startRegisters: typeof C.startRegisters = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/withholding", () => registerDocumentForgetter(start.withholding, D.PACKAGE_NAME, forgetter(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, rowsConsumer(state))],
    ["slice/register-list", () => registerRegisterUse(start.list, useOf(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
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
    provide(D.filesOfRegister, PARSE.filesOfRegister, filesRun),
    provide(D.settleFile, PARSE.settleFile, settleRun),
    provide(D.searchRegisters, PARSE.searchRegisters, searchRun),
    provide(D.readRow, PARSE.readRow, readRun),
    provide(D.rowsBetween, PARSE.rowsBetween, betweenRun),
    provide(D.citeRow, PARSE.citeRow, citeRun),
    provide(D.citeDifference, PARSE.citeDifference, citeDifferenceRun),
    provide(D.matchRow, PARSE.matchRow, matchRun),
    provide(D.removeRow, PARSE.removeRow, removeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Registers);
};
