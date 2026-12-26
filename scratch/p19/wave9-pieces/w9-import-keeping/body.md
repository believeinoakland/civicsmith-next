An imported case as it is held, with the one way to keep it, is now a package of its own, `slice/import-keeping`, beneath `slice/import`. It is the first of the three pull requests of import's family in wave 9 of the splits (items 525, 528 and 529; `docs/engineering/slices/port/owed/w9-import-contracts.md`), and the unit claude/w9-import-keeping.

## What it does

- **`slice/import-keeping`**, new, its code moved from `slice/import`: an edition, its files and their marks, its checks, its publisher's keys and moves, what the publisher's pages say, the filing of its documents, and what is removed of it. It alone writes these, by handles that `slice/import` is given.
- **`slice/import`** stands on top: bringing in, accepting, flags, the case's history, the watch on a publisher's docket and a team's own statements. The last two go to `slice/import-arrivals` and `slice/import-lens` in the next two pull requests.
- **A document that a publisher deleted** (`document_deletion`) is told as a move of its own, and the edition stands. Told too are what was taken from an edition, by what, which later edition to rely on, and that the publisher's own copy may lack something later. Words and tests of an edition withheld by an order, or deleted whole by its publisher, are gone.
- **One document of an imported case can be expunged alone** (`removeDocument`): from every edition that holds it and from whatever is being brought in.
- **Flaws of `main` mended in the code moved:**
  - a large file whose digest was held was accepted unread;
  - a broken-off upload was left behind;
  - a document was filed twice, or could be filed cut short;
  - an original over capture's limit waited for ever;
  - a check whose claim ran out could write twice;
  - an entry read twice made two withdrawals;
  - a new edition taken back and announced again made a second move.
- `app/plane` starts both packages, and `edge/words` has the new package's words. `tools/world-imported` is the tests' world for the four packages of the family, and `ci.yml` and `biome.json` name it.

## How it was checked

- `pnpm check` of `slice/import-keeping` and `slice/import` passed. `slice/import` was checked again after the last change of code.
- `main` was merged in twice, each time without a conflict. `pnpm check` of `app/plane` and `edge/words`, the packages both sides changed, passed after the last merge. `ci` runs the rest.
- Three blind checkers read the two packages against their contracts, two of them `slice/import-keeping`. All they found is mended, but the size of `slice/import` (below). The mends (31be1f35c) were then read once by whoever landed the branch.
- That reading found one flaw more, mended here: words expunged of a publisher's could stand again with an edition brought in after that, until it was kept. It has a case of its own. **Nobody else has read that mend.**
- No test covers that the alarm is armed after a piece, or after a refused or failed completion.

## Contract changes, and who must act

- `slice/import-keeping`: new.
- `slice/import`: what went beneath is passed on under its name. `importsResting` is gone, since the root alone used it and now takes it from `slice/import-keeping`; so is `WithheldThere`, which had words alone. `AcceptedWorkFacts` gains `taken`.
- Must act: none. Every package with code that uses it is in step here. `slice/determinations` and `slice/case-preparation` name `ImportedFindingRef` or `AcceptedWorkFacts` on paper and lose nothing. `canon merged --dry-run` raises no contract notice.

**Size:** the contract of `slice/import-keeping` is 82,875 bytes. That of `slice/import` is 116,177, from 127,565 on `main`. It is still over 100,000 until the lens (some 26,000) and the arrivals (some 47,000) leave it, which is the order that the contracts' page set. No new package over the limit is built here.

## Technical decisions, for harvest map §6

**An imported case is kept by one package, and what went from it stays gone while more comes** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) Which of two acts came first is told by a count, never by the clock. *Tradeoff:* a file whose upload is taken up late may be asked for once more. (2) A file altered by its publisher counts as a document's by its path, unless the case lists its digest as something else. (3) Of a publisher's pages, each thing has the time it was read, and only a later reading takes its place. (4) Where words of a publisher's were expunged, what its page says is not kept with what is being brought in; it is asked for again as the edition is kept. *Tradeoff:* one request more. (5) A document expunged as capture files it is filed no more; one that capture had whole just then stays capture's, and the case says so. (6) An archive stamped as deleted with a document says nothing of what else came in it. (7) What a member sent is unpacked before the publisher's page is waited for. *Tradeoff:* the work is done for a case that may be refused a place. (8) Expunging an application's words twice is accepted and writes nothing. *Tradeoff:* the second reason isn't kept.

Nothing to fold: the entry `353q5p` stands.

## Left open

- `slice/import-arrivals` and `slice/import-lens`, each in a pull request of its own.
- What others owe is in `docs/engineering/slices/port/owed/w9-import-keeping.md`. The kinds of entry `deletion` and `court_order` leave `slice/public-docket` with wave 10; until then `slice/import` refuses them as malformed.

No question was raised for Bob.

## Known faults

None in what this branch adds.

## Notices

Met by this pull request, to be closed once it merges: `nmee9kmve`, `npf3wx2xw`, `nwyam7e8z`, `nz2svs4qt`, `n202ymrgg`, `ndy6ma76z`, `n2t864z4d`.

Landed past (item 533). `canon notices --below` names these on packages that the branch only uses and doesn't change:

- **What a published case may carry of home addresses and phone numbers** (item 756). It is judged where a case is made and checked, and an imported case is held as it came:
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `tool/case-checker`: `nht6agymd`
  - `slice/review-copies`: `nzp6r9we3`
- **Reached only through `app/plane` and `edge/words`,** which start or word these packages; this branch changes nothing there that the notice is about:
  - `slice/public-read`: `nkj0kn8ec`
  - `slice/inquiry`: `n5pfr92cg`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/export`: `n7gkjtvqd`
  - `slice/network`: `nhznt452y`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/determinations`: `np71q4whx`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
