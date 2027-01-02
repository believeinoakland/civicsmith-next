# dt-1: account (26 December 2026)

Done: branch claude/dt-1 in /home/user/dt-1, committed, not pushed, no pull request. It holds claude/six-success-records, claude/six-determinations and origin/main (merged in once, first). `pnpm check` passed on slice/determinations and slice/success-records, each by itself. A first run of both together failed: one old assertion on the shape of `outcomeStands`, now mended, and ten "Durable Object storage operation exceeded timeout" while the machine's load stood above 20. Biome is clean and `canon merged --dry-run` raises no notice.

## What was done
- `nscep1k0p` is mended in both packages. `determinationsOnFindings` gives a `mark` (`DeterminationMark`: opaque, sealed with the package's secret, shown to nobody) beside each standing; it is `null` with a `null` standing, so nothing is asked of a held finding. It is made from the very answer of `determinationOf`, by the whole record's sight and without the cures, plus the act's day and kind and the words of the open questions (`markOf`, src/reading.ts).
- slice/success-records takes it into its own mark (src/moved.ts), for determinations that are live.
- The like of the flaw, found and mended:
  - `outcomeStands` had the same gap: a cure brings a determination into a case that is on none of its findings. It gives a `mark` too.
  - What moved and was put back since the last look counts: two more feeds in src/moves.ts, a question reworded and a binding withdrawn. Dates and force already read undetermined then.
  - `read` gave the preparer their own reading of a determination where the whole record reads it otherwise (a day that a document kept from them governs), and no mark would have told a move of it. It is now left out, with `unseen`.
- Tests: one new case in told.cases.ts of slice/determinations and one in moved.cases.ts of slice/success-records. Assertions on the new field in told.cases.ts and lists.cases.ts.

## Contract changes, with their users
- slice/determinations: `DeterminationMark` new; `determinationsOnFindings` and `outcomeStands` give `mark`. Only slice/success-records uses them.
- slice/determinations, comments shortened to make room, no promise lost: the head, `NormShown`, `determinationsChangedAfter` (which no longer lists who reads it). contract.ts is 89,962 bytes, 38 under the line of 90,000.
- slice/success-records: the comment of `determinationsForCases` says that how a determination reads is told too. No signature changed.
- "Must act" (docs/engineering/slices/port/owed/dt-1.md): none, for every item.

## Notices
- Taken: `nscep1k0p`. To be closed with the pull request's number: `canon notices-done nscep1k0p --by <pr>`.
- Raised: `n6bmcr5dn`, a flaw on `officeReadAs` of substrate/organisations: nothing tells that an office was corrected and then confirmed again, so the mark can't tell that either. **This remains open.** Between two askings, `movedAfter` misses only such a round trip; what the case states is right all the same.
- The other notices listed on slice/determinations are claude/six-determinations' and claude/six-success-records', by their pages; they close with those.

## Technical decisions, with their tradeoffs
1. A withdrawn binding of a norm not found broken counts whichever office it bound, since its feed names no office. Tradeoff: now and then a held case is checked again for nothing.
2. The value and staleness of a calculation behind a row are in the mark, since a reader is told them. Tradeoff: a case that doesn't carry the calculation is checked again too.
3. The mark is sealed with the secret, so it changes in a copy put back. That costs nothing: slice/case-preparation voids every held case there (`put_back`).
4. The two new feeds wake no consumer; they are read when it wakes for something else, and each read adds the rest itself. Tradeoff: a longer tail to read after many questions were changed.
5. Left out of the mark: another team's open issues and acceptance, credit, and calculations that the case itself states. `MovedCause` of slice/case-checks has causes of its own for them (read in its contract, not tested).

## Possible questions for Bob
None is needed. One thing a member can see did change: a preparer who can't see what decides an act's day is told that something is withheld, instead of the case stating the day they see. I took it as technical, because the rule "what is withheld" already asks for it; whoever lands this may judge otherwise.

## For whoever lands it
The "Owed by others" of six-success-records.md no longer names `nscep1k0p`, and step 2 of that unit's left.md is done here. The mend was not read by a blind checker.
