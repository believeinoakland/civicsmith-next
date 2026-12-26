The public registers are written anew from their contracts, in three packages, with their start, their words and their screens (wave 9 of `splits/ORDER.md`; items 525, 528, 529 and 770 (d), Bob, "As recommended."). They keep his rule on a register's files (item 713): files of different periods stand side by side, and two states of the same data are both kept, in the order of the files' own dates. What was decided and who must act: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/w9-registers-family/docs/engineering/slices/port/owed/w9-registers-family.md).

## What it does

- **`slice/register-list`** (new): the registers the profiles list and those a member names, with the limit on the use of each. It opens a register's file, and tells what the file says of itself: the period it covers, its own date, and how final its source calls it. Where the words can be read two ways it says nothing.
- **`slice/registers`**: the files read and the rows held.
  - An older file changes nothing that is shown as the latest. A file nobody can date stands out of order until a member dates it, with a reason.
  - Rows are searched, with what couldn't be searched named. Two files are set side by side, and a row, or how one row differs, is cited as evidence.
  - A row can be removed for good, and later files don't bring it back.
  - What only a hidden project's reading found is told to nobody else.
- **`slice/register-imports`**: bringing rows in by a filter, after a plan of what it would add. A reading goes on after any stop, and never mixes the rows of two files. No row comes in without a period that a member confirmed or the file itself says. It also has watched imports, numbers followed, alerts of dockets, and older words removed for good. The assisted part is written, and held back until the assistant's providers are judged to work (`REGISTERS_WAIT`).
- **`app/plane`** starts the three. Every row of the federal campaign finance register now carries the notice of the law's limit, whatever a team's profiles state (`p454x5`).
- **`ui/find`**, Public registers:
  - before a register comes in, what each file covers is confirmed or corrected, and a reason is asked for beside a better file;
  - the files of a register in order, a row's versions, two files side by side, and citing any of them;
  - what wasn't searched, opened or confirmed is said;
  - a paused import is taken over, and a row, or a register's older words, is removed for good.
- **`edge/words`** has the words of all three. **`ui/subjects`** takes two ops from their new packages.

## How it was checked

- Each piece was read blind against its contract, then the three joined, then the screens: 18, 43, 34, 9 and 14 findings. All were real, and all are mended. The commits that mended `slice/registers` and `slice/register-imports` were read whole by the checker of the joining.
- **The mends of `slice/register-list`, those after the joining, and those of the screens had been read by their authors alone.** The session that lands this read the last two whole (e5603ba46, 32544c57e), and not the first. It found one fault: what the feed of moved rows still had to tell of an address cut back was lost where another register read the same document first. That is mended, with a case that failed before.
- `pnpm check` passed on each changed package on its last code: `slice/registers` after that mend; `app/plane` and `edge/words` after `main` as of 847 was merged in, which changed both without a conflict; the others before it, which changed none of them. One case of `app/plane` ("while a copy is written every call...") timed out at its storage once under a full machine, and passed on the second run. `ci` runs the rest.
- Three cases cross the three packages: a register named, imported for a project, read twice and a row removed; an older file and one of another period brought in afterward; a copy put back in the midst of a reading.
- The key lists are what the canon says. `canon merged --dry-run` raises no contract notice.
- **Not tried:** CourtListener's real answers, for want of a key; the screens against a running program (no walk was made; they were drawn from made-up readings, and the removal forms and a plan weren't drawn); removing a register's older words from the screen; a register of millions of rows on Cloudflare; the programs of export and restore themselves; the bounds on a source's answer, tried once by hand. One case of `slice/register-imports` ("a reading stopped after any of its writes...") failed once while the machine was out of memory, and passed in both runs after, unchanged.

## Contract changes, and who must act

Nobody must act after this merge: every user with code is brought into step here.

- `slice/register-list`, all of it: new. Its users are `slice/registers`, `slice/register-imports`, `app/plane`, `edge/words` and `ui/find`, done here.
- `slice/registers`: the listing went to `slice/register-list`, and the bringing in, the watching and the alerts to `slice/register-imports`. The files, periods, dates, standings and differences are new. Its users are the same, with `ui/subjects`, done here. `RowMoved` may be `period_corrected` or `origin_changed`, and `FileOrigin.address` is `null` once a document was expunged or its address cut back. `slice/case-checks` and `slice/case-evidence`, contracts without code, take these with their own code.
- `slice/register-imports`, all of it: now code. `slice/projects`, a contract without code, takes `ProjectFactsReader` and `registerProjectFacts` as they were.

What later packages take up when their code is written is on the page, under "Owed by others".

## Technical decisions (as the text of harvest map §6 items)

> **How the list of registers is kept, and what a file is let say of itself** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/register-list`, for items 713 and 770 (d). (1) A limit on use is kept by the file's address and never taken off by a later answer or another form. *Tradeoff:* an address that once served a limited file stays limited. (2) `fileSaid` tells a text only where every word of it is known, from words the profiles give. *Tradeoff:* a name with one unknown word leaves period, date and standing to the member. A bare "2024" is the calendar year, shown with its words for the member to confirm; a day still to come is no file's date. (3) What a member said of a register stands in one table, and its bundle holds no word, so expunging reaches all of it. *Tradeoff:* the bundle alone doesn't say what the register is. (4) A part's key is its file's name. *Tradeoff:* a renamed file is another part, which can't happen while the register is in use. In use, it may still get a further column or another form. (5) `registers`, a look, writes what the profiles say where that changed, so that one they drop can be told as it last stood. (6) A measure starts no further file after 40 seconds and goes on when asked again. The latest size wins, but a count of rows is kept over a later estimate while the file's size is the same. (7) A limit's words are at most 2,000 characters, its law 200.

> **How the rows and files of public registers are held** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/registers`, for items 713, 770 (d) and 777. (1) A search reads the blocks of rows that can hold a match and stops once its page is full; by a name or a place it reads them all. *Tradeoff:* slow on a very big register, since an index of names would hold words outside the file. (2) The rows of a file are put by, beside the kept file. *Tradeoff:* twice the storage. (3) `rowsBetween` looks through at most 5,000 rows an answer. *Tradeoff:* a page may be short and not the last. (4) What a hidden project's reading found as it was is told to whoever sees it only while nothing earlier was settled since. *Tradeoff:* sometimes "undetermined", never a wrong version. (5) A mark made under an older key goes on holding once the key is corrected. *Tradeoff:* where the old key was a name alone, other entries under that name stay passed over, and are counted so. (6) After an expunging, the rows get their marks a part at a time, though no cell is read from the act on. *Tradeoff:* meanwhile the part can't be compared. (7) Of a member's own redacted copy a row stays only where its cells are the same on its own line. *Tradeoff:* a copy that moves lines loses rows. (8) Where a removal began on one ground and ended on another, every extract gives the last. (9) An amount with a decimal comma and a day with a two-digit year are undetermined.

> **How rows are brought in from a public register** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/register-imports`, for items 713, 770 (d) and 799 (c). (1) A turn reads 8 MiB; a source that serves a file only whole is read up to 32 MiB. *Tradeoff:* a larger one has to be captured first, and the reading says so. (2) A source is asked "unchanged" only where no other reading moved a row of the part since. *Tradeoff:* a full reading more, now and then; a project's import that found all as it was reads its file whole again. (3) A file without size or tag goes on after a break by a mark of each 64 KB. (4) Whether an import is watched is judged by a daily upkeep. *Tradeoff:* an import goes on being watched where the cause goes again within the day. (5) What a watch found is what its project hasn't been told, by whichever reading. *Tradeoff:* a few calls more, none to the source; and what a member's own reading found is told to that member alone. (6) A watched reading asks its source under `register`, not `follow`, so that it presents as the import's own member. (7) A watched import that lost a column its filter asks is cut `register_changed`. (8) A plan opens three files at most. (9) A register asked for one number is asked at that number's address only where it is of one part. *Tradeoff:* else the whole file is read. (10) An alert's entry is new by its id in the service. (11) Taking up a proposal does the act first and marks it after. *Tradeoff:* stopped between, it is open again after 15 minutes, though the act was done.

> **How the three packages of the registers work together** (26 December 2026, decided by the sessions that joined them, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For items 713, 770 (d) and 777. (1) Whoever opens a register's file says whether it answers for one number; such an answer with no row tells that number's rows as not found, and a part's whole file with none is refused. *Tradeoff:* in JSON an empty list counts as none unless `error` or `errors` stands filled beside it, so a source that tells its failure under another name reads as none; the next answer that has the rows undoes it. (2) A reason that another member gave for a file is kept by `intake/review`, the reader's own by `intake/gathering`. *Tradeoff:* two ways to one place. (3) An address cut back is told as none, not as what is left of it, since that names no file. *Tradeoff:* the host is no longer shown with the row. (4) That an address was cut is found by `register-rows` in the firing that follows, and told once for the register. *Tradeoff:* it is not in the commit of the cut, and what is held of a case on another file of that register is judged again too. (5) An import for a project in plain sight counts as open. (6) Each package's refusals are worded in its main vocabulary, the rest by type; `no_rows` has words of its own for registers. *Tradeoff:* two sentences for one code.

> **How the screen of the registers asks and tells** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `ui/find`, for items 713, 770 (d) and 771. (1) What a member says otherwise of a file, how final it is too, is worked out anew before it is begun, since a plan is begun only as it was shown. *Tradeoff:* one press more. (2) Each part's period is confirmed by a choice of its own; a reason or a standing given later confirms no period unsaid. *Tradeoff:* more presses. (3) One reason serves all lesser files of an import or a reading. *Tradeoff:* two reasons are given file by file afterward. (4) A row, a version or a difference is made something to cite by one act and cited by a second; a difference is cited with both files. *Tradeoff:* two presses, and one of the two files may be refused, which the button names. (5) Files, two files and versions are asked for only once opened. A file that lacks its reason is asked about under its import too. (6) "Take over" is offered on a reading under way that another member began than who stands behind the import, since the contract doesn't tell whether that member left. *Tradeoff:* it may be refused, and says why. (7) A row shows at most 20 rows of the same entry, and says that there are more.

## What is left open

No fault is known. Those that stood while the pieces were built are gone: the federal limit, an answer without rows said to have other headings, and a second change of a kept file told to nobody (that one by an earlier merge).

- CourtListener's answers have to be tried with a free key before alerts are offered (`OWED.md`; its row goes under `slice/register-imports`, for the records worker). From row 250 of `OWED.md` go a row's earlier versions, taking over, and removing a row or words.
- `ui/find` has no screen yet for an import's earlier readings and their rows, for another last day of a watch, or for naming a register of several files or with two names in parts (the page, "Owes").
- The profiles' words for file names cover months, so a name with other words leaves the period to the member.
- After a row is removed, the other rows of that file show no cells until file safety has judged the new copy. The screen and a search say so.
- With a scanner that gives no answer, a reading waits as long as that lasts, and says what it waits for.
- `readImportAgain` has no refusal for a part of the register added since: the reading ends `period_unconfirmed` before any row comes in, and the member confirms then.
- A reading that overlaps an import's very first may be told to the project although the first found the same rows.
- For the discussion session: `1a76ee` says that one who brings in a part of a register can't give a reason yet, which this makes untrue; and the fold that takes `0vxfpt` away, to be asked for once this has merged.

**Questions for Bob:** none. `qbvwmqbbs` was answered "As recommended." (item 799): an import is stopped, and never removed whole.

## Notices this closes

- On `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4`, `n4df3fj3s`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `n29z840w1`, `nyc4xngpb`, `n3jgfs3k5`, `nnpdkxr3q`, `nae866m3v`, `nnkp9131b`. The last asks nothing of the code as it now is: the package has no copy of `headingReads`.
- On `slice/register-imports`: `n40j35hz8`, `n9ka54wtx`, `nwahwd564`, `ndxc5gnx7`, `nsf1swrdj`, `ngfk4knp9`, `np8nd3zgk`, `npy8e4dhw`.
- On `ui/find`: `n8069cb71`, `ny06faz37`.

## Open notices it lands past (item 533)

None of the other 52 that `canon notices --below` names is on a package that this branch changes. They are flaws and requirements of packages that `app/plane` and `edge/words` only use, or of contracts of later waves, and stay with their own jobs:

  - `kernel/authority`: `n26mb0d3c`
  - `slice/content`: `n344h1a9j`
  - `slice/looks`: `npxnvcscy`
  - `substrate/entities`: `nap95d25e`, `nn00bfx1t`
  - `substrate/time`: `n10tfk990`
  - `substrate/organisations`: `n6bmcr5dn`
  - `slice/inquiry`: `nt8wx8g3m`, `ntfsvcyv1`
  - `substrate/norms`: `nsq30m5nw`, `n69amy59s`
  - `intake/sources`: `nw38hr10m`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `substrate/analysis`: `n6pntc9rk`, `nn4vka7ja`, `n5xgwc82b`
  - `substrate/money-sums`: `np4h1wrxp`
  - `slice/public-read`: `nkj0kn8ec`
  - `slice/web-search`: `nqhsfn0j5`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/export`: `nywcx5n3f`
  - `slice/network`: `nhznt452y`
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/case-document`: `nv96jkexf`
  - `tool/case-checker`: `nht6agymd`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `nry9681wc`
  - `slice/determinations`: `ndts44z8h`, `np71q4whx`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
