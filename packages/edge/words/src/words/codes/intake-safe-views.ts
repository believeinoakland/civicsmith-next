// The words of `intake/safe-views`'s codes.

import type * as SafeViews from "@civicsmith/intake-safe-views";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<At<SafeViews.ViewShown, "view"> | At<SafeViews.ViewShown, "why"> | SafeViews.NoView>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "file-safety": ["waiting", "scanner_absent", "file_altered"],
} as const satisfies Elsewhere<Met>;

export const safeViews = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    pages: "Pages",
    picture: "Picture",
    cells: "Cells",
    text: "Text",
    not_begun: "Not begun",
    none: "None",
    kind_not_shown: "Files of this kind have no safe view.",
    encrypted: "It is locked with a password.",
    too_large: "It is too large.",
    not_drawable: "It can't be drawn.",
    not_drawn: "It could not be drawn.",
  },
  ELSEWHERE,
);
