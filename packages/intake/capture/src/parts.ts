// The parts of a captured page: which it names, what became of each, and how whole that leaves the page.
import type { beginCapture } from "@civicsmith/found-html-capture";
import type { Order, OrderCode } from "@civicsmith/intake-fetch";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import type { RequestRow } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const partsOfRun: Run<typeof C.partsOf> = () => notWritten("partsOfRun");
export const partsOfStanding: Standing<typeof C.partsOf> = () => notWritten("partsOfStanding");
export const fileOnItsOwnRun: Run<typeof C.fileOnItsOwn> = () => notWritten("fileOnItsOwnRun");
export const fileOnItsOwnStanding: Standing<typeof C.fileOnItsOwn> = () => notWritten("fileOnItsOwnStanding");

/** Begins a page's parts in the transaction that files the page as a new document, right after `file`. It writes the
 *  plan, open while anything of it may come, or the page's `page_over` row. `request` is the row whose document it is,
 *  as it stood before; what its rendering loaded stands in `LOAD` under `row.request`, each file named there until this
 *  package's machine lets the loads go, which it does once `workParts` answers `done` or the plan is closed. `request`
 *  of `null` (a page nobody asked for by an address) fetches nothing. `served` is what the source sent for a rendered
 *  page: it is held already, and is to be written as the part `served_page`, and given to the feed; its intent is
 *  ended by the caller. */
export const beginParts = (
  _state: State,
  _tx: Transaction,
  _document: C.InformationId,
  _given: {
    /** What `pageOf` read of the markup the document is: its plan, or why none of its parts is taken up. */
    readonly begun: ReturnType<typeof beginCapture>;
    readonly request: RequestRow | null;
    readonly served: {
      readonly digest: Sha256Hex;
      readonly bytes: number;
      readonly address: string;
      readonly mediaType: string | null;
      readonly unprotected: boolean;
      readonly signedIn: boolean;
      readonly status: number;
      readonly fetchedAt: Instant;
    } | null;
  },
): void => notWritten("beginParts");
/** What a working of a page's parts came to. `later`: more are to come, at the next working, or from the instant a
 *  hold ends, with what the browser said where it is that which is waited for. `refused`: fetch refused the order
 *  itself, and nothing was settled: whether that ends the parts, waits, or needs a login is the machine's to say, and
 *  it closes the plan where it ends. */
export type PartsWorked =
  | { readonly parts: "done" }
  | { readonly parts: "later"; readonly until: Instant | null; readonly browser: C.GoingOn["browser"] }
  | { readonly parts: "needs_login" }
  | { readonly parts: "refused"; readonly code: OrderCode };
/** Takes up parts of a request's page, a bounded number, settling each. The caller has the request's claim, and the
 *  order (`orderOf`), the same for every part, which carries the sign-in where there is one. `still` answers the
 *  request's row as it stands, or `null` once the claim is another's or the request is over: it is asked in each
 *  transaction before anything is written, and `null` writes nothing and answers `done`, which the caller then
 *  ignores. The visit is `row.visit`; a new one is written there by whoever opens it, in the same way. A host or a
 *  browser that holds a part back settles nothing. Tries are kept in `row.tries` under names that begin `part`. */
export const workParts = (
  _state: State,
  _ctx: CallContext,
  _row: RequestRow,
  _how: { readonly order: Order; readonly until: number; readonly still: () => RequestRow | null },
): Promise<PartsWorked> => notWritten("workParts");
/** Closes a page's plan: every part still to come is settled as not held, for the reason given. One that is closed, or
 *  that isn't there, stays as it is. */
export const closePlan = (_tx: Transaction, _state: State, _document: C.InformationId, _why: C.PartNotHeld): void =>
  notWritten("closePlan");
/** How whole a document's page is, from its rows alone; `null` for one that is no page. */
export const completeness = (_state: State, _document: C.InformationId): C.Completeness | null =>
  untilWritten("completeness", null);
/** How many of a page's parts are still to come. */
export const outstanding = (_state: State, _document: C.InformationId): number => untilWritten("outstanding", 0);
