# What p9-docket leaves for others

`slice/docket`, written anew (harvest map §6 items 481 to 483), with its words in `edge/words`.

## Met

- `slice/docket`: "A home address in a document the team adds to a docket itself". Whoever files or places one says what it prints (`PrintedDetails`); until somebody has looked, and while something is still to be covered, it can't be placed, and a court order goes without its copy.

## Owed by others

- `slice/publication`: a place in a docket entry to say that parts of the copy it carries are covered, or why a home address is left visible in it; and that it is a copy cleaned of hidden details, which a document a member supplied goes as (`qjf9jf3er`, answered "As recommended." on 24 December 2026). It blocks the docket's cleaned copy below: until then only the members read the reason, and an owner is told before signing that the file goes as it was brought (`EntryTold.copy`). `main` has neither.
- `slice/case-preparation`, in its code: the values it gives with a late disclosure (`registerLateDisclosures`) are not named `edition` or `what`, which the docket's item gives beside them, `what` being the code it answered. No code yet.
- The screens: the form for a document the team adds asks what it prints of anybody's home, in the words `docket.printed-details`; before a signature, what `EntryTold.copy` and `DeletionTold.quotedIn` tell is shown, and with `citationsMoved` its `untold`: `screen.docket.*` has the sentences. No code yet.

## Owes

- `slice/docket`: carry the cleaned copy of a document a member supplied (`qjf9jf3er`), once an entry of `slice/publication` can say that it is one. Which file an entry carries is chosen in one place, `copyToCarry` (`src/record.ts`). What outsiders send still goes as they sent it.

## Must act

- `slice/docket` `FilingStated` -> `slice/action`: what it gives `fileFor` for an outcome or an order states `printed`, `null` where nobody has looked in the document or there is none.
- `slice/docket` * -> none: `edge/words` has the words, and `app/plane` gives `randomness` with the store it hands every package; `slice/understanding` and `slice/case-preparation` use nothing that changed.
