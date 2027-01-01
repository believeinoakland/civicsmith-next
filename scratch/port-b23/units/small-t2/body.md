In `contactFinder` of `found/jurisdictions`, 7 digits or more beside any word that can mean a telephone are now a number, whatever else the word means and however round the digits are. It amends item 896: the exception that pull request 900 left for round thousands goes.

## What it does

- "Tele. 5512000", "1250000 (res)", "Fx 12000 13000 14000", "WA: 125000 130000" are found, as "mob. 5512000" was. The words of `phone_figure_words` are now in `phone_short_words`, and the kind is gone.
- Conditions taken out, since they left a number unread only because figures look alike:
  - "O" and "D" with a colon no longer need groups or nine digits, "D: 5512345"; "WA" no longer needs eight, "WA: 5512000".
  - "O", "D" and "WA" alone in brackets, and "cells" in brackets, are signs too, "612 345 678 (o)".
  - A year and more after a dash is refused beside "res" alone, no longer beside "hp", "wk", "contact" and the like: "HP: 2023-0789" is found.
- "Telephone" and "cellular" right after the digits, where no other word follows, are signs too, "612 345 678 telephone". They were left out because a budget's line is written alike. This also amends item 883 (9) on that one word; "work", "home" and "no." alone stay none, as do "MBL", "CP" and "bus".
- Conditions kept:
  - a resolution's number after "Res", "Res: 2023-0789", which is an identifier;
  - a date as a PDF file writes it, "D:20190304", new here, since without it the dates in PDF files' data were marked;
  - the colon or brackets of "res", "hp", "hm", "wk", "ofc", "residence" and "cells", without which each is read as another word;
  - the shapes that every slighter sign refuses: postal code, years, clock hours, docket, section, decimal, near range.

## The tradeoff

A person's number beside such a word is covered without anyone's help. In return a budget's line under "Tele.", votes ("D: 5512345") and a state's count ("WA: 7705310") may be covered until a member uncovers them.

## How it was checked

- `pnpm check packages/found/jurisdictions` passed.
- The finder was run over the repository's 10,074 text files before and after. Nothing is newly marked but examples in this package's own files and on the unit's page, and nothing that was marked is lost. Those files hold hardly any real text with such a word beside figures, so how often a budget's figures will be marked isn't known.

## Contract change

- `contactFinder`: its comment alone; more numbers are found by the rule its users go by already. Must act: none.
- `languageWordKinds`, `LanguageWordKind`, `LanguageWords`: `phone_figure_words` is gone. No other package names it. Must act: none.

## Left open

`nxbavn8mg` (`validate`, same package): a venue's receipt rule doesn't say on whose closed days a request waits. This branch doesn't touch it, and it is taken next, with `found/civil-time`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
