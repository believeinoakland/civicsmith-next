fd-headings: `ncx11x2b2` is mended. Committed on claude/fd-headings (worktree /home/user/fd-headings), from origin/main at eabc0e3a7, which has found/register-files; built on no unmerged branch. Not pushed, no pull request: the task didn't ask for either.

Done
- The flaw is as the notice says: `headingReads` went by English's words in src/headings.ts whatever the view's language.
- found/jurisdictions: four kinds at the end of `languageWordKinds`: `address_heading_words` (values `address`, `street`, `beside_street`, `joining`, `whole`), `phone_heading_words` (`word`, `whole`), `address_part_heading_words` (`town`, `region`, `postal_code`, `fact`), `other_address_heading_words` (no value). English's list moved there; each word's basis is UNMEASURED, since it was measured on no documents. The validator takes them through the list; a language without them is no error.
- found/register-files: `headingReads` asks `languageWords(view)`, then `roster_headers`; by these alone where the view has no words of a language. Only the rules are left in its code. No other word of a language was found in the package. CLAUDE.md is brought up to date.
- English answers as before: its own tests stand unchanged, and a throwaway script (scratch, not committed) set the old code against the new on 175,076 made-up headings with no difference.
- Tests: one in each package, as asked.
- Checks: `pnpm check` of both packages passes; Biome is clean; found/recognisers, found/readers-civic, slice/find and slice/bias type-check. edge/words' tests were not run: no code of an answer is added (a kind of word is a name in data, listed in neither its words nor its unmet types).

Contract changes, with users
- found/jurisdictions `languageWordKinds` and `LanguageWordKind` (four kinds more, and what they hold), `LanguageWord` (what their values say). Must act: found/register-files, made here; every other user none.
- found/register-files `headingReads`: the comment says what it goes by. Must act: none.
- Page: /home/user/fd-headings/docs/engineering/slices/port/owed/fd-headings.md

Notices, for whoever lands this, with the pull request's number
- `ncx11x2b2`: mended. `canon notices-done ncx11x2b2,nkm9b30wj --by <number>`
- `nkm9b30wj` (`vkn739` reworded: the lists of what agendas name keep their streets): read, asks nothing of this package. `contactFinder` tells streets and telephone numbers apart, and who takes words decides what is left out. The citations' title is unchanged.

Technical decisions
- A pattern of these kinds is matched against whole words of the heading in small letters, not composed into another. Tradeoff: a convention of its own, said in the contract; it lets a word of two parts ("correo electrónico") or with a mark ("e-mail") stand in the list.
- What joins a street to its parts, and what follows "street", are values of `address_heading_words` and no kinds of their own, nor taken from `connectors`, whose words differ and would change answers. Tradeoff: that kind has five values.
- `headingReads` compiles its patterns at each call (0.3 ms), as its signature takes one heading and no package keeps a cache between requests. Tradeoff: some milliseconds for a file of many columns.
- A profile in a language with no shared list can't give its words through `language_words`: `languageWords` answers `language_not_held` there by its contract, unchanged. So in such a view `roster_headers` alone is read, which has no role for telephone numbers; those a cell shows by its shape are still left out. A profile in English can add another language's words. The test shows both.

Left as it stands
- slice/registers on main has its own older copy of `headingReads` (src/cells.ts), with English's words. It is not this unit's package; its paper has it take what found/register-files offers when it is written anew.
- The OWED row that asks for stated types of 18 lists of found/jurisdictions stays: this task changes no other item.

Possible questions for Bob: none.
