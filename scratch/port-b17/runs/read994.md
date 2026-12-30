# Blind read of pull request 994 (claude/sm-b5-votes at 562c5883f)

Written before pr.md, any description or commit body was read. RUN = a throwaway case in workerd over kernel/authority (four owners Ann, Bea, Cy, Dee; Par takes part; Fay administers; project listed), removed after. READ = read in the code only.

## Must be mended

1. **The project's history leaves the one concerned out of who decided.** packages/ui/projects/src/project-life.ts:399 (`deciders.filter((each) => each !== one.member)`; not touched by the change).
   Ann, Bea and Dee own a project. Bea and Dee vote that Dee go. The record holds `deciders: ["bea","dee"]` (RUN), but the project page shows everybody in the project "Decided by Bea" (READ): one owner seems to have removed another alone, which bwh1tx forbids, and nf5aww wants the deciding owners told. On main this could happen only with two owners; the change makes it so for any number.
   Smallest mend: leave the member out only for `owner_left`, where the filter has a purpose; one row in the test of the history.

2. **Before a later owner votes, the screen doesn't say truly who will read their reason.** packages/edge/words/src/words/acts.ts:250 ("sees at once who has voted, and the first reason given") and screens.ts:7296 ("Any other reason nobody is shown while the vote is open").
   Ann votes that Dee go, then Bea does, told that only the first reason is seen. Ann stands down as owner. The vote is still open, and Bea's reason is now shown to Cy and to Dee, whom it is about (RUN: `["dee","bea","by bea on dee"]` told to bea, cy, dee). The same follows if Ann is removed as owner. What the code does is defensible (Bea's is now the first vote that counts, and history would keep it); the words are what is wrong.
   Smallest mend: words alone. In both places say that it is the reason of the first vote that still counts, so that a later one is shown if those before it fall away.

## Not must

3. acts.ts:250 also doesn't say that, once decided, everybody who has joined the project reads who decided and the reason in its history (projects.ts:162, READ; RUN for Par). The same on main; the shell's help does say the reason "becomes part of the record, under your name". One clause added with 2 would do.
4. A vote on oneself outlives its ballot. Bea and Cy own; Cy votes that Cy go; Bea stands down. Cy is told of no vote (RUN), but the row stays, and once a second owner is added it is open again and that owner's one vote removes Cy (READ, ballots.ts:51-60). Same on main, and Cy did vote so. Mend, if wanted: clear the removal votes when one owner is left.
5. The one concerned may, like any owner, have the reason against them removed for good (expunge.ts `find`, READ; the change's own test does it). It needs one of the four grounds and the password, and the vote still counts. Same on main, and it weighs more now that the reason is shown. No ruling speaks of it: a question, no fault of this change.
6. An administrator who takes an export reads open votes with their reasons (`OWNER_VOTES`, `administrators_only`, tables.ts, READ). Same on main; not caused here.
7. contract.ts of kernel/authority, comment of `Participant`: one line runs far past the others.

## Walked, and it holds

- **How many:** one owner: refused `last_owner`, whose words fit. Two: both. Three: two. Four: three; two of four don't remove (RUN for one, three and four; two by the branch's own case, READ). Nobody alone removes another. Of two owners the other can't be removed against their will, as Bob was told.
- **The one concerned** votes first, last or in between, and counts the same. An owner added raises the count, and their earlier vote stands. One who leaves takes their votes and the votes on them along. One suspended counts in the total, isn't awaited, and a vote they cast stands. A vote that has enough once somebody left is carried by voting again, by the one concerned too.
- **Two votes at once** stay apart; when Dee stopped being an owner, Dee's vote on Ann went (RUN).
- **Who learns of it:** Par and Fay got no ballot, and `null` beside every member (RUN). The assistant, a session away, the scheduler and no caller get nothing (the branch's own case, READ). The refusals `last_owner` and `already_voted` come after ownership is judged. The to-do goes only to owners still awaited. The agreement to add an owner says nothing of reasons.
- **What owners see:** Ann, Bea, Cy and Dee got the same answer, the reason included (RUN). Whoever has voted has no to-do left, and sees it on the project page. An expunged reason reads as removed for good on the page, the queue and the dashboard, and isn't replaced by a later one while the first vote stands (READ).
- **Put back:** the votes travel with their order (`seq`), so who began it is the same (READ).
- **Administrators' own votes** are unchanged (6gpj97).

## The six decisions in pr.md (read only after the above)

1. Last owner refused as `last_owner`: agreed. The kept vote on oneself is finding 4, told there as a tradeoff.
2. The first vote that counts, passing to the next: agreed for the behavior, and it matches what history keeps. Its tradeoff rests on "the act says that the first reason is", which doesn't tell the next voter that theirs may become it: finding 2.
3. An expunged reason said as removed, none put in its place: agreed; it follows 974, reading (2). That history may then record a later reason belongs in the clause of finding 3.
4. Votes already open: agreed, and without effect, since no copy is installed. Its tradeoff about writers told otherwise concerns nobody; the paragraph can be cut to one line.
5. No vote against and no withdrawal: agreed; the ruling asks for neither, and it is as on main.
6. An addition's reasons untold: agreed; it is 974, reading (3).

pr.md doesn't mention finding 1.
