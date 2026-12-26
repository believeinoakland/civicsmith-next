Four flaws found on main are mended (harvest map §6 items 531 and 533). What it changed, decided and is owed: [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/bn-1/docs/engineering/slices/port/owed/bn-1.md).

## What it does

- **An entity can be named in the record** (`nap95d25e`). `registerEntityRows` of `substrate/entities` registers entities as a kind of row, and `app/plane` calls it at startup. A project's selection can then hold one (`emc1p6`), once `slice/project-journal` lands. The record answers every entity held, to every call, as the registry does.
- **The logs still withhold that somebody looked into an entity** (`jkjtqp`). `slice/looks` and `slice/steps` asked the record first; an entity's id is now judged there by `entitySeen` alone, and never stands for a document. A step may bring an entity as its product, seen by the same rule.
- **The scheduler reads an entity's relations** (`nn00bfx1t`): `relationsOf` admits it.
- **Since when a member who is out had last been in a project** (`n26mb0d3c`): `lastJoinedReader` of `kernel/authority`. The joining time is kept in the project's history from now on (a nullable column).
- **A question that anything cites is refused by a code when it is dismissed or divided** (`ntfsvcyv1`): `rested_on`, naming what cites it, where it threw. The mend is in `slice/question-keeping`; `edge/words` has the words.

## How it was checked

- `pnpm check` passed for `kernel/authority`, `substrate/entities`, `slice/looks`, `slice/question-keeping`, `slice/inquiry` and `edge/words`. `app/plane` passed too, before the record's answer about entities was changed and before `slice/looks` and `slice/steps` were.
- `slice/steps`: the suite with the new case passed. Two other suites had one case each that ran out of time on a machine under heavy load (`planning`: "a step nobody worked on goes from the question it is deleted from"; `proposals`: "what is proposed is no step"), and were not run again: `ci` runs them. If one fails there, look first at whether it is time again.
- One case for each notice, and one for a step that found an entity which only a hidden document names. A blind check found that the record's answer turned on hidden documents; that is mended.
- **Not tested:** who last left a project before this column was there. `lastJoinedReader` answers `null` of them, as its contract says.

## Contract changes, and who must act

Nobody must act: `canon merged --dry-run` raises no notice.

- `substrate/entities`: `registerEntityRows`, new, called here by `app/plane`; `relationsOf` admits the scheduler.
- `kernel/authority`: `LastJoinedReader` and `lastJoinedReader`, new; `slice/project-journal` takes them as it lands.
- Comments alone: `RestedOn` and `writeHeld` of `slice/question-keeping`, `setQuestionAside` of `slice/inquiry`, `registerEntityReader` of `slice/looks`.

## Technical decisions (text of a harvest map §6 item)

**What the record answers of an entity, and three flaws beside it** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) *Reading* of `emc1p6`, `8vc2p7` and `m3nb22`: the record answers every entity held to every call, since the registry shows each to every member, and one that turned unknown would tell of a hidden document that names it. *Tradeoff:* whatever tells that somebody looked into an entity (`jkjtqp`) must ask `entitySeen` itself, as `slice/looks` and `slice/steps` now do; a selection is seen by whoever sees its project. (2) The kind is registered by `registerEntityRows`, and not by `startEntities`, which some 45 test worlds call. *Tradeoff:* a world whose tests name an entity in the record must call it. (3) Declared relations are not registered: nothing promises that the record names one. (4) `lastJoinedReader` stands beside `JoinedSinceReader`, whose promise is unchanged. *Tradeoff:* of who left before now `null` is answered, since nothing kept tells when they had joined. (5) *Reading:* a deactivation is no leaving of a project. (6) `rested_on` is widened to whatever the member sees that cites the question, with no code of its own: the member does the same about either.

## Left open

- `slice/project-journal`, on its own branch, takes up `registerEntityRows` in its tests' world and `lastJoinedReader` in `remindersLeft`; the list is on the page.

**Known faults:** none. **Questions for Bob:** none.

## Notices

**Met here, to be closed by this pull request:** `nap95d25e`, `nn00bfx1t`, `n26mb0d3c`, `ntfsvcyv1`.

Landed past, by item 533, since this branch doesn't touch what they speak of:

- on packages changed here: `nt8wx8g3m` (`slice/inquiry`: who concludes a question; it needs a new field, and only a comment changes here), and `npxnvcscy` (`slice/looks`: a comment on web searches, which the branch `claude/six-run-web` carries);
- published cases: `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `slice/case-document` `nv96jkexf`; `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `nry9681wc`; `slice/public-read` `nkj0kn8ec`; `tool/case-checker` `nht6agymd`; `slice/determinations` `ndts44z8h`, `np71q4whx`
- norms: `substrate/norms` `nsq30m5nw`, `n69amy59s`
- the status of an event: `substrate/time` `n10tfk990`
- the day a knock came: `intake/sources` `nw38hr10m`
- an observation's file: `slice/content` `n344h1a9j`
- the docket: `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
- an export's pages: `slice/export` `nywcx5n3f`
- filings: `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
- what a court order names: `slice/network` `nhznt452y`
- the registers: `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`
- which search serves: `slice/web-search` `nqhsfn0j5`
- what a calculation rests on: `substrate/analysis` `n6pntc9rk`, `nn4vka7ja`, `n5xgwc82b`
- which sums can be added: `substrate/money-sums` `np4h1wrxp`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
