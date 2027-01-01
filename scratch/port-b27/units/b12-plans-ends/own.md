# slice/plans: a law that ended is told by the portion a duty rests on, and to nobody who may not see it

**What changed**

- `substrate/obligations` has `dutyEnded`: whether what one duty rests on was over by a day, the portion alone where the duty names one.
- A phase that waits for the first occurrence of a duty under a portion says when that portion ended. Before, it waited for ever without a word unless the whole law had ended.
- The item `plan_source_ended` names the portion: "Provision 3 of Harbour Ordinance 9 has ended". Before, it said that the whole law had. Its name, and the words for an option's date that is owed no more, no longer say so either.
- The copy a closed plan keeps no longer shows a gap where whoever closed it saw that a law had ended: who may not see that end is told the checkpoint as they read it themselves, and so for every phase that follows the one that waited.

**Decisions**

1. `dutyEnded` is a new item, and `normEnded` stays as it was. Reason: `slice/action-dates` calls `normEnded` of the whole laws on an action's list. Tradeoff: two items ask the same judge.
2. A checkpoint marked as ended at the closing is read for each reader, and not gathered a second time at the closing. Reason: whoever closes the plan can't leave an end out of what they see, so they can't write what another reads. Tradeoff: a day corrected after the closing reads as corrected in the copy for who sees no end.
3. The mark is kept for the phases after the one that waits too. Reason: they stand still for the same end, so their empty days would hint at it as much.
4. A date under an action, kept in the copy the same way, now follows that rule too. Before, it went from the copy of everybody once the end was corrected, so a member who never saw an end saw a date go from a closed plan. Tradeoff: whoever closed the plan then finds a date in the copy that they didn't read there on that day.
5. An item about a portion is one of its own beside one about the whole law, by its key; the key for a whole law is unchanged, so nothing told already is told again.

**Contract changes, and who must act:** `docs/engineering/slices/port/owed/b12-plans-ends.md`. Nobody beyond what this change holds. `slice/plans`' contract has 99,683 bytes, 24 more than before.

`tools/world` registers a repeal in its stand-in for laws, so that a case can end one provision.

**How it was checked:** `pnpm check` of `substrate/obligations`, `edge/words` and `slice/plans` passed, once each. New: a case of a closed plan read by who sees the end and who doesn't, with a judged phase, one after it and one not judged; a provision repealed while its law goes on, on the plan's page and in the item; and `dutyEnded` beside `normEnded`.

**Notices closed by this:** `nhqzfz69b`, `nednqq20h` (both `slice/plans`). Raised, for the same untrue sentence in `slice/action-dates`: `ncsqp3t7h`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
