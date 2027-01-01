# c6b725074c, 8be79e1055, ab33269ce9 read by somebody new (own table first, then account-1b.md). Head 5a4d421078 (origin/main in; main touched no package)

## Mended (commit 1dccd5bff4)
| W | What | Where |
|---|---|---|
| 1 | Two papers attest an act, one open and one that bo may not see. The open one is removed for good. Bo read "couldn't be looked for"; without the hidden paper bo reads "undetermined". The difference told bo that a hidden paper attests the act. Now bo reads "undetermined" both ways, in the same key. The older rule for a withdrawn event has it so too (`hiddenHolds`, edition-says) | success-records `withdrawn.ts` `isEventGoneHere`, `rules-over.ts` `ruleEnded`; a new case in `outcome-removed.cases.ts` |
| 2 | The bound of Arch's exception stood nowhere | success-records `contract.ts` (rule: what an edition says of a rule); a row in folds.md |
| 3 | The comment "who could see its papers isn't held" is untrue: substrate/time `knownBy` holds it, of a purged paper too | `rules-over.ts` |

## The bound, tried by reading the code
- **Callers:** `isEventGone`, `isEventGoneHere`, `laterOpen` and `outcomeFell` are asked only by success-records' `over`. `over` is asked only by case-checks `late.ts`, that only by docket-signing `othersOf`, and that by three: `docketOwesRun` (`isSession`, and `caseOwned` or `casesOwned`), `owedItems` (`casesOwned`, addressed to the owners) and `answersOwed` (after `ownCase`).
- **A member who is no owner, an owner of another case:** refused or not listed before any of it is asked.
- **A determination that no edition states, a second one of the same rule:** `rulesSettled` goes through the signed document's determinations alone, of the newest standing edition (`newestStanding`).
- **Letters, packets, the determination's page, other cases:** they read `determinationOf` and its like. slice/determinations isn't changed by the three commits; nor is anything in norm-answers that it reads (`outcomeFell` alone answers more, `isWordless` is new and only asked there).
- **Beyond a rule's own outcome:** a cure, an act undone, a harm and a success also read "undetermined" to an owner from whom something is withheld, where they read nothing. That is Arch's word of 15:30, for the same owners and outcomes that the edition states. A cure's later act may be a determination that the edition states only through the cure.

## What that owner can conclude
1. That the act can't be told any more since publication. No day (`since` is the edition's), no paper, no name.
2. But whoever knows the rule can conclude more: of a rule from which something is withheld, only this cause gives "undetermined"; every other gives "couldn't be looked for". So it does tell that every open paper of the act was removed. Arch's "nor that a paper was removed" holds of the words, not of this inference.
3. An owner who knew the act by that paper sees its removal anyway and learns nothing new. An owner who never knew the act learns 1 and 2. The premise "nobody can tell any more who saw that paper" (account-1b.md, folds.md) is untrue: `knownBy` tells it, and determinations `isActKept` goes by it.

## Questions for Arch
1. Tell "undetermined" only to an owner who knew the act by some paper (`knownBy`), and leave the others at "couldn't be looked for", before and after alike? About 3 lines. **Recommended:** it leaves almost nothing of the exception. Not built, since Arch ruled "as built" on the other premise.
2. The docket says "our record leaves that undetermined", then the outcome is borne out again: nobody is told that this public sentence is no longer true (raised by read-1a-2.md too; answer 4 doesn't cover it). **Recommended:** a To-do to take the entry back, as a notice of its own, not in 1399.

## Traced, nothing found
- "document_removed" goes only to who could see the paper: what holds a question is among `bearingOnAny`, and the papers of an outcome it had are in `hadOf`; either one unseen makes the rule withheld first. Of the others `Showing.withheld` does it.
- A paper limited first and removed later: bo `null` before and after. Words of a rule that can't be read for now stay untold also beside a removed paper, until they are read.
- The To-do ends once the rule reads as stated; it doesn't come again where the cause changes from one that leaves open to another (one key). The docket's last word: an entry between that was taken back counts no more; `over one` isn't taken for `over one1`.
- `outcome_removed` and `document_removed` say "bears on it" and "leaves it undetermined", no more than the record shows.
- New cases' arguments against the parsers: `attest`, `askForDate`, `lay`, `holdEventFound`, `limit`. Older files changed by reading (`outcomes-over`, `rules-over`, `outcome-over`, `outcome-stated`): expected answers follow from the functions. Older cases that keep `late` keys without `of` go as before.

## Runs
`outcome-removed.test.ts` by `once`, once, passed (5 cases; I changed it and what it rests on). Avoidable: none. Types clean: success-records and all 17 packages above it; biome and package-keys clean.
Due still, by the lander: the suites that account-1b.md names.

# The narrow way, by its writer (Arch #45 took its ruling back)
- **Built:** `ruleEnded` tells "undetermined" only to an owner who knew the act when the determination was made (`knownBy`, `isEventGoneFor`) and every paper of whose knowing is gone. Any other reads `null` before and after. It replaces `isEventGoneHere`. The bound and question 1 above are overtaken.
- **The gap, weighed, not built.** "Everybody reads undetermined where no present owner knew the act":
  - none knew: each learns that something out of their sight moved, and, by the rule, that no other owner knew the act;
  - one who knew joins: the others go from "undetermined" to "couldn't be looked for", and learn that the new owner knew it;
  - the last who knew leaves: the others go the other way, and learn that the one who left knew it.
  So it would tell who knew a withheld act. It stands in the contract and as a notice.
- **Cures, acts undone, harms, successes** stay: an owner from whom something of it is withheld reads "undetermined" once what showed it is gone (Arch, 15:30). The outcome's own page tells them already that it holds no more (`holds`, `stands`, worked out by the whole record).
- **Cases:** `outcome-removed` has one more (the paper limited as it went: ann is told, bo reads `null` before and after). `outcome-gone` asks `outcomeFell`, which didn't change, so it wasn't changed or run.
- **Runs:** `outcome-removed.test.ts` by `once`, passed (6 cases), since what it rests on changed. None avoidable. No exported type changed.
