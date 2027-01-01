<!-- The part of slice/registers, for the description of claude/w9-registers-family. -->
## `slice/registers`: the files read of public registers, and the rows held of them

**What it does.** The package is written anew from its contract (89,675 bytes), the second of the three pieces of the registers (wave 9 of `splits/ORDER.md`; items 525, 528, 529, 713 and 770 (d)).

- Files of different periods stand side by side, and those of the same data in the order of their own dates. An older file changes nothing shown as the latest. A file nobody can date stands out of order until a member dates it, with a reason (`settleFile`).
- Each row has its versions and its standing: in the register, gone, looked for and not found, or no longer looked for. A row is told as changed only for what the register did.
- Rows are searched, two files are set side by side, and a row or one row's difference is cited as evidence, with an extract that travels. A search says which rows it couldn't look through.
- A row can be removed for good. A keyed mark keeps it out of later files, and nobody can find the row by trying against that mark.
- What only a hidden project's reading found is told to nobody else, and nothing goes by it. So of a better file that only such a reading knows, whoever is told of that file reads that no reason was given yet, and everybody else that none is needed (item 777, `9pvqmf`).
- It brings nothing in by itself. `slice/register-imports` has the rows compared, marked and kept here.

**How it was checked.** `pnpm check packages/slice/registers` passed on 65d49e0f8 (112 tasks, none failed); only two pages of documents changed since. The cases run in workerd, in four files, beside three plain tests of the order of files. A blind check of the code against its contract, in two halves, gave 43 findings, several of them the same in both halves. All were real, and all are mended but one that both met, named under "Known faults".

- **Nobody but their authors has read the mends** (4b2020c55 and 65d49e0f8), which changed most of the source.
- Not tried by a case: a row removed whose period had been corrected before; a search over many blocks of rows; that what cites a kept file is flagged on a change (seen once by hand).
- Not run: the tests of `edge/words`, due in the landing, once this package's codes have their words there.

**Contract changes.** Must act: `slice/register-imports`, `app/plane`, `edge/words` and `ui/find`, each in this same pull request, as [`w9-registers.md`](docs/engineering/slices/port/owed/w9-registers.md) and [`w9-registers-contracts.md`](docs/engineering/slices/port/owed/w9-registers-contracts.md), "Owed by others", say. Nobody has to act for what changed since the paper became the contract:

1. `ImportsSeen` answers with each import `has`: whether a reading is one of its own.
2. `sourceFileOf` takes the call and the register before the file.
3. `settleFile` may refuse `document_not_in_use`, a code that has its words already.
4. `FileReadFrom` gains `cut`: whether anything was left out of an answer as it arrived. Its fingerprint and size travel only where nothing was.
5. Words alone: `RowStanding` (a new key can't tell the rows of a file held from use), `REGISTERS_PACKAGE` (what leaves for administrators alone), `WhyLesser` (item 777), and `forgetStatedWords` of `slice/register-list` (the hold is asked of the whole store).

**Notices** (each read on 25 December 2026).

Met by this piece whole; the landing closes them:

- `new10q472` (an older file made old amounts the latest; its other half, a line with a comma too many, is met by `found/register-files`), `n2363re3q` (a change that was only Civicsmith's reading), `nz270fskv` (an address kept after its document went), `nrn5g6s3d` (a search's silent "none"), `n1h7danhm` (a removed row found by trying), `nnpdkxr3q` (`xrz93h`), `n3jgfs3k5` (`jfhj0y`), `nyc4xngpb` (`atzwkk`, asks nothing more), and `nae866m3v` (a removal told again at each reading: only the files of rows that moved are told).
- `nxpap4jfs` (`pv4be6`): a reason that begins with a web address is refused, in `settleFile` and `removeRow`. It is no longer among the open notices.

Met for this piece's part; closed once `slice/register-imports` has done its own:

- `ndq3mkvfv` (`FilterMalformed`, `FilterUnanswerable` and `RowRemovedAlready` tell their facts), `ne3tezdp4` (`12yhgm`), `nkd028mj3` (`3gq50j`), `ns51gq5c6` (`6w0wxd`), `n29z840w1` (`9pvqmf`).

Left to `slice/register-imports`, whose code they ask for:

- On `slice/registers`: `n5xgxk5p4` (`expungeRegisterWords`), `nxtynbw0y` (`ImportReading`), `n4df3fj3s` (`askForRegisters`), `ncfd20abg` (`openRegisterProposals`).
- On its own package: `n40j35hz8`, `n9ka54wtx`, `nwahwd564`, `ndxc5gnx7`, `nsf1swrdj`, `ngfk4knp9`, `np8nd3zgk`; this piece read their headings, not their texts.

Left to `intake/capture`: `ndjebgje8`, below.

**Technical decisions, as the text of a harvest map §6 item** (this piece's part)

> **How the rows and files of public registers are held** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/registers`, for items 713, 770 (d) and 777. (1) A search reads the blocks of rows that can hold a match and stops once its page is full; by a name or a place it reads them all. *Tradeoff:* slow on a very big register, since an index of names would hold words outside the file. (2) The rows of a file are put by, beside the kept file. *Tradeoff:* twice the storage. (3) `rowsBetween` looks through at most 5,000 rows an answer. *Tradeoff:* a page may be short and not the last. (4) What a hidden project's reading found as it was is told to whoever sees it only while nothing earlier was settled since. *Tradeoff:* sometimes "undetermined", never a wrong version. (5) A mark made under an older key goes on holding once the key is corrected. *Tradeoff:* where the old key was a name alone, other entries under that name stay passed over, and are counted so. (6) After an expunging, the rows get their marks a part at a time, though no cell is read from the act on. *Tradeoff:* meanwhile the part can't be compared. (7) Of a member's own redacted copy a row stays only where its cells are the same on its own line. *Tradeoff:* a copy that moves lines loses rows. (8) Where a removal began on one ground and ended on another, every extract gives the last. (9) An amount with a decimal comma and a day with a two-digit year are undetermined.

**Known faults**

- **Whoever cites a second row of a kept file isn't told when that row changes** (`RowStanding`; `j2vacr`). `intake/capture`'s `recordSourceStatus` flags nobody where the document is `modified` already. This package calls it at each change, and nothing here can mend it. The flaw notice is `ndjebgje8`; `nae866m3v` names `claude/cs-1` as the branch with the mend. **This has to be on `main` before the family lands.**

**What is left open**

- After a row is removed, or a kept file gives way to a copy, the rows left in that file show no cells until file safety has judged the copy. A search says so.
- A file whose keeping was stopped and never taken up again is ended after 20 minutes; until then its rows can't be removed.
- What `slice/register-imports`, `app/plane`, `edge/words`, `ui/find` and `intake/gathering` owe is whole on [`w9-registers.md`](docs/engineering/slices/port/owed/w9-registers.md).

**Questions for Bob:** none raised by this piece. He agreed on `qbvwmqbbs` that a register's import is stopped and never removed whole (item 799 (c)). Nothing here removes one.
