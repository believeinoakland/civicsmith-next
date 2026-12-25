// What is said of a document's data, and the rows by which documents that hold the same data are found: written with the
// stated reading, and taken away as it is withdrawn.
import type { CivilPeriod } from "@civicsmith/found-civil-time";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, type State } from "./state.ts";
import { DATA_SAID } from "./tables.ts";

/** Where the document says each thing that is said of its data; what it doesn't say is left out. */
export const saidOf = ({
  measures,
  period,
  standing,
}: C.DataStated): readonly ({ readonly says: string } & C.SaidAt)[] =>
  Object.entries({ measures, period, standing }).flatMap(([says, said]) =>
    said === null ? [] : [{ says, place: said.place, quote: said.quote }],
  );

/** The words for what is counted, as two are compared: whatever their case and the space between them. A sign stays, since
 *  a share of the votes is no count of them, and so does a raised figure or a fraction: "10²" is not "102". */
export const wordsFor = (what: string): string => what.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " ");
/** By what data is found that measures the same over the same days; whose it is, is compared apart (`states.ts`). */
export const findsData = ({ what }: C.DataMeasured, { start, end }: Pick<CivilPeriod, "start" | "end">): string =>
  `${start}/${end} ${wordsFor(what)}`;

/** The rows of data whose words for what is counted stand somewhere in a title, as `wordsFor` writes it; whether as whole
 *  words is still to be seen. */
export const measuredIn = (state: State, title: string): readonly Row[] =>
  state.rows(
    sql`SELECT document, stated, n, subjects FROM ${DATA_SAID} WHERE instr(${title}, substr(find, instr(find, ' ') + 1)) > 0 ORDER BY entered DESC, document DESC`,
  );

type Of = { readonly document: string; readonly entered: number; readonly stated: string };
/** Writes the rows of what one reading says of data, in place of any it had: one for each datum that can be compared. */
export function writeData(tx: Transaction, { document, entered, stated }: Of, data: readonly C.DataStated[]): void {
  dropData(tx, stated);
  for (const [n, { measures, period, standing }] of data.entries())
    if (measures !== null && period !== null)
      runIn(
        tx,
        sql`INSERT INTO ${DATA_SAID} (find, entered, document, stated, n, subjects, standing) VALUES (${findsData(measures, period)}, ${entered}, ${document}, ${stated}, ${n}, ${JSON.stringify(measures.of)}, ${standing?.is ?? null})`,
      );
}
export const dropData = (tx: Transaction, stated: string): void =>
  void runIn(tx, sql`DELETE FROM ${DATA_SAID} WHERE stated = ${stated}`);
