// Redaction: the places flagged, the copies made, and the approval by which a copy becomes a document.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Filed, FileRefused } from "./filing.ts";
import type { Kept } from "./keep.ts";
import type { FileKind } from "./kinds.ts";
import type { Named, Run, Standing, State } from "./state.ts";
import { notWritten } from "./unwritten.ts";

export const flagRun: Run<typeof C.flagForRedaction> = () => notWritten("flagRun");
export const flagStanding: Standing<typeof C.flagForRedaction> = () => notWritten("flagStanding");
export const redactionsOfRun: Run<typeof C.redactionsOf> = () => notWritten("redactionsOfRun");
export const redactionsOfStanding: Standing<typeof C.redactionsOf> = () => notWritten("redactionsOfStanding");
export const passOverRun: Run<typeof C.passOverCandidates> = () => notWritten("passOverRun");
export const passOverStanding: Standing<typeof C.passOverCandidates> = () => notWritten("passOverStanding");
export const redactRun: Run<typeof C.redactDocument> = () => notWritten("redactRun");
export const redactStanding: Standing<typeof C.redactDocument> = () => notWritten("redactStanding");
export const approveRun: Run<typeof C.approveRedaction> = () => notWritten("approveRun");
/** The target is the redaction. */
export const approveStanding: Standing<typeof C.approveRedaction> = () => notWritten("approveStanding");

/** Files a redacted copy of a document in the open transaction, at the original's letter and weighing, with what its
 *  readers are told of it; limited as the original is, or open to the team. For an approval, and for a document that
 *  gives way to its copy. */
export const fileCopy = (
  _state: State,
  _tx: Transaction,
  _ctx: CallContext,
  _given: {
    readonly original: C.InformationId;
    readonly kept: Kept;
    readonly kind: FileKind;
    readonly mediaType: string | null;
    readonly made: C.Redaction["made"];
    readonly madeBy: C.Redaction["by"];
    readonly madeAt: C.Redaction["at"];
    readonly withheld: readonly Pick<C.Removal, "class" | "reason">[];
    readonly leftOut: C.CopyTold["leftOut"];
    readonly to: "team" | "as_original";
  },
): Outcome<Filed, FileRefused, Named> => notWritten("fileCopy");
