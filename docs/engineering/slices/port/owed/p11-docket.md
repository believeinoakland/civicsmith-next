# What p11-docket leaves for others

1. **Met:**
   - `p10-capture.md`: `documentsGone` -> `slice/docket`: in the contract of `slice/docket-signing` (`DOCKET_SIGNING_ITEMS`), whose code it is.
   - `p10-capture.md` and `p11-arrivals.md`, "Must act": `Arrived.fromCopy` and `ArrivalGiven.fromCopy` are asked, so a file cut from the team's redacted archive is never what somebody sent by the original's arrival, also once that archive is expunged; and `arrivalsUntold`, so a file that a limited archive brought once more counts as sent for whoever may see that archive.
   - `p11-arrivals.md`: `fileItem`, `ItemFiled`, `arrivalsGiven`: the arrival is kept with every response, and chosen or asked for.
   - `p11-arrivals.md`, "Must act": `withdrawnOf` is asked of a response by its own arrival alone, and holds it on `stands` and on `waits`; `unstated` is said (`senderUntold`) and holds nothing.
   - `p11-orders.md`: the third reason of `mayPublish` is built (`unlawful`); the acts and warnings owed by `slice/docket-signing` are in its contract.
   - `OWED.md`, `slice/docket`: a home address in a document the team adds to a docket is asked for (`PrintedDetails`), and bars the entry until it is answered.
2. **Owed by others:**
   - `intake/sources`: `sourcesOf` tells a member an arrival's instant and not the document it is an arrival of, so of a file cut from an archive two arrivals at one instant can't be told apart by it. `slice/docket` has a read of its own for a member who is asked (`arrivalsToName`); it blocks nothing.
   - `intake/sources`: `arrivalsGiven` leaves out an arrival of which a member said that no one gave it, so when an item so spoken of came to the inbox is told to nobody above. `slice/docket` shows its `reached` as `null` and asks the member instead of taking it for a response's; it blocks nothing.
   - `intake/capture`: `HeldDocument.redacted` tells what one redaction removed, and not from which original, though the same copy may be of several. `slice/docket` asks `redactionsOf` of each original instead, which only an op can wait for; it blocks nothing.
   - `slice/publication`: `foreseeEntry` says in which other forms the documents of an order's parts stand, and not which documents those are. `slice/docket-signing` needs them to tell an owner of redacted copies that the order doesn't reach (`EntryTold`'s `copiesApart`); of parts named by a fingerprint or an entry it can find them itself.
3. **Owes:**
   - `slice/docket-signing`: its code, its words and its start in `app/plane`. Until then no entry is placed, no order entered, no edition withdrawn or deleted, and nobody is told what a docket owes: `main` had these in `slice/docket`. `slice/docket`'s rows in `OWED.md` about `dropCarried`, `docketOwes`, `placeEntry` and the dialogs are its now.
   - `slice/docket-signing`: its words were taken out of `edge/words`, since a package without code has none there. They stand in `packages/edge/words/src/words` on `main` before this merge (four acts, five kinds of item, some thirty refusals), and fuller at 923b092d (`claude/p9-docket`): vocabularies for `ContactTold`, `CitedUntold` and what is owed, and the sentences `screen.docket.*`.
   - `slice/docket-signing`: `publishedLane` is registered in `app/plane` no more (`registerTimelineSource`, `published`), so a timeline shows nothing of a published case until it is built.
   - `slice/docket-signing`: what `filingFor` states is `null` also where the call isn't told it, a redacted copy having been purged; it must not say then that the words were expunged. Such a filing is held by `document_gone`.
   - `slice/docket`: a filing doesn't say that a court order holds its document, nor that the document was deleted as unlawful to hold. An owner learns it from `mayPublish`, as they prepare the entry.
4. **For the canon:**
   - Nothing: the entries of both packages are in it (`4wkpe7`, `7j5xwa`), and each package's `CLAUDE.md` holds its keys. This unit meets the notices `nexw7b107` and `nqvx91jp9` on `slice/docket`.

## Must act

- `slice/docket` `fileFor` -> `slice/action`: give what the filing rests on as `{ document, came }`, `came` being `null` until the member was asked; and where it is refused as `arrival_unclear`, ask them, by `arrivalsToName`, before the commit is tried again. It is asked too where the document has one arrival alone, a fetched one too, which came before the day the response did, which another filing came by or may have, an outcome or a statement on the same document among them, or of which it isn't known when it reached the team. A statement on a redacted copy is refused here as `copy_not_fitting`; `fileToDocket` files it.
- `slice/docket` `ArrivalShown`, `arrivalsToName` -> `slice/action`: each arrival says in `gave` whether a person gave it, no person did, or a member has still to say; those that no person gave are among them now, so the member must be shown which is which. What the original of a redacted copy came by isn't among them: no response can have come so. `reached` is `null` also of an inbox item of which a member said that no one gave it.
- `slice/docket` `StopsPlacing`, `registerPlacings` -> `slice/docket-signing`: it is called at every expunging of a filing, one with no entry under way or placed already too: take out what is held of any entry of that filing that stopped, and do nothing where there is none.
- `slice/docket` `docketExpungedUnderHold` -> `slice/action`: read `signingExpungedUnderHold` of `slice/docket-signing` beside it, for what was deleted from the published record and for reasons expunged there.
- `slice/docket` `registerLateDisclosures` -> `slice/case-preparation`: import it from `slice/docket-signing`, with that package's handle.
- `slice/docket` * -> none: every other item that went to `slice/docket-signing` is used by `app/plane` and `edge/words` alone, which this unit brings into step; the rest is new, or says more of what it promised already, as `restateFiling`, `FiledAlready` and `MayPublish`'s `file` do, which asks nothing of whoever uses them.
