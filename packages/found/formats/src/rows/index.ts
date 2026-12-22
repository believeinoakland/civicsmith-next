// The text of sheets and of delimited files: not read yet.

import { type OfficeReader, readerAbsent, type TextReader } from "../reader.ts";

/** Opens an XLSX or an ODS. */
export const openSheets: OfficeReader = readerAbsent;
/** Opens a delimited file. */
export const openDelimited: TextReader = readerAbsent;
