fg-datasets is built and committed on claude/fg-datasets, HEAD 034f2e9fc. The last two commits (a merge of origin/main and this change) are not pushed; no pull request. Worktree /home/user/fg-datasets. `pnpm check` of substrate/datasets, substrate/time, substrate/analysis, ui/subjects and edge/words passed, and biome is clean. The blind check should also read the change to substrate/time.

What was done
- substrate/datasets: `Table` tells `standing` (source's words, passage, who), `resolution` (unit of the rows' periods, or the one period of the whole table) and `sourceDate` (a member's, with reason and who). `declareTable` takes them as `said`, which may be left out. `stateTableData` states or corrects them later; a machine is refused, and what was said before is kept (new table `table_said`). A table held before, or frozen from uses, reads undetermined.
- The member's date now orders two tables while the document states none of its own making, and gives way once it does.
- substrate/time: `statedOrder` takes `DocumentId | DocumentDated` (`{ document, byMember }`), with one test there. Nothing else in it changed.
- substrate/analysis: a proposed structure may carry the same (`said`), with its passage.
- ui/subjects: the form that reads a table in asks for them, nothing chosen; the table's page shows each with whose word it is, and offers the later act. `unordered` leads to giving a date.
- edge/words: the words.
- Seen in a browser, beside the design's `calculation`: desktop (light, dark, the open form) and phone. The design draws a calculation only, neither the form behind "Declare the table" nor a table's page; the unit's page says so. Mended from it: the whole table's two days said a month or a year would do, though the form takes full dates only; the source's words are set apart from the standing; "nothing changes" now says that no figure already worked out changes. My scripts and pictures are in /tmp/claude-0/s/095118760139/scratchpad/p18/figures/fg-datasets/look (its node_modules link to packages/ui/shell/node_modules is taken away).

Tests: in substrate/datasets the declaration, saying it later and correcting it, and a member's date that orders two tables and gives way; in substrate/time the order; in ui/subjects the form and the page. Proposals with `said` have no test of their own, by the task's limit.

Contract changes and their users: docs/engineering/slices/port/owed/fg-datasets.md, "Contracts changed" and "Must act" (all `none`). `canon merged --dry-run` raises no contract notice. New for users: `statedOrder` has one user, substrate/datasets.
Notices taken: none. The 15 open on substrate/analysis are left for claude/fg-analysis.

Decisions, each with its tradeoff
1. A member's date is of no kind, so it is set beside every date of making that the other document states, and must lie before or after all of them. Tradeoff: it says "undetermined" more often than if the member named a kind.
2. The field is `byMember`, not `given`: "given" already means "passed in" in that comment, and `dateGiven` is an event's day.
3. A document the call can't see counts as one that states no date, so a member's date for it is used; nothing tells that it states one. A document not among those asked about stays undetermined, member's date or not.
4. A column role `standing` for a source that says it row by row, held as written; the table's own then reads undetermined (`by_row`). Tradeoff: money and calculations must still turn the words into standings.
5. What is said belongs to one declaration and is seen with it, so nothing said in a hidden project tells an outsider anything. The act names table, capture and project. Tradeoff: where one table was read from two captures, the page offers the act only for the one it shows.
6. A standing's passage may lie in another document. Who may not see that one is told the last standing they may see, else undetermined.
7. The resolution is read from the `period` column once, as the table is declared, by the week and fiscal year of every body then. Tradeoff: a changed profile doesn't alter it; reading cells on every read would slow lists.
8. Where the cells tell the period they go before a member's word; an empty or inexact cell leaves it undetermined, and then the member's word counts.
9. Declaring the same bytes again takes nothing new said with them, as the task says; the answer shows what is held.
10. A table taken up with other column types keeps what was said of the first, as whoever said it.
11. The page offers a fiscal year as every body's only; the act takes a named body.

Questions for Bob: none. For the canon: `nj9e72` and `6nfen5`, in the unit's page.
