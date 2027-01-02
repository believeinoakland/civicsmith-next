Four things that the first internal walk showed Civicsmith saying of a government's paper that the paper doesn't say (31 December 2026: F16, F18, F19, D30).

- **One way to judge and to tell it.** As a member enters words as a rule's own, or a day as a document's, the text cited is asked whether it has them, and the answer is kept: it has, it hasn't, or that can't be told (`inText`, as `substrate/office-acts` had it). Nothing is refused for it, since a scan may be read wrongly; what isn't found is told as the member's reading and not as the paper's.
- **substrate/obligations:** the clause by which a duty or a power is adopted, asked of the portion, the rule, the contract's clause or the passage that its source names (`Adoption.inText`).
- **substrate/time:** the day of a dated fact, in any form in which the place's language writes one (`DatedFact.inText`, `Attestation.inText`). One found not to be there is none of the document's own dates, in the order of documents and in a contradiction.
- **substrate/datasets:** a frozen table says "stated in the office's own document" only of words that were found there; else `not_found` or `not_checked`, with no reason or decision in the cell, and like cases count it apart.
- **substrate/norms:** past the last day on which a rule is recorded as known in force, the undetermined answer names that day; and on the one day that its source says it began, it is in force though no end is stated.
- **edge/words:** the words for these, and older sentences that said too much. `app/plane` makes both readers; `ui/matter` draws the last day known.

`ui/subjects` and `ui/find` still draw the mark itself: the page under `owed/` says where. Rows from before read "it can't be told". Migrations: one column in `obligation`, one in `version`, one new table in `substrate/time`.

- **substrate/obligations, the due day** (E22): the day that a law, an order, a report or a contract is said to state is held against the passage cited, and the answer kept with the version (`dueInText`). By a day found not to be there nobody is told to be overdue, late or in time: the duty reads undetermined, with that reason.
- **substrate/obligations, who owes** (part of E21): an organization of which nobody recorded whether it is government is told so, and no longer as "outside government".
- **substrate/people, slice/breach-effects, slice/case-checks:** a day found not to be in its passage is no document's own there either; a published case's timeline leaves such an event out and counts it.
- **slice/filings, slice/case-checks:** no sentence of a letter rests on a due day that its passage was found not to give, and a published case says that no day is given. **slice/norm-answers, slice/success-records, slice/determinations:** nor does the outcome of a rule go by such a day of an act, nor is it told outside the team.
- The same holds in substrate/obligations of the day of an event that a duty is counted from, or that met it; that such a day passed is recorded as `due_may_have_passed`.
- An occurrence says at all times, before it is due too, that the day it goes by wasn't found (`isDueUnfound`), and a letter and a case give no such day; nor is it told that its law ended before such a day. What a member says met a duty on such a day still to come may have been, so nobody is overdue by it. Where another paper gives the same day, it is that paper's (`isDayUnfound` of `substrate/time`).
- **slice/filings, slice/case-checks:** a letter's blank for the day of an act, a sentence that says it, and a case's words for an event that met a duty go by no such day either.
- "Found" is said only of whole words and numbers. A paper in Spanish or Chinese reads "it can't be told" where its days are written in words.
- "Not found" is said only of a text read whole and by no machine; a line's hyphen, capitals, a page's foot between, words left out by "...", a day in a list of days, without its year or in another order make it "it can't be told", or found.

Closes na6czhty1, nnrkmkajb, nn6yvdcws, n5mb7w1r2.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
