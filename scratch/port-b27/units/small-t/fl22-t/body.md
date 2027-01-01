## What it does

`contactFinder` of `found/jurisdictions` found a telephone number written without its country's code only in North America's shapes, so nothing covered "06 12 34 56 78" in a draft or a published copy (`nr107z9pb`). It now finds a number of any country:

- **By a word beside it** ("tel", "mobile", "call", or "(cell)" after it): any 5 to 15 digits, whatever their shape, and the numbers that follow in one list.
- **By its shape alone:** 9 to 12 digits that begin with 0; "00" or "011" and a country's code; and a few groupings with no 0 before them.

Dates, times, amounts, parcels' numbers and numbers that the text names as another kind (a case's, an account's, a permit's) are none. The contract gives the rule and lists what isn't found.

## How it was checked

- `pnpm check packages/found/jurisdictions` passed on the final code. Of the packages that use it, only `found/readers-civic`'s `roster.test.ts` was run, and it passes. `main` is merged in since; it changed nothing in this package, so nothing was run again. `ci` runs the rest.
- A checker read the first build. Of its 15 findings, 13 are mended and one (a code in parentheses) in part, with the contract narrowed to what is kept; the last, a claim about time, is replaced by a measurement. Nobody but the session that made those mends has read them.
- Over the repository's 9,811 text files the finder found 3,373 stretches before and 3,430 now. Of the 58 new or longer, two are telephone numbers; the rest are in code, bytes and build notes, none in a civic record. It takes 7.8 s for 105 million characters, against 0.8 s. The repository's PDFs and workbooks were not run through it.
- 59,904 made-up pairs of North American numbers were compared with `main`; in the differences read, nothing that `main` finds is lost.
- Four rows of the older test changed because the rule now says otherwise. "024-048-1012", "024 048 1012" and "(012) 345-6789" were asserted as none. The first and the last are now asserted as found; the second and "0240481012" are no longer asserted, and both are found by the new rule.

## Contract changes, and who must act

- `contactFinder`: its comment alone. Fifteen packages use it; none must act, since more is found by the one rule they go by already.
- `languageWordKinds`: two kinds more, `phone_words` and `reference_words`. No other package uses it.

`canon merged --dry-run` raises no notice.

## Decisions, as the text of a harvest map §6 item

**A telephone number of any country is found by a word beside it or by its shape** (decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For `vkn739` and item 756; it mends what item 868 named.

(1) *Reading* of `vkn739`: in doubt, digits that begin with 0 are a number, those run together too. *Tradeoff:* an identifier that nothing names, "0240481012" among them, is marked until a member's word keeps it. (2) A word for a telephone makes any 5 to 15 digits beside it one. *Tradeoff:* "text 9.04.020", "call it at 127.0.0.1" and the 12 of "call 555-0100 12 times" are marked too. (3) What blanks part from a number that begins with 0 is of it, up to 14 digits. *Tradeoff:* a figure right after one may be marked with it. (4) A word such as "case", "account", "permit" or "No." says that the digits after it are of another kind; "check", "claim", "contract", "file", "id" and "order" say so only with "no.", "number" or "#". (5) A parcel's shape that begins with 0 (3-4-3, 3-4-2) is none without a telephone's word. (6) Where unlike numbers have only blanks between, where one ends is a guess. (7) What is written just as figures are is left readable until Bob answers `qa6bjj7rd`.

Nothing to fold. The rest: `docs/engineering/slices/port/owed/fl22-t.md`.

## Known fault

A person's number written in a form that the contract lists as not found stays readable, and is published where no member notices it. `vkn739` says that none ever is. It was so before for every one of them, and for many more. There are two kinds:

- **With no sign at all:** "612 345 678", "12 34 56 78", "(84) 912 345 678". Digits alone don't tell these from a budget's figures. Question `qa6bjj7rd` asks Bob what is done with them; it is built as recommended.
- **With a sign that isn't read:** a bare word after the number ("612 345 678 mobile"), a letter with no colon ("M 612 345 678"), "no. 0612345678", "030 1234 567", "0 30 / 12 34 56 78", "06·12·34·56·78", and the last digits of three unlike numbers in a row parted by blanks alone. More building could find most of these.

## Left open

- Question `qa6bjj7rd` for Bob, as above.
- The comment of `slice/renditions`' `PrintedDetail` says that digits run together aren't taken for a number. The finder takes "5105550100" for one, and now "0612345678". It is on the unit's page of what is owed.

## Notices

This closes `nr107z9pb`: which shapes count is decided and in the contract, and what can't be found is said there, as it asks. `canon notices --below` names no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
