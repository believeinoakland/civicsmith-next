Meets the first line of "Owed by others: a lesser document (715)" in `docs/engineering/slices/port/owed/rulings-figures.md`, and what `fg-contradiction-papers.md` asks of `intake/interpretation`. What is owed after it is in `docs/engineering/slices/port/owed/fg-interpretation.md`.

## What it does

- **`intake/interpretation`**
  - A reading may hold `data` (`DataStated`): the part of the document that holds it, what it measures and of whom or what, its period, and its standing (partial, preliminary, final or amended). Each of the last three comes with its place and the document's own words, or is `null` where the document doesn't say. It is stated by a member (`stateReading`) or proposed, and is taken up, declined, withdrawn and shown as other readings are.
  - `statesOfData`: for a document held, or for data described before its document is held, which other documents that the call may see hold the same data of the same days, each as `later`, `earlier` or `undetermined`, with the order of the dates and the standing in its own words. At most 100 for each thing measured, those in a later state first, so where any holds a later state, one that does is told. A document the call may not see is dropped before its text is read, it is counted or its date is asked, and nothing says that there is one.
  - `standingOfData`: how settled a document says its data is, all of it together: told, `several`, `not_stated` or `not_read`.
  - `withdrawStated` and `stateReading` refuse a reason that begins with a web address (`words_malformed`), since no cut of an address reaches it (`pv4be6`, item 769 (e)). `edge/words` says so for this package.
  - `registerDimensions`: the slot for the handles of entities and time.
  - The index `data_said` is a derived table. `interpretationRebuild` makes it again in a copy put back.
- **`app/plane`** fills the slot. **`edge/words`** has the words of the new codes and of the refusals `data_malformed` and `entity_unknown`.
- **`ui/document`** shows a proposal of data with its quotes, to take up or decline. `WHOLE_DOCUMENT` moved to `src/parts.ts`, against a circle of imports.
- **`slice/restore`**: test only. The stand-in for this package's rebuild names both tables.

Nothing is listed in place of being brought in yet, and no reason is asked for: that is the packages' above (`1a76ee` stays whole).

## How it was checked

- `pnpm check` passed for `intake/interpretation` and `slice/restore` as built. After main was merged in, without conflict, it passed for the three packages both sides changed: `app/plane`, `edge/words` and `ui/document`. The rest is `ci`'s.
- Since then, two mends, each tested, and `pnpm check` passed again for `intake/interpretation` and `edge/words`. First: settled data (`final`, `amended`) is the more final beside unsettled data (`partial`, `preliminary`), whatever the dates say, and within each pair the dates decide. Second: the refusal of a reason that begins with a web address.
- Main as of pull request 746 is merged in, without conflict, and `pnpm check` passed again for the two packages both sides had changed since: `edge/words` and `ui/document`.
- A blind check's seven findings are all mended, six of them with a test. The seventh, the order of what is told beyond the bound of 100, has its order tested; the case past 100 was seen only in a scratch run in local workerd (a certified document entered before 101 preliminary ones comes first).
- The same scratch run took about 0.4 s with 102 documents of the same data, and about 0.6 s with 10,000 index rows of other subjects added.
- No test covers the new view in `ui/document`.
- `canon package-keys --check --since origin/main`: the five key lists are up to date.

## Contract changes and who must act

`canon merged --dry-run`: the merge raises no contract notice. In `intake/interpretation`:

- `ReadingContent`, `StatedReading`, `ReadingProposal`, `ReadingWork`, `ReadingProposed`: none. One more content; `ui/document` and `edge/words` are in step here.
- `stateReading`, `ContentRefused`: none. It takes what it took, and data as well.
- `withdrawStated`, `stateReading`: none. Both refuse a reason that begins with a web address, by a code they had; no package or screen calls either yet.
- `startInterpretation`, `InterpretationStart`, `interpretationRebuild`, `acceptReading`: none. Comments alone; `app/plane` fills the new slot here.
- Everything else is an addition: `DataStated`, `DataMeasured`, `SaidAt`, `DataDescribed`, `DataState`, `StatesOfData`, `StandingTold`, `statesOfData`, `standingOfData`, `registerDimensions` and their like. None.

## Technical decisions, as the text of a harvest map §6 item

> **What a document says of its data, and which of two is the later state.** 25 December 2026, a session, under Bob's delegation; it follows items 714 and 715. (1) Two documents hold the same data where the thing measured is worded alike, but for case and spacing, of the same subjects and the same days. *Tradeoff:* two wordings of one thing aren't matched, so a lesser document may pass unnoticed; the reverse would hold up a document that isn't one. (2) "Later or more final" is Bob's rule in item 715, applied: where the certified results are held, "there must be a reason/request for bringing in" the preliminary ones. So data said to be final or amended is the more final beside data said to be partial or preliminary, whatever the dates say: a preliminary count dated after the certified one is still the less final. Within each pair the documents' own dates decide, as for the files of a register (`WhyLesser`), since the order of the standings ranks nothing. Where either standing isn't told, or where the dates should decide and their order isn't known, it is undetermined, and nobody is held up. (3) The date order is told apart (`dated`), so the order of the sources' dates (`0f45ks`) stays visible where the standing decides the state, and a document without a date stays out of order. (4) A datum counts only while all its quotes stand. (5) An entity's id is checked as data is stated; a name isn't, so one registered later begins to match. (6) Entities and time come by a slot. *Tradeoff:* a root that forgets it gets no order and no names, as the contract says. (7) A context that sees every project throws: whoever asks gives the member's own.

## What is left open

- What `intake/gathering`, the keeper of the reason, the slices and the screens do with these reads: "Owed by others" in the unit's page, with the form each asks in. No screen lets a member state data yet.
- For the canon: `nj9e72` says that a figure's standing and the linking of its states are not built. Of a document's data as a whole that is untrue now; of a dimension's figures it still holds.
- `packages/intake/interpretation/contract.ts` is 91,912 bytes. The cleanest cut is "two captures of one address" (`compareCaptures`, `ChangeShown`), which keeps no table.
- `declineReading` keeps a reason that isn't looked at for a web address, as before this pull request. Reading: `pv4be6` refuses one on "an act on a document or a register", and a decline is an act on a proposal, whose form (`SettingAside` of `kernel/work`) other packages with proposals share. If the rule is meant to reach it, that is one change across them.
- Whether a document is visible costs one check for each hidden row, so the time taken isn't strictly constant. No answer or refusal tells of it, and the contract promises nothing of time.

Known faults: none. Questions for Bob: none.

## Notices still open, and why this doesn't touch them (item 533)

`canon notices --below` names none on `app/plane` or `edge/words`. None of those below bears on what this changes. The one on `intake/interpretation`, n1mf0zwtj (`pv4be6`, item 769 (e)), is met here, to be closed by this pull request.

- `ui/document`: nd2ht9d8p, nnak31929, nwyqa6qhe are of its screens of two documents in tension, in files not changed here; `fg-contradiction-papers.md` gives them to the landing of `slice/contradiction`.
- `slice/restore`: n4geg7zeb, nq0kfnq5y, nbvwbmnzw are of locking words that may name a giver (item 753), built with the export; only a test's stand-in is changed here.
- Each of the following is of a package that `app/plane` starts or `edge/words` words, on that package's own promises, in code not changed here:
  - `slice/public-read`: nkj0kn8ec
  - `intake/review`: nnkdsm40d
  - `slice/inquiry`: nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d, nafkzvvdn, nwcd1neqz
  - `kernel/store`: nf9cbt57t, nt62w7ha6, n49dbpe5f
  - `intake/file-safety`: n3dq9nmbv
  - `intake/gathering`: nrwahawp8
  - `intake/source-parts`: nwyrwq1dw
  - `intake/sources`: nkrpg6nww
  - `kernel/provenance`: nzc2vycb5
  - `slice/contradiction`: n0febwv3y, np4yqcjs2, n8r6sp0a0, n0fcppb25, nc85fdcgd, nqn2wz9ev, n3qjgaqkj, nmvekp1jh, nvp06gxkf
  - `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nwmx1y059, nftkqxdkn
  - `slice/export`: n0pt3bqa0, n2be8pv96, nk66nvtqq
  - `slice/following`: n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, ncayvgnvg, n3kk52dev, nexvbzeb9
  - `slice/import`: nwyam7e8z
  - `slice/network`: nhznt452y
  - `slice/publication`: nh4r66rgp, nn0bvdwv0
  - `slice/registers`: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, nkd028mj3, ns51gq5c6, ncfd20abg
  - `slice/review-copies`: nzp6r9we3
  - `slice/standing-acts`: nmdg8vjsh
  - `substrate/analysis`: n2wrjj1pq
  - `substrate/money`: nzc6x7mf5, n14t40wmy, n1t7s6dg0, n30564cdd, nge3j8k0e, nk8rfxazz
  - `substrate/people`: nqw6n8g1n
  - `slice/case-facts`: nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd
  - `tool/case-checker`: nht6agymd
  - `slice/action`: nrc1mh7ag, nneeqyyyj
  - `slice/case-judging`: n7aqs4ssz, n8jb54py3, ng7bjf55w, nhvjbqsyj
  - `slice/determinations`: np71q4whx
  - `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj
  - `slice/projects`: njmekaycm, ndqwb1yt1

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
