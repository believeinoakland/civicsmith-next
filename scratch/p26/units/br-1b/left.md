# br-1b: what is left

**For found/rule-questions (br-1a):**
1. **A term that is the list's own words** (checked: a real need). `AbsenceFrom.terms` holds only what a document of the act calls the act by, so a member must lay a passage for each. In owed/rule-lists.md nine silences are about something that no document of the act names: 2.4 (no emergency determined at the meeting), 7.3 and 7.4 (no hearing on vacancies, no budget adopted), 8.2 and 8.4 (no hearing on the budget, none adopted), 9.9 (no motion that excuses the notice), 11.10 (no emergency in force), S1 and S2 (no order that suspends the section; lists 1 to 12). Today such a look either reads not known for ever (`term_missing`), or a member picks a word that finds nothing, which passes for silence: a false "not followed".
   *Exact:* in `packages/found/rule-questions/contract.ts`, an element of `AbsenceFrom.terms` is either `{term, calls, needed, most}` as now, or `{term, calls, words: readonly string[]}`: the list's own phrases, at least one, none empty (`field_invalid`), compared as every phrase is (`termStands`).
   - Such a term is always searched by every one of its phrases. No look gives it a passage; a `RecordLooked.terms` entry that names it is passed over.
   - It counts as a term that is there: a list whose terms are all of this form needs no passage (`src/silence.ts`: `terms++` for it, and its phrases added to `terms` before `itemOf`).
   - `RecordLooked.held[].named` holds each item in which one of these phrases stands too. An item that holds one is accounted for by the rule of silence as it is, else `named_unread`.
   - The contract's sentences on what "only a member says" and on `terms` say so.
   *Do it before 1028 merges:* afterwards it is a new `ListForm`.
2. An empty `terms` never passes for silence (`term_missing`); `readList` could refuse it. No flaw.
3. (Done there: its test holds every shipped list to `readList`; both pass.)
4. A pattern of `accusing_words` is made for flags `iu`, with no letter or digit right before or after it (contract, at `languageWordKinds`). `readList`'s `word_accuses` goes by the same.
5. Two lists for two parts of one rule, same words and citation, find `other_citation` with both ids (ruleListFor gives one list alone). None ships so.
6. `other_citation` is new in `RuleListFound` (br-1b): `edge/words`' UNMET_TYPES names the type, so nothing changes there; unit 3's `NotStated` has it, in determinations-answers.md.

**For unit 9 (filings):** its assertion words are all covered here but "covered up", which accuses of hiding and not of breaking a rule.
**For slice/case-judging (4b):** its VIOLATION also has "unmet", "nonconforming" and "not met" without a rule beside them; they are left out here, since "unmet needs" and "nonconforming use" are harmless.

**Notices on found/jurisdictions,** to close with this pull request (`canon notices-done ... --by <pr>`): nchv6b79j (3j86ah) and ndzf3kc45 (e9s7mm): the lists are shipped data with basis and reading days, and no team's own is held. nwxac6e0a (372vkk): the change is about evidence packages; the guides that cite it stay right. Still open, not this unit's: flaw nnnrew9xp (closed days of the county, the state and the districts).

**The pull request:** not opened; it waits for claude/br-1a's to merge. Then: merge origin/main in, `pnpm check packages/found/jurisdictions`, open it with body.md. `ci` will also run the packages that read Port Ellery's profile, which gained "£" and `rule_lists`; the checker ran them.
