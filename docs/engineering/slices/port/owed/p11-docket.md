# What p11-docket leaves for others

1. **Met:**
   - `p10-capture.md`: `documentsGone` -> `slice/docket`: in the contract of `slice/docket-signing` (`DOCKET_SIGNING_ITEMS`), whose code it is.
   - `p11-arrivals.md`: `fileItem`, `ItemFiled`, `arrivalsGiven`: the arrival is kept with every response, and chosen or asked for.
   - `p11-arrivals.md`, "Must act": `withdrawnOf` is asked of a response by its own arrival alone, and holds it on `stands` and on `waits`; `unstated` is said (`senderUntold`) and holds nothing.
   - `p11-orders.md`: the third reason of `mayPublish` is built (`unlawful`); the acts and warnings owed by `slice/docket-signing` are in its contract.
   - `OWED.md`, `slice/docket`: a home address in a document the team adds to a docket is asked for (`PrintedDetails`), and bars the entry until it is answered.
2. **Owed by others:**
   - `intake/sources`: `sourcesOf` tells a member an arrival's instant and not the document it is an arrival of, so of a file cut from an archive two arrivals at one instant can't be told apart by it. `slice/docket` has a read of its own for a member who is asked (`arrivalsToName`); it blocks nothing.
   - `slice/publication`: `foreseeEntry` says in which other forms the documents of an order's parts stand, and not which documents those are. `slice/docket-signing` needs them to tell an owner of redacted copies that the order doesn't reach (`EntryTold`'s `copiesApart`); of parts named by a fingerprint or an entry it can find them itself.
3. **Owes:**
   - `slice/docket-signing`: its code, its words and its start in `app/plane`. Until then no entry is placed, no order entered, no edition withdrawn or deleted, and nobody is told what a docket owes: `main` had these in `slice/docket`. `slice/docket`'s rows in `OWED.md` about `dropCarried`, `docketOwes`, `placeEntry` and the dialogs are its now.
   - `slice/docket-signing`: its words were taken out of `edge/words`, since a package without code has none there. They stand in `packages/edge/words/src/words` on `main` before this merge (four acts, five kinds of item, some thirty refusals), and fuller at 923b092d (`claude/p9-docket`): vocabularies for `ContactTold`, `CitedUntold` and what is owed, and the sentences `screen.docket.*`.
   - `slice/docket-signing`: `publishedLane` is registered in `app/plane` no more (`registerTimelineSource`, `published`), so a timeline shows nothing of a published case until it is built.
   - `slice/docket`: a filing doesn't say that a court order holds its document, nor that the document was deleted as unlawful to hold. An owner learns it from `mayPublish`, as they prepare the entry.
4. **For the canon:**
   - A package entry beside `4wkpe7`, tier slices: "`slice/docket-signing`: what an owner signs for a published case's docket. What an owner places in public, standing granted to others, withdrawals, court orders obeyed openly, deleting an edition or the copy a docket entry carries for cause, letting a deleted document in again, and what the docket still owes." It implements `d9hd76`, `56sarz`, `kmjrr7` and `5mwm51`. `canon package-keys packages/slice/docket-signing` then fills the package's `CLAUDE.md`, and `ci` fails until it has.
   - `4wkpe7`: "What comes about a published case: what others submit and members file, by which arrival each response came, and whether it may be published." It implements `d9hd76`, `56sarz` and `5mwm51`, and `kmjrr7` no longer.

## Must act

- `slice/docket` `fileFor` -> `slice/action`: give what the filing rests on as `{ document, came }`, `came` being `null` until the member was asked; and where it is refused as `arrival_unclear`, ask them, by `arrivalsToName`, before the commit is tried again.
- `slice/docket` `docketExpungedUnderHold` -> `slice/action`: read `signingExpungedUnderHold` of `slice/docket-signing` beside it, for what was deleted from the published record and for reasons expunged there.
- `slice/docket` `registerLateDisclosures` -> `slice/case-preparation`: import it from `slice/docket-signing`, with that package's handle.
- `slice/docket` * -> none: every other item that went to `slice/docket-signing` is used by `app/plane` and `edge/words` alone, which this unit brings into step; the rest is new, or says more of what it promised already, as `restateFiling`, `FiledAlready` and `MayPublish`'s `file` do, which asks nothing of whoever uses them.
