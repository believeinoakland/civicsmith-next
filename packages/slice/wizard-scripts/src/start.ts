// Starting: every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallContext,
  type LookNature,
  type OffendingItems,
  type Op,
  provideOp,
} from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type Act, copyAct, foresee, recordAct, retireAct, reviseAct, runAct, useAct } from "./acts.ts";
import * as D from "./declare.ts";
import { historyRun, inUseRun, listRun, readRun, versionsRun } from "./reads.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startWizardScripts: typeof C.startWizardScripts = (start) => {
  const state = new State(start);
  const handle: object = state;
  const { PARSE } = D;
  /** Reads an op's arguments by its own parser, so that a package's call is held to what a request is. */
  const reading =
    <A, T, K extends string>(
      parse: (input: unknown) => Outcome<A, string>,
      run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<T, K, OffendingItems>>,
    ) =>
    async (ctx: CallContext, given: A): Promise<Outcome<T, K, OffendingItems>> => {
      const args = parse(given);
      return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
    };
  const look = <A, T extends JsonValue, K extends string>(
    op: Op<A, T, K, LookNature>,
    parse: (input: unknown) => Outcome<A, string>,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) => provideOp(start.ops, op, reading<A, T, K>(parse, run), null, null);
  const act = <A, T extends JsonValue, K extends string>(
    op: Op<A, T, K, AuthoredNature>,
    parse: (input: unknown) => Outcome<A, string>,
    one: Act<A, T, K>,
  ) => {
    const { standing } = one;
    return provideOp(
      start.ops,
      op,
      reading<A, T, K>(parse, runAct(one)),
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? foresee(one)(state, ctx, args.value) : [{ code: args.code as K }];
      },
      standing === null
        ? null
        : async (ctx, script) => {
            const code = standing(state, ctx, script);
            return code === null ? [] : [{ code }];
          },
    );
  };
  const provided = [
    act(D.recordScript, PARSE.recordScript, recordAct),
    act(D.reviseScript, PARSE.reviseScript, reviseAct),
    act(D.copyScript, PARSE.copyScript, copyAct),
    act(D.useScript, PARSE.useScript, useAct),
    act(D.retireScript, PARSE.retireScript, retireAct),
    look(D.listScripts, PARSE.listScripts, listRun),
    look(D.scriptsInUse, PARSE.scriptsInUse, inUseRun),
    look(D.readScript, PARSE.readScript, readRun),
    look(D.scriptVersions, PARSE.scriptVersions, versionsRun),
    look(D.scriptHistory, PARSE.scriptHistory, historyRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(handle as C.WizardScripts);
};
