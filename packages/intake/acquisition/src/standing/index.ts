// How a document stands: following whether it is in use, the consumers' runs, what others are told as a reading ends,
// and removing it for good. What this section offers the others and the contract; its work stands in the files beside.
import type { StatedWhy } from "@civicsmith/found-reading";
import type { Chain } from "@civicsmith/found-text-chain";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type OwnerReadings, SAYS_NOTHING, type Transaction } from "@civicsmith/kernel-store";
import type { FrontierSource, RepairReader } from "@civicsmith/slice-looks";
import type * as C from "../../contract.ts";
import { putEnded } from "../endings.ts";
import { READING_ENDED } from "../items.ts";
import type { Handlers } from "../ops.ts";
import type { STANDING_OPS } from "../ops-standing.ts";
import { PACKAGE_NAME } from "../package.ts";
import { putOff, stalledOf, type Worker, type Workers, wakeDocument } from "../queue.ts";
import { progressOf, requestOf, workOf } from "../requests.ts";
import type { Standing } from "../standing.ts";
import type { State } from "../state.ts";
import { TABLES } from "../tables.ts";
import { accept } from "../values.ts";

const unwritten = (): never => {
  throw new Error("unwritten");
};
const unwrittenAsync = async (): Promise<never> => unwritten();
/** UNWRITTEN: leaves the work waiting, so that the others can be tried meanwhile. */
const later: Worker = {
  turn: async (state, _ctx, held) => {
    state.transact(null, (tx) => {
      putOff(state, tx, held, null);
      return accept(true);
    });
  },
  end: async () => {
    throw new Error("unwritten");
  },
};

export const standingHandlers: Handlers<typeof STANDING_OPS> = { textOf: unwrittenAsync };
/** `clearing`: rows of a body or of names that no longer stand, a batch a turn (`clearSome`, `clearNames`). `leaving`: the
 *  text of a register's kept file leaves the index and these tables, with its request and its ladder. */
export const standingWorkers: Pick<Workers, "clearing" | "leaving"> = {
  clearing: later,
  leaving: later,
};

/** What `text-reading` follows before it takes up its lane: whether each document is in use. */
export { followUse, useWaits } from "./following.ts";

/** Where the text of a document a call sees stands, by `phaseOf` for one in use. Its `since`, while it waits, is the
 *  request's where one is open, else the instant it came into use; `stalled` is of the work `workOf` names. `textShown`
 *  and `textStatesOf` both take it. */
export const textStateOf = (_state: State, _one: Exclude<Standing, { readonly is: "unknown" }>): C.TextState =>
  unwritten();
/** The request to read a document again that is not finished, as it is shown of one in use. */
export function againOf(state: State, document: string): C.Again | null {
  const request = requestOf(state, document);
  if (request === null) return null;
  const { what, asked } = request;
  const stalled = stalledOf(state, document, workOf(state, document));
  return { ...asked, what, progress: progressOf(state, document), stalled };
}
/** Why a document's text could be read better, in the order `TextRepair` names them: by `pagesReadable`, `picturesOwed`,
 *  `readersNewer` and `restsOnWorse`. None for one out of use, not captured, waiting, being read for the first time or a
 *  register's; of one refused whole, which has no body, `readers_newer` alone. */
export const betterOf = (_state: State, _one: Standing): readonly C.TextRepair[] => unwritten();

/** Where a document's text stands for a call that sees it; `null` where it may not, or none is held. The answer of
 *  `textOf`, and of the acts that ask for a reading. It awaits nothing. */
export const textShown = (_state: State, _ctx: CallContext, _document: string): C.TextShown | null => unwritten();

/** How an attempt at a document's text ended, whatever it gave. */
export type Ending = {
  readonly document: Id<string>;
  readonly what: "first" | C.Again["what"];
  readonly began: Instant;
  readonly asked: C.ReadingAsked | null;
  /** The reading that stood before, and that stands now, each with its chain: the same two where the attempt changed no
   *  reading, as one that failed or read pictures. `now` is null for a document refused whole. */
  readonly before: { readonly reading: C.ReadingId; readonly chain: Chain | null } | null;
  readonly now: { readonly reading: C.ReadingId; readonly chain: Chain | null } | null;
  /** The pages that differ, `null` where all may, none where none does. */
  readonly pages: readonly number[] | null;
  /** How many pages, of those tried, were read, and how many not, for a document with pages; and how many pictures were
   *  read, where those were asked for. */
  readonly counts: { readonly read: number; readonly unread: number } | null;
  readonly picturesRead: number | null;
  /** Why it gave nothing, `null` where it gave something. */
  readonly why: StatedWhy | null;
  /** What stopped it short, with its figure; `null` for nothing. */
  readonly bound: { readonly bound: C.TextLookBound; readonly limit: number } | null;
};
/** Tells everybody that an attempt ended, in the transaction that ends it, after the document's row says how it stands
 *  and `judgeComplete` how whole it is: the two looks of the text and its indexing (`lookStands`), the feed (`putEnded`,
 *  but for an attempt that failed beside a reading that stands), who asked or brought it in (`putTold`), the parts interpreted
 *  (`partsAfterReading`), what the chain rests on (`restOn`), and whatever waited for the first reading
 *  (`wakeDocument`). `reading/` calls it, once an attempt, and tells the reading listener itself.
 *  UNWRITTEN: it writes the feed and wakes what waited, and nothing else. */
export const textEnded = (state: State, tx: Transaction, _ctx: CallContext, ending: Ending): void => {
  const reading = ending.now?.reading ?? null;
  if (ending.what === "pictures" || ending.why === null || reading === null)
    putEnded(state, tx, {
      document: ending.document,
      reading,
      before: ending.before?.reading ?? null,
      at: state.instant(),
    });
  wakeDocument(state, tx, ending.document);
};

/** The producer of `READING_ENDED`. */
export const readingItems = (_state: State): ItemProducerSpec => ({
  name: "readings_ended",
  raises: [READING_ENDED],
  read: unwrittenAsync,
});
/** The frontier's channel `held`, at the level of content and of meaning, and its channel `mention`. */
export const heldSource = (_state: State, _level: "content" | "meaning"): FrontierSource => ({
  page: unwritten,
  known: unwritten,
});
export const mentionSource = (_state: State): FrontierSource => ({ page: unwritten, known: unwritten });
export const repairReader = (_state: State): RepairReader => unwritten;

// ---- the contract's own ----

export const textStatesOf: typeof C.textStatesOf = unwritten;
export const readingsAfter: typeof C.readingsAfter = unwritten;
export const unitsHeld: typeof C.unitsHeld = unwritten;
export const captureAsked: typeof C.captureAsked = unwritten;
export const forgetText: typeof C.forgetText = unwritten;
export const acquisitionRebuild: typeof C.acquisitionRebuild = unwritten;
export const ACQUISITION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
