# slice/docket, half 1 (head to "who has standing", and what crosses the halves)

Files are under packages/slice/docket/src unless named. "Run" = shown by a scratch case over the real world (deleted again); "read" = by the code and the providers' contracts only.

## 1. SERIOUS (run). A response or statement from a subject whose name holds a hyphen can never be filed as theirs
record.ts:150 (`namedIn`), reached from filing.ts:407 (`partyRefused`) <- `statedJudged` (filing.ts:452) <- fileToDocket, fileFor, restateFiling, takeUpResponse; and suggest.ts:58 (suggestResponse).
- The name is escaped with `/[\\^$.*+?()[\]{}|/-]/g -> "\\$&"`, so "-" becomes "\-", and the expression is built with the flag `u`, under which `\-` outside a class is an invalid escape: `new RegExp` throws.
- Input: an edition with a finding against "the Winston-Salem Board"; docketDoor answers that very name in `subjects`; a stranger sends as `subject`; ann files the item as a response from {who: subject, name: "the Winston-Salem Board"}. Result: `SyntaxError: Invalid regular expression ... Invalid escape` out of fileToDocket; the item stays `new`.
- Any name with "-" does it (Jean-Luc, Winston-Salem, a hyphenated surname), right or wrong ones alike, with no refusal code. The only ways out are false or lossy: an owner files it as "other" (then not owed, may be kept off the docket), sets the claim aside, or a member misspells the name (then `not_named_in_case`).
- Breaks 8p0q9n (every response the subject sends is listed), ta9082, fileToDocket's and docketDoor's `subject_is_listed`.
- Mend: leave "-" out of the escaped characters (it needs none outside a class), or don't use an expression.

## 2. SERIOUS (run). Once an open redacted copy takes the place of a limited document, everyone reads the words members wrote while the filing was the project's alone
filing.ts:113 (the document in force is the last act's), 151-162 (`seenOf` judges the whole filing by that one alone), 351-356 (`pressureOf`), 382-388 (`historyOf`: every reason and note, whichever document its act was on); entering.ts:195-220 (restateFiling).
- State: a court order limited to project TIPS; ann files it with the reason "It seals the name of the witness, Jane Roe." and marks it with the note "They threaten Jane Roe."; dee, outside TIPS, gets `filing_unknown`. The holder approves a redacted copy to the team, and ann restates the filing on it, as `home_to_cover`/`document_limited` ask of her.
- dee's readFiling then answers `history[0].reason` "It seals the name of the witness, Jane Roe." and `pressure.note` "They threaten Jane Roe." So the name the copy covers is told to the whole team and to the assistant (both read ops admit it). Nobody is told that it will be.
- Contract: fileToDocket says that a filing on a limited document "is then seen by who may see the document"; brief: a document limited. Each row even keeps the document it was said of (`ACT/STATED/REASON/NOTE.document`), and no read uses it. The contract does not say what becomes of the earlier words: if it is meant that they open with the copy, it has to say so and tell the member who restates.
- The way round (expungeFromDocket before restating) is irreversible, needs a ground, and nobody is pointed to it.
- Mend: in `historyOf`, `pressureOf` give the words of an act only to a call that may see (or could see, `sawGone`) that act's own document, `null` otherwise; what was done stays.

## 3. minor (run). A redacted copy is refused as "no copy of the filing's document" once the original was expunged
entering.ts:182-193 (`copyRefused`) goes by `HeldDocument.redactedFrom`, which is `null` when the original is gone. A filing on X (bars `home_to_cover`); X's approved copy Y is held; X is expunged; restateFiling with copy Y -> `copy_not_fitting`, though Y is one. The same happens in the ordinary order "approve the copy, expunge the original". A way on remains: an owner takes the filing back and files anew on Y. `arrivalsOf(Y)` still names X (`from`), so the test could go by it, once the caller sees Y and the filing.
 In the same run the copy, filed by itself, gained the bar `source_protected` when its original was expunged (from `intake/sources`' `restsOf`): not the docket's fault, but nothing here says how to go on.

## 4. minor (read). The mark of a machine's summary is lost by restating
suggest.ts:183-188 forces the mark at take-up ("words the machine wrote are never kept as the member's own"; takeUpResponse: "A summary the machine drafted keeps its mark"). entering.ts:195-220 and `worded` (filing.ts:478) take `summary.drafted` as sent: restating the filing with the same words and `drafted: null` keeps the machine's words as the member's. Breaks 0xnnfv, 711200. Mend: in restateFiling, where the filing's last summary has a mark and the words are not wholly new, keep it (`edited: true` where they differ), as `marked` does.

## 5. minor (read). A filing that states what it is sent in place of names a filing the reader may not see
filing.ts:357-365 shows `states.inPlaceOf` with no sight applied. Filing R was listed as received; its entry was taken back, then R itself; R's document may then be limited to a project (`restingReader` lets go of what was taken back). A member outside reads the resent filing with R's DFIL id, which answers `filing_unknown`: it tells that a filing they may not see exists. Also `statedJudged` (456-458) then refuses every restating of the resent filing that keeps `inPlaceOf` with `nothing_replaced`, even one that only corrects the day, since R is `taken_back` and no longer `received`; it must drop the link. Mend: answer `inPlaceOf` as null where the call doesn't see it; don't judge again a link that the filing states already.

## 6. minor (read). An expunged filing kept to the record can't be declined, as the contract says it can
The contract (expungeFromDocket): one not yet settled "can then only be stated anew, declined as `expunged` or taken back". entering.ts:260 refuses any `record_only` filing `filing_settled` before `mayDecline`. Taking back still works. Either the sentence or the order is to change.

## 7. minor (read). A holder's response from before their standing ended can't be suggested
suggest.ts:58 judges the grant by today, since a suggestion has no day, so a response a holder sent before the end is refused `no_standing`, though StandingGiven says that such a response keeps its rights "whenever it is filed or listed" and suggestResponse's NoStanding speaks of the day it came. The member can file it by hand. Mend: in a suggestion, refuse only for a grant that never was, and leave the day to the take-up, which judges it.

## 8. minor (read), contract against canon. A waiting withdrawal does not hold a response
PlacingBar's text and filing.ts:297-301 pass over `withdrawalsWaiting` for kind `response`. jp8djv: a waiting withdrawal holds "any publication that names the source". A response's document can have a stated giver (`recordGiver`) who withdraws from outside before it is placed; the entry then publishes their name and text and the owner is told nothing. That a response needs no *consent* is a decision recorded in docs/engineering/slices/contracts/docket.md (20); that a withdrawal is passed over in silence is not argued there. At the least the owner should be told before signing.

## 9. minor (read; no caller of a one-document purge was found in the repository)
After a copy Y took X's place, `purge` of Y alone clears the acts keyed to Y and leaves `FILING` and the acts keyed to X (tables.ts: `bundleColumn: "document"`): the filing falls back to its first statement, `to_place` and owed again though its entry is public; and the next act reuses a `place` whose key in `SESSION` (`filing#place`) still stands with another session, so `append` answers `key_held` and `must` throws: no act on it works. Purging X alone clears the `FILING` row of a filing that rests on Y.

## Crossing the halves: looked at, nothing found
- An expunging or a safety hold during a placing: `standsAgainst` judges again in the turn of the commit, `stopIn` empties the row, and never stops one already public.
- Limiting a document that a filing or a placed entry rests on is refused through `restingReader`; one under way for an entry with no filing is barred at the commit (`document_limited`).
- `owes`, `duePaged`, items and `placings` go by `filingSeen`/`filingsSeen`; positions tell no count; an entry taken back leaves the filing owed again.
- Two filing the same item at once, and stops between the document, the filing and the inbox's mark, go on as promised; setting a claim aside while it is being filed is judged again in the transaction.
- Suggestions made in a run over a hidden project, and those of a document since gone or limited, stay out of sight, and are expunged with their document.
