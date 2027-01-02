# No kind of norm says any more how it reads unbound

By `jkdhqp` (items 957, 961, 995, 1004), whether a policy or a standard binds a body is undetermined where nothing recorded says, and it is a benchmark only where the record shows that or a member declared it one. `substrate/norms` still held the older rule, a benchmark by default, as a type and a field that nothing read.

## What changed

- `substrate/norms`: the type `Unbound`, `KindRegistration.unbound` and that part of `kindHeld` are gone, with the comment that said the older rule.
- `substrate/law`, `substrate/judgments`, `substrate/policies`, `substrate/standards`: they no longer give it when they register their kinds. In law and policies the citation of `pb1xbd` and of `jkdhqp` beside it goes too, since nothing there carries them out; both packages' contracts and tests still cite them.
- The worlds of tests that register kinds, in 15 other packages and in `tools/world`, `tools/world-docket` and `tools/world-imported`: the same field out, nothing else. `substrate/obligations`, `slice/review-copies` and `slice/case-drafts` are among them, each in its world of tests alone.
- `edge/words`: one line of types.

What Civicsmith answers doesn't change: `binds` of `substrate/norm-binding` has answered by the newer rule already.

## Decisions (by the session, none of them Bob's words)

1. **The word "Benchmark · not binding on {body}" stays among the words of `substrate/norms`, bound to what `substrate/norm-binding` answers.** The code is still answered there, and `substrate/norm-binding`'s words and `ui/subjects` take it from this place. If that answer goes, the word no longer compiles. *Tradeoff:* the word stands in the file of a package that no longer has the code; moving it would change `ui/subjects`, which belongs to the main chain.
2. **`kindHeld` still answers an object, `{ imposes }`, or `null`.** Its two callers read it so, and `null` still says that no layer registered the kind. *Tradeoff:* an object of one field.

## Contract changes, and who must act

`Unbound` (removed), `KindRegistration` and `kindHeld` (changed), all of `substrate/norms`. Nobody must act: every layer and world follows here, and `substrate/norm-binding` and `slice/action-dates` read only `imposes` or whether the kind is registered (`docs/engineering/slices/port/owed/b12-unbound.md`).

## How it was checked

A search of `packages` and `tools` finds no reader of the field. The type-check passes for every package and tool changed, and for `slice/action-dates`; so do biome, `pnpm check packages/edge/words` and the key lists. `canon merged --dry-run` would raise no notice. No other suite was run: ci runs them. One test changed what it asserts, the one on `kindHeld` in `substrate/norms`.

## Notices it closes (3)

`ng8s4vdq1`, `nsapf3b8r` (substrate/norms); `n6esmxzas` (substrate/policies).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
