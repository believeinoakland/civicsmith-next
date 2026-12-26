Meets the flaw notice `ncx11x2b2`. The words by which a register's heading says it holds addresses or telephone numbers were English's, written in `found/register-files`' code. They now stand with their language in `found/jurisdictions`, and `headingReads` asks for them.

## What it does

- **`found/jurisdictions`**: `languageWordKinds` has four kinds more: `address_heading_words` (values `address`, `street`, `beside_street`, `joining`, `whole`), `phone_heading_words` (`word`, `whole`), `address_part_heading_words` (`town`, `region`, `postal_code`, `fact`) and `other_address_heading_words` (no value). English's list moved there, each word's basis `UNMEASURED`. A language without them is no error.
- **`found/register-files`**: `headingReads` goes by `languageWords(view)`, then by the profile's `roster_headers`; by these alone where the view has no words of a language. Only the rules are left in its code.
- A pattern is matched against one whole word or several that stand together, and takes the fewest it fits. A letter and its mark are one character, however heading or pattern writes them.
- **One change to English's answers**: "e-mail" right after an underscore or a digit ("address_e-mail") now counts as a word, so such a column is no longer told as one of addresses.

## How it was checked

- `pnpm check` of both packages passed after the last change to them; each has one new test. main was merged in since, without conflict, and changed neither package, so they weren't run again.
- `found/recognisers`, `found/readers-civic`, `slice/find` and `slice/bias` were type-checked before the last fixes, which changed only a comment of the contract.
- A throwaway script set the old code against the new on some 83,000 made-up headings without the "e-mail" form above: no difference. Of about 116,000 that included it, 209 differed.
- `canon package-keys --check` is clean, and `canon merged --dry-run` raises no contract notice.

## Contract changes, and who must act

- `found/jurisdictions` `languageWordKinds`, `LanguageWordKind`: four kinds more. Must act: `found/register-files`, brought into step here; nobody else.
- `found/jurisdictions` `LanguageWord`: its comment says what the new values mean. Must act: none.
- `found/register-files` `headingReads`: its comment says what it goes by. Must act: none.

## Technical decisions (text for a harvest map §6 item)

**The words of a register's headings stand with their language.** 25 December 2026, decided by the session (technical; from the flaw notice `ncx11x2b2`). Four kinds of `languageWordKinds` hold what a heading says of contacts, and `headingReads` holds the rules alone. (1) Their patterns are matched against whole words of the heading and are not composed into another pattern. Tradeoff: a convention of these kinds' own, stated in the contract. (2) A pattern takes the fewest words it fits, or English's `.*address` would take every word before it. Tradeoff: of `código|código postal` in one pattern only "código" is taken; written as two words of the list, the longer decides. (3) What joins a street to its parts, and what may follow "street", are values of `address_heading_words`, not taken from `connectors`, whose words differ and would change answers. Tradeoff: one kind with five values. (4) `headingReads` compiles its patterns at each call: about 0.4 ms for an ordinary heading, 10 ms for one of 100 one-letter words, at the 200 characters a heading may have. Tradeoff: some milliseconds for a file of many columns. Reading: `kgbb6h` and `twx33c` put a language's words beside the profiles, and never in code.

## Left open

- No language but English has a shared list. A profile in another language is read by its `roster_headers` alone, as the contract says; these name addresses and no telephone numbers. Numbers that a cell shows by its shape are left out all the same. It blocks nothing until such a profile is written (`docs/engineering/slices/port/owed/fd-headings.md`).
- `slice/registers` has an older `headingReads` of its own, with English's words. It takes `found/register-files`' when it is written anew.

Known faults: none. Questions for Bob: none.

## Notices

- Met here: `ncx11x2b2`.
- Landed past: `nkm9b30wj` (`vkn739` reworded, on `found/jurisdictions`). It is about the streets in the lists of what agendas, minutes and staff reports name; this branch touches only the headings of a register's columns.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
