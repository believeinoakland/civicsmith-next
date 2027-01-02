# P2, F: account of what Arch decided on 2 January, 01:17 UTC (claude/br-p2-f)
**No test was run, the new cases neither. Nobody but their writer has read e41ee52609 and 8b6cf29475.** Head 8b6cf29475, pushed. Type checks pass with their tests: filing-facts, filings, counsel-packets, edge/words, ui/home, plans, plan-replies, app/plane. `ui/action` doesn't compile until unit A (left-f.md 4d). Biome, parse.mjs and the key lists (since origin/main as last fetched) are clean. Main wasn't merged in.

## (a) Figures by race
| | Before an approval | At the act | Afterwards | To-do |
|---|---|---|---|---|
| the approver, who sees the table | `maySay`: `figures`, `nobody` or nothing, with the heading and five values | the word they were shown, with why; else `exhibit_lists_people` | their word and why | as an owner |
| another owner who sees such a column | the same for an approval of their own | the same | the word and why | none where an approver said it of every column that this owner sees |
| who sees none of its tables | nothing | `list_unknown` | nothing | none |
| an AI | nothing (`approving` is `null`) | approves nothing | | |

**Offered** by `areFigures` (filing-facts `src/figures.ts`, pure), only where no member marked the document, a value names a race or the like, and of every table that tells so:
- each heading for people stands over groups: no bare number (an age, a code), no empty cell, no name in the same column;
- each way of taking one of every column of groups stands exactly once and none is missing, totals apart; at least two groups of people;
- every other heading says that it counts (a list of English words, or a plural) and has no word of a number, a paper, a person's time or money; its cells are numbers, percentages, "-", "n/a", "<10"; they number neither rows nor papers;
- 500 rows at most.

**Kept:** in the approval's column `nobody`, beside document and keyed print of each column, which word (`says`); the why in its slot. **Expunged:** the why, with the approval's act. **A hold** keeps what it kept of an approval before; nothing new. **Changed since:** the slot's key is another once the table reads otherwise, so the word stops counting and owners are told.

**Otherwise than asked:** "where a second heading splits them" is read as a whole cross, each group with each year and none missing: stricter, since a short list of people often passes the looser one. *Tradeoff:* a table that leaves out its empty groups isn't offered. And money isn't a figure here: Arch's list doesn't name it.
**What gets through:** a list of two or three people of different races with one count each ("Race / Stops: Hispanic 2, Black 3"). No rule on the table alone tells it from figures. A named member says so, with why.

## (b) A packet and a small count
| Who | Learns |
|---|---|
| an owner of the packet's project who may act, reads its latest version whole and sees the count | a To-do of their own: that there is a small number, that it can be "fewer than ten" in a next version, that they can't take this file out and who can |
| an owner who doesn't see the count, or not the whole version | nothing, nor that there is one |
| its maker, if no such owner; any other member; an AI | nothing |
| of a packet of no project | nobody is told |

**Ends** with the next version, the file of this one taken out by anybody, or "done" (that owner alone); and, without an act, where the words went or the count is none for them any more.
**Kept:** of a version, that its file was taken out (`taken_out`), not by whom or when; the write is the package's own, not the member's. It goes in a purge of the packet and along in the team's copy. Expunging words leaves it, and a hold stops nothing of it. Nothing else: the To-do is worked out at each reading, the words first, so only packets that say a small number are followed down.
**Tradeoffs:** (1) an owner who hadn't looked before the file was taken out never learns of it, as Arch's word has it. (2) The To-do's going tells that owner that somebody took the file out. (3) `exportPacket`, a look, writes one row.
Otherwise than read-f.md, 3: the action's end doesn't end it (Arch named three ends), and who reads the head alone is told nothing.

## The new cases, each act against its op
| Case | Act | Why it passes |
|---|---|---|
| filing-facts `figures` | pure | each table traced through `areFigures`; what a heading says of people is given by hand |
| `lists-people`, second case | `columnRead` with its `ListTold` | a column alone has no counting column, so `figures` is false |
| filings `table-of-figures` | findingOf, prepare, readOutgoing, approve | as in lists-nobody. Three tables that aren't figures: two rows "Black"; "Case no."; a column unread. The refusal comes before the word is looked at. Then `says: "nobody"` is `list_unknown`, since a value names a race |
| filings `lists-nobody` | approveText | `says` added; `figures` where `nobody` is asked: `list_unknown` |
| counsel-packets `owners-told` | assemblePacket by bo over ann's hidden count; exportPacket by bo | both as in small-in-words, second case, where they pass. A next version names `packet`, `seen`, `project` and `for` by `next` (saying.ts), and its `about` anew; `seen` isn't moved by a file taken out (`readAs`) |
| | w.items for ann and bo | ann owns TIPS, bo joined it |
| `small-in-words` | unchanged; what makes the count moved to `counted.ts` | |
Older cases: every `listsNobody: []` stands; no whole answer holds `maySayNobody` any more in the three packages.

**No flaw was found outside these files,** so no notice.
