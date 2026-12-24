// What the exported rows name; and what here rests on documents.
import type { Id } from "@civicsmith/kernel-grammar";
import type { RestingReader } from "@civicsmith/kernel-record";
import { type OwnerReadings, type RowNames, SAYS_NOTHING, sql, type TableReading } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { filingHeld } from "./filing.ts";
import { State } from "./state.ts";
import { ACT, PLACED, TABLES } from "./tables.ts";

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
const ACTS: TableReading = {
  says: ["history"],
  read({ filing, place }) {
    if (typeof filing !== "string" || !Number.isSafeInteger(place) || Number(place) < 1) return null;
    const at = Number(place);
    const entry = (n: number) => `${filing}#${n}`;
    return {
      ...NOTHING,
      history: [{ item: filing, entry: entry(at), place: at, base: at === 1 ? null : entry(at - 1) }],
    };
  },
};
export const DOCKET_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [
        table.name,
        table === ACT ? ACTS : SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Each filing that rests on one of the documents, or did before a redacted copy took its place, and that no member took
 *  back; and each entry placed that carries one, by its filing, or by its placing where it has none. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader =
  (handle: C.Docket): RestingReader =>
  (documents) => {
    const state = State.of(handle);
    const resting = documents.flatMap((document) => [
      ...state
        .rows(sql`SELECT DISTINCT filing FROM ${ACT} WHERE document = ${document}`)
        .filter(({ filing }) => filingHeld(state, String(filing))?.ended?.did !== "taken_back")
        .map(({ filing }) => filing),
      ...state
        .rows(sql`SELECT coalesce(filing, placing) AS id FROM ${PLACED} WHERE document = ${document}`)
        .map(({ id }) => id),
    ]);
    return [...new Set(resting)] as unknown as readonly Id<string>[];
  };
