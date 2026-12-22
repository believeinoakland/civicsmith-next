// Word documents: refused by code, since there is no reader.

import { type OfficeReader, readerAbsent } from "../reader.ts";

/** Opens a DOCX. */
export const openDocx: OfficeReader = readerAbsent;
