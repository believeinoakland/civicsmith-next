// Web pages: refused by code, since there is no reader.

import { readerAbsent, type TextReader } from "../reader.ts";

/** Opens a web page. */
export const openHtml: TextReader = readerAbsent;
