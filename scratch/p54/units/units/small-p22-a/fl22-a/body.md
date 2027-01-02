`slice/action` and `slice/action-dates` must judge, inside the transaction that writes a change, whether the stage a request seeks exists. Only an op that has to be waited for answered that. `substrate/calendar` now answers it at once.

**What it does**
- `progressionOf(calendar, key)` gives the current `Definition` of a flow, or refuses `progression_unknown`: the answer `readProgression` gives for that key and the version `null`. It waits for nothing, opens no transaction, and may be asked within an open one. No table and no migration.
- A text too long to be asked for no longer makes the package throw. Wherever a flow is looked up it is `progression_unknown`, and `declareProgression` refuses it for a key as `arguments_malformed`.

**How it was checked.** `pnpm check packages/substrate/calendar` passed on the last commit that changes code. The case that revises a flow now asks `progressionOf` too: it equals the second version, and is refused for an unknown flow and for a key of 3,000,000 characters, which `declareProgression` refuses as well. A check of the first commits had two findings, the words on what a basis may cite and the throw on a long key; both are mended. `main` was merged in after that: it brought one document, so nothing was run again. Not tested: `readProgression` with such a key (it goes through the same lookup), and `progressionOf` asked within an open transaction, which rests on the read of `kernel/store` being synchronous on the same storage.

**Contract changes, and who must act**
- `substrate/calendar` `progressionOf` -> none: new, with no user on `main`. The branches `claude/w14-action` and `claude/w14-action-dates` will call it; `docs/engineering/slices/port/owed/fl22-a.md` tells, by line, what each then takes away. That was read against their code and not tried there.
- `substrate/calendar` `declareProgression` -> none: its words are as they were; a key of over 1,000,000 characters is refused.

`canon merged --dry-run` raises no contract notice.

**Decisions, as the text of a §6 item**

> **A flow's current definition is answered at once, within a transaction too, and with no sight applied** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> `progressionOf` of `substrate/calendar` stands beside the op `readProgression`, for the packages above, so that a change of what a request seeks is judged where it is written. (1) It takes no context, since it applies no sight. Whoever shows its answer admits the call, and asks the record whether the call may see a document that the basis cites. *Tradeoff:* that rests on the user, as the item's words say; the two users awaited read only the stages' keys. (2) It takes a `string`, not a `ProgressionKey`, since users hold what a member sent. *Tradeoff:* the compiler doesn't catch another string given for a key; it is refused when asked. (3) A key's form and length are judged before the read, and a key holds at most 1,000,000 characters, half of what the platform takes in one value. *Reading:* what is no key names no flow, so it is `progression_unknown`. *Tradeoff:* the limit is far above any real key. The package's usual 200 for an id would have refused keys that `declareProgression` takes today, without its contract saying so. (4) `readProgression` is as it was.

Nothing to fold.

**Left open.** Only what the two branches take away once they land, above.

**Known faults.** None brought by this branch, and none in what it adds. Two flaws that were on `main` before it stand on the package as notices, below.

**Notices.** This pull request closes none. Landed past (item 533), each on something this branch doesn't touch:
- `naaxp5a7b` (`substrate/calendar`, `readProgression`), raised by this unit: a definition's basis is shown whole, even where it cites a document that the call may not see. The mend needs a new form of `DefinitionBasis` and a change of how `ui/subjects` shows it, so it is a unit of its own. `progressionOf` shows nothing to anyone, and its words say what whoever shows the basis must ask first.
- `na311530b` (`substrate/calendar`, `startCalendar`): what was read out of a document stays after the document is expunged. The mend needs an expunging of the package's own, with a consumer.
- `n2qfkhbnv` and `ntzaj0qr3` (`kernel/store`) and `nnkv475yw` (`substrate/entities`): on packages this branch doesn't change; they stay with their own jobs.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
