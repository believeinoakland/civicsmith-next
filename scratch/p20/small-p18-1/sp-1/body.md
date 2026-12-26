`fiscalPeriod` of `found/civil-time` answers undetermined (`fact_withheld`, reason `fiscal_year_withheld`, with the place of the conflict) for a body on whose own fiscal year the team's active profiles disagree. Before this it passed over the conflict and gave such a body the fiscal year of every body (`*`), against `0qst79`. A body that no profile names still goes by `*`'s. This mends the flaw `nkdyj18w9`.

- Code: `src/recurrence.ts` (`yearOfBody`, new, asked by `fiscalPeriod`); `src/calendar.ts` (`missing` no longer has the subject `fiscal_year`).
- A conflict about another body withholds nothing, and is no longer given as the reason for a body whose year is only not held. A withheld `*` still is the reason for a body with no entry of its own.
- What is owed: [`sp-1.md`](docs/engineering/slices/port/owed/sp-1.md).

## How it was checked

- One new case in `test/recurrence.test.ts`, the notice's own: two profiles that disagree on the Harbour District, beside `*`, and a body that no profile names.
- `pnpm check packages/found/civil-time` passed whole with the code as it is here.
- A check by somebody else returned no findings.
- `origin/main` merged in without a conflict. It had changed nothing in `found/civil-time`, so no package was run again; `ci` runs the rest. `canon package-keys --check` passes.

## Contract changes, and who must act

Nobody: the merge raises no contract notice.

- `found/civil-time` `fiscalPeriod`: its comment alone (the sentence on `*`), and a citation of `0qst79`. Its users (`found/calc`, `substrate/analysis`, `substrate/datasets`, `substrate/money`) take `undetermined` already.

## Technical decisions, as the text of a harvest map §6 item

**A body's fiscal year that is withheld is never read as every body's** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; a reading marked, and none of it Bob's words). In `found/civil-time`'s `fiscalPeriod`, for `nkdyj18w9`. (1) *Reading* of `0qst79`: "the fact is withheld" holds for the body's own year, so where the profiles disagree on it, `*` doesn't stand in; `*` serves only a body that no profile names. A conflict on the whole `fiscal_year` section withholds every body's. *Tradeoff:* a grouping over fiscal years sets such a body's rows aside, where it used to place them by a year that might be wrong. (2) The lookup is a helper of its own, not a wider `missing`. *Tradeoff:* the reason for a withheld fiscal year is made apart from the other subjects'; in return `missing` stays as it is for them. (3) No new method version of a calculation: no kept one comes to another figure. A team's jurisdiction is made of the held profiles alone, whose one conflict on fiscal years is on `*`, withheld before too; and a published case states a year for each body its recipe names. *Tradeoff:* this rests on the profiles held today. A release that ships a profile disagreeing on a named body finds this code already in place, before any calculation is kept under it. Nothing to fold.

## Left open

- Nothing, and no question for Bob. No known fault.

## Notices

- `nkdyj18w9` (flaw, `found/civil-time`) is met by this pull request. No other is open on the package or on what it uses.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
