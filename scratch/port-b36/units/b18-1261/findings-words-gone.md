# Reading of br-words-gone (64c9c63d19), by reading alone; no test was run
## Mended, all in slice/action-dates
1. Where one act removed a date's words and an AI's proposal, only the date had a line: whoever had written why the proposal was set aside, and whoever is told such words, never learned that it went. Now each AI proposal named has its line, whatever else goes.
2. `proposalsOfGone` took an AI's proposal with no words from a caller who may not see what the run had read, but refused one whose words are kept from them: "accepted" against "nothing_there" told the two apart. Now it goes by `readingAll` alone, words or none.
3. `openActionProposals`: an id never told to the caller was no position while its words stood, and one once they went. Now it is none in both (`wentTo`). Cost: where the last of a page is removed between two pages, whoever isn't told its words gets the list from the start.
4. `wentTo` went by the tombstone, whose member may have removed the words along with an entry, without knowing. Now by the line in `deed`, which only a removal by name writes. Reads less, too.
New assertions for 1 to 3 in test/workers/free-words.cases.ts; none for 4.

## Decided by reading: case-drafts or action-dates
action-dates is right (item 1261, reading 18, and its rule that such words are for whoever may see all that was read): nobody removes an AI's words that they aren't told. In slice/case-drafts it is a fault, also on claude/br-case-words (6792fba6aa): `goingAt`, "proposals_of_gone", asks `missesOnlyGone` and that the call is told of the proposal, not that it is told why a sentence was flagged or why it was set aside; so such words go by somebody not told them, though by id the same is refused. Mend there: let such a proposal go only where all that its run had read may be seen, whether it says anything or not (as in 2). It leaks nothing, since it answers alike. Not touched here: another's branch. No notice raised.

## Found right
- `deed.proposal`, `deed.aside_by`: nullable, added by ALTER; old rows read NULL and are told as before; nothing is rewritten. Code from before the step would write NULL there, so such lines would be told to everybody: only a matter if a team went back.
- The remover keeps act and reason, though they lose sight later. Whoever wrote why it was set aside gets the line without the reason. The ordinal in ids shows no gap.
- Members' proposals, silent or not: as contract. The filings part: no fault; a member's own reasons under a mark go by the version's act.
- All new cases, line by line, the UI's too.

## Weighed, not mended (each a choice, in body.md)
- A suggestion that a member sees with "No explanation is shown." disappears when somebody removes its words. They can gather that it had some, since a silent one can't be removed. The other way would be to leave the suggestion without its words, as when a document is expunged.
- Words that no member may see (its run read things limited to different projects) can be removed by nobody by name. They go when a paper that the run had read is expunged, when what limits those papers is opened to one member, or with the entry or the act that they are about. Only words are out of reach: what else is shown of a suggestion names ids and codes.
- Whoever placed a litigation hold is told, by the hold's own rule, that a member removed something it reached, though the action's history says nothing to them.
- What goes along with an entry has no line, so whoever set such a suggestion aside sees only that the entry's words went.
- An AI's suggestion set aside and then taken up as it was is told to all; that it was removed only to whoever may see what was read. Too little told, never too much.

# Reading of 1f1d6f099c alone, by somebody new (30 December 2026); no test was run
## Mended (0a4afc4301, read by nobody else)
1. `openActionProposals`: a suggestion set aside, then taken up, whose words were removed, still counted as a place for everybody, since "taken" was read as "taken while open". So an id that a member wasn't told while its words stood became a place once they went, the fault that mend 3 was to close. Now only one never set aside passes for that. No assertion added.
2. The comment on the lines of the history (expunging.ts) said that members' suggestions have a line only where no machine's went; the code gives it wherever no date's words went, which is right.
## Found right
- expunging.ts: the more lines in one act: unique ids, no gap in the ordinal; the feed of changed dates and the watch marks pass over lines without a date; the hold's row takes one act alone.
- gone.ts `wentTo`, by `deed`: only a named machine's proposal writes there. `proposalsOfGone`: members' as before; what the caller had set aside themselves stays removable by its id.
- The new cases, line by line.
## slice/case-drafts, the flaw named above: mended on claude/br-case-words, febe5bdbfc
Its way in was another than said above: flags cite nothing, so they never go by `proposals_of_gone`. What went untold was why somebody had set aside sentences that a member later took up as they were.
