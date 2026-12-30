// What obligations' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import {
  type OwnerReadings,
  type Row,
  SAYS_NOTHING,
  type TableReading,
  versionsReading,
} from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  CHANGED,
  EVENTS_UNREAD,
  EXPUNGED,
  MATCH,
  OBLIGATION,
  PROPOSAL,
  RUN,
  SOURCE_SAID,
  TRANSITION,
  USE_LINK,
  VERSION,
} from "./tables.ts";

// An obligation's row says which of its versions it stands at, by the name the versions' own reading gives it.
// canon:hv0erp — An export carries its own manifest and is checked on both sides
const OBLIGATION_READING: TableReading = Object.freeze({
  says: Object.freeze(["standsAt"] as const),
  read: ({ id, version }: Row) =>
    typeof id === "string" && Number.isSafeInteger(version)
      ? {
          names: [],
          texts: [],
          wholes: [],
          history: [],
          standsAt: [{ item: `obligation:${id}`, entry: String(version) }],
        }
      : null,
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const OBLIGATIONS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [OBLIGATION.name]: OBLIGATION_READING,
    [VERSION.name]: versionsReading("obligation", "obligation", "version"),
    [MATCH.name]: SAYS_NOTHING,
    [TRANSITION.name]: SAYS_NOTHING,
    [SOURCE_SAID.name]: SAYS_NOTHING,
    [USE_LINK.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
    [RUN.name]: SAYS_NOTHING,
    [EVENTS_UNREAD.name]: SAYS_NOTHING,
    [CHANGED.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
