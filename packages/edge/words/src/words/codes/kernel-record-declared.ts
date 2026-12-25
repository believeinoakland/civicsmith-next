// The words of `kernel/record-declared`'s codes.

import type * as Declared from "@civicsmith/kernel-record-declared";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Declared.UsesUnreadable>;

export const recordDeclared = vocabulary<Met>()({
  uses_unreadable: "It can't be told just now whether this document may be used.",
});
