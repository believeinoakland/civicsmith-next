// OpenDocument decks: refused by code, since there is no reader.

import { type OfficeReader, readerAbsent } from "../reader.ts";

/** Opens an ODP. */
export const openOdp: OfficeReader = readerAbsent;
