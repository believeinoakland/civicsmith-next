// Landing what a kind's reader found. Each joins the transaction that lands a text, waits for nothing, and by a throw
// undoes it whole, the text with it.
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { renumber } from "./drawing.ts";
import { dropFound, Found, writeFound } from "./found.ts";
import { judgesNow } from "./kinds.ts";
import { recordRun } from "./looking.ts";
import { dropWords, writeWords } from "./names.ts";
import { AGENDA, keepAgenda } from "./parts.ts";
import { enteredAt, Landing, runIn, type State, textStands } from "./state.ts";
import { releaseOwed } from "./stated.ts";
import { FOUND, PART, PART_KIND, PART_REASON } from "./tables.ts";

/** Has a kind of interpretation that ended wait once more by itself, its tries counted anew. One that waits already
 *  goes on waiting, with its turn: a run at it finds another reading held, and writes nothing. */
export function waitAgain(state: State, tx: Transaction, part: number, kind: string): void {
  runIn(
    tx,
    sql`UPDATE ${PART_KIND} SET stands = 'waiting', turn = 'again', parked = 0, since = ${state.instant()}, tries = 0, taken_until = NULL, found = NULL, resolved = NULL, why = NULL WHERE part = ${part} AND kind = ${kind} AND stands <> 'waiting'`,
  );
}
type Ended = { readonly part: number; readonly kind: string; readonly place: Extent; readonly why: string | null };
const ended = (tx: Transaction, document: string): readonly Ended[] =>
  runIn(
    tx,
    sql`SELECT k.part, k.kind, k.why, p.place FROM ${PART_KIND} k JOIN ${PART} p ON p.part = k.part WHERE k.document = ${document} AND k.stands <> 'waiting'`,
  ).map((row) => ({
    part: Number(row.part),
    kind: String(row.kind),
    place: JSON.parse(String(row.place)),
    why: row.why === null ? null : String(row.why),
  }));
/** The page a place is on, `null` where it is on none, as the whole of a document. */
const pageOf = (place: Extent): number | null =>
  "page" in place && typeof place.page === "number" ? place.page : null;
/** Whether a place lies on one of some pages, or may, as the whole of a document. */
const isOnPages = (place: Extent, pages: readonly number[]): boolean => {
  const page = pageOf(place);
  return page === null || pages.includes(page);
};
/** Has the consumers look again at what waited for the document to be read, and has the dates of some parts given anew
 *  for each reason, from the text that is read now. */
function wake(tx: Transaction, document: string, isOn: (place: Extent) => boolean): void {
  runIn(tx, sql`UPDATE ${PART_KIND} SET parked = 0 WHERE document = ${document}`);
  releaseOwed(tx, document);
  for (const row of runIn(tx, sql`SELECT part, place FROM ${PART} WHERE document = ${document}`))
    if (isOn(JSON.parse(String(row.place))))
      runIn(tx, sql`UPDATE ${PART_REASON} SET dates_given = 0 WHERE part = ${Number(row.part)}`);
}

const foundOf = (state: State, ctx: Parameters<typeof C.landKind>[2], document: string, given: C.KindFound | null) => {
  if (given !== null) {
    const found = given as object;
    if (!(found instanceof Found) || found.document !== document)
      throw new TypeError("interpretation: what was found is of another document, or was not made by readAsKind");
    return found;
  }
  // The text that stands now is the one its reader was given up over.
  const text = textStands(state, ctx, document);
  const type = text.ok ? text.value.reading.profile.kind.type : null;
  return new Found(document, {
    type,
    version: type === null ? null : (judgesNow().versions.get(type) ?? null),
    why: "reader_failed",
    ofPart: text.ok && text.value.complete === "partial" && !text.value.onlyPictures,
  });
};

export const landKind: typeof C.landKind = (kinds, tx, ctx, document, given, pages) => {
  const state = Landing.of(kinds);
  const own = state.join(tx);
  const found = foundOf(state, ctx, document, given);
  const at = state.instant();
  const entered = enteredAt(state, document);
  writeFound(own, found, { at, judges: judgesNow().all, entered });
  writeWords(own, { document, entered, stated: "" }, found.things);
  renumber(own, document, found.things);
  const isOn = (place: Extent): boolean => pages === null || isOnPages(place, pages);
  if (found.type === AGENDA) keepAgenda(state, own, document);
  for (const { part, kind, place } of ended(own, document)) if (isOn(place)) waitAgain(state, own, part, kind);
  wake(own, document, isOn);
  recordRun(state, tx, ctx, found, at);
};

export const followWords: typeof C.followWords = (kinds, tx, document, pages) => {
  const state = Landing.of(kinds);
  const own = state.join(tx);
  if (pages === null) {
    runIn(own, sql`UPDATE ${PART_KIND} SET parked = 0 WHERE document = ${document} AND kind = 'cells' AND parked = 1`);
    return;
  }
  runIn(own, sql`UPDATE ${FOUND} SET outdated = 1 WHERE document = ${document} AND outdated = 0`);
  for (const { part, kind, place } of ended(own, document))
    if (isOnPages(place, pages)) waitAgain(state, own, part, kind);
};

export const followPicture: typeof C.followPicture = (kinds, tx, document, picture) => {
  const state = Landing.of(kinds);
  const own = state.join(tx);
  for (const { part, kind, place, why } of ended(own, document)) {
    const isThere = why === "no_text" && (extentCovers(place, picture) || extentCovers(picture, place));
    if (kind === "agenda_files" || isThere) waitAgain(state, own, part, kind);
  }
  // A name may be stated at the place of the picture.
  releaseOwed(own, document);
};

export const voidKind: typeof C.voidKind = (kinds, tx, document: Id<string>) => {
  const state = Landing.of(kinds);
  const own = state.join(tx);
  dropFound(own, document);
  dropWords(own, document, "");
  renumber(own, document, []);
  for (const { part, kind } of ended(own, document)) waitAgain(state, own, part, kind);
  wake(own, document, () => true);
};
