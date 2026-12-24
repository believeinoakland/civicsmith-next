// The parts of a captured page: which it names, what became of each, and how whole that leaves the page.
import type { beginCapture } from "@civicsmith/found-html-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Kept } from "./keep.ts";
import type { Run, SignInGiven, Standing, State } from "./state.ts";
import type { RequestRow } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

export const partsOfRun: Run<typeof C.partsOf> = () => notWritten("partsOfRun");
export const partsOfStanding: Standing<typeof C.partsOf> = () => notWritten("partsOfStanding");
export const fileOnItsOwnRun: Run<typeof C.fileOnItsOwn> = () => notWritten("fileOnItsOwnRun");
export const fileOnItsOwnStanding: Standing<typeof C.fileOnItsOwn> = () => notWritten("fileOnItsOwnStanding");

/** Writes a page's plan in the transaction that files the page, open while its parts may come: what `beginCapture` read
 *  of its markup, a page over its bounds included; and, for a rendered page, what the source sent, kept as a part, and
 *  the request whose loads settle the parts they are. A request of `null` fetches nothing. */
export const beginParts = (
  _state: State,
  _tx: Transaction,
  _document: C.InformationId,
  _given: {
    readonly begun: ReturnType<typeof beginCapture>;
    readonly request: C.CaptureRequestId | null;
    readonly served: { readonly kept: Kept; readonly address: string; readonly mediaType: string | null } | null;
  },
): void => notWritten("beginParts");
/** Fetches parts of a request's page, a bounded number, and settles each. `later`: more are to come, at the next
 *  working or from the instant the wait ends; a host or a browser that holds one back settles nothing. */
export const workParts = (
  _state: State,
  _ctx: CallContext,
  _row: RequestRow,
  _how: { readonly signIn: SignInGiven; readonly until: number },
): Promise<
  | { readonly parts: "done" }
  | {
      readonly parts: "later";
      readonly until: C.GoingOn["until"];
      readonly browser: C.GoingOn["browser"];
    }
  | { readonly parts: "needs_login" }
> => notWritten("workParts");
/** Closes a page's plan: every part still to come is settled as not held, for the reason given. One that is closed, or
 *  that isn't there, stays as it is. */
export const closePlan = (_tx: Transaction, _state: State, _document: C.InformationId, _why: C.PartNotHeld): void =>
  notWritten("closePlan");
/** How whole a document's page is, from its rows alone; `null` for one that is no page. */
export const completeness = (_state: State, _document: C.InformationId): C.Completeness | null =>
  untilWritten("completeness", null);
/** How many of a page's parts are still to come. */
export const outstanding = (_state: State, _document: C.InformationId): number => untilWritten("outstanding", 0);
