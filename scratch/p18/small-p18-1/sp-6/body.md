Two reads that `slice/question-reading` needs, so that it can grade what a finding rests on. Until now nobody could learn which documents a calculation was made from, so in a published case a calculation over a withheld source's table was graded as if its source were named. Nor could the scheduler learn that a document's connections had been cut. It is the unit claude/sp-6, on the flaw notices `n7gpqaq3p` and `nf6my22qp`.

## What it does

- `substrate/analysis`: `gradeFactsOf` also answers `restsOn()`. For each input, for a workbook's own file and for the threshold, it tells the documents they were taken from, down through calculations, and in `whole` whether those are all of them. The code is `src/documents.ts`.
- `substrate/ties`: `connectionsOf` admits the scheduler. `truncated` now speaks of the whole list, alike on every page. It is also told where the bound left the document out of every pair, so that it has no connection to show it by.
- `docs/engineering/slices/port/owed/sp-6.md`: what is owed by others, and the lines by which `slice/question-reading` takes both up when it lands.

## How it was checked

- `pnpm check` passed whole for `packages/substrate/analysis` and `packages/substrate/ties` on the branch, after the last change of their code. One sentence of a comment in the contract of `substrate/analysis` was added after that.
- Another worker read the unit blind against its contract and the canon. Its findings are mended: a table declared from several documents, a workbook that holds values alone, the visits to a draw, and telling what is known beside what isn't. Those mends had no second blind reading.
- The lines for `slice/question-reading` were laid over its branch with this unit merged in. They type-check, and its cases of conditions, legs and strength pass. None of those cases covers a published case on a calculation whose documents aren't all told, or on a withheld source's table: whoever lands it proves both.
- Main was merged in without a conflict, and no package was changed by both sides, so none was run again.

## Contract changes, and who must act

Nobody must act. `canon merged --dry-run` says that the merge raises no contract notice.

- `substrate/analysis` `gradeFactsOf`: one part more, `restsOn`. `slice/inquiry` reads the parts it read before.
- `substrate/analysis` `InputDocuments`: new.
- `substrate/ties` `connectionsOf`: its comment alone; it admits one class more, and `truncated` is told in one case more. `ui/document` already shows that a list was cut, and now does so where it wrongly showed none.

## Technical decisions, for harvest map §6

**The documents behind a calculation, and a cut list of connections** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `substrate/analysis` and `substrate/ties`, for the flaws `n7gpqaq3p` and `nf6my22qp`. (1) `restsOn` is a function read in the same turn, so only who needs the documents pays for them. (2) What can be told is told beside what can't, with `whole: false`, never as nothing at all. (3) Which documents stand behind a table or a visited draw is learned from what `datasetsOutside` asks of the reader it is given, so `substrate/datasets` needs no read of its own. *Tradeoff:* this package leans on that read asking about every id. (4) That a table was declared from another document too is told to the scheduler alone, since another call may not see that one (`m3nb22`). (5) A crosswalk's documents count among those of a table resolved through it. In a set, a captured document stands for itself. A norm as threshold tells the documents its text is in, as kept with the calculation. (6) What tells whether a target binds the body is no input and isn't listed. (7) `truncated` speaks of the whole list on every page. *Tradeoff:* more reads for a document that names many entities.

Nothing to fold.

## Left open

- The documents behind an event, an obligation, a norm or a member's own account in a frozen set, a visit or a frozen table of uses are told by nobody: flaw notice `n4ekap81t`, on `substrate/time`, `substrate/obligations`, `substrate/norms` and `slice/content`. `restsOn` says `whole: false` there, as its contract promises. Until that is mended, once `slice/question-reading` takes this up, a finding on such a calculation reads undetermined on capture in a published case, unless a document that is told is already a withheld source's.
- Once `slice/question-reading` takes this up, a passage whose document names an entity that very many documents name reads "undetermined", not "none held", where no connection was found.

Known faults of what this branch adds: none. No question was raised for Bob.

## Notices

Closed by this pull request:
- `n7gpqaq3p` (`substrate/analysis`) and `nf6my22qp` (`substrate/ties`): mended here. The second text joined to `n7gpqaq3p` stands again in `n4ekap81t`.
- `ng187tmv8` (`substrate/datasets`): what it asks for draws and for the declarations of a table is met here; what it asks for frozen tables of uses is carried by `n4ekap81t`.
- `n7egj6swm` (`substrate/ties`): `nj9e72` reworded, which asks nothing of its code.

Met, read and landed past:
- `n4ekap81t` (`substrate/time`): raised by this unit. It asks new reads of four other packages, which can't be made at once; main tells no such document either, and this branch says where they are missing.
- The rule on figures, their standing, periods and resolution, which is work of its own (claude/fg-analysis and those beside it); this branch computes no figure: `n1tmjnj7r`, `n22qs9hxv`, `n2aj3pv7k`, `n3dra1fha`, `n55ydjba9`, `n6vd69n9m`, `n9499rgwc`, `nctrnjjx9`, `ned1hek6p`, `nkhd9k4wh`, `nsjfrhsxx`, `ntjh76kjx`, `nyxsj5w4z`, `n2wrjj1pq`, `nbfjwbfsj`, `nnzf6pbyj` (`substrate/analysis`).
- A member's reason that begins with a web address; this branch changes two reads and no act that keeps a reason: `nttt31fzc` (`substrate/analysis`), `nnq934nwd` (`substrate/ties`), `nyps14279` (`substrate/money`), `nrw7nje68` (`substrate/norm-binding`), `nr029gaa8` (`substrate/time`).
- `ndh5n0xm9` (`substrate/entities`): a read of an entity's identifiers without a call, which this branch doesn't use.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoGYMVF2A8QHhPiWjN
