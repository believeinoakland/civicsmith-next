`contactFinder` of `found/jurisdictions` finds a telephone number that has an abbreviation or a label beside it, "mob. 612 345 678", so that it is covered where nothing personal may be published (`vkn739`, items 756 and 881). What is still owed is in `docs/engineering/slices/port/owed/flb2-p.md`.

## What it does

Beside these words 7 digits or more are a number, but for the shapes that every slighter sign refuses (a postal code with four digits more, years, clock hours, a close range, a docket, a section, a decimal).

- **Words that mean a telephone first**, where digits are a number however round they are, "mob. 5512000", "mob. 5550 1200": "mob", "cel", "teleph", "phn", "sms", "txt", "facsimile", "TTY", "TDD" before the digits, in brackets, or after them; "ph" after them; "hm", "wk", "ofc", "residence" with a colon or in brackets; "contact(s)", "contact details" and, where a line or an item begins, "off" with a colon. "Handphone" is a full word.
- **Words that name figures too**, where round thousands alone stay unmarked, "Tele. 1250000", "Res: 1 250 000", "WA: 125000 130000": "tele", "fx"; "hp", "res" with a colon or in brackets; with a colon "cells", "O", "D", and "WA" before 8 digits or more.
- A range is refused beside a slighter sign only where its lower end stands first and its ends are near each other, so "98765-43210 mobile" and "43210-98765 mobile" are found.
- Mended on the way: "Ph. 2 2025-26" and "Ph. 2 125000.00", a phase with its years or amount, were marked as numbers.

Meets the notices `nwjgwyrq1` (flaw, `contactFinder`) and `nbcp6gg6e` (requirement, `vkn739` as item 881 changed it: the contract agrees, and no code was needed). Both are to be closed by this pull request.

## How it was checked

- `pnpm check packages/found/jurisdictions` passed on the last commit.
- Over the repository's 10,023 text files, the finder before and after the last commit: everything newly marked is an example in this package's contract and tests or on this unit's page; no real record is newly marked. Of 137,472 made-up texts in which the finder found a number before this branch, none is lost or shortened.
- The repository's files hold no real text with such a word beside figures, so how often a bid's or a budget's figures will be marked isn't measured.
- A blind check of the first build, whose findings were mended. The last commit has had no second reader.
- Rows of the test that said "none" for round digits beside "mob." and the like now say "found", as the rule does.
- The dependents' types were not checked here; `ci` does that.

## Contract changes, and who must act

- `contactFinder`: its comment alone. 15 packages use it; none must act, for more numbers are found by the rule they go by already.
- `languageWordKinds`, `LanguageWordKind`, `LanguageWords`: two kinds more, `phone_short_words` and `phone_figure_words`, which `contactFinder` alone reads. None must act.

## Technical decisions (for a §6 item; the number is Arch's to give)

**Digits beside an abbreviation that means a telephone first are a number, however round they are.** Decided by the session under items 208 and 243, from item 883 (1), in doubt digits are a number, and item 756, a person's number is never published. *Main tradeoff:* a bid's mobilization, "Mob. 1250000" or "Mob. 12500 13000", is marked too, and a member's word keeps it.

**Beside a word that names figures too, only round thousands are none.** *Main tradeoff:* a number written just so there stays readable until a member covers it, "Tele. 5512000", as `vkn739` has it where no word says what the digits are (a reading, not Bob's words); and other figures there are marked, "Tele. 12540 13215".

"cel. 91234-5678" is found, as Brazil writes it, while "Mob. 94612-2034" stays a postal code. "D: 5512345" may be votes and is none; in groups, or with nine digits or more, it is found. "MBL" (map, block, lot), "CP" (a capital project), "bus" and "c. 1234567" are not read, since they are as often another thing's. "work", "home" and "no." alone stay none (Arch #15's reading in `nwjgwyrq1`).

## Left open

- `nep78n9wa` (flaw, `Profile`, same package) stays open: it is about which laws a records request may name in the Oakland profile, which this branch doesn't touch, and it needs the venue and other places' profiles looked at first.
- Another language's list brings its own abbreviations; only English is held today.
- Questions for Bob: none.

## Known faults

None known.

---
🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
