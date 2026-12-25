A passphrase that a member types in their own browser now makes a lock, and opens again what was sealed under it. The program seals pages under the lock and never gets the passphrase. It is what a complete copy of a team's record needs to carry its sources locked, each member's part for that member alone (harvest map §6 item 556, wave 5 of `ORDER.md`). Nothing uses it yet: `intake/source-parts` comes next.

- **`found/part-locks`, new.** In the browser, `lockFrom` and `openerFrom` take a passphrase, a copy's id and a member's handle. In the program, `partLocks(randomness)` answers `lockOf`, `drawn`, `matches`, `seal` and `open`. The contract's head states the form whole (PBKDF2, X25519, HKDF, AES-256-GCM), so that another program can open a part too. It uses the runtime's own cryptography and no package from outside.
- **`kernel/members`:** `activeMembersReader` answers every member active now, for work done for each with no session behind it.
- **`kernel/credentials`:** the comments of `AwayCredentials` and `awayCredentials` name `intake/source-parts` as the third holder. No behaviour changed.
- **`edge/words`:** the words of `passphrase_short` and `browser_cannot_lock`, true both where a passphrase is chosen and where it is typed again.

## How it was checked

- `pnpm check packages/found/part-locks packages/edge/words` passed after `main` was merged in, up to 565 (142 tasks). `kernel/credentials` and `kernel/members` passed when they were built and haven't changed since. `main` hasn't moved since the merge.
- `found/part-locks` has four tests. In Node, the lock and the opener of a passphrase are those that OpenSSL makes of it, and are the same however its characters are composed. In workerd, a page is sealed as OpenSSL seals it and opens again; and it opens in no other's place, by no other's opener, and not once a byte was changed.
- A separate check of the branch against the contract found three slips in words and files, and the words missing from `edge/words`. All are mended.
- **Not tested:** `activeMembersReader`, which nothing runs yet; the refusal of the curve's points of small order, which was tried by hand in OpenSSL alone; and a real browser or a deployed Worker.
- The key lists are up to date.

## Contract changes, and who must act

- `found/part-locks`, new: nobody.
- `kernel/members`, `ActiveMembersReader` and `activeMembersReader`, new: nobody.
- `kernel/credentials`, `AwayCredentials` and `awayCredentials`, comments alone: nobody. Their users are `ui/entry`, `ui/settings`, `app/plane`, `slice/standing` and `slice/case-signing`.

`canon merged --dry-run`: the merge raises no contract notice.

## Technical decisions, for harvest map §6

**A passphrase makes its lock in the member's browser, and the program only seals under it** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). It builds the cryptography that item 556 needs. (1) `PartLock` is `found/part-locks`'s own type, since a foundation can't make `kernel/grammar`'s `Branded`. *Tradeoff:* `intake/source-parts` takes it and `PartLocks` from here, and doesn't declare them as its paper does. (2) Randomness is given to `partLocks` by the composition root (`kr2j97`). *Tradeoff:* a page's key is as good as what the root gives. (3) `lockOf` refuses the points of small order, so that one member's bad lock can't stop every part from being made. (4) `drawn` makes a real pair and lets the private half go, since plain random bytes would often tell a drawn lock from a chosen one. (5) The lock is salted by the copy's id and the member's handle. *Tradeoff:* the screen must pass both spelled as the program writes them. (6) A passphrase has at least 12 characters, counted as code points after NFC, and `openerFrom` refuses a shorter one too. *Tradeoff:* if the least is raised later, `openerFrom` must still take 12 for older copies. (7) Any failure while deriving is told as `browser_cannot_lock`. *Tradeoff:* a defect there would read the same. (8) *Reading of 556:* an opened page doesn't prove who made it, since anybody who holds a lock can seal under it; the copy's signed manifest must prove that.

## Left open

- For Bob: no question.
- What others owe is in `docs/engineering/slices/port/owed/w5-part-locks.md`: `intake/source-parts` takes the types from here, `app/plane` gives it the three handles, and the screen of Your team makes the lock and the opener. `slice/export` and `slice/restore` prove who made a page, by the signed manifest.
- Cloudflare is said to refuse more than 100,000 rounds of PBKDF2 in a deployed Worker. Its documentation doesn't say so and the local runtime takes 600,000. Nothing rests on it, since the rounds are run in the browser alone.

## Known faults

None in what this branch brings. The flaws it lands past are listed below.

## Notices

**To be closed with this pull request:**

- `nvfkdrc91` on `kernel/credentials` (`j69h1r`): asks nothing of its code. It keeps no table of a source, so none of its export classes changes.

**Lands past, on packages it changes:**

- `kernel/credentials`: `nn48f0cvx` and `nq7mfnxbh`, on giving the assistant's answer to a member who has left the project. The assistant has no code yet, and the branch changes only two comments there.
- `kernel/members`: `nwakscy76`, on an administrator's unused invitation. It is a job of its own on the invitations, which the branch doesn't touch.

**Lands past the rest,** flaws and changed requirements of packages that these four only use. The branch opens none of their code:

- `kernel/ops`: nhn74j751, a job of its own there. The two codes of `found/part-locks` are answered in the browser and pass through no op.
- `kernel/store`: n7amrn1aa nth26ce81 nr81awws3, which pull request 565 says it met; they are still open.
- `slice/public-read`: njxj772mg nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `found/calc`: nyx6sqxfa
- `found/reading`: nc94tqyb9 n98w20rpg
- `intake/acquisition`: nr3kac6vw nnht6tt7j n0zwtcdgs n1n934d00 n3cx6qkb4 n3rkpvz5n n7zyr13hm na52qc09t njvvn30w9 nnhw9c918 nt0sv4cvt nt7g2rpeq nz97qgqbb nzg5cefm2
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `intake/sources`: n4hm1vaqs
- `kernel/provenance`: nc81j0dzq nzc2vycb5 nw5anc8mn
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/case-facts`: njmxs004w
- `slice/case-judging`: ntq7z3j2m
- `slice/content`: nc9mbjwqb
- `slice/contradiction`: n0febwv3y
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/export`: n3f7kadte n3vnae3ns ng9whkjat nmdz5sztv ny1p0m2f8
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/import`: nwyam7e8z
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `slice/looks`: njkw330j4
- `slice/network`: nhznt452y
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2 ndq3mkvfv
- `slice/restore`: neqnpx95g nzk02016z
- `substrate/analysis`: ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0 na2d546sp nknvvhfdr nzw153r66 n1wwcd62w
- `substrate/entities`: nxztk9rnq
- `substrate/interest-checks`: n2hg4t53r
- `substrate/judgments`: ne9r878gq
- `substrate/money`: nppthsxwd
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h njvk2213z
- `substrate/obligations`: nsara9n7a
- `substrate/organisations`: n210vpge2 n6tqctckp n3vszsy56 nwdcwq305 nv3n4x2k5
- `substrate/ties`: nbkrbrtgg
- `substrate/time`: n43kgk34e

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
