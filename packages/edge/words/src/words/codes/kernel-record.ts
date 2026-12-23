// The words of `kernel/record`'s codes.

import type * as Record from "@civicsmith/kernel-record";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Record.UsesUnreadable>;

export const record = vocabulary<Met>()({
  uses_unreadable: "It can't be told just now whether this document may be used.",
});
