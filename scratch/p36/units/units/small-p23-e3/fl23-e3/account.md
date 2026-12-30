fl23-e3: every mark that substrate/norms keeps of a sold standard's text is keyed by a secret of its own, from the declaring on (item 925, `qx9bnd`). Condition (b) is met in words, not in full: see FIRST.
Branch claude/sm-23-e at 3eee6dff5, not pushed, no pull request. origin/main merged in first (1c69bb869), without a conflict.
Unread by anyone but its writer: f67374d49 (the unit before) and 3eee6dff5 (mine).

FIRST: WHAT CAN'T BE MET WHOLE
1. Condition (b), what a case tells its owner. Once the standard's document is gone, a file that matches it by bytes, original, archive, text, likeness or address is held to its passages, cited as itself, access "undetermined": the same words as for another edition from one address. So nothing says "this matches something expunged", or names the standard. But that the file is held to its passages at all depends on the match, and whoever compares it with the team's standards may guess why. That can't be hidden while the text is kept in.
2. The administrator's tradeoff in 925 is wider than "test one guess" for the runs. Whoever has the copy, its secret AND a stretch of 16 letters of the text can try the next letter, and so on, and may win back much of a short passage (up to about 4,100 letters all runs are kept). I kept them, since half-a-text likeness needs them; keeping fewer raises the cost and doesn't stop it. If that is too much, the mend is to drop the runs at the expunging: then a paged or partly quoted copy goes out whole. For the discussion session to decide; my recommendation is to keep them.

DONE
- src/marks.ts: files, originals, archives, addresses, texts and readings keyed (`Key`). New table `text_key` (one row) for the secret; `text_mark` has a column `under`, which says with which secret a mark was made. Both tables are new on this branch, so no migration.
- src/likeness.ts: the numbers of the runs sealed by the secret, kept sorted and not in the text's order.
- (1) The secret is answered by no read, log or refusal. (2) `text_key` and `text_mark` are both `administrators_only`, which every copy of the team's record carries, complete or reduced: read in the contracts of slice/export, slice/restore and kernel/store, not run. Neither slice/export nor slice/restore changed. (3) A table's stand-in key isn't in these packages.
- Where nothing kept of a document that is gone can be read (no secret, another secret, or gone before any mark was made), `normsByDocument` answers `undetermined` for every document but one somebody declared a free norm from; slice/case-checks holds each to its passages, and the owner gets the notice `passages_only`, "undetermined". It ends once the standard is corrected.
- A copy of an expunged original isn't cited as the standard through what stands behind it either (`heldToIn`).

CONTRACT CHANGES (substrate/norms 98,777 bytes; slice/case-checks 98,016)
- substrate/norms: `TextIn.by` has `undetermined`; `TextsRead` takes `randomness`; user of both slice/case-checks, in step. `RelationWrite` is now a `Pick` of `Relation`, the same type (substrate/judgments, substrate/law, substrate/norm-binding: nothing to do). To make room, shorter comments on `NORMS_PACKAGE`, `Norms`, `NormsStart`, `HeldPortion`, `ProvisionForce`, `KnownThrough`, `InForceAsk` and the head: the checker should read these against the old words.
- slice/case-checks: the comment of `MovedCause.standard_changed`: an expunging may be one again.
- Must act: none (owed/fl23-e3.md). `canon merged --dry-run`: no contract notice.

CHECKED: `pnpm check` of both packages passed at the end. Its first run failed on one assertion of mine, which expected "itself" where a file is cited by its name; mended. `pnpm typecheck` and biome passed. The run cipher (Speck64/128) gives its published test vector, tried in a scratch script, not in a test.
- Tests: norms' reads.cases, one case extended: no plain digest of file or text stands in any norms table after the expunging, and with the secret deleted every document but the free one is undetermined, before and after a new secret is drawn. documents.cases, one assertion turned round on purpose: copies of an expunged standard are now "undetermined" and cited as themselves, where they were "PC 7-2020, paywalled".
- Not tested: that a prepared case which cited such a copy as the standard is void once the standard's document is expunged. It follows from `textsMark`; read only.

NOTICES: none raised, none closed. nxxtarr6c left to the other session, as told. nnp66pceb stays open for its first part; n43xr942b and n45k6r0ge are to be closed by the pull request, as owed/fl23-e.md and fl23-e2.md say; nyvvgkc2t, nxh1d8dm8 and njtd3tgv7 not touched.

DECIDED, EACH WITH ITS TRADEOFF
- The randomness comes by the slot slice/case-checks fills, so `startNorms` and its callers don't change. Tradeoff: until the slot is filled no mark is kept.
- The secret is drawn at the first mark, never at the start, since a copy is put back only into an empty one. Tradeoff: one more small write at the first declaring.
- Marks under a lost secret stay and are passed over; those of documents still held are made anew at the next firing. Tradeoff: some dead rows.
- Everything is held back where nothing can be told, also in a team whose standard's document went before this. Tradeoff: every case there carries passages only until the standard is corrected. A standard whose access isn't recorded can't be corrected so (`corrects` is refused for it); there each document needs a free norm of its own.
- A mark leads to no receipt, so an address from which the same file comes in only after the expunging isn't known as the standard's. The file itself is.
- Speck, some 20 lines in the package, for the runs: a digest for every letter of every document of a case would take too long (not measured).

POSSIBLE QUESTIONS FOR BOB: none. Point 2 above is technical.
