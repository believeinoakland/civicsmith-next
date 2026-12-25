`slice/operations` is as its paper has it, and the paper has left `splits/contracts/` (harvest map §6 items 525, 528, 529 and 624): the fourth step of [`w7-operations-contracts.md`](docs/engineering/slices/port/owed/w7-operations-contracts.md).

- `readWatch` and `readNamedRequest` read one watch and one named request by its id, for a member's session and the assistant. A hidden one, an absent one and an id of the other kind all answer `act_unknown`, with nothing beside it.
- An archive's copy tells that a source went back only where the archive took it since the source last served or answered otherwise. It then writes `unchanged` over `modified`, `removed` or `unwatchable`, and ends a removal.
- What is owed: [`w7-operations.md`](docs/engineering/slices/port/owed/w7-operations.md).

## Flaws mended

Each with its test, but where it says otherwise.

- An archive's copy taken after a change was first met, but before the source last served that change, was taken for the source having gone back, so the same change was flagged again.
- A copy that does show it never took `modified`, `removed` or `unwatchable` off the document, nor ended a removal, so the next removal wasn't told. The case of `unwatchable` has no test.
- What the source served since counts by when it served it, whichever act's look met it where the document is written on, and though it still waits for its check. A version held from use counts by the same query, and has no test.
- `intake/fetch` (`n3dcxrhfr`): where an act's archive fallback was due and the source then answered 404 or 410, the archive's copy was all that came back, so the removal was never told while the archive held one. An act that counts its own failures (`archive: "may"`) is told that answer now, and no archive is asked in its place. `slice/sweeps` and `slice/following` gain it too.

## How it was checked

- `pnpm check` of `slice/operations` and `intake/fetch` passes with `origin/main` merged in up to 737. The merge of 740 after it brought documents alone. Neither merge had a conflict.
- The key lists of both packages are what the canon says.
- `ci` runs the rest, the tests of `intake/gathering`, `slice/sweeps` and `slice/following` among it, which use the changed fetch.

## Contract changes, and who must act

Nobody must act. `canon merged --dry-run`: the merge would raise no contract notice.

- `slice/operations`: `readWatch` and `readNamedRequest` are new; `ui/intake` takes them with `readSweep`, in the job after this one. The words of `Look` and `watchedReader` say more exactly what an archive's copy shows; those of `watchDocument` are only wrapped anew. `resumeRequest` stands among the named requests.
- `intake/fetch`: `FetchBounds` says that `may` asks no archive where the publisher answered that there is nothing there. Only `intake/gathering` passes `archive` on, and the three packages whose acts give it read "not found" as an answer already. A member's own capture, which leaves `archive` out, goes on to an archive as before.
- Against the paper: it had an archive's copy write `unchanged` as the source's own answer would, and said nothing of a copy older than a later answer. What `Look` and `FoundChanged` say of a version that can't be told stays as 723 wrote it, being later and fuller.

## Technical decisions, as the text of a harvest map §6 item

**An archive's copy shows that a source went back only where it is later than all the source answered since, and never stands in for "not found"** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `slice/operations` and `intake/fetch`, for items 529 and 624. (1) What is flagged reads the act's own looks alone; what is written on the document reads every act's looks at the address. *Tradeoff:* the two may differ for a while, but no flag hints at an act the reader can't see. (2) A version that waits for its check, is held from use or can't be told counts as another one, and a copy with no date shows nothing. *Tradeoff:* a document stays marked until a look shows better (`vv9nz7`). (3) For what is written, any other answer of the source counts too: not found, not taken in, a redirect not followed, a shell. For flags, only another version does. (4) Times compared are when the source served or the archive took its copy, not when the look was settled. (5) An act that counts its own failures is told a 404 or 410, and no archive is asked in its place. *Reading* of `g578c6` and `9jg1bq`: that nothing is there is an answer, not a failure. *Tradeoff:* a named request whose document is gone doesn't bring in an archive's copy by itself; a member can still capture one. Nothing to fold.

## Left open

- For the job after: `readSweep` and a project's own `dueSlate` in `slice/sweeps`, with `ui/intake` and `edge/words`. No contract in force promises them.
- What item 715 rules for a standing request (`b7098j`, `1a76ee`) isn't built, as [`rulings-figures.md`](docs/engineering/slices/port/owed/rulings-figures.md) has it. No contract promises it yet.

No fault that this branch makes or leaves in the packages it changes is known. No question is raised for Bob.

## Notices

**Met here, to be closed by this pull request**
- `intake/fetch`: `n3dcxrhfr`, mended as above; `npdeb6y37` (`pv4be6`, item 769), read and asking nothing of its code: it keeps no reason and no words given with a document, only addresses.
- `slice/operations`: `nhdkf31v4`; both parts were mended by 733.

**Landed past (item 533), on packages this branch only uses and whose code it doesn't change**
- Item 769, on which reasons are refused that begin with a web address (`pv4be6`): `neqsv8mes` (`intake/capture`), `n1mf0zwtj` (`intake/interpretation`), `nvc1fzzz1` (`intake/review`), `n2gpgezag` (`slice/looks`), `npnx3k4ym` (`kernel/provenance`). The branch touches no reason.
- What a complete copy carries, and how it is locked: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f` (`kernel/store`), `nzc2vycb5` (`kernel/provenance`). The branch declares no table and changes no export.
- `intake/file-safety`: `n3dq9nmbv`, `nmkxk20ed`, `nsp2stm13`, for the jobs that build the contracts of 740. The branch touches no scan.
- `slice/standing-acts`: `nmdg8vjsh`, who is named when a link to a limited document is taken out (item 748). The branch writes no such link.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw
