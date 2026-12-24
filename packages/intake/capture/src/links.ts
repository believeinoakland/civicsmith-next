// The links a page carries, whether each is furniture, what is held for its target, and the edges between documents.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const linksOfRun: Run<typeof C.linksOf> = () => notWritten("linksOfRun");
export const linksOfStanding: Standing<typeof C.linksOf> = () => notWritten("linksOfStanding");
export const linkVerdictsRun: Run<typeof C.linkVerdicts> = () => notWritten("linkVerdictsRun");
export const linkVerdictsStanding: Standing<typeof C.linkVerdicts> = () => notWritten("linkVerdictsStanding");
export const classifyLinkRun: Run<typeof C.classifyLink> = () => notWritten("classifyLinkRun");
export const classifyLinkStanding: Standing<typeof C.classifyLink> = () => notWritten("classifyLinkStanding");

/** Removes the links' edges to a document that is retired or limited, from every page the call sees. */
export const dropEdgesTo = (_tx: Transaction, _state: State, _ctx: CallContext, _target: C.InformationId): void =>
  untilWritten("dropEdgesTo", undefined);
/** Removes a page's link edges to documents that fewer members see than see the page, once the page and what is
 *  `opened` with it are open. */
export const dropEdgesUnseen = (
  _tx: Transaction,
  _state: State,
  _ctx: CallContext,
  _page: C.InformationId,
  _opened: readonly C.InformationId[],
): void => untilWritten("dropEdgesUnseen", undefined);
/** Takes an address that was cut back out of what was made of a document that was at it: links read against it stand
 *  for nothing, and the page's plan and companion, which hold it, go and are not made again. */
export const cutLinks = (_tx: Transaction, _state: State, _document: C.InformationId, _norm: string): void =>
  notWritten("cutLinks");
