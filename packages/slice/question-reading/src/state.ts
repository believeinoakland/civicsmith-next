// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// Which one place answers each fact. Everything else asks there.
//
//   what is asked                                            answered by
//   the question as it is held, and whether a call sees it   `heldQuestion` of `slice/question-keeping`
//   whether a call sees what a leg names                     `targetsSeen` of `slice/question-keeping`
//   to whom that is limited                                  `limitOf` (`now.ts`), over its `targetLimit`
//   how a thing named stands with its owner                  `nowOf` (`now.ts`)
//   what became of it since a leg was written                `raisedOn` (`now.ts`), by the table `CONDITIONS`
//   what a leg on it earns                                   `earnsOf` (`earns.ts`)
//   whether a leg may rest there                             `judge.ts`, by `refusalNow`
//   the facts the grading method is given of a leg           `readLeg` (`legs.ts`)
//   which findings a finding comes to rest on                `walk` (`walk.ts`)
//   what of a leg a call is shown                            `basisShown` (`show.ts`)
//
// What goes through states here. A question's, a version's and a hunch's are `slice/question-keeping`'s.
//
//   the letters kept for a search   what moves them                                      they stand then
//   none                            the question is asked; a copy is put back            owed
//   stood                           it changes or is flagged, or what it rests on does   owed; the old are answered
//   owed                            the consumer works them out                          stood
//   any                             the question is purged                               none
//
//   a condition of a leg            what moves it                                        it is told
//   none                            its owner tells the move, and the leg's `compared`   yes, beside every strength
//                                     doesn't have it
//   told                            a member's act writes the leg anew (`citableStill`)  no: `compared` has it now
//   told                            its owner tells the move no longer                   no
//   none, or told                   a later move of its kind                             yes, as another move
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";

export class State {
  readonly given: C.QuestionReadingStart;
  accepted: C.AcceptedFindingReader | null = null;
  suggested: C.SuggestedVersionReader | null = null;
  constructor(given: C.QuestionReadingStart) {
    this.given = given;
  }
  static of(handle: C.QuestionReading | State): State {
    if (!(handle instanceof State)) throw new TypeError("question-reading: the handle is not this package's");
    return handle;
  }
  /** The context every fact is read under, so that the letters of a question are the same whoever asks. */
  get whole(): CallContext {
    return this.given.whole();
  }
  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The present to the second, as `substrate/obligations` takes an instant. */
  second(): string {
    return `${this.instant().slice(0, 19)}Z`;
  }
}
