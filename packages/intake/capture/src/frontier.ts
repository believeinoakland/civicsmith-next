// What the log of looks is told is known to exist: where pages link, and what an archive lists beside a document.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const linkFrontier: typeof C.linkFrontier = () => ({
  page: () => notWritten("linkFrontier.page"),
  known: () => notWritten("linkFrontier.known"),
});
export const adjacentFrontier: typeof C.adjacentFrontier = () => ({
  page: () => notWritten("adjacentFrontier.page"),
  known: () => notWritten("adjacentFrontier.known"),
});

/** When a folder that a document came from is next to be read from an archive's index. */
export const nextFolder = (_state: State, _now: Instant): Instant | null => untilWritten("nextFolder", null);
/** Reads such folders, each once, under the act that captured a document of it. */
export const workFolders = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("workFolders");
/** Takes an address that was cut back out of what is known beside it, and its documents out of their folder. */
export const cutBeside = (
  _tx: Transaction,
  _state: State,
  _norm: string,
  _documents: readonly C.InformationId[],
): void => notWritten("cutBeside");
