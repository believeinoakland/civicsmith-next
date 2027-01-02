# Left open by item 1426 (116820915; the open notices of 2 January 2027, 00:20 UTC; nothing was run)

## Differences between the description and the code, weightiest first
1. **Weight 3, what a member reads; one phrase, before the suites.** "What it looks for by words isn't put there" (edge/words src/words/screens.ts:270) and "... is never put there" (:208). Of a search of the open web a row is put there, with when, by which engine and what came of it, and only its words aren't (slice/run-web src/searches.ts:137-149; `arfq6z`). Both stand in runs that may search the web too (ui/ai src/asking.ts:463; conversation.ts:890). Should: "What it looks for by words in what your team holds isn't put there", and the same in :208.
2. **Weight 3, the same sentence's first half.** "Where it looks for one person, body or place by name is kept": only `concerns` and `namingDocuments` are logged (app/plane src/tools.ts:390-393), and not a name looked up (`subjectsNamed`), a person read or who held an office. A check, an explanation, a case's account and the reading of a document have neither tool (:239-310), so nothing of theirs is ever kept, and the sentence stands there all the same. Should, with 1: "Where it looks for what your documents say of one person, body or place is kept in your team's log of searches."
3. **Weight 2, bounds.** "stays under three quarters of a call's room" (ruling 22): explaining a rule stands "at 75 at most" by the comment itself (app/plane src/tools.ts:216), so that it may meet the bound of slice/run-kinds contract.ts:134. Held.md names it; the description calls it "at most". 11 calls in place of 12 would end it. Your decision; my recommendation is yes, in this landing, since it is one number and fleet/agent is due.
4. **Weight 2, ruling 9:** "Nothing is cut behind a line that ends in ... a word that leads on, or in one that denies". Only the new cut keeps to that (sentences.ts, `goesOn`). The old one for headings doesn't: a line shorter than three quarters of the longest, ending in "not" or "of", is still cut from a next one that begins with a capital (`isHeading`, same function). As before this landing, so no answer is worse; the description should say "by this". `goesOn` for both cuts would be a change of what the third trial runs on: not now.
5. **Weight 2, "Show where it looked" stands "only where it looked somewhere":** it hangs on looks at the record alone (ui/ai src/conversation.ts:893, `did.looks > 0`). Work that searched the web alone has rows in the log and no way to them. Its searches stand above it in the same fold, so little is lost. With 1, if cheap: `|| did.web > 0`.
6. **Weight 1, "Now ... or reads a document out":** extracting is behind its bar for every AI (`gws219`), and work that may use some tools alone (app/plane src/assisting.ts, `within("extract", ...)`) has no published cases either. So today it is the drafting of a case's account, where an AI passed for it.
7. **Weight 1, "Where a date that is held differs from it, no day is told":** only among dates of one rank. A day of the document's own goes before a meeting's (substrate/time src/dated-facts.ts:556), so a found day of a staff report takes the place of a held meeting's day.
8. **Weight 1, ruling 11, "however it is wrapped":** "always_note": "or" passes as a remark on a part (unasked.ts, `isOfPart` stands before the new lines). Very rare.
9. **Weight 1, ruling 22:** a standing question's reading goes by the same 27 (slice/assistant src/standing.ts:183). The description speaks of a question alone.
10. **Ruling 7, "an AI is told no day found":** nor is the member, since an answer's days are asked in the run's own sight (slice/assistant src/paper-days.ts:24).
Held and true as far as read: rulings 1 to 6, 8, 10, 12 to 21. Ruling 8's reading of the provider's pages wasn't done again, nor the counts of ruling 22.

## (a) Words told to an AI, and what passes that failed before
- No word of a job, rule or tool changed: each pin's digest is the same, and of the tools only the comment did. What an AI is shown changed: the rows' numbers, and a paper's day.
- Passes now: an answer that rests on a published case which names something closed (Bob's 1421); and a row named alone. The check goes by the paper's lines as one stretch (slice/answer-check src/form.ts, `wrapped`), so a row is marked with "What stands around this in the paper may change what it says" or "This is a row of a table", unless nothing around it turns it. Nothing else found.
- Looked at and no loosening: that a case names no document any more (`tellsOf`, readings.ts:357) could let "nothing was found on ..." pass; no part of the assistant has both a published case and a look of that kind.

## (b) What an AI reaches, and what it is refused
- It reaches no limited paper, no hidden project (`listCases` answers it as an unknown one) and no work of a project kept from AI by this landing. `read_case` gives every caller the same page (slice/public-read src/start.ts:166).
- Refused though Bob's items let it: a published case to a plain question, a check, an explanation, an investigation (1421; B2); another team's published case where one paper that it names is closed (1421; ruling 3); an open paper for a question of a "no AI" project (1421, c93069; app/plane src/assisting.ts:455-460; B2); the work of every project that isn't hidden, and of all that its member may see (1422, 1423, 1425; drawn apart).

## (c) Where nothing was found or read
`howFar` (ui/ai src/searched.ts) was walked through each way in which no page is read: no search made, words found nowhere, cut short, pages found and unread, papers without text. Each sentence is true, and what was cut, left unsearched or kept from AI stands beneath. It holds no page that the run may not have, and doesn't say so either.

## (d) User packages
- None is broken by a type or an old case, as far as read. `daysFound` is new; the other items of interpretation lost comments alone; the two words that went (`screen.test-ai.with-key`, `-needed`) are used nowhere; no test holds one of the changed sentences.
- **slice/assistant isn't among the eleven,** since the items that it uses are unchanged, though three things under it changed (the cut of rows, PART_BOUNDS, `standing` in the check). Its cases were read for that: they go by the constants, and none has rows or a withdrawn edition. No run is needed.
- The branch stands on c2ed6d424, and 1418 and main have gone on since; both merge without a conflict (git merge-tree). The list has to be made anew after that.

## Raised by nobody yet (this worker raises nothing)
1. found/ai-jobs: rows of words alone, or with one plain number, stay joined. Weight 2, before an offer. The fold says it under "Not built yet".
2. ui/document: the page beside the panel says "No passage of it is marked yet" until it is opened anew (in ndv3ngsqk, which is ui/ai's). Weight 2.
3. edge/words `screen.ai.limit-stops`: "When this is reached, the account stops paying for it", though it stops a little before. Weight 1; could go with difference 1.

## Entries that the description names and that aren't folded
`f49wsh`, `5w9vtw`, `7jqj2r`, `hjk254`, `ej0xnp`, `d7c9f2`, `jyarfw`, `7h7gk4`: read beside the code, each is as it says. No title is changed.
