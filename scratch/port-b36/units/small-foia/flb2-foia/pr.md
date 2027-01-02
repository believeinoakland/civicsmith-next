A member who asks a public body for its records now works from the law that binds that body. Notice `nep78n9wa` said that the profile of Oakland and Alameda gave the federal deadlines to a kind of request whose laws were only California's and Oakland's.

## What it does

All of it is in `found/jurisdictions`.

- **Federal:** a request to a federal agency is a kind of its own, `federal_records_request`. It stands under the Freedom of Information Act alone, with 20 working days (and 10 more) for a request and for an appeal, its own guide and evidence, a letter for each, and a venue that is undetermined, with the reason.
- **State and County:** `records_request` stands under the California Public Records Act: 10 calendar days, and 14 more.
- **City:** that Act and the Sunshine Ordinance, with its 3 business days. The City's portal and its rule on receipt are the City's alone.
- **Whose body a fact is for:** a records law says whom it binds (`binds`), and a venue and a deadline whose body they are for (`bodies`). `validate` refuses a kind that names a records law and leaves this unsaid, or that pairs laws, venues and deadlines across bodies. Where combined profiles give a kind two laws that bind no body in common, the view withholds the laws and reports each profile's.
- **Mended in the same profile:** the extension of a federal appeal was missing. The City's meeting rules, the Brown Act's times, the times for claims against a public entity and the court for a records petition didn't say whose body they hold for.
- **Federal days:** they leave out the holidays that 5 U.S.C. § 6103(a) names. The days that staff have off instead are counted beside them. A request received on 12 June 2026 is due on 13 July, and on 14 July by the days kept.

## How it was checked

- A blind check of the first two commits had ten findings. Seven are met whole in this package. In the other three the contract now says what holds, and the packages that must act on it are named below. Nobody but their builder has checked the commits that answer the findings (`1225eae29`, `c03b31217`); the worker who landed the branch read their code.
- `pnpm check packages/found/jurisdictions` passes with main merged in. The merge had no conflict.
- The worker tests of `kernel/instance` and `slice/guides` were not run here; `ci` runs them.
- The statutes were read on 26 December 2026. The Sunshine Ordinance was read in the copy the City published in 2020, and the profile says so.

## Contract changes, and who must act

- `Profile` (its comment alone):
  - `slice/action-keeping`: treat a kind whose `shape` is `records_request` as a records request.
  - `slice/action-dates`: leave out a rule that is for another level of body; where the level isn't known, propose only a rule for every body that the kind's laws bind.
  - `slice/action`: show a venue or a law only for an office of its level.
  - `slice/plan-replies`: a venue may be `undetermined`, with its reason.
  - `found/civil-time`: use a venue's cutoff and receipt rule only for its `bodies`, and answer an uncertain date where a rule has `start_delay`.
- `ProfileFaultCode` (new: `laws_apart`) and `ConflictCode` (comments): nobody.

The exact words are under "Must act" in `docs/engineering/slices/port/owed/flb2-foia.md`. The merge raises a notice to each of the five.

## Decisions, for harvest map §6

> **A records request goes by whose body is asked.** 26 December, decided by the session under Bob's delegation (technical). A request to a federal agency is a kind of its own under the Freedom of Information Act, not a third law on `records_request`, which is what the notice proposed: no body is bound by both that Act and California's, so one kind would offer each member laws that don't apply. The cost is a second kind to keep, which every reader must know by its `shape` and not by its word. `binds` and `bodies` are required wherever a kind names a records law, so that silence can't pass for "every body"; the cost is that every other profile must state them. Where combined profiles give a kind laws that bind no body in common, none is chosen. The Act's time may start up to ten days after the receipt a member knows of, so the rule carries that as `start_delay` and the profile claims no receipt rule. Reading: the "legal public holidays" that the Act leaves out are those of 5 U.S.C. § 6103(a), and the Friday or Monday off under § 6103(b) is one only for pay and leave. So the law's date goes by the first, with the days kept counted beside it; the cost is two dates where a holiday falls on a weekend. Reading: a petition over a state agency's records isn't given Alameda County's court, since Gov. Code § 7923.100 sends it to the county where the records are.

## What is left open

- A flaw on main that this branch doesn't touch: `nf5xgbknc` (`found/civil-time`, `evaluateRule`). It counts every records request by the City's receipt rule, a County one too: received on Saturday 1 August 2026, it is due on 11 August and answered as 13 August. It also gives the early federal date alone. It did both before this branch. It can't be met here, because its query doesn't say the office's level, so its contract has to change first.
- `slice/action`, `slice/action-dates`, `slice/action-keeping` and `slice/plan-replies` have no code on main yet. They take the change when they are built or join.
- Known faults in this package: none.
- Questions for Bob: none.

Closes notice `nep78n9wa`, and no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
