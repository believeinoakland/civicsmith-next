// The words of `slice/reevaluation`'s codes.

import type * as Reevaluation from "@civicsmith/slice-reevaluation";
import { type AnswerOf, type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<Reevaluation.CauseCode | At<AnswerOf<typeof Reevaluation.expungeFromReevaluations>, "expunged">>;

/** Why a finding is to be looked at again, each said of what it rests on, but for the last few, which are of the finding
 *  itself. */
export const reevaluation = vocabulary<Met>()({
  set_aside: "The question it rests on was set aside.",
  reopened: "The question it rests on was reopened.",
  concluded_anew: "The question it rests on was concluded anew.",
  out_of_use: "The document it rests on is being held back.",
  gone: "What it rests on is gone.",
  account_withdrawn: "The member took back the account it rests on.",
  source_moved: "Something new was said of the source it rests on.",
  annotated: "A note on what it rests on was answered with a change.",
  date_moved: "Something it rests on is now placed at another time.",
  participant_corrected: "Who took part in something it rests on, or which act that is, was put right.",
  event_withdrawn:
    "Something recorded of an event that it rests on, or of one linked to that, was withdrawn as a mistake, or was brought back.",
  norm_superseded: "The rule it rests on was replaced.",
  obligation_revised: "The duty it rests on was changed.",
  obligation_withdrawn: "The duty it rests on was withdrawn.",
  occurrence_moved: "The duty it rests on stands otherwise than when it was cited.",
  calculation_stale: "What a calculation it rests on is worked out from has changed.",
  underived: "A connection it rests on can't be worked out any more.",
  acceptance_ended: "Your team no longer accepts the other team's finding it rests on.",
  flagged: "A member flagged the other team's case it rests on.",
  rests_on_weaker: "The question it rests on now reads weaker.",
  later_edition: "The case it cites has a later edition.",
  edition_withdrawn: "The edition it cites was withdrawn.",
  record_flagged: "Something it rests on, or rested on, changed.",
  found_wrong: "Two things couldn't both be true, and what it rests on was found to be the wrong one.",
  found_wrong_unseen:
    "Something you can't see contradicted what it rests on, and what it rests on was found to be wrong.",
  weakened: "It now reads weaker than the published edition says.",
  contested: "Somebody outside your team contests the published edition.",
  conflict_found: "Something was found that contradicts it, and the published edition doesn't say so.",
  conflict_found_unseen:
    "Something you can't see was found that contradicts it, and the published edition doesn't say so.",
  not_said:
    "This was done as far as it may be. Whether there were any words, or a litigation hold keeps them, is never said.",
});
