Two flaws on main are mended: whoever suggests a held capture is told when a member had taken that suggestion up already (`na3qberjz`), and a statement in a bias set takes no mark of a machine's draft on its justification (`n2gcd8zvg`).

## What changed

- **`intake/review`, `suggestHeldCapture`** answers `takenUp` with the suggestion: `true` where a member had taken it up before and nothing new connects the pair, so this call suggested nothing; `false` of one just made, or of the run's own that still stands. `heldSuggestions` answers as before.
- **`slice/bias`, a set's content as given:** a mark on a statement's justification is refused (`content_malformed`, at that statement), unless the justification revised carries that same mark already.
- **`owed/b9-two.md`,** new: `app/plane` acts on the first, nobody on the second.

## Decided

1. *`takenUp` stands on the answer of `suggestHeldCapture` alone, not on `HeldSuggestion`.* What members read (`heldSuggestions`) are only those that stand, where it would always be `false`.
2. *A mark on a justification is refused as `content_malformed`, with no new code.* A proposal's mark given where the text never came from it is refused so already, and no screen lets a member give either.
3. *`Statement.drafted.justification` stays in the type, and a mark held from before is kept through every revision.* Who began the words doesn't change, and a published case says it from the record (`711200`). So a set that has one can still be revised, and `slice/case-checks`, which reads it, is as it was.

## Checked

`pnpm check packages/intake/review packages/slice/bias` passed; `ui/intake`, which uses the type of a suggestion, was type-checked. One test is new, a justification held with a mark from before, and those of suggestions and of a draft's marks say the new answers. `canon merged --dry-run` would raise one contract notice, to `app/plane`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
