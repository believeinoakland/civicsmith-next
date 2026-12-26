// What the contract's types must refuse, and that what this package gives fits what is asked of it. The compiler is the
// test: a line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { OwedFile } from "@civicsmith/slice-publication";
import type {
  HeldState,
  heldFindings,
  lastLook,
  NotHeld,
  PreparedByAnother,
  PreparedCase,
  preparedFor,
  readOwedFile,
  recheck,
} from "../contract.ts";

declare const prepared: PreparedCase;
/** The codes a function of the handle refuses by. */
type Refuses<F extends (...args: never[]) => unknown> =
  Awaited<ReturnType<F>> extends infer Result ? (Result extends { readonly code: infer Code } ? Code : never) : never;

/** Only who prepared a case signs it, and nothing goes out for one that is not held. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const anothers: readonly [
  Extract<Refuses<typeof preparedFor>, PreparedByAnother>,
  Extract<Refuses<typeof recheck>, PreparedByAnother>,
  Extract<Refuses<typeof lastLook>, PreparedByAnother>,
  Extract<Refuses<typeof readOwedFile>, NotHeld>,
] = ["prepared_by_another", "prepared_by_another", "prepared_by_another", "not_held"];
/** A held case that could not be read is said. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const untold: ReturnType<typeof heldFindings>["untold"] = true;

/** A signature is over the text of one document, which goes with it. */
export const text: string = prepared.text;
export const document: CaseDocument = prepared.document;

/** What the published record says it is owed is what evidence is asked for by. */
export const owed: (file: OwedFile) => Parameters<typeof readOwedFile>[3] = (file) => file;

/** What could not be told is never held, and gives no cause. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// @ts-expect-error a void check says why
export const unexplained: HeldState = { is: "void" };
