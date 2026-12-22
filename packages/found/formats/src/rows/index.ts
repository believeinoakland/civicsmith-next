// The text of sheets and of delimited files: refused by code, since there is no reader.

import { type OfficeReader, readerAbsent, type TextReader } from "../reader.ts";

/** Opens an XLSX or an ODS. */
export const openSheets: OfficeReader = readerAbsent;
/** Opens a delimited file. */
export const openDelimited: TextReader = readerAbsent;
