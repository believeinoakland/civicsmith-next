// The words of `found/register-files`' codes: why a register's file can't be read, as a refusal or a reading that was cut
// tells it.

import type * as RegisterFiles from "@civicsmith/found-register-files";
import { type Codes, vocabulary } from "../../bind.ts";

export const registerFiles = vocabulary<Codes<RegisterFiles.FileUnread>>()({
  file_damaged: "The file is damaged, ends too early, or is no archive that can be opened.",
  not_in_archive: "The archive has no file of that name, or has several and none was named; or the file is no archive.",
  file_locked: "The file is locked with a password.",
  sheet_unknown: "The spreadsheet has no sheet of that name.",
  file_too_large: "The spreadsheet is larger than Civicsmith reads.",
  beginning_too_long: "The file's first row doesn't end within the part that is read to tell how it is written.",
  no_rows: "What came holds no headings, or nothing that reads as rows.",
});
