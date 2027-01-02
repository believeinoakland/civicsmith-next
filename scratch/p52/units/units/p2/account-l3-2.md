# P2, unit L3, second turn: who is told later, and a cleared knock (slice/held-copies, edge/words)
On claude/br-p2-l1: 009508a905 (code, contract, words), 2e768e335a (cases). **No test was run. Read by nobody but their writer.** Type checks of slice/held-copies (tests and workers) and edge/words, biome, both key lists and Node's reader pass. Contract: 38.6 KB of 100.

## The reading of 686708174a
The sentence on the lawyer's page holds, and stands in the team's file alone. The mend of cut evidence works. Found beside it, all mended in 009508a905:

| Weight | What | Mend |
|---|---|---|
| 3 | `making`, which a member reads in their own file, was made of the numbers of removals and rows. By trying numbers they could work out how many other locked removals there are, so that there were things they may not see | made of what is shown of each copy alone; this also covers cut evidence |
| 3 | The contract gives "an item of the inbox and what its sender gave", but the file that came with an item wasn't in, and nothing said so | the file goes in where that removal let it go. It was never checked for anything harmful, so the page says so, in every member's own file alike |
| 4 | A row changed and then removed in one commit is copied twice by the store, as a knock's content is; so it stood twice | once |

## (a), (b): the table
"Told" is with a download, unless told before; "offered" is that they can make a file while the taking is open.

| What stayed out | Sees the source | Sees the hold | First download | A later one, not told before | In their own file |
|---|---|---|---|---|---|
| source's | yes | yes | told, offered, hold named | the same | yes |
| source's | yes | no | told, offered, hold `null` | the same | yes |
| source's | no | either | nothing | nothing | no |
| cleared knock | (all could) | yes | told, offered, hold named | the same | yes, with its file |
| cleared knock | (all could) | no | nothing | nothing | no; if told for a source, nothing says that something is missing |
| any, told before | | | | nothing anew | by the rows above, at each download |
| any, between two downloads | | | | nothing is looked at | |

In the team's file both stay counted as stayed out.

## Settled
| | Decided | Why |
|---|---|---|
| Loses sight of the hold, or of a source, after being told | the file stays on their list, same acts and refusals, `hold` `null`; what is in it is asked at each download, and may be nothing | were it gone, its absence would tell |
| Gains sight of the hold | the knock is in their file from the next download of it; not told yet: told with the taking's next download | |
| The hold's sight changes while their file is given | breaks off always, knock or not | else the breaking off would say that there was one |
| A knock cleared earlier on the day that the hold was placed, before it | nobody's; counted in the team's file | it was under another hold, which would show |
| Who is asked at each download | all, those told too, so that the time tells nothing of whether anybody was. Each part downloaded costs one walk. Not measured | |
| The dispute's words | by the same sight, asked now, as the rest of the file | |

## For Arch
A discarded knock that a **member removed** while its empty item still stands (7 days at most) is an ordinary item: the whole team sees that, so all are told, as of any source that the team sees. The reading speaks of cleared ones alone; not changed.

## The cases, act by act
| Act | Refusals read | Why it passes |
|---|---|---|
| `knock` by a stranger, text alone | arriving.ts `turnedAwayFor` | neither empty nor over a bound; `note`, `contact`, `secret` `null` are what its parser takes |
| `discardItems` by dee | start.ts `ACTING`, `isDiscardable` | dee contributes; the knock is new, without a document |
| clearing | consumers.ts `clearDiscards`; the judge | 7 days on; over the whole store, nothing named: `locked`, so it goes and a copy stays |
| `inboxItem` of it afterwards | `item_unknown` | the item is gone |
| all others | account-l3.md | the same helpers |

**told-later:** dee joins TIPS after the first download, sees what bo sees, has nothing until the second. **cleared-knock, 1:** ann alone sees MINE; dee discarded it and eve agreed, and neither has anything. **2:** bo's file with the hold unseen, seen, lost under way, unseen; cy is told for the knock alone, loses the hold, and their file is empty.
**Older cases:** none held a cleared knock or that only the first download tells; in sources-told the second download still tells nobody anew. None changed.
Least sure, by reading alone: that the knock's file lies in the store of captured files here as in the program.
