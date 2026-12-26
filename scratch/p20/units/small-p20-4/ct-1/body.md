The conflicts that a case must disclose can be asked for in the system's own call, and a finding is told of a tension on any part of what it cites: on a clause of a norm cited whole, and on an amount read from a cited passage. It closes the flaw notices `njjmwtr9r`, on `conflictsToDisclose`, and `nwkk2zgnv`, on `tensionsOn`, both of `slice/contradiction`.

## What it does

- **`conflictsToDisclose`**, in a call of class `scheduler` alone, reads the pinned version by `versionStanding` of `slice/citing` and `chainOf` of `slice/question-reading`, which take any context. Before, it always answered `question_unknown` there. Every other call still goes by the op `read_version`, so no member gets the wider read. In the system's call the date of a side's document is told as `not_read`, where it would have said `not_stated`, since the op that tells it refuses that call; the title is `null`.
- **`tensionsOn`** takes a norm with no portion too, and answers the marks of each portion of it that is a side. Of a passage it answers the marks of the amounts read from it as well. The bound of 20 marks, `more`, and what a call may see are as before.
- **`contradictionsChangedAfter`** says in `readFrom` which documents an amount was read from: several where its table was declared from several, and none for any other side.
- **`slice/docket`** had the same flaw: it found no finding for a conflict on an amount, so such a conflict was never owed on a docket. It goes by `readFrom` now.

## How it was checked

- `pnpm check` of `slice/contradiction` and of `slice/docket` passed on the branch before `main` was merged in. A first run of both together failed in 7 cases, each with "Durable Object storage operation exceeded timeout" on a loaded machine and none by an assertion; run one package at a time, with no change of code, both passed.
- Two new cases in `slice/contradiction` (`test/workers/telling.cases.ts`): the system's call beside a member's, at a version rejected since; and the marks and `readFrom` of an amount and of a whole norm, with a portion that the call may not see.
- A blind checker read the unit against its contract, the canon and the standards, with three probes of its own, and found nothing.
- The merge of `main` had no conflict and changed neither package, so nothing was run again. It did change `slice/question-reading`, beneath them; `chainOf` is as it was. `ci` runs the rest.
- After the merge, `canon package-keys --check --since origin/main`: the lists are right. `canon merged --dry-run`: the merge would raise no contract notice.

## Contract changes, and who must act

Nobody must act on any:

- `slice/contradiction` `tensionsOn`, with the new type `SideRestedOn`: it takes all it took. No code on `main` calls it.
- `slice/contradiction` `conflictsToDisclose`: its comment alone; a member's call is answered as before.
- `slice/contradiction` `ContradictionChanged`, which `contradictionsChangedAfter` answers: `readFrom` is new. `slice/docket`, its one user in code on `main`, takes it here.

What `slice/reevaluation` and `slice/docket-signing` take or drop when they land is in `docs/engineering/slices/port/owed/ct-1.md`.

## Technical decisions, for harvest map §6

**Conflicts to disclose are told in the system's own call, and a tension on any part of what a finding cites reaches it** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For `1a89rd`, `6nq9zr` and `1z5vwa`. (1) The system's call reads the version by `chainOf`, and not by `basesHeld` as the notice suggested: that gives accepted versions alone, and the contract goes by the pinned version whether or not it is held still. *Tradeoff:* the whole chain is resolved, which is slower. (2) `tensionsOn` answers of a passage the marks of the amounts read from it, and `marksOn` doesn't. *Reading* of `6nq9zr`: `marksOn` tells what stands beside a side as it is shown, and a passage isn't wrong because an amount was misread from it. *Tradeoff:* the two answer differently of one passage, which the contract says. (3) The documents an amount was read from are a field of the change, `readFrom`, so that a side and its key stay as they are. *Tradeoff:* readers join two fields. (4) `readCandidate` still refuses the system's call. *Tradeoff:* a conflict that has ended since, and whose sides an owner may not see, counts as one that can't be told, as the contract of `docketOwes` says. (5) `slice/docket` was mended in the same unit, since its flaw was the same.

## Left open

- The mend in `slice/docket` has no case of its own; its existing cases pass. Its file goes when `slice/docket-signing` lands.
- No question was raised for Bob.

## Known faults

None in what this branch changes. The flaws that `slice/docket` had before are under the notices below.

## Notices

Closed by this pull request once it merges: `njjmwtr9r` and `nwkk2zgnv`, and no other.

Open on `slice/docket`, and landed past (item 533). This branch changes there only how a changed conflict finds the findings it bears on, and touches none of these. They wait for the docket's pieces, which are written anew (item 530):

- `n0hpsbvde`, `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`: a docket entry's cleaned copy and sealed fingerprint, which this package doesn't make yet.
- `nc2c5ew9c`, `nmkxs8sep`, `nwmx1y059`: home addresses and telephone numbers in what is published, which need new acts and bars.
- `nw64wzkr0`, `nftkqxdkn`: a withdrawal that waits in the inbox, which is the inbox's and the bars'.
- `ng4vytzhb`: a carried file left in the public store, which is the listing's.
- `n74nm8zmk`, `nrfdfpwrn`: what a sender is told, and the entry for a response withdrawn, neither built yet.
- `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`: by which arrival a response came, not built yet.
- `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `nc1h47c9t`, `nzbkxxm8v`: deletions and court orders, which this branch doesn't touch.
- `n5e0wt0r1`: how a source's tables travel in a team's copy; no table changes here.
- `n8yhy393x`: the hold's answer on an expunged filing, a change of the docket's contract that goes with its pieces.

Notices on packages beneath, which this branch doesn't change, stay with their own jobs.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
