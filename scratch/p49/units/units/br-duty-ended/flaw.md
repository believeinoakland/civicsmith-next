In a case's own document (`slice/case-document`), a leg on an occurrence prints "Fell due: {due}" (`label.due` in src/words.ts, from src/content.ts; src/evidence.ts gives the same day to the checking of sentences). Two things in it can be untrue:

1. Of a duty that is still pending, the day is given and lies ahead, so the document says "Fell due" of a day that has not come.
2. Of a duty that nothing is owed for (its law ended first, its event was canceled, or it was excused), `due` is `null`, and the document says "Fell due: undetermined", though it is known that it never fell due.

What to do: word the line "Due", which is true before and after the day, as the published page now does (`screen.published.fell-due` of `edge/words`). For the second, `CitedOccurrence.due` of `slice/case-facts` has to tell "nothing is owed" apart from "undetermined"; `slice/case-checks` (`occurrenceStated`) knows which it is by the occurrence's state. The comment on `CitedOccurrence` says `null` where undetermined, and should name the other reason too. Whether a case may also give the day its law ended turns on whether what says so goes along with the case.
