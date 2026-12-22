// The text of sheets and of delimited files: their rows in blocks, and what stands beside them.

import type { OfficeReader } from "../reader.ts";
import { openOds } from "./ods.ts";
import { openXlsx } from "./xlsx.ts";

export { openDelimited } from "./delimited.ts";

/** Opens an XLSX or an ODS. */
export const openSheets: OfficeReader = (file) => (file.format === "ods" ? openOds(file) : openXlsx(file));
