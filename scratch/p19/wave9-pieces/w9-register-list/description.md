<!-- The part of slice/register-list, for the description of claude/w9-registers-family. -->
## `slice/register-list`: the public registers there are, and what a file of one says of itself

**What it does.** A new package, the lowest of the three pieces of the registers (wave 9 of `splits/ORDER.md`; items 529, 713 and 770 (d)), written from its paper, which is now its `contract.ts` (51,373 bytes).

- Lists the registers the active profiles give and those a member names, with what limits the use of each. A member names, corrects, measures and looks at one.
- Opens a register's file for a reading, and keeps what the file was met by, so that a limit of the profiles holds from then on.
- Tells from a file's headings, name and address what period it covers, its own date and its standing (`fileSaid`), and says nothing where the words can be read two ways.
- Holds no row and brings none in: what the team holds is asked of `slice/registers` through a slot.

**How it was checked.** `pnpm check packages/slice/register-list` passed on 8e0a5f5ac: 110 tasks, 12 cases in workerd. A blind check of the code against its contract gave 18 findings; all were real and all are mended, each tried by a case but for these two:

- An answer whose rows are all unreadable is refused (V3): only the case of other columns has a test.
- The bounds on an answer, 16 MB held and 512 MB passed (V7): tried once in workerd with a 30 MB archive, in a test that was not kept.

Nobody but their author has read the mends, which changed the contract and most of the source.

Not run: the tests of `edge/words`, due once in the landing, after this package's codes have their words there.

**Contract changes.** Must act: none, since nobody uses the package yet; its users are written in the same pull request. Against the paper:

1. `FileDate`, `stated`: the words are `null` for a day that a document states.
2. `REGISTER_LIST_PACKAGE`: what the profiles last said of a register is exported too.
3. `SourceUnread` tells `part`; its `reason` may be `not_that_register`; `field` is `headings_address` where the headings' own address gave nothing.
4. `measureRegister`: a register of many files may take several askings.
5. `noteFileMet` is new: a reading calls it for each file before any row of it is kept.
6. `RegisterWord` is new, and `ListedReader` answers `words`.
7. `openRegisterFile` has a last argument `from`, writes what the profiles now say, and is called outside a transaction.
8. `RegisterUse.moved` is also called when a file is found to be under another limit.
9. `ListedLimit`: a host stands for every host under it, with no dot written.
10. `correctRegister`: what stays as it was isn't judged again.

**Notices** (each read on 25 December 2026). None stands on `slice/register-list` itself.

Met for this piece's part; the landing closes each once the other pieces have done theirs:

- `ndq3mkvfv` (a refusal's facts): `SourceUnread`, `StatementMalformed`, `ColumnIsContact` and `RegisterListed` tell theirs. `PartUnknown` is only declared here: whoever refuses with it tells `part`. The other four are `slice/registers`' and `slice/register-imports`'.
- `nkd028mj3` (`3gq50j`) and `ns51gq5c6` (`6w0wxd`): the types of a file's period, date and standing.
- `n3jgfs3k5` (`jfhj0y`): both dates of a file are told. That one served at the register's own address stands by the day its source gave it is `FileOrder`'s, in `slice/registers`.
- `nyc4xngpb` (`atzwkk`): only links changed; it asks nothing of this piece.
- `nz270fskv` (an address after an expunging): `FileOrigin.address` may be `null` here. `slice/registers` makes it so when it is told.

Left to the two other pieces, whose code they ask for:

- On `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `n1h7danhm`, `nxtynbw0y`, `ne3tezdp4`, `n4df3fj3s`, `ncfd20abg`, `n29z840w1`, `nnpdkxr3q`.
- On `slice/register-imports`: `n40j35hz8`, `n9ka54wtx`, `nwahwd564`, `ndxc5gnx7`, `nsf1swrdj`, `ngfk4knp9`, `np8nd3zgk`.

**Technical decisions, as the text of a harvest map §6 item** (this piece's part)

> **How the list of registers is kept, and what a file is let say of itself** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/register-list`, for items 713 and 770 (d). (1) A limit on use is kept by the file's address and never taken off by a later answer or another form. *Tradeoff:* an address that once served a limited file stays limited. (2) `fileSaid` tells a text only where every word of it is known, from words the profiles give. *Tradeoff:* a name with one unknown word leaves period, date and standing to the member. A bare "2024" is the calendar year, shown with its words for the member to confirm; a day still to come is no file's date. (3) What a member said of a register stands in one table, and its bundle holds no word, so expunging reaches all of it. *Tradeoff:* the bundle alone doesn't say what the register is. (4) A part's key is its file's name. *Tradeoff:* a renamed file is another part, which can't happen while the register is in use. In use, it may still get a further column or another form. (5) `registers`, a look, writes what the profiles say where that changed, so that one they drop can be told as it last stood. (6) A measure starts no further file after 40 seconds and goes on when asked again. The latest size wins, but a count of rows is kept over a later estimate while the file's size is the same. (7) A limit's words are at most 2,000 characters, its law 200.

**Known faults**

- **A file of the federal campaign finance register carries no notice of the law's limit unless the member who names it states one** (`p454x5`). The code here finds a limit by host and headings, but no profile gives one: `listed` in `app/plane` answers empty lists. It is the same on `main` today, and owed by `found/jurisdictions` (`OWED.md`, "Foundations"). It needs that one limit, with its host `fec.gov`, its headings, its law and its words, passed through `listed`.

**What is left open**

- The profiles give no `words` yet. Until they do, a file's name tells a period only where it holds no word but months' names, no standing is told, and the member says the rest.
- A description that the profiles gave and took back while nothing here was called is not known; the contract says so (`RegisterFrom`).
- What `slice/registers`, `slice/register-imports`, `app/plane`, `edge/words`, `ui/find` and `found/jurisdictions` owe is whole on [`w9-register-list.md`](docs/engineering/slices/port/owed/w9-register-list.md), with the sentences to begin from for each code.

**Questions for Bob:** none raised by this piece.
