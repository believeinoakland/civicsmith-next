How another team's case comes in, the watch on its publisher's docket, and every item that members are told of imported cases are now a package with its own code, `slice/import-arrivals`, above `slice/import`. That one holds what a team makes of another's case alone: accepting its findings, flagging it, filing its documents, expunging, and its history. It is the last of the three pull requests of import's family in wave 9 of the splits (items 525, 528 and 529), after 811 and 820, and the unit claude/w9-import-arrivals.

## What it does

- **`slice/import-arrivals`** has bringing a case in, its files and mandates, the docket's watch with its entries and their expunging, the feed `entriesExpungedUnderHold`, and the items. Code, tables, tests and words are moved from `slice/import`; until now the package only passed that one's items on.
- **`slice/import`** gets a second slot, `registerArrivals`, for what the package above answers and does. It starts without a scheduler, items, fetching, provenance, safety, reviewing or acts.
- **`app/plane`** starts the new package after the lens and binds the items and `importsStandingBehind` to it. **`edge/words`** has its words, in vocabularies named `import-arrivals`. **`slice/import-lens`**: two lines of its tests' world went, which no longer compiled.
- **Flaws mended in the code moved:**
  - A document that goes out of use while its bytes are read completes no edition: `completeWith` asks again in the commit that adds them.
  - A position never given is refused with `position_malformed` in all four lists behind the items.
  - A gap that comes and goes beside a newer edition no longer tells the same item anew.
  - A bringing in is done in the commit in which its check ends, so a later check doesn't tell an old one as ended anew.

Contracts in bytes: `slice/import` 58,382 (96,410 before this, 127,565 before the family was cut), `slice/import-arrivals` 47,707, `slice/import-keeping` 82,875, `slice/import-lens` 27,628. All are under 90,000, and no paper of the family is left.

## How it was checked

- `pnpm check` of `slice/import` and `slice/import-arrivals` passed on the code as it is, before the last merge of `main`, which changed neither. `slice/import-lens` passed before the last mends, which don't touch it. `app/plane` and `edge/words`, which both sides changed, passed after the merge. The merge had no conflict. `ci` runs the rest.
- One blind checker read the branch against its contracts, and all its findings are mended or answered. The mends came after it; the worker that landed the branch read them, and found nothing.
- `canon package-keys --check` and `canon merged --dry-run` after the merge: every list is right, and the merge raises no contract notice.

## Contract changes, and who must act

- `slice/import`: what moved is taken from `slice/import-arrivals` by every user already, and `startImport` takes less; `app/plane`, which alone calls it, is in step. New: `registerArrivals`, `ArrivalsAbove`, `noteAct` and `acceptancesRaised`, used by `slice/import-arrivals` alone. The other items promise what they did.
- `slice/import-arrivals`: its contract is bound from its paper, and `ImportArrivals` is a handle of its own. `app/plane`, which alone holds it, is in step.
- Must act: none, for both.

## Technical decisions, for harvest map §6

**What brings a case in stands above what a team makes of it, joined by one slot of four answers** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) The paper's slot `registerCaseWatched` is `registerArrivals`: `watched`; `awaited`, that a new check waits for a publisher's keys; `checked`, told in the commit in which a check ends; and `forgets`, by which a publisher's words expunged go from what is being brought in. *Tradeoff:* `slice/import` names what it doesn't itself do, but nothing the old code did is lost at the cut. Unfilled, no case reads as watched, and expunging a publisher's words throws. (2) A bringing in keeps that its check ended and when, and never how the findings came out, which is read of the edition. (3) `acceptancesRaised` marks the last suspension, else the last move, else the latest gap. *Tradeoff:* a lesser thing raised beside a weightier one isn't told anew. (4) The items read what is raised on acceptances one at a time, at `slice/import`'s own positions. *Tradeoff:* more calls, and no second set of positions. (5) The reason of an entry's expunging is kept beside the entry; the case's history tells who, when and the ground. (6) `slice/import`'s tests keep editions through `slice/import-keeping`; what needs a publisher is proved above. *Tradeoff:* part of the tests' world is written twice.

Nothing to fold: the entry `z2tgwv` already says what the package holds.

## Left open

- `slice/public-docket`, wave 10: the kinds of entry `deletion` and `court_order`, and an entry `withheld`, leave it. Until then all three are refused as entries not read here, as on `main` now.
- `slice/litigation-holds`, wave 14: it reads `entriesExpungedUnderHold`.
- No screen asks for the new vocabularies yet.
- What others owe is in `docs/engineering/slices/port/owed/w9-import-arrivals.md`.

No question was raised for Bob.

## Known faults

None in what this branch adds.

## Notices

Met by this pull request, to be closed once it merges. All came of the fold that divided the keys among the family; the one that also changes words (`n7h3q8rmc`) takes out an edition deleted whole by its publisher, which the code doesn't know: `n15nvzjwy`, `n5ycfrzhk`, `n6tb87vpz`, `n6tw9m28h`, `n7h3q8rmc`, `nbcx168j9`, `nct2zn6ym`, `ndqayw8y4`, `nfkpfbhqm`, `ns1rzscvv`, `nt01j4y3v`, `ntkyx28je`, `nv971n4bf`, `nyz0ahjs2`.

Met by 820, which has merged, and still open: `n0z3rwbpw`, `n12q8j724`, `n6srfds31`, `n97se6fr0`, `ncxyk72p9`, `ng7phh881`, `nhmj5kf30`, `njy56kr6e`, `nkxhexw07`, `nnhaf0y08`, `np81abxry`, `npq4f5jpw`, `nt61wfkrj`. This branch changes nothing in that package's code.

Landed past (item 533). `canon notices --below` names these on packages that the branch only uses and doesn't change:

- **What a published case may carry of home addresses, phone numbers and pictures.** It is judged where a case is made and checked; an imported case is taken as it came:
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `tool/case-checker`: `nht6agymd`
  - `slice/review-copies`: `nzp6r9we3`
- **Of packages whose flaw or changed entry is about an act of their own.** The branch changes nothing that the notice is about, and most are reached only through `app/plane` and `edge/words`:
  - `slice/public-read`: `nkj0kn8ec`
  - `slice/inquiry`: `nt8wx8g3m`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/network`: `nhznt452y`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`
  - `substrate/datasets`: `ntrh36ef9`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/determinations`: `np71q4whx`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/case-preparation`: `n6h98r47s`, `n1psj4xka`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
