What a records request waits on, and whose practice stands beside its date, are now said by the profile. Mends both halves of `nxbavn8mg` and part 1 of `n81025sf8`. Page of what is owed, with every date that moves: `docs/engineering/slices/port/owed/flb2-r5.md`.

## What it does

- **Receipt:** a venue's `receipt` names the closure list its closed days are told by (`closures`), and a cutoff goes by the same list. A request the City receives on Friday 25 September 2026, a court holiday on which it is open, is due on 5 October alone; it was told as 5 or 8 October.
- **Whose rule it is:** `receipt` and `cutoff` say who sets them (`set_by`: `law` or `body`). The City's is its own staff guide's, so a request of Saturday 1 August 2026 is told as due on 11 or 13 August, with 13 August beside it as the City's practice.
- **Business days from 2027:** Gov. Code § 7922.535(a) doesn't say whose business days it means, so the date lies between the courts' and the office's own. A request of 1 February 2027 is due on 16 or 17 February; it was told as the 17th.
- **Practice:** a deadline's `observed` says whose it is (`bodies`), and is told for no other body. A request to the County no longer shows the City's date. One the profiles disagree on is undetermined.
- The three deadlines for answering a grand jury say whose they are.

## How it was checked

`main` with 913 is merged in without a conflict, and after it `pnpm check` of `found/jurisdictions`, `found/civil-time`, `edge/words` and `ui/subjects` passes.

Every rule that counts from receipt or has a practice was counted before and after, for each day from 2 January 2026 to 26 November 2027; the kinds of change are in the page. The City's requests of Saturday 1 August and Sunday 4 October 2026 are now expected as two dates in the tests. A blind check found four faults, all mended here. `ci` runs the dependents.

## Contract changes, and who must act

- `found/jurisdictions` `Profile`: the new facts. **`slice/action-dates` must act:** an `observed` may be missing for an office that has none, and the grand jury deadlines' `bodies` are those of the body that answers. No other user reads either.
- `found/civil-time` `NoteCode` (`receipt_closures_open` removed; `receipt_rule_own`, `business_days_open` added) and `ReasonCode` (`practice_withheld` added): none; their words are in `edge/words` and `ui/subjects` tells them, here.
- `found/civil-time` `RuleTrace`, `Observed`, `RuleQuery`, `evaluateRule`: none; a date could already be one of two, and a practice missing.

## Technical decisions (text for a harvest map §6 item)

**A request waits on the closed days of the office that receives it, and an office's own rule doesn't move the law's date** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).

In `found/jurisdictions` and `found/civil-time`. It mends `nxbavn8mg` and replaces (3) and (4) of item 913. (1) The venue's receipt rule names its closure list, whatever list the deadline is counted on. (2) *Reading* of 687gyk and 8ghvb1: where the receipt rule is the office's own, the law's date is told from both days, the earlier first, and the office's date beside it as its practice; `qp61ywgwg` asks Bob whether he agrees. *Tradeoff:* a request that arrives on a day the City is closed reads as undetermined. (3) *Reading* of Gov. Code § 7922.535(a) as of 2027: the business days may be the courts' or the office's own; where the office's own aren't held, the earlier day leaves out weekends alone. *Tradeoff:* a time that runs over a weekday holiday is mostly told as two days. The last day still rolls on the courts' list (Code Civ. Proc. §§ 12a, 135). (4) A practice says whose it is; where the office's level isn't known, it is told only if it is for every body that the kind's records laws bind. (5) A venue that doesn't say whom it is for leaves both days. (6) *Reading:* the City's guide means the City's own closed days; it couldn't be read again, and its citation says so. Nothing to fold.

## Left open

- **Question for Bob:** `qp61ywgwg`, on (2). It is built as recommended.
- **No fault is known in what this changes.** It lands past these open notices, by item 533:
  - `n81025sf8` (`Profile`), parts 2 to 4: the days for minutes, the fiscal year of every body, and an office's zone and own closed days. This touches none of them, and each needs `found/recognisers` or every caller changed. By part 4, the latest day told may be a day too early where an office alone is closed on it; the contract says so.
  - `n5y9wvbbf` (`ui/subjects`): telephone numbers written as figures; it isn't touched here.
  - Notices on packages this doesn't change stay with their own jobs.
- It closes `nxbavn8mg`, and no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedE2NdB7SmU4kW4U9S
