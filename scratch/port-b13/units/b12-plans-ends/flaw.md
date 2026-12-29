Found while mending the same in slice/plans (`plan_source_ended`), on branch claude/sm-b12-plans-ends; by reading, no run was made.

What goes wrong: a date of an action that rests on an adopted duty goes when that duty's source ends. Where the duty rests on a portion of a law and that portion alone ended, the item `action_source_ended` still names the law by its citation and says "{source} has ended", which is untrue: the rest of the law goes on. The state's words, "the law it rests on ended first", say the same.

Where: `endedOf` in `src/ended.ts` keeps the norm of the duty's source and drops its `path`; `DateSourceEnded` holds no portion; `lawsEnded` in `src/items.ts` gives `law.value.citation`, and keys the item by the norm, so an end of the whole law and one of a portion of it would be one item.

What it breaks: `1b41t1`: the member is told which source ended.

What to do: carry the portion with the end (`source.path` of the duty), key the item by it too, and say it with codes of their own, as `portion_ended` and `portion_ended_by` of `slice/plans` do ("Provision {portion} of {source} has ended").
