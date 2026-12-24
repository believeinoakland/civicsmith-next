// Section D: deleting for cause, and what an owner is told before it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntryBody } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import type { Run, State } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

/** What a deletion's entry says, for `prepare`, its ground judged; what it refers to; and the digests given as unlawful,
 *  which no entry says. */
export const deletionBody: (
  state: State,
  ctx: CallContext,
  asked: C.DeletionAsked,
) => Outcome<
  {
    readonly edition: number;
    readonly body: Extract<EntryBody, { kind: "deletion" | "copy_deletion" }>;
    readonly refers: Readonly<Record<string, unknown>>;
    readonly cause: readonly string[] | null;
  },
  C.PrepareRefused
> = notBuilt;

export const beforeDeletionRun: Run<typeof C.beforeDeletion> = notBuilt;
export const deleteForCauseRun: Run<typeof C.deleteForCause> = notBuilt;
