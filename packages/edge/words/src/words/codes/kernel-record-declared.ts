// The words of `kernel/record-declared`'s codes.

import type * as Declared from "@civicsmith/kernel-record-declared";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Declared.UsesUnreadable | At<Declared.CascadeEvent, "cause">>;

export const recordDeclared = vocabulary<Met>()({
  uses_unreadable: "It can't be told just now whether this document may be used.",
  gated_deletion: "Something it names was deleted for cause.",
  source_status: "What the record says of something it names has changed.",
  upstream_retraction: "Something published that it names was replaced or withdrawn.",
  substantive_annotation: "A note on something it names was answered with a change.",
  date_moved: "Something it names is now placed at another time.",
  participant_corrected: "Who took part in something it names, or which act that is, was put right.",
  event_withdrawn:
    "Something recorded of an event that it names, or of one linked to that, was withdrawn as a mistake, or was brought back.",
});
