// The words of the codes `kernel/record` passes on: they stand with `kernel/record-declared`'s, and a screen may ask for
// them by either package.

import type * as TheRecord from "@civicsmith/kernel-record";
import { type Codes, vocabulary } from "../../bind.ts";

type Met = Codes<TheRecord.UsesUnreadable>;

export const record = vocabulary<
  Met,
  Record<never, never>,
  { readonly "record-declared": readonly ["uses_unreadable"] }
>()({}, { "record-declared": ["uses_unreadable"] });
