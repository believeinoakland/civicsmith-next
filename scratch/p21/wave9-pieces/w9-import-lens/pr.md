What a team makes of an imported case under its own view is now a package with its own code, `slice/import-lens`, above `slice/import`. It is the second of the three pull requests of import's family in wave 9 of the splits (items 525, 528 and 529; `docs/engineering/slices/port/owed/w9-import-contracts.md`), after 811, and the unit claude/w9-import-lens.

## What it does

- **`slice/import-lens`** holds this team's statements applied to an imported edition, weighing it again under the team's bar or a project's, and a project's own redoing of the work, its questions paired with the source's findings. Code, tables, tests and words for a model are moved from `slice/import`; until now the package only passed that one's items on.
- **`slice/import`** offers a slot, `registerWrittenOn`, for what is written on an edition above it. An edition is expunged in one transaction: its own words and rows, then the lens's by the slot, then the edition itself. A refusal at any step undoes all. With the slot empty the act throws and nothing goes.
- **`app/plane`** starts the lens after `slice/import`. **`edge/words`** has the new package's words.
- **A flaw mended in the code moved:** `readRerun` threw where its edition was expunged while the signed text was being read. It answers `edition_expunged` now, or `rerun_unknown` where the rerun went. A test shows it.
- **A reason that begins with a web address** is refused where nothing could cut it later (`pv4be6`, item 790): in the three expungings and in filing a case's documents.

Contracts in bytes: `slice/import` 96,410, from 116,177, and so under 100,000. It is over 90,000 until `slice/import-arrivals` takes its items. `slice/import-lens` is 27,628.

## How it was checked

- `pnpm check` of `slice/import-lens`, `slice/import` and `app/plane` passed before the last merge of `main`, which changed none of the three. `edge/words`, which both sides changed, passed after it. The merge had no conflict. `ci` runs the rest.
- One blind checker read the branch against its contracts. Unused shapes and two badly wrapped comments were mended; the third finding is `n1kwe2vm5`, below.
- `canon package-keys --check` and `canon merged --dry-run`: every list is right, and the merge raises no contract notice.
- `slice/import`'s own tests put a stand-in in the slot. That the real rows go with an edition is proved in the lens's tests.

## Contract changes, and who must act

- `slice/import`: the lens's items left, and every user takes them from `slice/import-lens` already. `startImport` answers the handle and an `ImportHold`, and no longer takes `bias`, `position` or `subjectNamed`; `app/plane`, which alone calls it, is in step. `TextMalformed` is said of one more cause, by a code its users pass on already. New: `ImportHold`, `registerWrittenOn`, `WrittenOnEdition`, `ImportSlotFilled`.
- `slice/import-lens`: its contract is bound from its paper, and `ImportLens` is a handle of its own. Its words say that `registerProjects` is filled by nobody yet, and that the reason of `expungeAppliedWords` may not begin with a web address.
- Must act: none, for both.

## Technical decisions, for harvest map §6

**What a team writes on an imported case goes with the case, by a slot that must be filled** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) `slice/import` expunges an edition, and the package above removes what it wrote on it in the same transaction. Where nothing has filled the slot the act throws, so that no words are left behind unnoticed. *Tradeoff:* `slice/import` can't expunge an edition alone. (2) The reasons of the three expungings, and that of filing a case's documents, are refused where they begin with a web address, since nothing could cut them later (`pv4be6`, item 790). Every other reason in the two packages can be expunged, and is taken. *Tradeoff:* a word before the link in four more places. (3) The feed of what went under a hold follows the clock by a position of its own, as the two of `slice/import` do. (4) The lens's tests keep their editions through `slice/import-keeping`, so that nothing changes there when the arrivals leave. *Tradeoff:* about 45 lines of the tests' world are written twice. (5) What both packages need to read arguments, pages and rows is written in each (item 595).

Nothing to fold: the entry `yvtns2` already says what the package holds.

## Left open

- `slice/import-arrivals`, the third pull request. It takes the same `ImportHold` and adds a second slot.
- `registerProjects` is filled in wave 12, by `slice/project-stances`. Until then every bar of this team's reads undetermined and no question can be paired, as on `main` now; the contract says so.
- What others owe is in `docs/engineering/slices/port/owed/w9-import-lens.md`.

No question was raised for Bob.

## Known faults

None in what this branch adds.

## Notices

Met by this pull request, to be closed once it merges. All are of the fold that divided the keys among the family: `n0z3rwbpw`, `n12q8j724`, `n6srfds31`, `n97se6fr0`, `ncxyk72p9`, `ng7phh881`, `nhmj5kf30`, `njy56kr6e`, `nkxhexw07`, `nnhaf0y08`, `np81abxry`, `npq4f5jpw`, `nt61wfkrj`.

Raised by this unit and left to wave 12: `n1kwe2vm5`. A comment of `slice/projects` names `slice/import` where `slice/import-lens` now asks for the reader. The type is right, and the paper that takes the item has the right name.

Landed past (item 533). `canon notices --below` names these on packages that the branch only uses and doesn't change:

- **What a published case may carry of home addresses, phone numbers and pictures.** It is judged where a case is made and checked; an imported case is weighed as it came:
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `tool/case-checker`: `nht6agymd`
  - `slice/review-copies`: `nzp6r9we3`
- **Of packages whose flaw or changed entry is about an act of their own.** The branch changes nothing that the notice is about, and most are reached only through `app/plane` and `edge/words`:
  - `slice/public-read`: `nkj0kn8ec`
  - `slice/inquiry`: `n5pfr92cg`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/export`: `n7gkjtvqd`
  - `slice/network`: `nhznt452y`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`
  - `substrate/analysis`: `n610djqsb`
  - `substrate/datasets`: `nppw6xk5n`, `ntrh36ef9`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/determinations`: `np71q4whx`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
