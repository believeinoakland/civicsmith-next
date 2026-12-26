// The words of `found/row-changes`'s codes, which `slice/follow-readings` answers with.

import type * as RowChanges from "@civicsmith/found-row-changes";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<At<RowChanges.RowChanged, "became"> | At<RowChanges.RowChanged, "why">>;

export const rowChanges = vocabulary<Met>()({
  added: "Added",
  removed: "Taken off",
  changed: "Changed",
  undetermined: "Undetermined",
  key_missing: "because a row has nothing to tell it by",
  key_repeated: "because two rows can't be told apart",
});
