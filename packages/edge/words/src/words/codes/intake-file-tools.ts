// The words of `intake/file-tools`'s codes.

import type * as FileTools from "@civicsmith/intake-file-tools";
import { type At, type Codes, vocabulary } from "../../bind.ts";

export const fileTools = vocabulary<Codes<At<FileTools.SecurityTool, "state">>>()({
  untested: "Not tested yet",
  on: "On",
  test_failed: "Failed its test",
  switched_off: "Switched off",
  handling_changed: "Off, because how it handles files has changed",
  not_offered: "No longer offered",
});
