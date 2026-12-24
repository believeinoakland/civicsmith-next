# What p9-docket leaves for others

`slice/docket`, written anew (harvest map §6 items 481 to 483), with its words in `edge/words`.

## Met

- `slice/docket`: a document that the team adds itself goes to a docket as the copy a published case would carry (`qjf9jf3er`, answered "As recommended." on 24 December 2026): one a member supplied cleaned of its hidden details, a photo without the camera's; the entry says so. What outsiders send goes as they sent it.
- `slice/docket`: "A home address in a document the team adds to a docket itself". Whoever files or places one says what it prints (`PrintedDetails`); until somebody has looked, and while something is still to be covered, it can't be placed, and a court order goes without its copy.
- `slice/docket`: what was put or carried of the file of a placing that stopped is dropped, by `docket-placing` (`dropCarried`; `OWED.md` names it for `slice/case-signing` too, which this doesn't touch).
- `slice/docket`, `intake/sources`: a response whose sender has withdrawn, once a member has recorded that (`withdrawnOf`), can't be listed; its owners are told, and one closes it as `withdrawn` (`declineFiling`). It is known by the arrival the response came by alone: nobody else's withdrawal, nor how else the same bytes came, changes it. The same sent again is owed anew. Decided under item 494, asked of Bob as `qa60sa6pq`.

## Owed by others

- `slice/publication`: a place in a docket entry to say that parts of the copy it carries are covered by a redaction, or why a home address is left visible in it. Until then only the members read the reason (a filing's in its statement, an owner's own in `placings`). `main` has neither. That a copy is cleaned of hidden details an entry now says (`EntryCopy`).
- `intake/capture`: in `documentsGone`, which other documents hold the bytes of the one that went (or its digest), on any ground but the confidential. Without it `slice/docket` can't tell a case's owners that what was removed is still published where the edition or the entry has it as another document of the same bytes. Until then whoever may act on that other document is told by capture's own item, and the owners by the docket once that document is given up too.
- `slice/publication` or `slice/case-preparation`: a later edition that brings a document an order withholds under its other fingerprint (sealed in an edition, plain in a docket entry, or the other way) is not refused as `material_under_order`, since the published record knows a document by the fingerprint stated. `slice/docket` refuses it of its own entries, and tells an owner who enters an order of the other form (`EntryTold.otherForms`).
- `slice/content`, in its contract: that `readCopy` answers the scheduler's context, which `docket-placing` rests on (its code does, and `test/copies.test.ts` of the docket proves it), and that a mark made in the very instant of `carriageLapsed`'s `since` counts as one made since.
- `slice/case-preparation`, in its code: the values it gives with a late disclosure (`registerLateDisclosures`) are not named `edition` or `what`, which the docket's item gives beside them, `what` being the code it answered. No code yet.
- The screens: the form for a document the team adds asks what it prints of anybody's home, in the words `docket.printed-details`; before a signature, what `EntryTold.copy` (its `cleaned` too: `screen.docket.copy-cleaned`, `screen.docket.copy-photo`) and `DeletionTold.quotedIn` tell is shown, with where the entry's address or archive copy may show the original (`EntryTold.pointsToOriginal`: `screen.docket.points-to-original`), the other forms of a document that an order names (`EntryTold.otherForms`: `screen.docket.order-other-forms` where `here`, else `-elsewhere`, and `screen.docket.order-end-other-forms` for the end of a hold), and with `citationsMoved` its `untold`: `screen.docket.*` has the sentences. No code yet.

## Must act

- `slice/publication` `EntryCapture`, `EntryBody` -> none: a docket entry states `sealed` and `copy` too, and `slice/import` and `slice/public-read` read entries whole; `slice/docket` is in step.
- `slice/publication` `OrderedPart` -> none: an order may name what an entry brought by the digest of the file it carries as well.
- `slice/publication` * -> none: the other items' comments say what became of these two.
- `slice/publication` `casesResting` -> none: an entry with a sealed fingerprint is told of by `slice/docket`'s `restingReader`, which the root registers beside it.
- `slice/docket` `FilingStated` -> `slice/action`: what it gives `fileFor` for an outcome or an order states `printed`, `null` where nobody has looked in the document or there is none.
- `intake/sources` `withdrawnOf`, `Withdrawn`, `ArrivalNamed`, `arrivalOfItem` -> none: new; `slice/docket` alone uses them, and is in step.
- `slice/docket` `PlacingBar`, `DeclinedFor`, `DocketOwesCode`, `Owed`, `DOCKET_ITEMS` -> none: a response its sender withdrew has a bar, a reason and a code of its own; `edge/words` has their words.
- `slice/docket` `fileToDocket`, `FiledAlready` -> none: filing never answered `files_unavailable`, so it is refused with it no more; a document whose place a redacted copy took is filed already.
- `slice/docket` `prepareEntry`, `FilingBarred`, `ListingAsked`, `FilingAct`, `expungeFromDocket` -> none: they say in full what an order names, how a filed order is entered, who is told of a member's act, and what stays of an expunged filing; `slice/action` and `app/plane` use none of it.
- `slice/publication` `MaterialUnderOrder` -> none: a court order that goes without its copy is not refused with it.
- `slice/docket` * -> none: `edge/words` has the words, and `app/plane` gives `randomness` with the store it hands every package; `slice/understanding` and `slice/case-preparation` use nothing that changed.
