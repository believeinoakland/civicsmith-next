# From the description of pull request 407: what was found in the held code of `slice/docket`. For a checker alone, after its own findings.

## How it was checked

**The newest mend, b7a0c4d6, has been read by nobody but its writer.** This further round was allowed by the request relayed to the session, which reads: "the docket may be mended and checked again". A fresh checker has still to read `f006730e..b7a0c4d6`, above all `cutFrom` and `ARRIVAL_TABLE.stood` in `src/arrival.ts`. By item 517 the rounds of checking end with one fresh reading of the mends; that measure is before Bob as `q5btd6cta`, and this isn't merged until he answers.

- **The check of 89e73a3e found one fault, a serious one.** It was real, and b7a0c4d6 mends it at its cause:
  - *Serious:* an original archive that had held a file whole was no longer among that file's arrivals once the team's copy was expunged, where somebody else had sent the same archive before the team made that copy. The code had asked whether something still says that the expunged archive was the team's copy, and one that somebody sent first never says so.
  - Which archives a file counts as having come in is now one table, `ARRIVAL_TABLE.stood`, and `cutFrom` is written anew to follow it: what the file is known to have come in counts always; what it is so only through something the caller can't see, or what may be so since something it came in is expunged, counts for whoever may see the archive; any other, where all that the file came in is still held, never.
  - Two like it were found and mended by the same table: a letter that came by itself and was brought again, untold, by the team's limited copy, since expunged; and a caller who may see the original but not the team's limited copy.
  - The test that walks the table walks these rows too. With each of the two mends taken out once, it failed on the row expected.
  - `isTeamsCopy` now also counts a part of an expunged page or register file as having come whole. That is reasoned from the code and has no test of its own.
  - Not probed: an archive that was never opened, and files of archives inside others, beyond what older cases cover. Nor does a test say that `whole` is `false` in the row `perhaps`; by reading the code it is.
- **The check of f26f744a, before that, found three faults.** All were real, and 89e73a3e mends them. All three are serious by the definition in `BUILDERS.md`; that is the lander's judgment, since the checker's own marks were not at hand:
  - *Serious:* once the team's redacted archive was expunged, what its original came by could be named for a file of it, where somebody had sent the same archive too. An arrival now counts only where it is of the document or of what that was cut from, where its archive is known to have held the bytes (`isKnownToHold`), or where `intake/sources` says that the bytes came by it. Any other counts as the original's: not listed, and refused if named (`copy_not_fitting`).
  - *Serious:* the same for a limited copy, since expunged, that nobody had sent.
  - *Serious:* `covered` was believed of a file cut from a redacted archive though its original was never read whole, so the bar on a home address (`home_to_cover`) could be lifted. It is now believed only of a document that is itself a redacted copy, or of a photo that goes with areas covered. `isCovered` is gone.
  - One new case in `arrivals` tests the first two, and an original that did hold the file and so still counts. One older case in `publishing` had expected `covered` to be accepted of a cut file; **its expectation is reversed**: it now meets `home_to_cover`, and may be published once restated as `none`. The checker should look at that.
  - Not tested: the checker's probes were not run again; the never-opened original has no case of its own; an inner archive sent by itself takes the same path and wasn't probed.
- **The check of 6e11ac40 and 1e9f43f8 found three faults, two of them serious.** All were real, and f26f744a mends them:
  - *Serious:* once a redacted archive was expunged, a file that the original archive had held too was refused where nobody had given that archive: a reaction on it, and a response naming the original's arrival. Which archives held a file is now asked of `intake/capture` (`holdersOf`, `arrivalsUntold`), not of the arrivals that a person gave.
  - *Serious:* whether something may be `covered` in a file rested on what the member asking may see, and on an archive since expunged, so the bar on a home address (`home_to_cover`) could be lifted. It became the same whoever asks. What was then still believed of a cut file, 89e73a3e has ended.
  - *The third, not marked serious:* an archive that nobody gave wasn't offered among the arrivals. It is now, to whoever may see it. Mended beside it: `whole` could be `true` though a limited archive hidden from the caller had brought the file again.
  - Two new cases test these (`arrivals`, `publishing`). They weren't run on the old code; the checker's probes had shown the faults there. Not probed: a fetched original, and the scheduler's own call. Both go the same way by the lines.
- **1e9f43f8**, before that, mends a serious case that was known: a file cut from the team's redacted archive stays the team's copy once that archive is expunged. It uses what `intake/capture` (4b616e29) and `intake/sources` (ae51c870) now tell, so #406 is merged in at ae51c870 (21b184d2).

**What stays unknown.** In the large packages read this way, two thirds or so of the serious faults were found only by later readings, and no reading was ever clean. This package very probably still has serious faults that nobody has found, and nothing tells how many. Each check of the mends so far found new ones, the last one too, and b7a0c4d6 rewrites the function in which most of them lay without a fresh reading since.

- **A file cut from an archive that the team covered** was not told as the team's own copy, so a response on it was accepted with the arrival of the original archive. This was serious. 466f063f mends it, and has one function answer the question wherever it is asked (`isTeamsCopy`).
- **The check of 466f063f found four faults; reading the code again found a fifth.** All were real, and 6e11ac40 mends them:
  - *Serious:* a document that had come whole itself was taken for the team's copy because a redacted archive held it too, so a statement or a reaction on it was refused.
  - *Serious:* a file that the original archive had held whole was not told as having come by that archive. Whether it did is now asked by its bytes (`holdersOf` of `intake/capture`). A member who can't see that archive is told that there may be more (`whole` is false).
  - One way in which a file came whole was not enough where the same copy was made from other documents too, or where the archive that held it was since expunged.
  - Two documents that are each the other's redacted copy sent `fileToDocket` and `mayPublish` round without end.
  - A comment said wrongly which part of `record.ts` is told under the call's sight.
  - The marks are the check's. By the wider definition below, under which a promised act that doesn't work is serious, the third and fourth are serious too.
  - Two cases test these (`arrivals`, `publishing`). They were not run against the old code; the checker's probes had shown the faults there. "Fetched signed in" is imitated by an update of `intake/capture`'s table, as older cases do.
- **The arrival rule is now one table (c7202fe2), and a blind check of it found three faults, two of them serious.** All were real, and 02d51dea mends them:
  - *Serious:* what the original of a redacted copy came by was counted among a response's possible arrivals, and offered to the member. It no longer is; named all the same, it is still refused (`copy_not_fitting`).
  - *Serious:* a document cut from an archive inside another could be refused as the team's own copy once the inner archive was expunged. It is now told from the original's. Where the original itself is gone or can't be seen it can't be told, and stays refused.
  - *Not serious:* a response kept as come by no person's arrival, where only one such was there as it was filed, is now known to have taken that one.
  - Making the table had itself mended four gaps: an arrival that another filing *may* have come by is asked about; so is a fetched one already used; bytes from an archive since expunged go by the arrival's kept name; and a filing whose arrival can't be asked about no longer counts as not withdrawn when the same is sent again.
  - One test walks every row through the ops. It takes what it expects from the same table, so a wrong cell is found by reading the table against the contract, not by the test.
  - Two older expectations changed: one case that expected `arrival_unclear` now expects the arrival to be kept (the third fault), and one that found the original's arrival through `arrivalsToName` now asserts that it isn't offered there.
- **The check of the mends in 0c78bbac, before that, found five faults, four of them serious.** All were real, and cbc4fd75 mends them:
  - *Serious:* an arrival whose day isn't known was taken for a response's own, though it may have come before the response did (in a team's copy put back).
  - *Serious:* so was an inbox item of which a member had said that no one gave it, though it was filed after the day the response came.
  - *Serious:* the day wasn't asked of a fetched arrival, and "not told" wasn't always kept as said, so an owner wasn't told that the sender is unknown (`senderUntold`).
  - *Serious:* a copy made from several documents was judged by what was taken out of one of them, so a wrong copy could be accepted. It is now asked of each original (`redactionsOf`).
  - *Not serious:* a comment said wrongly what is kept.
  - The count of the serious ones is made from the mender's account, by the definition in `BUILDERS.md`. The first three are one fact, which arrival a response came by. It is held in one place (`arrival.ts`) and was mended there by one rule. Since c7202fe2 it is one table (`ARRIVAL_TABLE`).
  - One older test has another set-up: the item is now pulled on the day the response came. Before, it had entered the record two days earlier, which the new rule excludes. What it asserts is unchanged.
- **Three blind readings, ten faults each.** All were real. All are mended, but for one that is settled by saying it in the contract.
- **The third reading**, by half of the package:
  - *First half, four:* a response's only arrival was taken without asking, though it came before the response did or was another filing's; a holder's response was refused once a court order withheld the entry that gave them standing; how a filing was seen could come back as it was before; and a filing was said to be found by a member though the page, archive or original its document was made from had been fetched.
  - *Second half, six:* an arrival was lost where a member had said that no one gave it; a copy of several documents was judged as a copy of one; a restated filing was compared by one of the documents it had rested on; expunging could leave words of a placing that had stopped; a redacted copy that fewer may see took a filing out of the others' sight; and the reason given for an expunging stays, which the contract now says.
  - **Serious: nine of the ten, four in the first half and five in the second.** This count is made from the mender's account by the definition in `BUILDERS.md` (somebody sees what they may not, something is lost or recorded wrongly, somebody is told something false, or a promised act doesn't work). The checkers' own marks were not at hand. The tenth is the reason that stays.
- The mends of the code have tests, which were not run against the old code. Of the first reading's ten, three have none: at most 20 retries a firing of what a hold stopped, an arrival of another file of the same archive, and that a key-only copy fits again.
- `pnpm check` passed on `packages/slice/docket` at b7a0c4d6, and on `packages/edge/words` at 36783f03. `ci` passed on the whole at b7a0c4d6, so with #400, #401 and #406 as they now stand.
- `main` is in to a3803ad3, by way of #400 and #406 (f006730e), without a conflict.

**#400's `Arrived.fromCopy` and `arrivalsUntold`**, which it newly asks of the docket, are taken here.

## Left open

- `edge/words` describes `covered` as a copy with parts covered, so a member could still pick it for a file cut from a redacted archive, and would then meet `home_to_cover`.
- `slice/docket-signing`: its code, words and start in `app/plane` are in #410.
- In a team's copy put back, a response that was only held as withdrawn reads as one it can't be told of, until a member records the giver and the withdrawal anew. One already declined for it stays declined.
- Still refused: filing a document with the bytes of the team's redacted copy where its arrival is `not_told`, or a statement or reaction filed from the record, for which no arrival is kept. The contract says so.
- A filing doesn't say that a court order holds its document, nor that it was deleted as unlawful to hold.
- Restating a response's sender drops a link the member can't see, even where they only corrected the name's wording. An owner who sees it can state it again.
- `slice/publication`: `foreseeEntry` doesn't name the documents of an order's parts, which signing needs (`copiesApart`).
- `intake/capture`: `HeldDocument.redacted` doesn't name the original a removal was made from. `slice/docket` no longer rests on it. It blocks nothing.
- `intake/sources`: `arrivalsGiven` leaves out arrivals said to be no one's, and with them when an inbox item came, so the member is asked. It blocks nothing.
- `intake/capture`, found by reading: a file of a limited archive whose bytes are already held openly records no arrival at the open document (`already_held`), so a member may be told that they see every arrival (`whole`) though there was another.
- `intake/sources`: `sourcesOf` tells an arrival's instant and not its document. It blocks nothing.
- That deleting an edition doesn't lift an order is `slice/publication`'s promise, and isn't tested here.

**For Bob:** `qjmn2740s`, on whether a response may be published when nobody recorded who sent it. Decided meanwhile under item 494: it may, and the owner is told. His open `qa60sa6pq`, `qqq4wz4tw` and `qw3xp18ne` bear on this unit too; under `qqq4wz4tw`, a member is now also asked where another filing may have taken the arrival. Whether it may merge waits on `q5btd6cta`; `q483tkv5a` is answered, and leaves the large packages, this one among them, waiting for that.

https://claude.ai/code/session_018BhcefMbM8dpT36RhPBNiB


---
_Generated by [Claude Code](https://claude.ai/code)_
