// The words of `slice/held-copies`'s codes: how it stands that a hold's locked copies are taken out for a lawyer.

import type * as HeldCopies from "@civicsmith/slice-held-copies";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<HeldCopies.TakingStands | HeldCopies.OwnFileStands>;

export const heldCopies = vocabulary<Met>()({
  asked: "Asked for, and waiting for an administrator",
  agreed: "Agreed to, and ready 24 hours after that",
  open: "Ready to be downloaded",
  suspended: "Suspended, since whoever asked or whoever agreed can't take part now",
  stopped: "Stopped",
  over: "Over",
  offered: "You can make it",
  waiting: "Made, and ready 24 hours after that",
  ready: "Ready to be downloaded",
});
