// PowerPoint decks: refused by code, since there is no reader.

import { type OfficeReader, readerAbsent } from "../reader.ts";

/** Opens a PPTX. */
export const openPptx: OfficeReader = readerAbsent;
