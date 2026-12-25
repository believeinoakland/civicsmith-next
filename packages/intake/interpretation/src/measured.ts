// What is said of a document's data, and the rows by which documents that hold the same data are found: written with the
// stated reading, and taken away as it is withdrawn.
import type { CivilPeriod } from "@civicsmith/found-civil-time";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn } from "./state.ts";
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
 *  a share of the votes is no count of them. */
const wordsFor = (what: string): string => what.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");
/** By what data is found that measures the same over the same days; whose it is, is compared apart. */
export const findsData = ({ what }: C.DataMeasured, { start, end }: Pick<CivilPeriod, "start" | "end">): string =>
  `${start}/${end} ${wordsFor(what)}`;

type Of = { readonly document: string; readonly entered: number; readonly stated: string };
export function writeData(tx: Transaction, { document, entered, stated }: Of, data: readonly C.DataStated[]): void {
  const finds = data.flatMap(({ measures, period }) =>
    measures === null || period === null ? [] : [findsData(measures, period)],
  );
  for (const find of new Set(finds))
    runIn(
      tx,
      sql`INSERT INTO ${DATA_SAID} (find, entered, document, stated) VALUES (${find}, ${entered}, ${document}, ${stated})`,
    );
}
export const dropData = (tx: Transaction, stated: string): void =>
  void runIn(tx, sql`DELETE FROM ${DATA_SAID} WHERE stated = ${stated}`);
