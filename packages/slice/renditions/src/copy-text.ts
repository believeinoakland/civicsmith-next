// The text of a covered copy, read from the copy's own file, so that it says nothing the file doesn't. What the original
// says is read beside it for one thing alone: at which of its places the copy's words stand, and where some are gone.
import { type DocumentFormat, openDocument, textRuns, type Unit, unitKinds } from "@civicsmith/found-formats";
import { readPdf } from "@civicsmith/found-formats-pdf";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { RedactableFormat } from "@civicsmith/found-redaction";
import { COVERED_MARK, type ExtractedUnit } from "@civicsmith/slice-case-facts";

/** What is kept of a copy's text: its units, at the places the original's stand at; the places of the original of which
 *  it gives nothing; and of a PDF the pages on which something is covered, and those that show what no program could read
 *  there: a picture, or letters whose font doesn't say which they are. */
export type CopyText = {
  readonly units: readonly ExtractedUnit[];
  readonly leftOut: readonly Extent[];
  readonly cut: readonly number[];
  readonly unread: readonly number[];
};

type Read = Pick<Unit, "place" | "text" | "lineRows">;

/** The document's own words in a file, in order, `null` where it can't be read. What a file says beside them, in its
 *  comments, its notes and what was struck out with changes tracked, is no part of the text a case carries. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
async function unitsIn(
  file: Uint8Array,
  format: RedactableFormat,
  charset: string | null,
): Promise<readonly Read[] | null> {
  if (format === "pdf") {
    const read = await readPdf(file);
    if (!read.ok) return null;
    return read.text.pages.flatMap(({ page, text }) =>
      textRuns(text).flatMap(({ text: run }, n, { length }) =>
        run.trim() === ""
          ? []
          : [{ place: { ...pageOf(page), ...(length > 1 ? { run: n } : {}) }, text: run, lineRows: null }],
      ),
    );
  }
  const opened = await openDocument(file, format as DocumentFormat, { charset });
  if (!opened.ok) return null;
  const units: Read[] = [];
  let cursor: Parameters<typeof opened.units>[0] = null;
  do {
    const read = await opened.units(cursor);
    if (!read.ok) return null;
    for (const { kind, place, text, lineRows } of read.units)
      if (unitKinds[kind].says === "document") units.push({ place, text, lineRows });
    cursor = read.next;
  } while (cursor !== null);
  return units;
}
export const pageOf = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page }) as const;

/** What a passage is, whichever runs a reader cut it in for its length; and for the rows of a sheet, the sheet. */
function passageOf({ place, lineRows }: Read): string {
  if (place.kind === "sheet-range" && lineRows !== null && place.run === undefined) return `sheet ${place.sheet}`;
  if (place.kind === "doc-part") {
    const whole = (name: string): string => name.replace(/, part \d+$/, "");
    return canonicalExtent({ ...place, ref: whole(place.ref), element: whole(place.element) });
  }
  const { run: _, ...whole } = place as Extent & { readonly run?: number };
  return canonicalExtent(whole as Extent);
}
function byPassage(units: readonly Read[]): ReadonlyMap<string, readonly Read[]> {
  const all = new Map<string, Read[]>();
  for (const unit of units) {
    const passage = passageOf(unit);
    const its = all.get(passage);
    if (its === undefined) all.set(passage, [unit]);
    else its.push(unit);
  }
  return all;
}

/** The copy's words of one passage at each place the original's stand at, `null` for a place of which it can't be told
 *  which of them stand there. */
function fitted(was: readonly Read[], now: readonly Read[]): readonly (string | null)[] {
  const [one, other] = [was[0]?.text ?? "", now[0]?.text ?? ""];
  if (was.length === 1 && now.length === 1)
    return [one === other || marksIn(other) > marksIn(one) ? other : markedAtGaps(one, other)];
  if (was.length === now.length && was.every(({ text }, n) => now[n]?.text === text))
    return was.map(({ text }) => text);
  // The rows of a long sheet are read in blocks, which end elsewhere once words are gone; each line says its row.
  if (was.every(({ lineRows }) => lineRows !== null) && passageOf(was[0] as Read).startsWith("sheet ")) {
    const lines = new Map<number, string[]>();
    for (const { text, lineRows } of now)
      text.split("\n").forEach((line, n) => {
        const row = lineRows?.[n] ?? 0;
        lines.set(row, [...(lines.get(row) ?? []), line]);
      });
    return was.map(({ lineRows }) => {
      const there = [...new Set(lineRows)].flatMap((row) => lines.get(row) ?? []);
      return there.length === 0 ? null : there.join("\n");
    });
  }
  return recut(
    was.map(({ text }) => text),
    now.map(({ text }) => text).join(""),
  );
}

/** A long passage's words, cut where the original's runs end: what stands between two marks is sought in the original in
 *  its order, white space apart. `null` for every run where it isn't all found so. */
function recut(runs: readonly string[], now: string): readonly (string | null)[] {
  const none = runs.map(() => null);
  const was = runs.map(bare).join("");
  const parts = now.split(COVERED_MARK);
  /** Each stretch of the copy: where in the original it begins and ends, and where in the copy it begins. */
  const stretches: { readonly at: number; readonly to: number; readonly from: number; readonly text: string }[] = [];
  let [at, from] = [0, 0];
  for (const [n, text] of parts.entries()) {
    const words = bare(text);
    const isLast = n === parts.length - 1;
    const found = n === 0 ? 0 : isLast ? was.length - words.length : was.indexOf(words, at);
    if (found < at || !was.startsWith(words, found) || (isLast && found + words.length !== was.length)) return none;
    at = found + words.length;
    stretches.push({ at: found, to: at, from, text });
    from += text.length + COVERED_MARK.length;
  }
  /** Where in the copy the words after so many of the original's begin: past the mark, where they end within what is gone. */
  const cutAt = (end: number): number => {
    const next = stretches.find(({ to }) => to >= end);
    if (next === undefined) return now.length;
    let left = end - next.at;
    if (left <= 0) return next.from;
    for (const { 0: one, index } of next.text.matchAll(/\S/gu)) {
      left -= one.length;
      if (left <= 0) return next.from + index + one.length;
    }
    return next.from + next.text.length;
  };
  let [begun, ended] = [0, 0];
  return runs.map((run, n) => {
    ended += bare(run).length;
    const end = n === runs.length - 1 ? now.length : cutAt(ended);
    const text = now.slice(begun, end);
    begun = end;
    return text.trim() === "" ? null : text;
  });
}
const marksIn = (text: string): number => text.split(COVERED_MARK).length - 1;
const bare = (text: string): string => text.replace(/\s+/gu, "");

/** How many words are first sought together where a page's go on after a gap. */
const TOGETHER = 16;

/** A passage's words as the copy has them, with a mark in each gap. The copy itself has the mark where words are gone, but
 *  for a page of a PDF, which shows black there and in its text nothing, and a chart, which loses a cell's value. Where the gaps lie is told by the original's words, each word and each sign one by one; `null` where the copy's are
 *  not the original's without some, as where half a word was covered, or what is left is read in another order. */
export function markedAtGaps(was: string, now: string): string | null {
  const wordsOf = (text: string) => [...text.matchAll(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu)];
  const before = wordsOf(was).map(([one]) => one);
  const after = wordsOf(now);
  const goesOnAt = (n: number, least: number): number => {
    for (let most = TOGETHER; most > 0; most = Math.floor(most / 2)) {
      const sought = after.slice(n, n + most).map(([one]) => one);
      for (let at = least; at + sought.length <= before.length; at++)
        if (sought.every((one, i) => before[at + i] === one)) return at;
    }
    return -1;
  };
  let [out, from, at] = ["", 0, 0];
  for (const [n, { 0: word, index }] of after.entries()) {
    if (before[at] !== word) {
      at = goesOnAt(n, at);
      if (at < 0) return null;
      out += `${now.slice(from, index)}${COVERED_MARK}${/^[\p{L}\p{N}]/u.test(word) ? " " : ""}`;
      from = index;
    }
    at++;
  }
  return out + now.slice(from) + (at < before.length ? ` ${COVERED_MARK}` : "");
}

/** Reads the text of a copy from its file, `null` where it or the original can't be read. `cut` are the pages of a PDF on
 *  which something is covered, and `unread` those that show what no program read. `untold` are pages on which a member
 *  marked an area by hand and that show a picture as well: words may lie unseen beside the picture's, so whether the area
 *  took those meant can't be told, and nothing of such a page is given. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:8ghvb1 — Undetermined is a first-class answer
export async function textOfCopy(
  file: Uint8Array,
  copy: Uint8Array,
  format: RedactableFormat,
  charset: string | null,
  pages: {
    readonly cut: ReadonlySet<number>;
    readonly unread: ReadonlySet<number>;
    readonly untold: ReadonlySet<number>;
  },
): Promise<CopyText | null> {
  const original = await unitsIn(file, format, charset);
  // A copy's text is written as UTF-8, whatever the original's was.
  const own = await unitsIn(copy, format, null);
  if (original === null || own === null) return null;
  const now = byPassage(own);
  const units: ExtractedUnit[] = [];
  const leftOut: Extent[] = [];
  for (const [passage, was] of byPassage(original)) {
    const first = (was[0] as Read).place;
    const isUntold = first.kind === "pdf-page" && pages.untold.has(first.page);
    const read = isUntold ? [] : (now.get(passage) ?? []);
    const texts = read.length === 0 ? [] : fitted(was, read);
    was.forEach(({ place }, n) => {
      const text = texts[n] ?? null;
      if (text === null) leftOut.push(place);
      else units.push({ extent: place, text });
    });
  }
  return { units, leftOut, cut: [...pages.cut], unread: [...pages.unread] };
}
