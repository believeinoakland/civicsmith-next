// What is done over the package's own tables once a team's copy is put back.
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { FILE, FILE_GIVEN, SWEEP, TABLES } from "./tables.ts";
import { notWritten } from "./unwritten.ts";

export const captureRebuild: typeof C.captureRebuild = () => ({
  owner: PACKAGE_NAME,
  tables: TABLES.filter((table) => table.derivedFrom.length > 0).map((table) => table.name),
  inPart: [FILE_GIVEN, SWEEP, FILE].map((table) => table.name),
  rebuild: () => notWritten("captureRebuild"),
});
