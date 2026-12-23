// A public register's rows, which travel as extracts in the place of the file they stand in: which one a passage is of,
// and whether what is quoted is its cells.

import type { CaseDocument, CitedPassage, Material, RegisterExtract } from "../contract.ts";
import { plain } from "./stated.ts";
import { onlySeen } from "./visible.ts";

export const rowsOf = ({ travels }: Material): readonly RegisterExtract[] =>
  travels.as === "register_extract" ? travels.rows : [];

/** The row a passage is of, or `null` where its document travels otherwise or has none of that place. */
export const rowQuoted = (material: Material | undefined, { address }: CitedPassage): RegisterExtract | null =>
  (material === undefined ? [] : rowsOf(material)).find((row) => row.address === address) ?? null;

/** What a reader of tables puts between two cells, or a heading and its cell. `plain` makes every dash a hyphen. */
const MARK = /[\s|,;:="'-]/u;
const FIGURE_NEXT = /^[-(]?\s?[\p{Sc}.\d]/u;

/** Whether what stands between two things quoted parts them and changes neither: a dash that touches one, or stands
 *  before a figure, may be read as its minus, and a comma, a colon or an apostrophe between two digits as one number's. */
function parts(before: string, gap: string, after: string): boolean {
  if (gap === "" && before !== "" && after !== "") return false;
  if (/(?<! )-|-(?! )/.test(gap) || (gap.includes("-") && FIGURE_NEXT.test(after))) return false;
  return !(/^[,:']$/.test(gap) && /\d$/.test(before) && /^\d/.test(after));
}

/** Whether words are a row's cells, in their order, with nothing between but marks and the cells' own headings. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export function isOfCells(quoted: string, { cells }: RegisterExtract): boolean {
  const said = plain(onlySeen(quoted));
  let at = 0;
  /** Passes over marks and then one of these, the first that stands there, and returns which, or `null` for none. */
  const pass = (...wanted: readonly string[]): string | null => {
    for (let next = at; ; next++) {
      const found = wanted.find((one) => one !== "" && said.startsWith(one, next));
      if (found !== undefined && parts(said.slice(0, at), said.slice(at, next), said.slice(next))) {
        at = next + found.length;
        return found;
      }
      if (!MARK.test(said[next] ?? "")) return null;
    }
  };
  for (const { heading, written } of cells) {
    const cell = plain(onlySeen(written ?? ""));
    const named = plain(onlySeen(heading));
    // An empty cell may still be told by its heading.
    if (cell === "") pass(named);
    else if (pass(cell, named) !== cell && pass(cell) !== cell) return false;
  }
  const rest = said.slice(at);
  return at > 0 && parts(said.slice(0, at), rest, "") && [...rest].every((one) => MARK.test(one));
}

const blank = (words: string): boolean => plain(onlySeen(words)) === "";

/** What `slice/registers` writes in a cell where part of it was left out as the file arrived. */
const LEFT_OUT = ["[telephone number left out]", "[street address left out]"] as const;

/** Whether a row's file is not stated as it must be: by its digest and its size, or, of an answer alone, by neither. The
 *  digest of an answer of one row lets what was left out of the row be found by trying, and its size how long that is. An
 *  answer may have lost what the extract doesn't show, so one that states neither is never wrong. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
function isFileMisstated({ cells, leftOut, file }: RegisterExtract): boolean {
  if ((file.sha256 === null) !== (file.bytes === null)) return true;
  if (file.of !== "answer") return file.sha256 === null;
  const isLessened =
    leftOut.length > 0 ||
    cells.some(({ written }) => written === null || LEFT_OUT.some((mark) => written.includes(mark)));
  return isLessened && file.sha256 !== null;
}

/** The extracts that are not as they must be by themselves, by their document. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function unsoundExtracts({ materials, chain }: CaseDocument): readonly Material[] {
  const cited = new Set(
    chain.flatMap(({ legs }) =>
      legs.flatMap((leg) =>
        "passages" in leg ? leg.passages.map(({ capture, address }) => `${capture} ${address}`) : [],
      ),
    ),
  );
  return materials.filter((material) => {
    if (material.travels.as !== "register_extract") return false;
    const { rows } = material.travels;
    return (
      material.is !== "document" ||
      new Set(rows.map(({ address }) => address)).size !== rows.length ||
      rows.some(({ address }) => !cited.has(`${material.sha256} ${address}`)) ||
      rows.some(isFileMisstated) ||
      rows.some(({ register, cells, useLimit }) =>
        [
          register.name,
          register.source,
          register.address,
          ...cells.map(({ heading }) => heading),
          ...(useLimit === null ? [] : [useLimit.law, useLimit.words]),
        ].some(blank),
      )
    );
  });
}
