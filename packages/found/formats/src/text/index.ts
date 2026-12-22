// Plain text, JSON and XML: not read yet.

import { readerAbsent, type TextReader } from "../reader.ts";

/** Opens a plain text, a JSON or an XML file. */
export const openText: TextReader = readerAbsent;
