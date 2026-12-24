// That an attempt at a document's text ended, and who is told: the log of looks, the feed that other packages follow, and
// the one member who waits for it.
import type { StatedWhy } from "@civicsmith/found-reading";
import type { Chain } from "@civicsmith/found-text-chain";
import { arrivalsOf, heldDocuments } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { Item, ItemProducerSpec, ItemRef } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook, type LookGiven } from "@civicsmith/slice-looks";
import type * as C from "../../contract.ts";
import { pagesOwed } from "../body.ts";
import { restOn } from "../calibrating/index.ts";
import { type DocumentRow, documentRow, lookStands, readingRow } from "../documents.ts";
import { endedAfter, putEnded, putTold, type ToldRow, toldAfter } from "../endings.ts";
import { READING_ENDED } from "../items.ts";
import { pageOf } from "../pages.ts";
import { partsAfterReading } from "../parts/index.ts";
import { wakeDocument } from "../queue.ts";
import { inUse, isRegister } from "../standing.ts";
import { State } from "../state.ts";
import { UNREAD } from "../tables.ts";
import { accept, limitOf, must, refuse, TOOK_LONG } from "../values.ts";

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
  /** Whether it leaves undone what was asked for, though it gave a text (`stopRequest`). */
  readonly isShort?: boolean;
};
/** Tells everybody that an attempt ended, in the transaction that ends it, after the document's row says how it stands
 *  and `judgeComplete` how whole it is: the two looks of the text and its indexing (`lookStands`), the feed (`putEnded`,
 *  but for an attempt that failed beside a reading that stands), who asked or brought it in (`putTold`), the parts interpreted
 *  (`partsAfterReading`), what the chain rests on (`restOn`), and whatever waited for the first reading
 *  (`wakeDocument`). `reading/` calls it, once an attempt, and tells the reading listener itself. */
export function textEnded(state: State, tx: Transaction, ctx: CallContext, ending: Ending): void {
  const { document, what, before, now, why } = ending;
  const row = documentRow(state, document);
  if (row === null) throw new TypeError("acquisition: a reading ended of a document not taken up");
  look(state, tx, ctx, row, ending);
  const reading = now?.reading ?? null;
  if (what === "pictures" || why === null || reading === null)
    putEnded(state, tx, { document, reading, before: before?.reading ?? null, at: state.instant() });
  tell(state, tx, row, ending);
  const hasNewText = what !== "pictures" && why === null && reading !== null;
  partsAfterReading(state, tx, document, hasNewText ? ending.pages : []);
  restOn(state, tx, document, now?.chain ?? null);
  wakeDocument(state, tx, document);
}

// ---- the log ----

const LOOK_STATE = {
  whole: "present",
  part: "partial",
  holds_no_text: "looked_absent",
  no_text_possible: "looked_indeterminate",
} as const satisfies Record<C.TextLookStands, LookGiven["state"]>;

/** Records the look at the text and that at its indexing. Both say how the capture stands after the attempt, so that one
 *  that failed beside a text still searched doesn't have the log say that nobody could tell. */
// canon:arfq6z — What each level's looks record
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
function look(state: State, tx: Transaction, ctx: CallContext, row: DocumentRow, ending: Ending): void {
  const { document, capture } = row;
  const stands = lookStands(row);
  const why = ending.why ?? (row.reading === null ? null : readingRow(state, row.reading)?.why) ?? null;
  const condition = why?.why === "no-reader" ? "no_reader" : ((why?.why ?? "text_undetermined") as ForeignCode);
  const { counts, picturesRead } = ending;
  const given = (authority: LookGiven["authority"], code: C.TextLookDetail, values: object): LookGiven => ({
    at: state.instant(),
    level: "content",
    authority,
    subject: { kind: "capture", capture },
    state: LOOK_STATE[stands],
    governed: false,
    condition: stands === "no_text_possible" ? condition : null,
    bound: ending.bound as LookGiven["bound"],
    result: stands === "whole" || stands === "part" ? { kind: "capture", capture } : null,
    // Said to be unchanged, a look would be counted, and an attempt leave no row.
    change: null,
    detail: { code: code as string as ForeignCode, values: { stands, ...values } as never },
  });
  const read = { ...counts, ...(picturesRead === null ? {} : { pictures: picturesRead }) };
  for (const one of [
    given({ kind: "extraction", document }, "text_tried", read),
    given({ kind: "derivation", from: [document] }, "text_indexed", {}),
  ])
    must(appendLook(state.given.looks, tx, ctx, one), "a look at a document's text");
}

// ---- the member who waits for it ----

/** Who brought a document in, `null` where no member did: whoever stood behind its first arrival. A second sighting
 *  brought nothing in. It is told in no answer. */
export const broughtBy = (state: State, document: Id<string>): Actor | null =>
  arrivalsOf(state.given.capturing, document)[0]?.by ?? null;

/** Whether a first reading stopped short: refused whole, but for an archive, whose files are documents of their own; or
 *  ended with pages that a later reading may read, or with the rest of it lost. */
function stoppedShort(state: State, { document, body }: DocumentRow, { now, why }: Ending): boolean {
  if (now === null) return why?.why !== "archive";
  if (body === null) return false;
  const rest = sql`SELECT 1 FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND json_extract(item, '$.of') = 'rest' LIMIT 1`;
  return pagesOwed(state, { document, body }).length > 0 || state.row(rest) !== null;
}
/** What an item says of how a document stands, by its row as a look does. */
function summaryOf(row: DocumentRow): C.ReadingItemCode {
  const stands = lookStands(row);
  if (stands === "no_text_possible") return "not_read";
  if (stands === "holds_no_text") return "holds_no_text";
  if (stands === "whole") return "read_whole";
  return row.onlyPictures ? "pictures_unread" : "read_in_part";
}
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
function tell(state: State, tx: Transaction, row: DocumentRow, ending: Ending): void {
  const { document, what, began, asked } = ending;
  const at = state.instant();
  const told = (member: Actor, detail: C.ReadingItemCode) =>
    putTold(state, tx, { member, document, at, summary: summaryOf(row), detail });
  // One that gave nothing stopped, however whole the text beside it is; one that a bound cut off, where text is missing.
  const isCut = ending.why !== null || ending.isShort === true || (ending.bound !== null && row.complete === "partial");
  if (asked !== null) return told(asked.by, isCut ? "stopped_short" : "asked");
  if (what !== "first") return;
  const isShort = stoppedShort(state, row, ending);
  if (!isShort && state.now() - Date.parse(began) <= TOOK_LONG) return;
  const member = broughtBy(state, document);
  if (member !== null) told(member, isShort ? "stopped_short" : "took_long");
}

/** The producer of `READING_ENDED`. An item is answered to its member's own session, and only while they see the document
 *  and it is in use, since its codes say what was read of it. */
export const readingItems = (state: State): ItemProducerSpec => ({
  name: "readings_ended",
  raises: [READING_ENDED],
  read: async (ctx, after, limit) => {
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    const page = pageOf(
      state,
      ctx,
      { list: ["readings_ended", ctx.caller], after, limit },
      (from, most) => toldAfter(state, ctx.caller, Number(from?.[0] ?? 0), most),
      (row) => ({ order: [row.n], item: itemOf(state, ctx, row) }),
    );
    return page.ok ? page : refuse(page.code as string as ForeignCode);
  },
});
function itemOf(state: State, ctx: CallContext, row: ToldRow): Item<C.ReadingItemCode> | null {
  const { document } = row;
  if (!inUse(state, ctx, document) || isRegister(state, document)) return null;
  const [held] = heldDocuments(state.given.capturing, ctx, [document]);
  if (held === null || held === undefined) return null;
  const subject: ItemRef = { kind: "document", id: document };
  const title = held.name !== null && held.name.trim() !== "" ? held.name : null;
  return {
    kind: READING_ENDED,
    key: row.told,
    subject: { ...subject, title },
    instances: [],
    case: null,
    summary: { code: row.summary, values: {} },
    detail: { code: row.detail, values: {} },
    basis: { rests: [subject], derivation: null },
    door: null,
    options: [],
    raised: { at: row.at },
    deadline: null,
    addressed: [{ to: "member", member: row.member }],
  };
}

// ---- the packages that follow ----

export const readingsAfter: typeof C.readingsAfter = (acquiring, after, limit) => {
  const readings = endedAfter(State.of(acquiring), after ?? 0, limitOf(limit));
  return { readings, next: readings.at(-1)?.position ?? after };
};
