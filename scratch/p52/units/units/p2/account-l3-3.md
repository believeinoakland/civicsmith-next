# P2, unit L3, third turn: every member may know that there is a dispute
On claude/br-p2-l1: **1937902390** (slice/held-copies, found/lawyer-file, edge/words; code, contract, words, cases). **No test was run. Read by nobody but its writer.** It merges into claude/br-p2-joint 4b20699e5b without a conflict, by `git merge-tree`; that merge wasn't type-checked.

Bob, typed in chat to Port #52 on 2 January 2027, about 01:58 UTC: "qtfmgtd6r: Team members can know if there's a legal dispute, so long as no confidential information is exposed."

Checked: types of found/lawyer-file, edge/words and slice/held-copies (tests and workers); biome; 49 key lists; Node's reader. After the type check only biome's layout and two sentences (CLAUDE.md, a contract comment) changed. Contract of held-copies: 39.9 KB of 100.

## The table: what a member is told or can reach
"Can't" is a member who may not see the hold and has no part in the taking. An administrator, who placed the hold and who asked read of the taking itself what item 1424 gives them.

| Thing | May see the hold | Can't | |
|---|---|---|---|
| The item: whether, and its words | told; which hold, its project | told that a file was made for a lawyer, for a legal dispute | "Only you are told this" became "Nobody else is told that you were asked": with a knock all are told |
| The item's time, `told` | the download's | the same | tells when somebody downloaded, not who, nor when the hold was placed |
| `hold`, the taking's id | the hold; the taking by `takingsOf` | `null`; never | the own file's id is another |
| `offered` and its `until` | yes | yes | its end is 8 days after the agreement, so **when it was agreed can be reckoned**, by nobody's name |
| `suspended` | yes | **never (new)** | as somebody leaves, it told that this one had asked or agreed. Their file goes on |
| `over` | yes | yes | alike for a stop, a release and the time; by whom isn't said |
| A refusal | as the state | the same; an id of another's, of none or of a taking is `own_file_unknown` | |
| Downloads, parts, fingerprint | their own | their own | nothing of the team's file |
| `about`: dispute, reason, placed, asked, agreed | the dispute, where they may read it | `null`; the others aren't in a member's file | |
| The knock: words, contact, file, when it came | yes | yes | every member could read all of it |
| **The day the knock went** | yes | **`null` (new), and such copies come last** | a copy tells that the hold stood that day; so would its place among dated ones |
| The day another thing went | yes | yes | its own page tells it to whoever may see the thing |
| A knock that went on the hold's day, before it was placed | no | no | it stayed under another hold, and would tell of that one |
| Counts of what stayed out | `null` | `null` | |
| `making` | of what they are shown | the same | no number of a removal goes in |
| A source or removal that they couldn't see | nothing | nothing | unchanged |

## Settled
| | Decided | Why |
|---|---|---|
| A knock that a member removed | as a cleared one | the same copy, the same hold |
| Who counts as having been able to see it | every member active at the download, one who joined since too | the inbox shows a cleared knock's traces to all alike; nothing here tells who had joined by then |
| Who asked or agreed is gone, and the reader can't see the hold | their file goes on. Whether the hold was released is asked of any active member who sees it; where none does, the file is `over` | else the change would name them. *A file goes on that one who sees the hold finds suspended* |
| Changing found/lawyer-file | `day` may be `null`; the page has one heading more, "copies.day_unsaid", last | any other day there would have been untrue |

Kept: who sees a source by a later download and wasn't told is told then, once; all that 009508a905 mended.

## Still to be gathered by who can't see the hold
1. Whoever **remembers** which discarded knocks went when can tell roughly since when a hold stood: those before it aren't in their file. It can't be kept from them while they can hand the knocks over.
2. The same from a document whose own page tells the day it was removed: there is a copy, so a hold stood then. So since item 1366.
3. Two files offered at once: that there are two disputes, and nothing of which.
4. Where nobody active can see the hold any more, their file reads `over` at that moment. So it does after a stop.

## The cases, act by act (cleared-knock; the three are new or rewritten)
| Act | Refusals read | Why it passes |
|---|---|---|
| `knock`, `discardItems`, the clearing, `inboxItem` | account-l3-2.md | the same |
| `expungeItem` by dee, confidential | inbox start.ts `barring`, removing.ts `expungeItem`; litigation-holds judge.ts `judged` | a ground and a reason; not expunged, has content, is no answer. Over the whole store nothing is named: `locked`, so it goes on |
| `inboxItem` by cy after it | view.ts `item` | a knock is every member's; the row stays, `expunged` |
| `releaseLitigationHold` by cy | acts.ts `standing` | a session, joined to MINE, and the hold stands |
| `makeMyLawyersFile` by dee with eve no administrator | own.ts `makeRun`, `ownStands` | dee can't see the hold; the taking is open by its time |
| all others | account-l3.md | the same helpers |

**1:** all five told; the items of bo, cy and dee name no hold, taking, project, ann or eve; ann's file has days, bo's none. **2:** a removed knock beside a tip: it stands last and undated for bo, and, once bo sees the hold, first and dated; what was under way breaks off; cy's file says nothing of the tip. **3:** cy sees the hold and reads `suspended`, dee `offered`; ann leaves, dee's is `ready`; nobody sees the hold, `over`; cy releases it, and a download under way breaks off.
Older cases held against the change: none has a knock; own-file's release is told by ann, as before. found/lawyer-file `opens`: one copy of its damaged-file case has no day now.
Least sure, by reading alone: that the item's own row is locked too where a member removes a knock (its update runs in the same commit, after the store began to lock).
