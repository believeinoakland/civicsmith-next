// Starting import: what it does as it is told of a change registered with import-keeping, its reader of accepted findings
// with question-reading, every op provided, and its two handles made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerImportsHeldTold } from "@civicsmith/slice-import-keeping";
import { registerAcceptedFindings } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { acceptedFindings } from "./acceptances.ts";
import { acceptRun, keepRun, withdrawRun } from "./accepting.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunge.ts";
import { clearRun, flagRun } from "./flags.ts";
import { accept, refuse } from "./outcome.ts";
import {
  caseRun,
  casesRun,
  editionNamedRun,
  editionRun,
  editionsOfDocumentRun,
  editionsRun,
  fileRun,
  findingsRun,
  historyRun,
  reasonsRun,
} from "./reads.ts";
import { handlesOf, ImportState } from "./state.ts";
import { told } from "./told.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startImport: typeof C.startImport = (start) => {
  const state = new ImportState(start);
  const handles = handlesOf(state);
  // Drawn now, so that no read has to.
  state.secret();
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/import-keeping", () => registerImportsHeldTold(start.writing, told(state))],
    ["slice/question-reading", () => registerAcceptedFindings(start.reading, acceptedFindings(handles.importing))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (
      state: ImportState,
      ctx: CallContext,
      args: A,
    ) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.importedCases, PARSE.importedCases, casesRun),
    provide(D.importedCase, PARSE.importedCase, caseRun),
    provide(D.importedEditions, PARSE.importedEditions, editionsRun),
    provide(D.importedEdition, PARSE.importedEdition, editionRun),
    provide(D.importedFindings, PARSE.importedFindings, findingsRun),
    provide(D.importedReasons, PARSE.importedReasons, reasonsRun),
    provide(D.editionNamed, PARSE.editionNamed, editionNamedRun),
    provide(D.editionsOfDocument, PARSE.editionsOfDocument, editionsOfDocumentRun),
    provide(D.fileMaterials, PARSE.fileMaterials, fileRun),
    provide(D.acceptImported, PARSE.acceptImported, acceptRun),
    provide(D.withdrawAcceptance, PARSE.withdrawAcceptance, withdrawRun),
    provide(D.keepAcceptance, PARSE.keepAcceptance, keepRun),
    provide(D.flagImported, PARSE.flagImported, flagRun),
    provide(D.clearFlag, PARSE.clearFlag, clearRun),
    provide(D.importHistory, PARSE.importHistory, historyRun),
    provide(D.expungeImported, PARSE.expungeImported, expungeRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(handles);
};
