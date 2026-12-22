// OpenDocument texts: refused by code, since there is no reader.

import { type OfficeReader, readerAbsent } from "../reader.ts";

/** Opens an ODT. */
export const openOdt: OfficeReader = readerAbsent;
