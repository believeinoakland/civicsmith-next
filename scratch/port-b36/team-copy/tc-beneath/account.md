# tc-beneath: account

Committed on claude/tc-beneath in /home/user/tc-beneath (374b4e702), from main at 06978dcc5 (#700). Not pushed, no pull request. main has moved by #701 since (a fold of the canon, item 712); not merged in. No unmerged branch is built on.

**Done**
- found/signatures: `NS_COPY` in `Namespace`, `CopyField`, `CopyPermission`, `copyStatement`, word for word. `CopyField` stands beside `NoticeField` in packages/edge/words/test/unmet-types.ts.
- ui/signing: `MemberNamespace` takes `typeof NS_COPY`, with the page's comment. Its tests name nothing that changed.
- intake/source-parts, `nbewfkkmk`: `armParts`. `askForParts` and `partsMade` stay synchronous and as they were.
- intake/source-parts, whole purge: `copyOf` in src/states.ts, the one place where a copy's state is worked out, answers "done" where `lastWholePurge` is not before the asking. No call, column or migration. `pageMade` and `made` look at the state again after each wait, so a making stops at a purge. `endParts` then lets go of locks and pages. Parts put back are untouched.
- CLAUDE.md of intake/source-parts; the unit's page, docs/engineering/slices/port/owed/tc-beneath.md.

**Tests**
- found/signatures: one new, of the statement. The existing test that lists every namespace (sshsig.test.ts) had to take the ninth.
- intake/source-parts: `make` in world.ts goes by `armParts` and fires nothing by hand; the walk of the states goes by it once where parts are made anew, and has the transition by a purge, from "asked for" and from "made". That a purge stops a making midway is in the code, and no test shows it.
- `pnpm check` of found/signatures, ui/signing, intake/source-parts and edge/words passed (its first run failed on that list of namespaces alone). Biome is clean. dist/bundler, slice/publication and app/plane type-check.

**Contract changes, with their users** ("Must act": none for each)
- `Namespace` (dist/bundler, slice/publication, ui/signing's tests); `MemberNamespace` (nobody); the new items (claude/tc-export, by its paper).
- Two changes beyond the page's words, in intake/source-parts:
  - The row "done with" adds, after "nobody chooses or is told anything of it any more": "but, until such a purge, that something of theirs stayed out (`SOURCE_PARTS_ITEMS`)". The page's words alone would take that item away as soon as a copy is completed, against `m99y27` and the rule "who is told what".
  - The comment of `SOURCE_PARTS_ITEMS` (app/plane, and the tests of slice/restore and tool/team-copy) says that a purge of the whole store ends both items.

**Notices, to be closed by whoever lands this, with the pull request's number**
`canon notices-done nbewfkkmk,n6t415nsv,ne5we9k2a --by <number>`
- `nbewfkkmk`: mended here.
- `n6t415nsv` (`ext5xa`) and `ne5we9k2a` (`t1np75`, on found/signatures): read; entries reworded, asking nothing of the code.

**Technical decisions**
- A purge in the same millisecond as the asking ends the copy; parts asked for after a purge in its same millisecond are recorded one millisecond later, so they stand. Tradeoff: the asking's instant, which a member's item shows, can be a millisecond late.
- Asking and purge are compared as instants, as the page says, not by noting the last purge in the row. Tradeoff: it rests on the store's clock and the package's agreeing; noting it would need a column and a migration.
- After a whole purge the item "something stayed out" also ends for a copy completed before it, since the task says that nobody is told anything of such a copy. Tradeoff: a member who hadn't read it by then isn't told by it.
- `copyStatement` names the first field at fault, in the text's order. "Not blank" goes by JavaScript's `trim`, so a reason of zero-width characters alone passes.

**Questions for Bob:** none.
**His answers:** `qs50tj6m6`, `qtwdp4caf`, `qrydrr2dx`, `qk9pwfqd5`, `qmxtm1q7x`, `qkrdzdmzv` and `q945n7yqb` all stand open, none answered, so what was decided holds.
