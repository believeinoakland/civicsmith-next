// The text a case carries with a covered copy, and whether other words tell what one covers.
import type { Extent } from "@civicsmith/found-passages";
import { passageParts } from "@civicsmith/intake-text";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ExtractedUnit } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { copyOf } from "./copies.ts";
import { type CopyText, pageOf } from "./copy-text.ts";
import { placesOf } from "./letters.ts";
import { accept, refuse } from "./outcome.ts";
import { RenditionsState, runIn } from "./state.ts";
import { COVERED, COVERED_TEXT } from "./tables.ts";
import { json, written } from "./values.ts";
import { inUse } from "./viewer.ts";

const WHOLE: Extent = { kind: "document", ref: "document" };

// ---- the text of a copy, as it is kept ----

/** The most characters of a text one row holds: three bytes each at most, and a row holds 2 MB. */
const PART = 500_000;

/** Keeps the text of a copy's file, unless the same file has one, which stays. */
export function keepText(tx: Transaction, document: Id<string>, digest: Sha256Hex, text: CopyText): void {
  const [kept] = runIn(
    tx,
    sql`SELECT 1 AS kept FROM ${COVERED_TEXT} WHERE document = ${document} AND digest = ${digest} LIMIT 1`,
  );
  if (kept !== undefined) return;
  const says = written(text);
  for (let at = 0, part = 0; at < says.length; part++) {
    // A character of two halves is not cut in two.
    const isHalf = /[\ud800-\udbff]/.test(says.charAt(at + PART - 1));
    const end = at + PART - (isHalf ? 1 : 0);
    runIn(
      tx,
      sql`INSERT INTO ${COVERED_TEXT} (document, digest, part, says) VALUES (${document}, ${digest}, ${part}, ${says.slice(at, end)})`,
    );
    at = end;
  }
}
function keptText(state: RenditionsState, document: Id<string>, digest: Sha256Hex): CopyText | null {
  const parts = state.rows(
    sql`SELECT says FROM ${COVERED_TEXT} WHERE document = ${document} AND digest = ${digest} ORDER BY part`,
  );
  return parts.length === 0 ? null : json<CopyText>(parts.map(({ says }) => String(says)).join(""));
}

/** Whether a copy has its text, as each has that was made since the text is read from its file. */
export const hasText = (state: RenditionsState, document: Id<string>, digest: Sha256Hex): boolean =>
  state.row(sql`SELECT 1 AS kept FROM ${COVERED_TEXT} WHERE document = ${document} AND digest = ${digest} LIMIT 1`) !==
  null;

// ---- what a case is given ----

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const coveredText: typeof C.coveredText = (renditions, ctx, document, digest) => {
  const state = RenditionsState.of(renditions);
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return refuse(usable.code === "nothing_captured" ? "copy_unknown" : usable.code);
  const stands = copyOf(state, document, { digest });
  const text = stands?.is === "covered" ? keptText(state, document, digest) : null;
  if (stands?.is !== "covered" || text === null) return refuse("copy_unknown");
  if (stands.copy.format !== "pdf") return accept({ units: text.units, leftOut: text.leftOut });
  return withOtherReadings(state, ctx, document, digest, text);
};

/** The text of a PDF's copy, with the words of the pages that this program can't read in the copy's file: those that a
 *  machine read from the picture they are, and those of letters whose font doesn't say which they are, which another
 *  reader may tell. They are the original's, in the document's current reading, and are given of a page on which nothing
 *  is covered, since the copy shows that one as the original does, and where they tell nothing covered elsewhere. Of a page
 *  that a machine read and on which something is covered nobody can say which of its words are gone: none is given. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function withOtherReadings(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  digest: Sha256Hex,
  { units, leftOut, cut, unread }: CopyText,
): ReturnType<typeof C.coveredText> {
  const read = passageParts(state.given.text, ctx, document, WHOLE);
  if (!read.ok) return refuse(read.code === "document_unknown" ? read.code : "text_waiting");
  const pages = new Map<number, ExtractedUnit[]>();
  for (const { place, text, machineRead } of read.value) {
    const extent = place as Extent;
    if (extent.kind !== "pdf-page") continue;
    const { page } = extent;
    if (machineRead || (unread.includes(page) && !cut.includes(page)))
      pages.set(page, [...(pages.get(page) ?? []), { extent, text }]);
  }
  const letters = lettersCovered(state, document, digest);
  const given = [...pages].filter(
    ([page, its]) => !cut.includes(page) && placesOf(its.map(({ text }) => text).join(""), letters).length === 0,
  );
  const isOther = (extent: Extent): boolean => extent.kind === "pdf-page" && pages.has(extent.page);
  const at = ({ extent }: ExtractedUnit): number => (extent.kind === "pdf-page" ? extent.page : 0);
  return accept({
    units: [...units.filter(({ extent }) => !isOther(extent)), ...given.flatMap(([, its]) => its)].sort(
      (a, b) => at(a) - at(b),
    ),
    leftOut: [
      ...leftOut.filter((extent) => !isOther(extent)),
      ...[...pages.keys()].filter((page) => !given.some(([one]) => one === page)).map(pageOf),
    ],
  });
}

/** What was covered in a copy, by its letters: known by its rows, also where the copy stands no more, or another was made
 *  in its place. */
const lettersCovered = (state: RenditionsState, document: Id<string>, digest: Sha256Hex): readonly string[] =>
  state
    .rows(sql`SELECT letters FROM ${COVERED} WHERE document = ${document} AND digest = ${digest}`)
    .flatMap((row) => json<readonly { readonly letters: string }[]>(row.letters).map((one) => one.letters));

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const tellsCovered: typeof C.tellsCovered = (renditions, stated, texts) => {
  const state = RenditionsState.of(renditions);
  const letters = stated.flatMap(({ document, copy }) => lettersCovered(state, document, copy));
  return texts.map((text) => placesOf(text, letters).length > 0);
};
