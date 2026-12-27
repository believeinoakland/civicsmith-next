# br-1b: what is left

**The landing, once pull request 1028 (claude/br-1a) is on main** (this governs over what stands below):
1. `git fetch origin main`, merge origin/main in. Don't merge claude/br-1a itself.
2. Hold both lists of Port Ellery to the new `readList`, samples and examples among it (`pnpm check packages/found/jurisdictions packages/found/rule-questions`; the test there takes every shipped list). Only sentences made of known words are read then: a sample that no longer reads as it says is mended in the list, or its words changed; each new sample that must read null stays null ("hold insurance for a sum not exceeding"). After a change of the data, `node S/p19/br-1b/dg.mjs` writes the digests in src/lists/held.ts; version 1 stays, nothing has shipped.
3. If 1028 brings `terms` with `words`, no list here needs it: both terms of the contracts list are named by a document.
4. `canon package-keys --check --since origin/main`; biome on the changed files; push; open the pull request with body.md, ready, no auto-merge; unsubscribe from it.
5. Close with it: nchv6b79j, ndzf3kc45, nwxac6e0a (`canon notices-done ... --by <pr>`). nnnrew9xp stays open.

**For slice/case-judging (4b), test/rules-support.ts:** the contracts list needs both terms, so each look there must also give `contract_number` ("24-118"); and its silence now begins nine years before the signing, so the calendar's `begins` and its words must reach from 3 March 2017 or earlier. Else both looks read not known, and the case `undetermined`.

**The three commits 6dff20d2c, 0a24c22a9, 51b258a36 are read;** what was found is in findings.md, second part.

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
5. Two lists for two parts of one rule, same words, citation and office, find `other_citation` with both ids (ruleListFor gives one list alone). None ships so.
6. A flaw of form in its contract.ts, lines 659, 858 and 916: two `// canon:` citations were wrapped into one line, so the second is no citation and the first's title is wrong (also those now broken over two lines). Restore one line for each.
7. **Its third round isn't pushed** (at the time of writing origin/claude/br-1a is 258e20853, merged here): `terms` with `words`, and "one of `words`, or two that are `needed`". Port Ellery's contracts list has two needed terms already, so it meets that; its other list has no absence. Sentences are read otherwise there, so hold both lists to `readList` once more when it is merged (`read.mjs` here, or rule-questions' own test). If the list's data must change, `digests.mjs` writes the digests anew: nothing has shipped, so version 1 stays.

**For unit 3 (slice/norm-answers, claude/br-3b): how a list is asked for has changed.** In `found/jurisdictions`:

    export type BodyHeld = {
      readonly name: string;
      readonly seeded: { readonly profile: string; readonly entry: string } | null;
    };
    ruleListFor(view, { words: string; citation: string; bodies: readonly BodyHeld[] }): RuleListFound
    // found: "list" | "other_wording" | "other_body" | "other_citation" | "none"

*Exact text for `packages/slice/norm-answers/contract.ts`.* In place of the comment and type of `NotStated`:

    /** Why Civicsmith states no outcome of a norm: it has no list (`no_list`); it has one for that citation, tied to
     *  `other_wording` than the text held; it has one for these very words, and none that names the records of this
     *  office, or the record doesn't tell that it does (`other_body`), or the citation held isn't that one's
     *  (`other_citation`), each told so that what is held can be mended; the norm's own words are not held, or can't be
     *  read now (`words_unread`); another norm overrode it that day and the list doesn't name that one (`overridden`); or
     *  something that counts is `withheld` from the call. */
    // canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
    export type NotStated =
      "no_list" | "other_wording" | "other_body" | "other_citation" | "words_unread" | "overridden" | "withheld";

After "Rule: whether it binds, for the outcome":

    // Rule: which list. By `ruleListFor` of `found/jurisdictions`, asked with the words of the norm, or of the portion at
    // issue; its citation, with the portion's path written after it, a blank between, where a portion is; and the office
    // read in a corrected one's place with each body it is part of, by the lines `part_of` that hold on the act's day, at
    // any remove, each by its name and its `seededOffice`. A list names one place's records, so for an office held without
    // the city it is part of there is none (`other_body`), until that is recorded. Lines are taken as the project sees
    // them, as documents are (rule: for whom an answer counts); one whose days don't tell is not taken.

In the table under "Rule: how a norm reads", a row after "a list ships for a norm that had none":

    // | what the office is part of on the act's day | reads by the list then found, or by none | the same |

and "whom they bind" in the comment of `NormAnswersConsumer` gains "what the offices are part of" (`linesAboveMark` of `substrate/organisations` tells that it may have changed). `RuleStated.none` in the paper's block for `slice/case-document` has `other_body` too; on this branch both places of determinations-answers.md have it, in the text before 3b rewrote it: at the merge 3b's text stays, with this added. `edge/words`: words for `other_body`, saying "record what this office is part of".

**For unit 9 (filings):** its assertion words are all covered here but "covered up", which accuses of hiding and not of breaking a rule.
**For slice/case-judging (4b):** its VIOLATION also has "unmet", "nonconforming" and "not met" without a rule beside them; they are left out here, since "unmet needs" and "nonconforming use" are harmless.

**Notices on found/jurisdictions,** to close with this pull request (`canon notices-done ... --by <pr>`): nchv6b79j (3j86ah) and ndzf3kc45 (e9s7mm): the lists are shipped data with basis and reading days, and no team's own is held. nwxac6e0a (372vkk): the change is about evidence packages; the guides that cite it stay right. Still open, not this unit's: flaw nnnrew9xp (closed days of the county, the state and the districts).

**The pull request:** not opened; it waits for claude/br-1a's to merge. Then: merge origin/main in, `pnpm check packages/found/jurisdictions`, open it with body.md. `ci` will also run the packages that read Port Ellery's profile, which gained "£" and `rule_lists`; the checker ran them.

**No test asked for:** none seemed needed beyond the package's own.
**Read by nobody but its writer:** the newest commit alone, the mends of that reading.

# After the landing (governs over all above)
The pull request is open, ready, not merged. Close by it: nchv6b79j, ndzf3kc45, nwxac6e0a, and nv7kvaqmr (no change needed). nnnrew9xp stays open.
For those that build on it, once it is merged (br-4b: drop lists.patch, take these lists):
- contracts-over-50000: both absences have `yearly: false` and `samples`; `named_in_order.undoneBy` is now "emergency order was revoked", "revoked", "revokes" ("no emergency order" is gone from it), and its `elsewise` gained "no emergency order was made". Passages with "for the quay" or "of Marlow County" read null.
- A package whose tests hold the shipped lists names them in the `test` inputs of its turbo.json: `$TURBO_ROOT$/packages/found/jurisdictions/src/{languages,lists,profiles}/**`, as found/rule-questions has it, three lines.
