# ui/question: landing, stopped before the pull request (27 December 2026, 00:45 UTC)

Waits for pull request 970 (claude/sm-24-d): it changes packages/edge/words/src/words/screens.ts and ui-drawings.md too, its ci was running, and it has no conflict with main. By the discussion session's rule that holds this unit. If its ci has failed, or it conflicts with main, or it is merged, go on. It merges with this branch without a conflict in the text (git merge-tree). 971, 967, 935 share nothing; 965 and 951 pnpm-lock.yaml alone.

Done: origin/main (with 969) merged in (72a597d54); 2aa479564 on top; both pushed. pnpm check passes for ui/question, edge/words and ui/interface; key lists current; merged --dry-run raises nothing. No pull request is open.

2aa479564 was written while landing and nobody has checked it. Judged by the contract, these let a promise fail and so were faults, not tradeoffs: a suggested reading or step past the first 200 of the team, and a reading past the 20th, couldn't be decided on; a finding of an imported case past the 200th lost its words and couldn't be cited. Now lists turn page by page (Memory.onward, turnTo, suggestionsUntold in acting.ts), "Show more readings" (moreReadings), and casesFrom in targets.ts walks every page of cases.

To do:
1. Merge origin/main once 970 is in it.
2. 970 changes slice/project-stances (ProjectReading, src/strength.ts), slice/question-reading (strength) and substrate/ties (readTheme): it seems to meet n2jeczfyq and n59dfs6yy, and perhaps n6818t4c7. Read its contracts: if ProjectReading now says what sets the project's own grades, show it (otherwiseOn, rule 5 of ui/question's CLAUDE.md, owed/ui-question.md, the "lacks" of body.md), in place of saying that it isn't told. Then pnpm check packages/ui/question and what both sides changed.
3. canon package-keys --check --since origin/main; canon merged --dry-run; canon notices --below ui/question,ui/shell,ui/assets,edge/words,ui/interface: compare its ids with b2 here. All of b2 were read, and body.md says of each why it is passed.
4. The description is body.md here, whole. Bring its notices, "lacks", "How it was checked" and "Shared files" up to date, open the pull request with it, and unsubscribe from its notices. Title: ui/question: a question with what supports it and cuts against it, its strength, its readings, and concluding.

Questions for Bob: none. For the coordinator: none.

---- the builders' notes, older; "The first 60", "200 at most" and "with more open than that, a later one isn't shown" no longer hold ----

All four parts are written; see account.md. Nothing is left of the unit but its landing.

# ui/question, after part 3 (of 4)

Branch claude/ui-question, from origin/main at 4d3bbcb90 (957 is in it: `againstOffice` of slice/citing; part 4 merges nothing for it). origin/main is 36 commits further: merge it before the first ci run.

## Built
Package, contract.ts (one screen, whole), ops.ts, parts.ts, ui/interface joined, words `screen.question.*` (block "One question (`ui/question`)" of edge/words' screens.ts). CLAUDE.md says what is where and rules 1 to 19. Part 1: head, strength, legs, tension, what-if, conclusion without the office, history, ways on. Part 2: acting, citing, imported, working, grouping, waiting. Part 3: matters.ts, hunches.ts, accounts.ts (Readings), relies.ts (themes, what relies, what cases froze), second-look.ts, doing.ts (steps, checks). Tests: question.test.ts 13, evidence.test.ts 14, thinking.test.ts 15, all pass; fixtures in given.ts (`me` is mai).

## How to go on
- An act: guard its fields with `mayDo(view, OPS.x)`, its place with `isWorked`/`isLive`; spread `...told(view, OPS.x)`, stand `courtOver(view, OPS.x)` over its form; `limited` by `knowingly(view, key)` (`box`, `said`, `refused`); persons named by `naming(view, field)` (`paused`, `box`, `meant`, `refused`; `persons: null` in `then`), which conclude's `acknowledged`, rewording and dividing need; a reason that may be left out by `whyField`. Names of fields end in `memory.done`, raised in `then`. `missing(...)` typed `Missing` where `args` returns a union, or tsc widens it.
- `reason: "asked"` forces a reason. Only an op with no rung may be a step of another act.
- An op: add to `Owned` and `OPS`, its package to package.json and tsconfig.json, `pnpm install --offline`, its module to the first test.
- An answer that names ids: `NAMES`, `withNames`, `knownIn` in seen.ts. Something named by the question: `wantedBy`. Another thing's name: `nameOf`, `matterNamed`.
- Words: edit words.py here (key|English, the set P for protected), run it from the worktree's root, then biome. used.txt/have.txt: the greps that find words unused or missing are in no script; compare the two by comm.
- The screen as built: `node shot.mjs fix.mjs /app/question/INQ-1/PROJ-1 shots/x both both ["js first"]` here; CAP=12000 for its whole length; ST=g concluded, ST=k set aside, LIVE=1, UNSAID=1; `"$(cat open3.js)"` opens part 3's folds. The drawing: draw-desktop.png, draw-phone.png, source q.js (Concluding is line 28, "More you can do" is in it).
- Order on the page: … Cuts against, taken off, Hunches, Hunches to clear, Readings, Themes and what relies (folded), what cases froze, Needs a second look, Concluded, Work toward an answer, history, ways on. Conclude stands where `concluded` is.

## Part 4
- "Narrow the question" is `rewordQuestion`; only the leg is narrowed so far. `limited` and `hunch_uncleared` when concluding: `knowingly`, and Hunches to clear.
- concluded.ts shows claim, falsifier, comment, conditions; add `againstOffice` (null, against false, yes, `withheld`, `not_asked`, `Written.gone`). ui/document's src/office.ts has the form.
- The stance's `record` (all acts, page of 200) is read and not shown: the project's history of conclusions, which `vcecev` asks for. Its `looked_again` entries are there too.
- The text "This project has concluded, so it can't stand on another reading. Withdraw the conclusion first." leads to your act.
- To do whole: `pnpm check` of ui/question, edge/words and ui/interface once (edge/words' and ui/interface's tests haven't run since part 1; ui/interface type-checks); fold the canon entry, `canon package-keys`; complete ui-drawings.md and owed/ui-question.md; `canon notices --below ui/question` once folded.

## Contract changes, notices
None changed. Notices taken: none. Open on items used:
- `nr5373ct1` on `CauseId` of slice/reevaluation (one fall of a strength can have different ids for two members): `recordReevaluation` and `reevaluationOf` rest on it. Nothing here works round it. It may hold the merge.
- `n6818t4c7` on `drawOn` of slice/project-stances: `drawOn` is not used here. Where a project doesn't draw on the question, the refusal's own words say to have it do so, and the act stands on ui/projects' Project page.
- Seen by part 1 or 2: `nzyzy66w2` (`keptFrom`, intake/text), `nd40xjwgh` (`forgetReviewed`, intake/review), `nq7gh8sab` (`addWorkbook`): not used.

## Decided, with the tradeoff
Part 1 and 2:
- A leg on another team's finding is found by listing the cases and their editions (targets.ts), since no read takes an edition's id. Tradeoff: a request for each case, 200 at most.
- One line looks for anything that can be cited; 8 of each kind are listed. A `derived_connection` can't be cited ("Owes").
- Sets of reasons are worked out from the answers and read back; answers that fit no grouping are asked again. All four letters are offered with the rule beside them.
- The court notice stands over a group of acts until one of each was done, so in several places at first.
- The clarifier leads to Two documents in tension: no copy of its acts. The weakest thing has a tag on its row. "Your answer falls" is read from the sets as authored. No phrase against the bar for another reading than the project's.
- The first 60 things cited are read at once. Reopened and divided are told from the newest 200 acts.
Part 3:
- ui/feed is imported for the types of its two ops, as ui/interface does; its contract says that only the composition root imports it.
- "Your notes" already turns a note into a hunch and records it, so here it is only shown, to its author alone. Tradeoff: a hunch kept here can't be tied to a note afterwards.
- A hunch joins only things the question cites or is about. Tradeoff: another thing can't be chosen here.
- Four hunches at most stand side by side, for a table that can be read; the op takes 20.
- A suggested reading citing something limited is accepted knowingly as "edited", the only form that says so; its words are the same.
- Strengths of the newest 20 readings listed are read at once. Tradeoff: a request for each.
- A second look is recorded at one cause or at all. Tradeoff: not at some of them with one reason.
- Themes: of the first 25 documents cited, and only where a member placed something; a theme is chosen from the newest 200.
- Several suggestions of one kind are read 200 at a time for the whole team and filtered here. Tradeoff: with more open than that, a later one isn't shown.
- Not built, as no canon act asks for it: listed under "Owes" of owed/ui-question.md.

## For Bob
Nothing.

## For the coordinator
- slice/import has no read by an edition's own id, which is all a leg keeps. No notice was raised.
- `openSuggestedVersions` and `openStepProposals` take no question, so a question's page reads the whole team's.
- Part 2 read some lines under src/ of slice/import, slice/import-keeping, slice/citing and ui/settings, though told to open none; part 3 read lines of ui/document's tied.ts, picking.ts, settling.ts and document.ts, and of ui/shell's acts.ts and marks.ts, for the form.
- What the last writer returns has to say that `nr5373ct1` is open on an item this package uses.