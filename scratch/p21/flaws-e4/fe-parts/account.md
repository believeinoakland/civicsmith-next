fe-parts: finished and committed on claude/fe-parts (worktree /home/user/fe-parts), with origin/main merged in (up to 726). Not pushed, no pull request. claude/tc-restore is on main (722), so nothing is waited for to land.

Done
- (a) Kept as main has it: all that can be read comes back, the part stays closed with its pages while a row is unread, the alarm is set either way. The table of states in intake/source-parts has a row of its own for it.
- (b) `SourcePartStanding.copies[].unread?`, for the caller alone, while their part is closed for that reason. It stands in a new small table, `unread` (class never, exempt from purge). `opened` is unchanged, so a row there is still the one condition for "open" in every place that asks.
- (c) `putGiver` of intake/sources leaves out, uncounted, a statement about an arrival that names nothing here (a purge). Its test failed first (1 where 0 was due) and covers a second opening after the purge. Every `return false` of the three owners was read: no other can come about in the ordinary course. The list is on the unit's page.
- (d) A part of a later form: its own member is told that all its rows are unread (one at least), nothing is put back, it stays closed; anybody else gets `part_not_opened`.
- (e) "whole" where meant: the head (twice), `ChooseByCode`, `SourcePartStanding`. (f) The words of `open_my_part` and `choose_passphrase`. (g) The note for claude/tc-screens is on the page.
- Page: /home/user/fe-parts/docs/engineering/slices/port/owed/fe-parts.md.

Tests
- Four additions: the standing (in the case that stands), a later form (new case), the giver after a purge (new case, intake/sources), and a link narrowed here that an earlier part doesn't bring back (three lines in a case of substrate/people).
- For (h), expunged, cleared and cut back were already shown by the cases of the inbox and sources, where another member's part brings the same rows after the act. Only narrowing by an act here was shown nowhere, hence the lines in substrate/people, whose code is unchanged.
- `pnpm check` passed on intake/source-parts, intake/sources, edge/words and substrate/people, after the merge of main at 723; the later merge changed no package. ui/document, ui/intake and app/plane typecheck. biome is clean. Key lists are current. My first version of the substrate/people lines failed (they named a person the second world doesn't have); rewritten, the suite passed.

Contract changes (intake/source-parts; users ui/document, ui/intake, and edge/words, in step here)
- `SourcePartStanding` (`sourcePartStanding`): optional `unread`, and its comment. `openMyPart`: comment alone (open once nothing is unread; the standing says so later). `ChooseByCode`: comment alone. Head: the table of states and two sentences.
- `canon merged --dry-run`: no contract notice would be raised. No code, refusal, op or item was added.

Notices
- `n16rq51sf` (openMyPart) is met in full. It was open when I began and no longer stands among the open ones.
- Raised while this ran, by change cq750h8f9 (items 735, 736): n01nen2cc, n6qpdspz3 (intake/source-parts), n06ezktzn, n1dax5krg, n2krhjnsj (intake/sources), n8s8sck66 (substrate/people). NOT taken here. docs/engineering/slices/port/owed/tc-source-key.md gives their work to claude/tc-source-key, which begins only once this unit is on main. Whoever lands this must decide how they stand against item 440, since `canon notices --below` lists them, with some 80 on other packages.

For claude/tc-source-key: a sender whose digest or key mark differs still counts as unread in `putSender` of intake/inbox, which now keeps a part closed. Its paper's point 7 mends that. Nothing brings it about before then.

Technical decisions, with their tradeoffs
- A table of its own for `unread`, not a column of `opened`: one table more, but no table of old changes shape and no reader of `opened` has to learn a second condition.
- A statement whose arrival is gone is left out before it is compared with one held here. So an altered row that names an arrival unknown here isn't counted either: the two can't be told apart, and nothing is written of it.
- A later form is known by a number in `form` other than 1. If a later form also changed what its pages are bound to (`boundTo`), this release couldn't open its first page and would still say `part_not_opened`. As the task says, nothing more is prepared for that.
- The tests' hook `sealing` is now given the page it seals and may change it; that is how the later form is made, through the contract alone.

Questions for Bob: none.
