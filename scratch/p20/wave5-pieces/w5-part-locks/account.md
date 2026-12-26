w5-part-locks: found/part-locks and two additions to the kernel. Built, tested and committed on claude/w5-part-locks (worktree /home/user/w5-part-locks); not pushed, no pull request.

BEFORE IT CAN LAND
1. `packages/edge/words` must change in the same pull request, or its test "every package is a dependency" fails, and then the one on types that write codes (PassphraseShort, BrowserCannotLock). My task names only found/part-locks, kernel/credentials, kernel/members and the root's lists, so I left it alone. The change is written out, not applied or tried, in /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-part-locks/edge-words.md. The coordinator says who makes it.
2. `canon notices --below` for the three packages exits 1 on seven notices. Four are on packages changed here and are those the task leaves with their own jobs: nvfkdrc91, nn48f0cvx, nq7mfnxbh, nwakscy76. Three are on providers: nhn74j751 (kernel/ops), nth26ce81 and nr81awws3 (kernel/store). I did not read those three. None was taken or closed here.
3. The branch stands on 0d86559ac; main has moved (pull requests 562 and 563). Not merged in.

DONE
- found/part-locks: contract first, read against the paper and m99y27; src/runtime.ts, form.ts, passphrase.ts, pages.ts; CLAUDE.md with its key list. In the browser `lockFrom`, `openerFrom`, `PASSPHRASE_LEAST` (12), codes `passphrase_short` and `browser_cannot_lock`; in the program `partLocks(randomness)` answers `PartLocks`, its five functions as the paper has them. No package from outside.
- kernel/credentials: the comment of `AwayCredentials` word for word, with canon m99y27; `awayCredentials` and CLAUDE.md name the third holder. The contract's file head names no holder at all, so nothing was added there.
- kernel/members: `ActiveMembersReader` and `activeMembersReader`, no op. No test of it, since the task says no more tests than those listed: nothing runs it yet.
- Root: tsconfig.json, pnpm-lock.yaml. Page: /home/user/w5-part-locks/docs/engineering/slices/port/owed/w5-part-locks.md.
- Tests: `pnpm check` of the three packages passed; after later edits to found/part-locks, that one again. Four tests: the derivation's known answers and the two spellings, in Node; one known sealing opened, and the refusals (another place, another's opener, a byte changed at four places), in workerd. Known answers made with node:crypto; how is in test/workers/known.ts.

CONTRACTS AND THEIR USERS
- `AwayCredentials`, `awayCredentials` (comments only; users ui/entry, ui/settings, app/plane, slice/standing, slice/case-signing) -> none. `ActiveMembersReader`, `activeMembersReader` (new) -> none. `canon merged --dry-run`: no notice raised.

FOUND
- The 100,000-round limit is not shown. Cloudflare's Web Crypto page lists X25519, HKDF, PBKDF2 and AES-GCM and names no limit, and the local workerd took 600,000 rounds in a scratch probe. A deployed Worker was not tried. So the contract makes no claim of it. Nothing rests on it: the reason to derive in the browser is that the program never gets a passphrase.

TECHNICAL DECISIONS
- The types: `PartLock` is this package's own, since a foundation can't make kernel/grammar's `Branded`. Tradeoff: intake/source-parts must take `PartLock` and `PartLocks` as types from here and not declare them as its paper does (on the unit's page).
- Randomness is given to `partLocks` (kr2j97), which also lets a sealing have a known answer. Tradeoff: a page's key is as good as what the root gives.
- `lockOf` refuses the curve's points of small order: sealing under one throws, so one member's bad lock would stop every part from being made. The five were tried in OpenSSL, which refuses each. No test in the package shows it.
- `drawn` makes a real pair and drops the private half; plain random bytes would often be off the curve and tell a drawn lock from a chosen one.
- Key and nonce of a page both come from HKDF, salted by both public halves. A sealed page is 49 bytes longer than the page, whatever is in it.
- The salt is a JSON text of form name, version, copy and handle, so no two pairs of copy and handle share one. Tradeoff: the screen must pass both spelled as the program writes them.
- A passphrase's length is counted in code points after NFC, and `openerFrom` refuses a short one too. Tradeoff: raising the least later must leave `openerFrom` at 12 for older copies.
- Any failure while deriving in the browser is `browser_cannot_lock`. Tradeoff: a defect there would read the same.
- Anybody who holds a lock can seal under it, so an opened page doesn't prove who made it; the contract says so. The copy's signed manifest is what must prove it, in slice/export and slice/restore.

QUESTIONS FOR BOB: none.
