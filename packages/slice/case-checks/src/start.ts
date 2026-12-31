// Starting: the slots beneath this package filled, and the handle made.
import { provideOp } from "@civicsmith/kernel-ops";
import { registerSoldTexts } from "@civicsmith/slice-docket-documents";
import { registerLateDisclosures } from "@civicsmith/slice-docket-signing";
import { registerDraftComposer } from "@civicsmith/slice-review-copies";
import { registerTextsRead } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { acknowledgeRun } from "./acknowledge.ts";
import { composerOf } from "./composer.ts";
import * as D from "./declare.ts";
import { lateDisclosuresOf } from "./late.ts";
import { expungeRun } from "./removing.ts";
import { State } from "./state.ts";
import { soldTextOf, textsRead } from "./unfree.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startCaseChecks: typeof C.startCaseChecks = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/review-copies", () => registerDraftComposer(start.copies, composerOf(state))],
    ["slice/docket-signing", () => registerLateDisclosures(start.docketSigning, lateDisclosuresOf(state))],
    ["slice/docket-documents", () => registerSoldTexts(start.docketDocuments, soldTextOf(state))],
    ["substrate/norms", () => registerTextsRead(start.norms, textsRead(start))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  const { PARSE } = D;
  const provided = provideOp(
    start.ops,
    D.acknowledgeForCase,
    async (ctx, given) => {
      const args = PARSE.acknowledgeForCase(given);
      return args.ok ? await acknowledgeRun(state, ctx, args.value) : args;
    },
    null,
    null,
  );
  if (!provided.ok) return provided;
  const removes = provideOp(
    start.ops,
    D.expungeFromChecks,
    async (ctx, given) => {
      const args = PARSE.expungeFromChecks(given);
      return args.ok ? await expungeRun(state, ctx, args.value) : args;
    },
    null,
    null,
  );
  if (!removes.ok) return removes;
  return accept(held as C.Checking);
};
