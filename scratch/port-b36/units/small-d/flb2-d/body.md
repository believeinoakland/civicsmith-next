A member who asks a public body for its records now gets a deadline counted by the rules of the body that was asked. Where the law or the profile leaves the start of the time open, the answer gives both days and says why. Notice `nf5xgbknc` said that every request was counted by the City's receipt rule, a County one too.

## What it does

- **Whose rules (`found/civil-time`):** a rule is counted for the level of the office asked (`level`: federal, state, county, city, district or `unknown`), which the caller must always say. A venue's cutoff and receipt rule hold only for the offices it is for. A request the County received on Saturday 1 August 2026 is due on 11 August, where it was answered as 13 August.
- **Level unknown:** where the venue would move the due date, it is uncertain between the two: 11 or 13 August.
- **The Freedom of Information Act:** its time may start up to ten days after the receipt a member knows of, so the date runs from the one count to the other. Received on 3 August 2026: 31 August to 11 September, where it was 31 August alone.
- **Whose closed days:** the profile doesn't say on whose closed days a request waits. Where the lists the rule names differ, both days are given. A request the City received on Friday 25 September 2026, when the courts are closed and the City isn't, is due on 5 or 8 October; it was answered as 8 October, as if that were sure.
- **Whose practice:** what an office "usually does" is told only for an office that the kind's venue is for. For any other it is undetermined.
- **Mended by the way:** an extension's trace said falsely that the rule leaves its start open; days were told twice; and where profiles disagree on a venue, its receipt was counted as if there were no rule.
- **`substrate/calendar`:** finds the office's level in the profiles, by its role or body, or by the venue asked at.
- **`ui/subjects`, `edge/words`:** the page of a due date tells these as two readings, or as an earliest and a latest day, each with its reason. A move of the receipt that may not hold is told as one that may.
- `found/recognisers` and `substrate/obligations` count rules of no kind of action, so they say `unknown`, and no date of theirs moves.

Every rule of both profiles was counted before and after, over 330 days and for each level. The dates that move are in `docs/engineering/slices/port/owed/flb2-d.md`.

## How it was checked

- A blind check of the first commit had two findings of the code and one of the screen's words. All three are mended in `3e71982aa`. Nobody but their builder has checked that commit; the worker who landed the branch read its code.
- `pnpm check` passed on `found/civil-time`, `edge/words` and `ui/subjects`. `main` was merged in once more after that, without conflict, and brought changes to `found/jurisdictions` and one document alone. The tests of `found/recognisers`, `substrate/calendar` and `substrate/obligations` passed before the last mend and weren't run again: `ci` runs them.
- The screen was tested, not looked at in a browser. Not covered by a test: the level that `substrate/calendar` finds, `receipt_withheld` (tried by hand) and `rule_start_delay`.
- Two expectations of older tests changed. The test profile's request of 16 March 2026, 17:00, on whose next day the town is closed and the court open, is now due on 23 or 24 March, where the test asked for 24; and the trace names the entries of both lists.
- Statutes, read on 26 December 2026: 5 U.S.C. § 552(a)(6)(A) and (B)(i); Gov. Code § 7922.535(a) and (b), in the Legislature's bulk files, since its site refused the program.

## Contract changes, and who must act

- `found/civil-time`: `RuleQuery.level` (required), `RuleHead.level`, `RuleTrace.startDelay`, `officeLevels`, `OfficeLevel`, `LevelGiven`; the notes `receipt_rule_open`, `receipt_closures_open`, `start_may_be_later`; the reasons `rule_start_delay`, `receipt_withheld`, `practice_unstated`; the comments of `evaluateRule`, `RuleTrace` and `Observed`. Nobody must act: every user is brought into step here.
- `substrate/calendar` `dueDate` (its comment alone):
  - `slice/action-dates`: hand over as `office` the office that the request went to; name a venue only for what is filed at that very venue; show both dates where there are two.
  - `substrate/obligations`, `slice/watches`: nobody must act.

The merge raises one notice, to `slice/action-dates`.

## Decisions, for harvest map §6

> **A deadline is counted for the level of the office asked, and is uncertain where that, or the start, isn't known.** 26 December, decided by the session under Bob's delegation (technical). `RuleQuery.level` is required, with `unknown` for a caller that can't tell, so that silence can't pass for the City; the cost is that rules of no kind of action must say `unknown` too. Whether the rule itself binds an office of that level stays the caller's to see to. The level is taken from the office's own role or body, never from a body it is part of, which may be at another level; the cost is two dates for a City department that the profile doesn't name. *Reading:* a venue's receipt rule waits for the next business day, and the profile doesn't say whose. So the day is looked up in every list the rule names, and both days are given where they differ; the cost is two dates where the profile could give one, and none where one of the lists is missing or disputed. *Reading:* a rule's practice calendar is that of the offices its venue is for; the cost is that a County or state request shows it as undetermined until the profile says more. *Reading* of 5 U.S.C. § 552(a)(6)(A): the ten days within which the time may start later belong to the first answer and not to an appeal. Where profiles disagree on a venue's receipt, no date is given for an office it may be for.

## What is left open

- `nxbavn8mg` (`found/jurisdictions`, `validate`): the profile should name whose closed days a receipt waits on, and whose practice a deadline's `observed` is. Then a City date that is now one of two becomes one, and `found/civil-time` reads both facts. With this merged, neither is told as sure any longer, so its text on 8 October is out of date.
- Known faults: none.
- Questions for Bob: none.

## Notices

Closes `nf5xgbknc` and `nnf7retz4` (904's contract notice to `found/civil-time`), and no other.

Open on a package changed here, on something this branch doesn't touch:

- `nh596912c` (`edge/words`) and `nh1gf1m87` (`ui/subjects`): the words "Corrects" and "Follows" for a standard. They need the member's own answer to which it is, which `substrate/norms` doesn't hold yet.
- `n5y9wvbbf` (`ui/subjects`, the forms and tables of a calculation) and `nbzr8gmdt` (`found/recognisers`): telephone numbers written just as figures (item 881), a job of its own.
- `npgyc4c6c` and `nhetxnjj6` (`substrate/obligations`): what is kept of a document once it is expunged. They need a consumer of their own; one line of that package changes here.

The other notices that `canon notices --below` names are on packages this branch doesn't change, and stay with their own jobs.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
