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

/** What a reader of tables puts between two cells, or a heading and its cell. */
const MARK = /[\s|,;:="'\u2013\u2014-]/u;

/** Whether words are a row's cells, in their order, with nothing between but marks and the cells' own headings. */
export function isOfCells(quoted: string, { cells }: RegisterExtract): boolean {
  const said = plain(onlySeen(quoted));
  let at = 0;
  for (const { heading, written } of cells) {
    const cell = plain(onlySeen(written ?? ""));
    const named = plain(onlySeen(heading));
    if (cell === "") {
      // An empty cell may still be told by its heading.
      let next = at;
      while (MARK.test(said[next] ?? "")) next++;
      if (named !== "" && said.startsWith(named, next)) at = next + named.length;
      continue;
    }
    for (let past = false; !said.startsWith(cell, at); ) {
      if (!past && named !== "" && said.startsWith(named, at)) {
        at += named.length;
        past = true;
      } else if (MARK.test(said[at] ?? "")) at++;
      else return false;
    }
    at += cell.length;
  }
  return at > 0 && [...said.slice(at)].every((one) => MARK.test(one));
}

const blank = (words: string): boolean => plain(onlySeen(words)) === "";

/** The extracts that are not as they must be by themselves, by their document. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries its legal notice, and no donor list is exported from it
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
