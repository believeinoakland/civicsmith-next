// The words of `slice/restore`'s codes.

import type * as Restore from "@civicsmith/slice-restore";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Restore.Misfit | Restore.NotCarried | Restore.RestoreStep>;

export const restore = vocabulary<Met>()({
  table_unknown: "This Civicsmith does not have this part of the record.",
  table_newer: "This part of the record comes from a newer release.",
  table_not_rebuilt: "This part of the record can't be put back.",
  table_only_locked:
    "This is about your team's sources, or about who gave something. It leaves only locked, and the copy holds it unlocked, so it is not put back.",
  table_repeated: "The copy names this part of the record twice.",
  never_leaves: "This is never copied out, so it has to be set up again.",
  only_locked:
    "This is about your team's sources, or about who gave something. It leaves only locked, in a complete copy, so it has to be recorded again.",
  kept_closed:
    "This is about your team's sources, or about who gave something. Whatever of it members locked comes back closed, and each of them opens what they may see.",
  in_part: "Only some of this was copied out.",
  unstated: "The copy does not say what became of this.",
  withheld: "The copy was made without this.",
  parts: "Reading the list of contents",
  copy: "Taking in the copy",
  judged: "Checked",
  refused: "Refused",
  written: "Put back",
  rebuilt: "Working out the rest again",
  completed: "Finished",
});
