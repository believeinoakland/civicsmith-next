// A public register's rows, which travel as extracts in the place of the file they stand in: which one a passage is of.

import type { CitedPassage, Material, RegisterExtract } from "../contract.ts";

export const rowQuoted = (material: Material | undefined, { address }: CitedPassage): RegisterExtract | null =>
  (material?.travels.as === "register_extract" ? material.travels.rows : []).find((row) => row.address === address) ??
  null;
