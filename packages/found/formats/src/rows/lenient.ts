// A reader written for the strict scanner of a workbook's cells, told a part by the one that reads what a damaged part
// still holds.

import type { PartReader } from "../office/scan.ts";
import type { XmlReader } from "../xml.ts";

/** `reader` as the scanner of an office document's parts tells it: an element that closes itself is closed. No
 * namespace is told. */
export const lenient = (reader: XmlReader): PartReader => ({
  open(name, attrs, empty) {
    reader.open(name, attrs.all(), empty, null);
    if (empty) reader.close(name, null);
  },
  close: (name) => reader.close(name, null),
  text: (text) => reader.text(text),
});
