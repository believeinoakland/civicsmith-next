# claude/tc-names-words: account

Built and committed on claude/tc-names-words (8bc42f0b1), not pushed, no pull request. It is made from claude/tc-names-notes at 34017d06a (pull request 755, not merged when I looked), so its landing waits for 755. Page: /home/user/tc-names-words/docs/engineering/slices/port/owed/tc-names-words.md.

**Done**
- intake/review: `account_words` takes `leaves_locked`. `reviewLocked` is in src/locked.ts, with `seen`, `seesAny`, `putBack` and `expungings` (tombstones of the table, and `purgesSoFar`). A row is found again by document, number, member and instant. The readings take exported tables alone. CLAUDE.md follows.
- intake/sources: `genuine_words` takes `leaves_locked` and joins `sourcesLocked`. `putGenuineWords` is in src/put-back.ts. `genuineGone` (src/genuine.ts) counts the statements forgotten, kept in `place` as `genuine_forgotten` in the same transaction, and those held whose document `documentsGone` names after the place read to; the number stays the same as the consumer's run removes them. "Export class" of CLAUDE.md follows.
- app/plane: `reviewLocked` after `captureLocked` and before `provenanceLocked`.

**Contract changes, with their users** (in the contracts page's words)
- intake/review: `reviewLocked` is new; `REVIEW_PACKAGE` and `CaptureAccount`, comments alone.
- intake/sources: the rule "a copy put back", `SOURCES_PACKAGE`, `sourcesLocked`, `GenuineKept`, `GenuineStated`: comments alone.
- "Must act" says `none` for both; `canon merged --dry-run` says the merge would raise no contract notice. No code and no word was added, so the tests of edge/words weren't run.

**Tests**
- `pnpm check` on the three packages passes. Biome is clean, the key lists are current, no citation is stale.
- New, review (pages.cases.ts): an account's words come back with a part, with sight, purge, expunging, a second opening, an unreadable row, and a row of another account of the same number. The tests' world has a `purge` for it.
- New, sources (parts.cases.ts): the words that show a document genuine come back, limited ones only to who may see them, an address cut as here, the document told of, and nothing of one that is gone, before and after the consumer's run; and the count of what was removed.
- Changed: declared.test.ts goes by the new class, and one case's name in copies.cases.ts says that the words lie open in no copy.

**Notices** to close with this pull request's number (`canon notices-done <ids> --by <number>`)
- intake/review: `n7n3ysmtm` (5871np), `ncryymspt` (j69h1r).
- intake/sources: `nkrpg6nww` (5871np), `npc07zkge` (j69h1r), `nbdebx2wz` (m99y27). `nbdebx2wz` also brings what item 769 (b) and (d) say of the marks of what was removed for good. Item 769 (b) says it is built so, and I changed nothing for it.
- Left open: `nxg0s1r7p` (flaw, `forgetReviewed`, a verdict removed without a tombstone), which has its own job.

**Decisions, each with its tradeoff**
- Otherwise than the page: where the words of a statement are here already, an address alone that is cut back in either part takes the shorter form, as every other text of sources does. The page has them put back only where there are none, and a longer address from an earlier part would then have stood. Tradeoff: one comparison more for each row.
- Otherwise than the page: a document is told of (`attributionsChanged`) where who or how came back, and not for a reason alone, which goes to no package. Tradeoff: none that a case could notice.
- A statement that isn't here, or whose document is gone, is passed over and counts as read. Tradeoff: a damaged row that names the wrong document isn't counted as unread.
- `sourcesLocked` has no `seesAny`, as the page allows. Tradeoff: a look at a queue also reads the words of the documents the member sees that were shown genuine.
- `genuineGone` reads the removals that the consumer hasn't reached, 200 at a time. Tradeoff: right after a copy is put back that is every removal ever made, until the consumer has run.

**Questions for Bob:** none. He has answered the four I was to look at, each as built: `q8mcrynqk` (item 774 (a)), `qk9pwfqd5`, `qrydrr2dx` and `qtwdp4caf` (item 769 (b), (d), (g)). None asks anything more of these packages.

**For whoever lands this:** merge main once 755 is in, then push and open the pull request.

**For claude/tc-names-copy:** all owners of the order are registered now: inbox, sources, people, capture, review, provenance. The sentences `screen.source.genuine-words-stayed` and `screen.document.account-stayed-behind` still say what was true before, and are that unit's by the contracts page.
