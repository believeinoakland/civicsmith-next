# Left, bl-link-fingerprint
- Pushed: eddcf3c0a, main merged in with 739; `pnpm check` of app/plane and edge/words passed on it. No pull request yet.
- Merges cleanly with main after 748 (git merge-tree). Held only by 751 (claude/tc-names-beneath): packages/app/plane/src/compose.ts, other lines.
- To do: once 751 is merged, `git merge-tree` against main; merge main only on a conflict. `canon package-keys --check --since origin/main`. Run `canon notices --below ... > below2.txt`, compare, `python3 body.py` remakes body.md from body.in (put any later check at @LATER@, else remove it). Open the pull request with body.md, unsubscribe.
- No notice raised by the merge (dry run). Met: nqw6n8g1n alone; the others the account names are closed already. No question for Bob.

# Account: bl-link-fingerprint (branch claude/bl-link-fingerprint, committed, not pushed; worktree /home/user/bl-link-fingerprint)

**Done**, by "A removed link's fingerprint (757, 758)" of bob-25-dec-late.md:
- `substrate/people`: `src/fingerprint.ts` (new: HMAC over `sha256`, key read at start, print, seal/unseal, mark); `src/locked.ts` (`seenLocked`, `putBackLocked`, `keepRemovedLink`, `takeOut`, `reachedByPrint`); `src/expunge.ts`; table `source_link_removed` in its first migration: `made_at`, `print`, `sealed`, `sealed_under`; start refuses `link_key_malformed`.
- `app/plane`: `LINK_KEY` in `Installed`, given to `startPeople` alone. `dist/bundler`: drawn.
- Worlds, a line each: app/plane support, e2e/journeys copy, tools/world, slice/export full.ts, people's support. people's start.cases.ts needed none (it restarts with the same start object). No other world starts people, on origin/main of 6663da41a too.
- `edge/words`: test/unmet-types.ts alone (its test asked): `LinkKeyMalformed` listed under `starting`. No words.
- Page: docs/engineering/slices/port/owed/bl-link-fingerprint.md; one line under the section of bob-25-dec-late.md, which names the branch: the lander puts the pull request's number.

**Contract changes, users:** `PeopleStart.linkKey`, `startPeople` (code `LinkKeyMalformed`), comments of `expungeOfPerson` and `peopleLocked` (the page's two sentences; also, in what a part holds of a removal, when it was made and the fingerprint with its own key, since the old list was no longer whole). The head doesn't speak of these rows, so it is unchanged. `Installed.LINK_KEY`. `canon merged --dry-run`: no contract notice.

**Checks:** `pnpm check` of substrate/people, app/plane, dist/bundler, edge/words passed; typecheck of slice/export and e2e/journeys passed; biome clean; key lists right. It merges with origin/main at 6663da41a without a conflict (`git merge-tree`); nothing was run on the merged tree.

**Technical decisions:**
1. `sealed_under` is the mark the coordinator asked for (HMAC under `LINK_KEY` of "which key this is"). It leaves in no part.
2. The table is `mutable`, not append-only: a removal held without a usable fingerprint takes the first one a part brings. *Tradeoff:* the store no longer guards those rows against change; only `keepRemoval` writes them, and it changes just those three fields.
3. Such a removal also gets a fingerprint made anew where the removed link itself comes in a part, since that names its two. The task says such a row "does what it does today"; without this, what is held could rest on the order of the parts (link first: it leaves a row with a print; removal first: a row without). It then reaches earlier links of the pair, more than "only those that were held" in the contract's sentence. *Tradeoff:* a replaced key costs less than the contract says, never more.
4. A usable fingerprint already held is kept when a part brings another for the same link: both test the same pair. *Tradeoff:* the bytes held may differ by the order, the links held don't.
5. A link that goes takes all of its pair made until then, by the pair itself with no digest. Digests are spent only on removals new here against all pairs, and on older removals against pairs the part brought; what `made_at` rules out is passed over.
6. A link made here while a removal is already held isn't tested against it later (as the task has it).

**An existing case changed:** "parts opened in either order leave the same link governing, which can be expunged" asserted the very gap that Bob closed (Bo's earlier link came back after Ann's later one was expunged). It now shows the later link governing in both orders and being expunged, and that Ann's removal takes Bo's earlier link out in both orders. The page's four cases are new, in locked.cases.ts.

**Notices on 7nmas2, all met, to be closed with the pull request's number:** nqw6n8g1n (3jyfzs, this unit); nn4dnrmj4 (vkn739: the two stale citation titles rewritten; what changed, numbers of a register and a packed register's working text, asks nothing here); nbj4ph5jj (m99y27: about things a source gave, asks nothing here). On sdhvdk (app/plane), n0e724ptv (m99y27) is the same fold and asks nothing of the composition: a glance.

**Still to do, whoever lands:** merge main in, push, pull request, the number in bob-25-dec-late.md, close the notices.

**Questions for Bob:** none.
Pull request 753 opened, checks of steps d to f done; only the merge is left.
