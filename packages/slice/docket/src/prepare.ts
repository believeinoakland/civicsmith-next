// Section C: the text of every entry, made for the owner to read and again as it comes back signed.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { DocketEntry, EntryDay } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import type { Run, State } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

/** An entry as it would be published, and what the docket's own rows keep of it (`PLACED`). */
export type Prepared = {
  readonly entry: DocketEntry;
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly statement: string;
  readonly told: C.EntryTold;
  readonly project: Id<string>;
  readonly filing: C.FilingId | null;
  /** The document whose copy the entry states, and the digest of the one it carries. */
  readonly document: Id<string> | null;
  readonly carried: Sha256Hex | null;
  readonly drafted: DraftMark | null;
  readonly answers: Readonly<Record<string, unknown>> | null;
  readonly refers: Readonly<Record<string, unknown>> | null;
  readonly cause: readonly string[] | null;
};
/** The entry asked for, on a day; the same bytes for the same state. It judges the session and the ownership first. */
export const prepare: (
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
  day: EntryDay,
) => Promise<Outcome<Prepared, "not_a_session" | "not_an_owner" | C.PrepareRefused, OffendingItems>> = notBuilt;

export const prepareEntryRun: Run<typeof C.prepareEntry> = notBuilt;
