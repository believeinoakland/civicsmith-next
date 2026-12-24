// Section B: what somebody outside sends, and the claims set aside.
import type { InboxId } from "@civicsmith/intake-sources";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { Run, State } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const docketDoorRun: Run<typeof C.docketDoor> = notBuilt;
export const sendToDocketRun: Run<typeof C.sendToDocket> = notBuilt;
export const setClaimAsideRun: Run<typeof C.setClaimAside> = notBuilt;

/** Something sent to a docket, as the inbox holds it. */
export type Submission = {
  readonly item: InboxId;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly as: C.SenderClaims;
  /** The name the sender gave, and their file's digest; `null` once expunged. */
  readonly name: string | null;
  readonly file: Sha256Hex | null;
  readonly received: Instant;
  /** Nobody handled, discarded or expunged it in the inbox, and it is neither filed nor set aside here. */
  readonly waits: boolean;
};
/** One item of the docket's kinds that the call may see; `null` is `submission_unknown`. */
export const submissionOf: (state: State, ctx: CallContext, item: string) => Promise<Submission | null> = notBuilt;
/** Everything sent that waits, oldest first; none for a call that is no member's session. */
export const submissionsWaiting: (state: State, ctx: CallContext) => Promise<readonly Submission[]> = notBuilt;
