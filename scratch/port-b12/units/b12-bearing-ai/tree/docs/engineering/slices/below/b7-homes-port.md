# A removal told to other homes, and an address cut back

22 December 2026, `claude/s-b7-homes`, from `claude/below6`. Rows 2 and 3 of `integration-below6.md`, "In no unit yet". `intake/capture` now has in `kernel/provenance`, `slice/looks` and `intake/fetch` what `documentsGone`, the item on bytes held elsewhere and `cutPaidAddress` rest on, but for one thing in fetch (below).

## Done

- **`kernel/provenance`, a removal (`3d7khy`).** `expungeDocument` keeps, beside each document that is a home of the bytes still, the ground (without its order or demand) and the day. `removedElsewhere` tells them to a caller; `removalHolders` tells the calling package whether any such home is left, by the numbers `expungeDocument` answers (`DocumentExpunged.removals`).
- **`kernel/provenance`, an address (`pv4be6`).** `cutReceiptAddress` takes arrivals by document and instant, the shorter address and the hold's answer. It reaches the files cut from each arrival by itself. A receipt cut back says so (`Receipt.addressCut`) and is at no address; so is a file cut from it afterwards.
- **`slice/looks` (`pv4be6`).** `cutLookAddress` takes the longer address, the shorter and the hold's answer, and reaches looks, the looks on leads, leads, reasons for sharing and message digests. The frontier no longer offers what was cut.
- **`intake/capture`, comments only:** `documentsGone`, `cutPaidAddress` and `CAPTURE_ITEMS` name these. `../contracts/capture.md` tells the implementation how to use them.

## Tests

The old code has neither behaviour, so nothing was ported or dropped. All kept; two assertions widened by a new field (`removals`, `addressCut`). Added: provenance 9 cases (`removals` 4, `cut` 5), looks 6 (`cut`). Run once finished: provenance 128 passed, looks 104 passed. Every package that depends on either type-checks (62 tasks). No migration of an existing table: `removals` and `removal_count` are new.

## Contract changes, and who uses them

| Item | Change | Users |
|---|---|---|
| provenance `DocumentExpunged.removals`, `RemovalNumber`, `removedElsewhere`, `RemovedElsewhere`, `removalHolders` | new | `intake/capture` (no code yet) |
| provenance `cutReceiptAddress`, `ReceiptCut`, `CutUnauthored` | new | `intake/capture`; `slice/looks` uses `CutUnauthored` |
| provenance `Receipt.addressCut`; `receiptsAt` passes a cut receipt over | new field | `intake/fetch` (code), `intake/capture`, `intake/file-safety`, `intake/sources`, `substrate/norms` import provenance; none builds a `Receipt` |
| looks `cutLookAddress`, `LookCut`, `CutAddress`; `SubjectSeen` and `ResultSeen` gain `cut_address`; `carryLook`, `FrontierLooked` comments | new, wider | `intake/capture`, `intake/acquisition` (contracts only) |

`slice/looks` now depends on `found/html-capture` (`normalizeAddress`), as `intake/fetch` does.

**Notices taken,** each ready to close. Provenance: `nev1s10rk` (`wtjztg`: the new exception is of questions, which it holds none of), `nj0dj75my` and `nm5behf5p` (it declares no id kind), `njw8080hk` (`Sight.keptAway`, which it applies already, and now in `removedElsewhere`). Looks, since it changed too: `n2ggf4dbf` (every document a look names is judged by `kernel/record`, which applies `keptAway`, and no project kept away is in `projects`), `na6r19815` and `nmgnmj1w8` (a lead's kind has no earlier form), `nxqzj64h0` (`emxbh9`: the state "being read for the first time", and the count of sources never captured, are `intake/acquisition`'s `textStatesOf`; the comment of `textStates` now says so).

## What another package must change

- *Done in the integration, `integration-capture.md`.* **`intake/fetch`** (left alone here: a contract change of its own). `savable` in `src/attest.ts` reads a receipt's locator. After a cut of a result fetched unsigned, an archive save still owed would ask for the shorter address, which is another page. It must pass over `receipt.addressCut`, and `NoArchiveSave` needs a code for it (`address_cut`); `unsavable` would otherwise say `signed_in`. **Do it before capture's `cutPaidAddress` is written.**
- **`intake/capture`:** a home is not the only holder. An archive or a page that holds the bytes is told by capture's own `holdersOf`, with capture's own ground and day.

## Decisions

1. **The row of a removal stands beside the home that is told, and names that one, never the one removed.** The task asked for a row that names no document. *For:* that home's own purge or expunging takes the row, so no digest outlives the bytes. *Against:* a row for each home left.
2. **On the confidential ground the row keeps the projects the removed document was limited to,** never exported, as capture's contract does. Without them nobody could be told. On the other grounds it keeps none.
3. **A call kept away from some project (`keptAway`) is told of no confidential removal of limited material:** the document can no longer be asked which projects limited it. *Against:* a run may miss one it could have been told.
4. **The day, not the instant, and the ground without the order's name** (`3d7khy`: "the ground and the date, and nothing else"). *Against:* a member who needs the order must ask whoever made the removal.
5. **A home registered after a removal is not told of it.** *Against:* bytes removed as unlawful and brought in again carry no warning.
6. **The number of a removal is for the calling package alone,** since it counts them (`m3nb22`).
7. **An arrival is named by document and instant, so a public one of the same document keeps its address.** *Against:* two at one millisecond are cut together.
8. **`retrievedFrom` becomes the shorter address whatever it was,** since a redirect or a copy's address may hold the words. *Against:* the record no longer says that the page came from elsewhere.
9. **A row is expunged and written again at the same number or id.** A tombstone of the confidential ground stands beside a live row. *Against:* a reader of tombstones must know that.
10. **A cut address in the log carries a mark that only looks at the same longer address share.** *For:* two searches never read as one subject, nor as looks at the shorter page. *Against:* one kind more for readers of a subject.
11. **Only a lead, a reason or a looker's words that are the address and nothing more are cut.** A sentence that holds it stays as its author wrote it. *Against:* the words searched for can stand there until that author expunges them.
12. **A message's digest goes too:** it was made over the longer address, which could be guessed from it, and it is exported. *Against:* another look under that message is answered as the first.
13. **Both cuts are refused under a hold even where they would reach nothing,** and to any call that is no member's own.

## Questions

Both are technical, for the coordinator; the recommendation is followed meanwhile.

- **`5d3t3q`** says that a log row is never updated and that expunging removes "never the row". `pv4be6`, which is newer, takes the address out of every place that kept it. *Recommend:* add to `5d3t3q` that an address cut back replaces its row by one that says the rest unchanged.
- **`pv4be6`: does "every place that kept the address" include a sentence a member wrote in a lead?** *Recommend:* no, as decision 11, and say so in the entry.

## Fixes

22 December 2026, of the findings in `b7-homes-verify.md`. Twelve fixed, none rejected (V5 by narrowing the promise).

- **V1, fixed.** Where the two addresses part only after `#`, what follows it now tells looks apart, so those words are cut and another search on the page stays. Where more is cut, `#` tells nothing apart, as before.
- **V2, fixed.** A row written again keeps the place it first took (`first_order`, a new column of both tables of looks), and every order and page position reads that.
- **V3, fixed.** A row that could spell the host otherwise (an escape, a character outside ASCII, a host in numbers) is read too, in batches.
- **V4, fixed.** A copy is known by a time of 1 to 14 digits, its original with or without a scheme, escaped or not, a copy of a copy, and the Internet Archive's address with no time.
- **V5, fixed in the contract.** The mark is one for the looks cut in one act. *Against a keyed mark:* its key would lie beside it, and the address could be guessed from the two, which is why the digests go.
- **V6, fixed.** A message counted on a row that says another address keeps its own (`found_at`, a new column), by which the cut finds the digest and clears both. A message counted before that column cannot be found; no site is installed.
- **V7, fixed.** The whole restriction is asked of the record when the bytes go, through a new item there: provenance has no other way to know a project its writer did not see.
- **V8, fixed.** `isCutBack` is the one rule; either cut throws on a `kept` that breaks it, so nothing is lengthened. `intake/capture` can answer `address_not_cut` by it.
- **V9, fixed.** An address with no scheme is read as a web address; where it stood whole as an origin's name or an issuer, it is cut there too.
- **V10, fixed.** A file's receipt names the container's receipt it was built from (`container_receipt`, a new column). A row written before that is known by its hops, as it was.
- **V11, fixed.** By the same number a file cut by itself follows its container further back, and is never lengthened.
- **V12, fixed.** A case or assertion for each promise listed.

| Contract item | Change | Contracts that use it |
|---|---|---|
| record `wholeRestriction` | new, internal: V7 | `kernel/provenance` |
| provenance `isCutBack` | new: V8, one rule for three packages | `slice/looks`; `intake/capture` when written |
| provenance `cutReceiptAddress` | comment: throws on any address not cut back; which files follow; names cut (V8 to V11) | `intake/capture` |
| looks `cutLookAddress`, `CutAddress` | comment: throws likewise; `#`; the mark of one act (V1, V4, V5, V8) | `intake/capture` |

No type of an existing item changed, so no dependent was type-checked again. Tests run once: record 189, provenance 132, looks 107, all passed. The first question above (`5d3t3q`) still stands: a cut row is still replaced, now in its own place.
