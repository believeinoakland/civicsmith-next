// Plain text, JSON and XML: refused by code, since there is no reader.

import { readerAbsent, type TextReader } from "../reader.ts";

/** Opens a plain text, a JSON or an XML file. */
export const openText: TextReader = readerAbsent;
