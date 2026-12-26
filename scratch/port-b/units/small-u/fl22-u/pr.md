## What it does

After a team's copy is put back, a case's docket may have public entries that the copy doesn't tell of: one it holds without saying who placed it (unnamed), or one it lacks. What each may have listed, disclosed, quoted or taken back is now told as not known, never as surely done or surely not done. One table in the contract of `slice/docket-signing` (rule: what a copy put back can't tell) says who is told what, and until when; `src/unsure.ts` alone works it out. In a team that never put a copy back, nothing more is read.

- `docketOwes`, the To-dos and `prepareEntry` name the entries that may have listed a filing or quoted an edition (`mayBeListedAs`, `notAllNamed`), and say where a conflict or a late disclosure may have been disclosed (`mayBeDisclosed`).
- That a lacking entry may have taken an earlier one back is said by `untold` (`taken_back`), and by a To-do of its own (`docket_entry_missing`), which an owner who has looked puts away by the general "resolve".
- An owner can take back, by its number, an entry that the copy lacks, once the case's numbers were compared. They are told first where nothing here can tell what such an entry is (`lacksTarget`).
- Once an entry that did something is taken back here, any entry lacking after it may have done the same again already, and is told so.
- A filing listed by an entry that the copy lacks is owed again once an entry held here takes that one back. Before, it stayed listed for good.
- An owner can no longer say that fewer entries are public than something here names. Before, the next entry was given a number already used, its placing threw, and its filing stood `placing` for good.

## Notices

- `nrbh5qnw7` (`slice/docket-signing` `Owed`): met whole; this pull request closes it.
- `nq3q1vx5b` (`slice/docket` `FilingStands`): met whole; this pull request closes it too. It was found by this unit and mended here, since the taking back of a lacking entry touches it (item 533).
- `canon notices --below` names others. None is about the docket or a copy put back, and each stays with its own job:
  - what the canon changed today by items 881 and 882 (a telephone number that reads as a figure; a correction of a norm), four of them on packages that this branch changes, in nothing that it touches: `nja4j5qwd` (`slice/docket-signing`), `nqtfgkrv0` (`slice/docket`), `nnexyey5p` and `nh596912c` (`edge/words`); the others `nwa6p886w`, `n5bvm445r`, `np0cg8nfd`, `ny0rka9bc`, `nyy9xds6b`, `nk7v8fv17`, `n4v1a2xx0`, `n990hegzh`, `nvvxm9m1n`, `n04n9c37c`, `n8x5n1ce5`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`, `n5kqtt54r`, `n9kde17j9`, `neh36vsrc`, `ndxj3sn5p`, `n9znwb0vy`;
  - what an expunged document leaves behind in a package of the meaning scope: `nnkv475yw`, `nbpt7z43f`, `n0yvv2abf`, `n3j4w5ps3`, `n6x6sw42v`, `nm0cjpkhb`, `npgyc4c6c`, `nr991nqsq`, `n9451g4j7`, `nh6ngtmtb`, `nyf25jxyw`, `nk29qkpb8`, `n8zddmx2v`;
  - text kept inside the team that reaches the assistant: `n41ymbjzx`, `nmsnp2n9k`, `nb58f9g8b`, `nbxr4md9s`, `nt6mkta8w`, `ncve2fek9`, `nzhc4csvx`, `nh2xfqeqs`, `nx447cpvx`, `n6zrg9fhd`, `n21zcw8gs`;
  - what a feed or a mark doesn't tell, or tells too much: `nhekq2s1j`, `nscep1k0p`, `nn1h913mj`, `n0cd7hk4d`, `n3nxbtj6b`, `nehfdky7q`, `n3bnaecag`;
  - `slice/filings` and `slice/case-preparation`, which are written anew: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`, `n6h98r47s`, `n1psj4xka`;
  - each on something else of its package: `nwjgwyrq1`, `n8k331wqm`, `nmv8bna9w`, `n5fpf425m`, `nmk948zbq`.

## How it was checked

`pnpm check` of `slice/docket-signing`, `slice/docket`, `slice/public-docket` and `edge/words` passes on the code as it is here, with `main` merged in. One case walks the whole table over the docket's own code: unnamed entries, lacking ones with and without a name here, a listing whose taking back is lacking too, a second copy put back, and a last number mistyped. Not shown by a test: a number overstated and carried into a second copy.

Read blind twice, and the mends of the second read once more by the same reader. The first read's faults were mended, and the second found them so, and two more, mended since:

- An entry taken back by one that is lacking may have been done again by another that is lacking. Once an owner took the first back here too, what it did was told as surely not public, and could be signed twice. The doubt now begins at the entry that was taken back, for a filing, an edition, a conflict and a late disclosure alike. The reader proposed to leave out the first lacking entry after it, as one that can only be its taking back. That isn't always so (a copy taken before an earlier one was put back knows nothing of that one, in which the thing was still owed), so it stays in doubt.
- `lacksTarget` was true of an entry that something here names. It is false now.

Of the same kind, found while mending: a disclosure that answers several conflicts whose other side its signer couldn't see no longer rules out those before it for each. A new case has all four kinds done, taken back and done again by lacking entries. A lacking deletion that only what followed from it names is refused as final too.

The reader found those mends right, and two small ones more, mended last and read by the coordinator:

- A receipt or listing held here that may be of a filing was named again after the owner, told of it, had listed that filing anew and taken that back. Every kind now takes its floor alike.
- A lacking deletion that only `told_published` names wasn't known to be final. Every table of the package that names an entry is read in one place now (`namedByRows`): the reasons for letting material in, too, and an entry whose copy is still public, of which it is known that it quotes nothing and takes nothing back.

## Contract changes, and who must act

Nobody outside this branch. `docs/engineering/slices/port/owed/fl22-u.md` states it for each item, and `canon merged --dry-run` raises no notice.

## Technical decisions (for harvest map §6)

**What a copy put back can't tell of a docket is told as that, in one table.** *Read by the session, under items 533 and 874:* (1) An entry that the copy lacks and that something here names with its filing counts as listing it; that it may have been taken back since is told by `taken_back`. (2) A filing counts from when it was first filed, not from when it last waited. (3) The last hundred lacking entries are named, and `notAllNamed` says that there are more. (4) The taking back of a lacking entry is put on the newest edition, since its own isn't known; the owner reads the text first. (5) Where a caller may not see the filing, the entry it stands by is told as one that may be of anything, so nothing is revealed. (6) The doubt that an entry was taken back leaves by the general "resolve", as three other To-dos of the docket do, and adds no act (item 874 turned one down for a like case). (7) Where the taking back is lacking too, an owner takes the entry back once more, and every lacking entry after it is then named as one that may have done the same again, its taking back among them. *Tradeoffs:* somebody may put that To-do away without looking, while `docketOwes` goes on saying that it can't be told; an owner who can't give the digest of an entry that something here names can't settle the numbers, and the team begins a new case, as `NumbersStand` has it; and readers may see two entries that take the same one back.

New since that list, on packages that this branch doesn't change, and landed past too (item 533): `n07h8sw8j` (`slice/sweeps`), `n4v6swqf7` (`slice/follow-readings`), `nbnvd8dr9` (`slice/registers`), `nrsw9aafg` (`slice/projects`) and `ny5j1sk55` (`substrate/money`). Nothing here uses what they are about.

## Left open

Nothing. No question was raised for Bob. No fault is known in what this branch changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegKj1EgVTmKtMV5wac
