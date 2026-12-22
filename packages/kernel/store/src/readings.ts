// The readings many packages' tables share: of rows that name nothing an export's check follows, and of rows that are
// each one version of an item.
import type { Row, RowNames, TableReading } from "../contract.ts";

const NOTHING: RowNames = Object.freeze({
  names: Object.freeze([]),
  texts: Object.freeze([]),
  wholes: Object.freeze([]),
  history: Object.freeze([]),
  standsAt: Object.freeze([]),
});

export const SAYS_NOTHING: TableReading = Object.freeze({ says: Object.freeze([]), read: () => NOTHING });

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const versionsReading = (of: string, item: string, version: string, first = 1): TableReading =>
  Object.freeze({
    says: Object.freeze(["history"] as const),
    read: (row: Row): RowNames | null => {
      const name = row[item];
      const number = row[version];
      if (typeof name !== "string" || name === "") return null;
      if (typeof number !== "number" || !Number.isSafeInteger(number) || number < first) return null;
      const base = number === first ? null : String(number - 1);
      return {
        ...NOTHING,
        history: [{ item: `${of}:${name}`, entry: String(number), place: number - first + 1, base }],
      };
    },
  });
