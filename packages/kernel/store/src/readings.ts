// The reading of a table whose rows name nothing an export's check follows.
import type { RowNames, TableReading } from "../contract.ts";

const NOTHING: RowNames = Object.freeze({
  names: Object.freeze([]),
  texts: Object.freeze([]),
  wholes: Object.freeze([]),
  history: Object.freeze([]),
  standsAt: Object.freeze([]),
});

export const SAYS_NOTHING: TableReading = Object.freeze({ says: Object.freeze([]), read: () => NOTHING });
