# What p11-docket leaves for others

1. **Met:**
   - `p10-capture.md`: `documentsGone` -> `slice/docket`: in the contract of `slice/docket-signing` (`DOCKET_SIGNING_ITEMS`), whose code it is.
   - `p10-capture.md` and `p11-arrivals.md`, "Must act": `Arrived.fromCopy` and `ArrivalGiven.fromCopy` are asked, so a file cut from the team's redacted archive is never what somebody sent by the original's arrival, also once that archive is expunged, whether or not anything still tells that the team made it; and `arrivalsUntold`, so a file that a limited archive brought once more counts as sent for whoever may see that archive.
   - `p11-arrivals.md`: `fileItem`, `ItemFiled`, `arrivalsGiven`: the arrival is kept with every response, and chosen or asked for.
   - `p11-arrivals.md`, "Must act": `withdrawnOf` is asked of a response by its own arrival alone, and holds it on `stands` and on `waits`; `unstated` is said (`senderUntold`) and holds nothing.
   - `p11-orders.md`: the third reason of `mayPublish` is built (`unlawful`); the acts and warnings owed by `slice/docket-signing` are in its contract.
   - `OWED.md`, `slice/docket`: a home address in a document the team adds to a docket is asked for (`PrintedDetails`), and bars the entry until it is answered.
2. **Owed by others:**
   - `intake/sources`: `sourcesOf` tells a member an arrival's instant and not the document it is an arrival of, so of a file cut from an archive two arrivals at one instant can't be told apart by it. `slice/docket` has a read of its own for a member who is asked (`arrivalsToName`); it blocks nothing.
   - `intake/sources`: `arrivalsGiven` leaves out an arrival of which a member said that no one gave it, so when an item so spoken of came to the inbox is told to nobody above. `slice/docket` shows its `reached` as `null` and asks the member instead of taking it for a response's; it blocks nothing.
   - `intake/capture`: `HeldDocument.redacted` tells what one redaction removed, and not from which original, though the same copy may be of several. `slice/docket` asks `redactionsOf` of each original instead, which only an op can wait for; it blocks nothing.
3. **Owes:**
   - `slice/docket`: a filing doesn't say that a court order holds its document, nor that the document was deleted as unlawful to hold. An owner learns it from `mayPublish`, as they prepare the entry.

## Must act

- `slice/docket` `fileFor` -> `slice/action`: give what the filing rests on as `{ document, came }`, `came` being `null` until the member was asked; and where it is refused as `arrival_unclear`, ask them, by `arrivalsToName`, before the commit is tried again. It is asked too where the document has one arrival alone, a fetched one too, which came before the day the response did, which another filing came by or may have, an outcome or a statement on the same document among them, or of which it isn't known when it reached the team. A statement on a redacted copy is refused here as `copy_not_fitting`; `fileToDocket` files it.
- `slice/docket` `ArrivalShown`, `arrivalsToName` -> `slice/action`: each arrival says in `gave` whether a person gave it, no person did, or a member has still to say; those that no person gave are among them now, so the member must be shown which is which. What the original of a redacted copy came by isn't among them: no response can have come so. `reached` is `null` also of an inbox item of which a member said that no one gave it.
- `slice/docket` `PrintedDetails` -> `slice/action`, `slice/docket-signing`: offer or take `covered` for a document that is itself a redacted copy, or a photo that goes as a copy with areas covered. Of a file cut from a redacted archive it is read as `to_cover`: a member who finds nothing left uncovered in it says `none`.
- `slice/docket` `StopsPlacing`, `registerPlacings` -> `slice/docket-signing`: it is called at every expunging of a filing, one with no entry under way or placed already too: take out what is held of any entry of that filing that stopped, and do nothing where there is none.
- `slice/docket` `docketExpungedUnderHold` -> `slice/action`: read `signingExpungedUnderHold` of `slice/docket-signing` beside it, for what was deleted from the published record and for reasons expunged there.
- `slice/docket` `registerLateDisclosures` -> `slice/case-preparation`: import it from `slice/docket-signing`, with that package's handle.
- `slice/docket` * -> none: every other item that went to `slice/docket-signing` is used by `app/plane` and `edge/words` alone, which this unit brings into step; the rest is new, or says more of what it promised already, as `restateFiling`, `FiledAlready` and `MayPublish`'s `file` do, which asks nothing of whoever uses them.
