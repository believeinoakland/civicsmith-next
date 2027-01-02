`contactFinder` of `found/jurisdictions` finds a telephone number that has an abbreviation or a label beside it, "mob. 612 345 678", so that it is covered where nothing personal may be published (`vkn739`, items 756 and 881). What is still owed is in `docs/engineering/slices/port/owed/flb2-p.md`.

## What it does

- Before 7 digits or more, in brackets, or after them: "mob", "cel", "tele", "teleph", "phn", "sms", "txt", "fx", "facsimile", "TTY", "TDD"; "ph" also after them; "handphone" is a full word.
- With a colon or in brackets: "hm", "wk", "ofc", "hp", "res", "residence". With a colon alone: "contact(s)", "contact details", "cells", "off" where a line or an item begins, "O", "D", and "WA" before 8 digits or more.
- These words mean other things too (a crowd, a bid's mobilization, a reserve, a state), so digits written just as figures are stay unmarked beside them. The contract lists those forms, and the labels that are not read.
- Mended on the way: "Ph. 2 2025-26" and "Ph. 2 125000.00", a phase with its years or amount, were marked as numbers.

Meets the notices `nwjgwyrq1` (flaw, `contactFinder`) and `nbcp6gg6e` (requirement, `vkn739` as item 881 changed it: the contract agrees, and no code was needed). Both are to be closed by this pull request.

## How it was checked

- A blind check of the first build, whose findings were mended. The mends were then read once more at landing. That reading found one fault, mended here: three whole numbers side by side after such a word ("mob. 612345678 / 632145679 / 678345670") were taken for three sums of about one size, and none was found.
- `pnpm check packages/found/jurisdictions` passed after `main` was merged in; only the wrapping of one comment changed after it. No assertion was weakened.
- Before that last mend, which only lets more be found: over the repository's 9,880 text files nothing is newly marked outside this package's own files and the two pages, and nothing marked before is lost; of 137,472 made-up texts in which `main` finds a number, none is lost or shortened. Time is about 15% more, and grows no faster than the text. These two runs were not repeated after the last mend.
- The dependents' types were not checked here; `ci` does that.

## Contract changes, and who must act

- `contactFinder`: its comment alone. 15 packages use it; none must act, for more numbers are found by the rule they go by already.
- `languageWordKinds`, `LanguageWordKind`, `LanguageWords`: one kind more, `phone_short_words`, which `contactFinder` alone reads. None must act.
- `canon merged --dry-run`: the merge would raise no contract notice.

## Technical decisions (for a §6 item; the number is Arch's to give)

**An abbreviation beside digits is a telephone's word, unless the digits are written as figures are.** Decided by the session under items 208 and 243. Abbreviations and labels that mean other things too are a kind of word of their own, `phone_short_words`, and code, not the word list, judges whether the digits beside one are figures: round sums, a day, even steps, or three or more of about one size, unless each has the digits of a whole number. *Main tradeoff:* a number written just so beside such a word stays readable, "mob. 5512000", "mob. 5550 1200"; "Mob: 5512000" and "mobile 5512000" are found. *Reading, not Bob's words:* there the word doesn't say which it is, so `vkn739` as item 881 left it ("no word beside it that says what it is") lets it stay readable until a member covers it. The other way, sums that aren't round are marked, "Mob. 12540 13215", since "98765 43210" is written so; a member's word keeps them. "cel. 91234-5678" is found, as Brazil writes it, while "Mob. 94612-2034" stays a postal code. "D: 5512345" may be votes and is none; in groups, or with nine digits or more, it is found. "MBL" (map, block, lot), "CP" (a capital project), "bus" and "c. 1234567" are not read, since they are as often another thing's. "work", "home" and "no." alone stay none (Arch #15's reading in `nwjgwyrq1`).

## Left open

- `nep78n9wa` (flaw, `Profile`, same package) stays open: it is about which laws a records request may name in the Oakland profile, which this branch doesn't touch, and it needs the venue and other places' profiles looked at first.
- Another language's list brings its own abbreviations; only English is held today.
- Questions for Bob: none.

## Known faults

None known. The tradeoff above is no fault by the reading of `vkn739` stated with it; if that reading is refused, it is one.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
