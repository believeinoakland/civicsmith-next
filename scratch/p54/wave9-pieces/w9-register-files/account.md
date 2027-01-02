# w9-register-files: account

Committed on claude/w9-register-files, worktree /home/user/w9-register-files; not pushed. Built on origin/main at 6a28f8721, which has claude/w8-row-changes (pull request 622). origin/main has moved since and merges without conflict (`git merge-tree`). The old slice/registers and its pages were not opened.

**Done.** packages/found/register-files, written from its paper, which is now its contract.ts and is gone from the papers' folder; its CLAUDE.md, page (docs/engineering/slices/port/owed/w9-register-files.md) and 23 tests in plain Node. found/row-changes asks `partText` where a record and a field end, for delimited text and JSON; its own cases pass unchanged, and 8,000 made texts read alike by its code before and after (a scratch comparison, not in the repository). `pnpm check` of both and packages/edge/words: 153 tasks, 0 failed. Biome is clean, key lists are current, `canon tiers` finds no higher tier.

**A package beyond the two named:** packages/edge/words. Its test holds every package with codes to have words or a reason, so ci would fail without two additions: the dependency, and nine types in test/unmet-types.ts ("between_packages"). Pull request 622 did the same.

**Contract changes, each needed; no user yet, "Must act": none**
1. The paper imported Branded, Instant, Outcome and Sha256Hex from kernel/grammar, a tier above (r5xmbv: "never from one above"). So:
   - `ReadFrom` has a brand of its own.
   - `readStretch` writes out the same two answers as an `Outcome`.
   - `CellRead.since` is `string | null`.
   - `FileStretch.sha256` has the type of found/formats-container.
   The paper of slice/registers must make its own Instant and Sha256Hex of these two (in the page).
2. No comment was changed.

**Notices taken:** none was open on either package. `canon notices --below` names nkm9b30wj on found/jurisdictions (vkn739: streets stay in agendas' lists). It asks nothing of this code; whoever lands this settles it first.

**Gaps in the contract, left as they are, with my recommendation**
- `RegisterBytes.from` "is asked for the place at which the piece before ended, so that a body still open may simply go on" can't hold beside "a place stands where a record begins". The code asks for the byte where that record begins, which lies within the last piece given; of an archive, up to 64 KB of unpacked text earlier. Where long headings don't fit a place it asks for byte 0 once more. Recommendation: say that in the comment.
- No code says that a sheet's cell can't be told (a formula never computed). Its row is `cells_differ`, never a blank cell. Recommendation: name this in `RowUnread`'s comment.
- `no_rows` is also the answer where no record ends in a file's first 64 MB, say a JSON preface that long, though rows may follow. The beginning is held in memory to be told from. Recommendation: say so in `FileUnread`, or give it a code of its own.

**Technical decisions, with their cost**
- Unpacking, CRC-32 and SHA-256 are written here, since nothing in reach can be stopped and gone on with. Cost: 500 lines; found/formats-container serves only for a type and a place's check number.
- A ZIP is read from its front and held to its list at the end. Cost: an ambiguous archive shows as damaged only at its end, as the contract allows.
- A place carries an archive's window: 32 KB of the file's text, which may hold addresses, kept by the caller until the next stretch.
- What a file tells comes from its first 256 KB, whatever stretch is asked for, or stretches of different sizes would give different rows. Cost: a first stretch reads at least that.
- A quotation longer than 8,000,000 characters is a stray mark where the next three records are as wide as the one before; else one record too long. This replaces row-changes' second look and its list of stray marks. Cost: where it isn't shown so, the lines it held are told as one row too long.
- JSON: the outer list goes first, and text is held up to 8,000,000 characters until the list is known. A lone object that holds an empty list lists nothing. The probe of row-changes keeps its own tokens, since it chooses its list by rules of its own.
- `closed` needs nine lines in ten; three lines at least where the headings don't end in a comma. Cost: a file of one or two such lines has them unread.
- A sheet is read whole in one stretch, whatever `bytes` says. Its headings, where none are stated, are the first row that fills more than half as many cells as the fullest.
- `CellCut.address` is null, and nothing is added, where an address stood among other words. `stated` is the mark alone where a cell was an address.
- Of several town, region and postal columns, an address takes the next of each after it, before the next address column; else the only one.
- `headingReads` has English words of its own, as no profile holds any. Owed by found/jurisdictions: they belong with a language's shared words.
- `writeLine` ends with a line feed.
- A byte-order mark is left out of the text and counted in the bytes and the fingerprint.

**Not checked:** a register of millions of rows, or anything on Cloudflare. That stays owed as OWED.md has it.

**Questions for Bob:** none found.
