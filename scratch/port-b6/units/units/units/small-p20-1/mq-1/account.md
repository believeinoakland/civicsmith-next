mq-1: done, committed as db923b539 on claude/mq-1 (worktree /home/user/mq-1). Not pushed, no pull request opened.

Done
- slice/question-reading: `questionMarkable`, one item more, in "the slots, and the readers others ask for" (src/history.ts). contract.ts is 79,892 bytes: 108 are left under 80,000, so the next change to it must cut something first.
- app/plane: src/compose.ts registers it as the kind `question` (two import lines, one call).
- ui/find: `inquiry` joins `markedKind`; its comment says so.
- docs/engineering/slices/port/owed/mq-1.md. `canon merged --dry-run`: the merge would raise no contract notice.
- Tests, only those named: the history case asks the reader as ann and bo; one new case in app/plane's program.cases.ts; the ui/find test on what is offered. support.ts of question-reading: `account` now says the version in its history line, as `ActSaid` has it.

Notice to close: n5pfr92cg. The pull request's description must say why the holder is slice/question-reading and not slice/inquiry, as the notice proposes: every read of a question is its own, and it already judges which acts a call may be told of; slice/inquiry stands beneath it, has neither, and isn't changed.
Contract changes and their users: `questionMarkable` is new; app/plane alone uses it, in step here. No other item changed.
Left alone: ui/find's two open requirement notices, n8069cb71 and ny06faz37 (registers), which are the registers family's.

Runs: `pnpm check packages/slice/question-reading packages/ui/find`, 0 failed; `pnpm check packages/app/plane`, 0 failed; biome clean on the three folders. Nothing of the code was edited after them.
By a throwaway run, not kept as a test: a tied subject is told to who sees it, not once its document was limited away from the caller, and no longer once untied; and more than one page of acts is read through.

Decided here (technical)
- A line on the live basis that names no version, and from which words were removed, is told as nothing. When a version is expunged its name goes from the lines too, so such a line may have been on the version that went. Tradeoff: after an expunging, a change of the live basis whose own reason was removed goes untold as well. This is the task's rule (better one untold), and the contract says "is gone or may be".
- A `taken_up` whose earlier words were removed is told as `state_moved` alone, since nothing then says that it had new words.
- `legs_grouped` on the live basis is told to all who see the question, as the task's table has it: its page already tells everybody who grouped its legs and when.
- Acts are read 20 at a time, since a mark is asked again at each reading of the feed. Tradeoff: more reads where very much is new.
- The type is written inline, so no new exported type or code was needed in edge/words.

Possible questions for Bob: none.
