# w2-record: account

Branch `claude/w2-record`, worktree /home/user/w2p-record: one commit (89662622) on origin/main of b41b5793, which has `w2-record-declared`. Not pushed. It waits for nothing: the canon's entry (`3va2xz`) is the reworded one, and CLAUDE.md's 26 keys agree with it.

**Done**
- `packages/kernel/record/contract.ts` is the paper word for word (compared by script), each function bound. The sections "passages" and "what rests on what is to be restricted" stay in it as they were, each with one line that says `kernel/passages` passes it on. 106,477 bytes, over the limit for this one merge, as the task says. The paper stays in `splits/contracts/` until the next unit, as the task says.
- New: `openVersionReader` (`src/version-reader.ts`), given once at startup, refused to a second (`version_reader_taken`), throws once the record serves and for a hold on another record; `seenOutside` and `citedOutside` (`src/restrict.ts`), the second sharing its body with `restrictBundles`.
- The two sections' code stands in modules of its own: `src/passages.ts` (from `held.ts`), `src/outside.ts` (from `restrict.ts`), `src/newer.ts`, `src/bounds.ts` (unchanged). They ask the record by those three items alone, from `../contract.ts`, and keep the two registered readers at two places of their own (`recordPlace`). Of the record's other code they use only `accept` and `refuse`. The next unit moves them and changes imports.
- `edge/words`: one line in `test/unmet-types.ts` (`VersionReaderTaken`, a code of the start that nobody meets). No words changed.
- Tests: no old one was changed. Added: `test/workers/versions.cases.ts`, two cases for the promises of `openVersionReader`. None for `seenOutside` and `citedOutside`: the cases of `documentOutside` and `restingOutside` prove them now; the owed page says what of them stays here when those go up.

**Checked:** `pnpm check packages/kernel/record packages/edge/words` passes (133 tasks, dependents' types that edge/words needs among them); biome on both folders is clean. ci has not run.

**Contract changes**
- Against the paper: none, but for the two sections kept.
- Against main: the three functions and `VersionRead`, `VersionReader`, `VersionReaderTaken` are new. The comments of `createRecord`, `purgedBundle`, `wholeRestriction` and `deleteBundle` are the paper's; `canon merged --dry-run` names these four alone, each "its comment alone". They say more exactly what the items answer today, read against the code. Must act: none. I judged that from the record's side and from `canon uses`; as told, I opened no user's code, so how each user takes a `null` of `wholeRestriction` was not read here.
- For this one merge `createRecord`'s comment, being the paper's, no longer lists the two readers of passages among what is registered at startup; the code still throws at a late one, and tests prove it.

**Notices:** `nz5t7kwk4` on `kernel/record` (`3va2xz`) was met by `w2-record-declared` (#482) and is still open: whoever lands closes it with `canon notices-done nz5t7kwk4 --by <pr>`. `canon notices --below kernel/record,edge/words` names 59 open ones in all, the others reached through `edge/words`; I read the list only in part. `n67v3w6ae` (`slice/inquiry`, what names a purged thing) stays with wave 8.

**Faults found in what was moved:** none.

**Technical decisions**
- The moved modules import the record's three items from `../contract.ts`, a circle between modules that is harmless because each is used only inside a function. Tradeoff: an import that looks odd for one merge, for a move that changes imports alone.
- `registerPassageReader` throws if the reader of versions was given to somebody else, since its contract has no code for that and it can only be a defect of the root.
- `documentOutside` and `restingOutside` ask through the contract, so each call reads its hold again. Tradeoff: a small repeated lookup, not measured.

**For the next worker** (`kernel/passages`): `docs/engineering/slices/port/owed/w2-record.md` says what moves, what then leaves the record's contract, dependencies and tests, and which lines of `edge/words` follow.

**Questions for Bob:** none.
