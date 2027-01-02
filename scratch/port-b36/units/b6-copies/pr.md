What readers sent on a draft and that still waits is answered by one look. Closes `nq2tprmth` (`slice/review-copies`, `CASE_DRAFTS_ITEMS`).

**What was wrong.** Review copy has to list what readers sent on one draft, to be taken in by `recordReading`. No read answered it, so the page took it from the first 200 items of the member's feed, by the subject of an item and what the item rests on, which no contract promised. Those items go to the project's owners alone, so a member who has joined and may record one wasn't shown what waits; and an owner with a long feed was told that there may be more.

**What is so now.** `readingsWaiting` (`readings_waiting`) of `slice/review-copies` answers it, in pages, the oldest first: each with its inbox item, whether it is a comment, and on which part, or an acknowledgment, the reader's name and grant, their words, and when it came. Review copy reads that and no more the feed, page by page, and says "Nothing from a reader waits" only where the first page is empty.

**Decided** (technical, items 208 and 243; none of it Bob's words)

1. *Every member who has joined the project is answered, whether or not they may record what waits* (`tdqc2j`). Taking it in and putting it away stay with whoever holds contribute, and the page offers them to nobody else. To everyone else, an administrator who has not joined included, the draft is one that does not exist. The To-do still goes to the owners alone.
2. *The inbox stays the one holder of what waits.* `slice/review-copies` keeps no row of it before a member records it; it asks `intake/inbox`, whose new `itemsWaiting` answers a kind's owner with the waiting items about one thing, by an index. No item about another draft is read. Tradeoff: each page sorts the ids of all that waits on that draft, from the index alone; the rows read are those of the page, by the hundred.
3. *What waits is answered whatever became of the draft or the link*, since `recordReading` takes it whatever ended either. What was recorded, discarded or expunged is not among it, and a name that was expunged is `null`.
4. *An item whose recording was stopped before the inbox was told is still answered as waiting*, as the To-do has it: recording it again ends that, and adds nothing.
5. *A position holds though the item it was given at was taken in meanwhile*, and is refused for another draft.
6. *The comment of `CASE_DRAFTS_ITEMS` now says what an item is about and rests on*, for whoever shows the To-do.
7. *What waits without its words is told, and only put away.* An item can come back with a part of a team's copy in which its words couldn't be read. The look answers it with `null` in their place, and the page says so and offers only to put it away, since `recordReading` refuses it (`reading_gone`). Before the blind reading, one such item made the whole look fail for its draft.

**Contract, by item.** `slice/review-copies`: `readingsWaiting` and `ReadingWaiting` are new; `CASE_DRAFTS_ITEMS` and `ReadingGone`, their comments alone. `intake/inbox`: `itemsWaiting` is new; `item` has one more index, by a migration of its own. `ui/case` no longer uses `ui/feed`. `edge/words`: two sentences of the page that nothing says any more are gone, one is new, and the refusal `reading_gone` says that words may be missing from a team's copy. Nobody else must act: `docs/engineering/slices/port/owed/sm-b6-copies.md`.

`pnpm check` passed for `intake/inbox`, and, after the blind reading's mend, for `slice/review-copies`, `ui/case` and `edge/words`. One case was added, for the look: who is answered, its pages, what leaves it, and an item whose words are missing.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
