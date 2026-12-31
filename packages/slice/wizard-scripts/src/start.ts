// Starting: the producer of items registered, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type AuthoredNature,
  type CallContext,
  type Nature,
  type OffendingItems,
  type Op,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Act, copyAct, foresee, recordAct, retireAct, reviseAct, runAct, useAct } from "./acts.ts";
import * as D from "./declare.ts";
import { finishRun, timesRun } from "./finishing.ts";
import { producer } from "./items.ts";
import { acceptAct, askRun, foreseeAsk, openRun, proposeRun, setAsideAct } from "./proposals.ts";
import { historyRun, inUseRun, listRun, readRun, versionsRun } from "./reads.ts";
import { expungeRun, forgetProposedWords } from "./removing.ts";
import { approveAct, shareAct, takeInAct } from "./sharing.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const startWizardScripts: typeof C.startWizardScripts = (start) => {
  const state = new State(start);
  const handle: object = state;
  const { PARSE } = D;
  const told = registerItemProducer(start.items, producer(state));
  if (!told.ok) return refuse("registration_refused", { package: "kernel/notice", packageCode: told.code });
  const forgets = registerWordsForgetter(start.work, forgetProposedWords(state));
  if (!forgets.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: forgets.code });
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
  /** Provides an op with nothing to foresee. */
  const plain = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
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
    plain(D.listScripts, PARSE.listScripts, listRun),
    plain(D.scriptsInUse, PARSE.scriptsInUse, inUseRun),
    plain(D.readScript, PARSE.readScript, readRun),
    plain(D.scriptVersions, PARSE.scriptVersions, versionsRun),
    plain(D.scriptHistory, PARSE.scriptHistory, historyRun),
    act(D.shareScript, PARSE.shareScript, shareAct),
    act(D.takeInScript, PARSE.takeInScript, takeInAct),
    act(D.approveScript, PARSE.approveScript, approveAct),
    plain(D.finishWizard, PARSE.finishWizard, finishRun),
    plain(D.timesFinished, PARSE.timesFinished, timesRun),
    provideOp(
      start.ops,
      D.askForScript,
      reading(PARSE.askForScript, askRun),
      async (ctx, given) => {
        const args = PARSE.askForScript(given);
        return args.ok ? foreseeAsk(state, ctx, args.value) : [{ code: args.code }];
      },
      null,
    ),
    plain(D.proposeScript, PARSE.proposeScript, proposeRun),
    plain(D.openScriptProposals, PARSE.openScriptProposals, openRun),
    act(D.acceptScriptProposal, PARSE.acceptScriptProposal, acceptAct),
    act(D.setAsideScriptProposal, PARSE.setAsideScriptProposal, setAsideAct),
    plain(D.expungeScriptWords, PARSE.expungeScriptWords, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(handle as C.WizardScripts);
};
