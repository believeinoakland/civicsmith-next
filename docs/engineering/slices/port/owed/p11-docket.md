# What p11-docket leaves for others

1. **Met:**
   - `p10-capture.md`: `documentsGone` -> `slice/docket`: in the contract of `slice/docket-signing` (`DOCKET_SIGNING_ITEMS`), whose code it is.
   - `p11-arrivals.md`: `fileItem`, `ItemFiled`, `arrivalsGiven`: the arrival is kept with every response, and chosen or asked for.
   - `p11-arrivals.md`, "Must act": `withdrawnOf` is asked of a response by its own arrival alone, and holds it on `stands` and on `waits`; `unstated` is said (`senderUntold`) and holds nothing.
   - `p11-orders.md`: the third reason of `mayPublish` is built (`unlawful`); the acts and warnings owed by `slice/docket-signing` are in its contract.
   - `OWED.md`, `slice/docket`: a home address in a document the team adds to a docket is asked for (`PrintedDetails`), and bars the entry until it is answered.
2. **Owed by others:**
   - `intake/sources`: `sourcesOf` tells a member an arrival's instant and not the document it is an arrival of, so of a file cut from an archive two arrivals at one instant can't be told apart by it. `slice/docket` has a read of its own for a member who is asked (`arrivalsToName`); it blocks nothing.
3. **Owes:**
   - `slice/docket`: a filing doesn't say that a court order holds its document, nor that the document was deleted as unlawful to hold. An owner learns it from `mayPublish`, as they prepare the entry.

## Must act

- `slice/docket` `fileFor` -> `slice/action`: give what the filing rests on as `{ document, came }`, `came` being `null` until the member was asked; and where it is refused as `arrival_unclear`, ask them, by `arrivalsToName`, before the commit is tried again.
- `slice/docket` `docketExpungedUnderHold` -> `slice/action`: read `signingExpungedUnderHold` of `slice/docket-signing` beside it, for what was deleted from the published record and for reasons expunged there.
- `slice/docket` `registerLateDisclosures` -> `slice/case-preparation`: import it from `slice/docket-signing`, with that package's handle.
- `slice/docket` * -> none: every other item that went to `slice/docket-signing` is used by `app/plane` and `edge/words` alone, which this unit brings into step; the rest is new, or says more of what it promised already, as `restateFiling`, `FiledAlready` and `MayPublish`'s `file` do, which asks nothing of whoever uses them.
