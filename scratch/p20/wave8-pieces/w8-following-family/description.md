What members follow, written anew as three packages from their contracts on paper, and landed together with everything that uses them. It is wave 8 of the splits of the packages over 100 KB (harvest map §6 items 525, 528 and 529).

## What it does

- **`slice/follow-readings`**: what a followed source was asked, and what came. It keeps the turn of each thing followed and every reason why one isn't read; judges each look against the version served just before it; settles a reading; compares two versions row by row; reads a body from its lists down to each vote; hands what a source's own rows state to `substrate/time` and `substrate/organisations`, each document under one mark, so that a call stopped halfway tells what was written; and tells what a portal lists, with a document of the same data that the team holds in a later state (`PortalEntry.later`, item 715).
- **`slice/following`**: what is followed, for which project, who stands behind it, its last day and its history; the watch of every policy from a public address; what is proposed for following; and the act that takes out words that may not be held. It tells members what changed and what isn't read, and why.
- **`slice/watches`**: the watches and the plans that set them running, with the one question when a plan ends; members' private marks; the team's flags for a second look, with the act that takes a note out; and whose meetings a document is about.
- **`app/plane`** and **`tools/world-following`** start the three. A link's address is told as watched without change only where neither reader of looks saw one (`src/watched.ts`).
- **`slice/registers`**: `interestSource` gives the addresses of each interest and counts one reading under one instant. A turn that meets a member's own reading is that reading.
- **`edge/words`**: the words stand by the three packages; new ones for the reasons why a reading brought nothing, a portal's lists, and the act `expunge_second_look_notes`.
- **`ui/intake`, `ui/find`, `ui/subjects`**: beside the count of readings that brought nothing they say why, a reason for the source's and one for our own copy's.

- **`substrate/calendar`**, `expectedMeetings` (the unit claude/fl-2, which lands with this one since each waited for the other): a meeting put off or canceled is named at the day it was expected on, with `held: false`; `null` says that no meeting was to be on that day. The days and the meetings are matched as a whole (`src/naming.ts`), so a meeting held on an expected day is `unexpected` only where that day's instances can't name it beside the others.
- **`substrate/time`**: `teamTime` and `eventPutOffFrom` take, optionally, the zones a reader counts days in, and tell an old day that is another day in one of them though it is one day in the team's zone. `expectedMeetings` and `slice/watches` pass the zones of the body's recurrences.

What is owed by others: docs/engineering/slices/port/owed/w8-following-family.md; docs/engineering/slices/port/owed/fl-2.md owes nothing further.

## How it was checked

- Each package was read against its contract by somebody who hadn't seen the builder's account, and so was the family as a whole. What was found is mended; the last two mends, made as this landed, were read by the coordinating session: `slice/follow-readings` tells `intake/capture` when the source showed a change, and judges from there whether it is anew; and `slice/watches` leaves out the day a meeting was moved from by the zone that its body's rule counts in. Each has a case.
- `substrate/calendar` and `substrate/time` were read blind against their contracts twice. All four findings are mended; the mend of the last two, `c462c33f9`, was read by the coordinating session. Both packages passed `pnpm check` on this code. After that last merge nothing was run again: it changes `substrate/calendar` alone, in what no other package reads.
- `pnpm check` passed on `app/plane`, `edge/words`, `slice/follow-readings`, `slice/following`, `slice/operations`, `slice/registers`, `ui/find`, `ui/intake` and `ui/subjects`; `slice/find` passed earlier on the branch. After `main` was merged in, `slice/follow-readings`, `slice/watches`, `slice/operations` and `edge/words` were run again, and passed.
- `app/plane` failed once under load, by a timeout of the storage, and has passed since.
- No case shows: the codes of `WhyNothingRead` as items but for `unreachable`; `overdue`; an archive's older copy met between two failures; what a look judged late finds where later looks say otherwise.

## Contract changes, and who must act

- `slice/follow-readings` `StatedInterest`, `InterestSource`: `slice/register-imports`, as it is written, gives `addresses`, and its `read` answers alike under one instant.
- `slice/follow-readings`, `slice/following`, `slice/watches`, all else: none; every user is in step here. `slice/operations` `watchedReader`: a comment alone; none.
- `substrate/calendar` `ExpectedMeetings`: `expected[]` has `held`, and the comment says what `meeting`, `held` and `unexpected` mean. Nobody must act: `slice/watches`, its one user, takes the days expected alone.
- `substrate/time` `teamTime`, `eventPutOffFrom`: an optional last argument, `zones`; `TeamEvent`: its comment. Without them every answer is as before. Nobody must act: `slice/watches` passes them here.
- `canon merged --dry-run` raises the one notice on `slice/register-imports`.

## Technical decisions (for harvest map §6)

**How `slice/follow-readings` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A look judged late, as one whose file is released, is judged against what was served before it, and those after it that rested on that are judged again; one that comes out otherwise has an entry of its own. *Tradeoff:* later looks are compared twice. (2) A follow is over once its last day has passed, recorded or not; the day is kept, never an instant, and ends by the zone the team states now. (3) A browser never read is asked of again each hour. *Tradeoff:* an alarm an hour, with no request. (4) A stated interest that goes on is asked again after a minute, one that throws after ten; its week counts from when its reading began. (5) A body's reading asks 5 captures at once, 50 in a firing, 10 in a member's call. *Tradeoff:* a large body takes several firings. (6) What a reading serves is asked only where more than 10 are due. (7) A register no reader knows is judged by its text; rows keyed by order alone are told by date and words. (8) Profile entries of one origin are never joined into one route. (9) "No more than list records" means the lists of meetings and of matters; a matter's enactment counts once it has a number or a date. (10) `watchedReader` says a span wasn't watched without change also where its first look found the change, and tells nothing of a span with a copy that a member gave. (11) Where the slot can't say who follows a document that a look met, the limit on it is refused. (12) In a copy put back, turns not taken before the copy aren't told.

**How `slice/following` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A follow is a row and a document of the record, written in one transaction, and the row answers every question; a takeover and a new last day write no new version. *Tradeoff:* what is followed is held twice. (2) An act that puts a member behind a follow keeps their browser before its transaction. *Tradeoff:* a refusal inside it leaves the browser kept. (3) An address is read against the registry's names, the names of its query's fields among its words but for a register's answer for one identifier. *Tradeoff:* one search for each word, and a name made of an address's own words stops that follow. (4) A policy is superseded only while its successor, or what superseded that, hasn't ended, and only where the successor is open to all or limited to exactly the same projects, since a machine may be kept away from one project more. (5) Every policy the feed of norms told of is judged once a day. *Tradeoff:* a watch may be made or ended a day late, as the contract allows. (6) A watch whose text is gone goes on with another of the policy's texts from a public address. (7) One settled reading gives at most one item for what was compared and one for what is gone, several pages with their number. In doubt a change counts as untold. *Tradeoff:* a member may be told twice, never not at all. (8) What isn't read is one item for each follow, a second reason in its detail. (9) What belongs to no project asks the hold of the whole store, so that any hold in the team stops the confidential ground.

**How `slice/watches` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A plan and a watch have one link; where it serves only matters hidden from the caller they aren't told of it, and theirs is a second. (2) Who relies on a watch is judged by each reader's own sight, `asked` included (item 750). *Tradeoff:* two readers may be told differently whether it is asked. (3) An answer that the watch's owner carries out in its own transaction stands under a claim of two minutes. One left half done counts as given if the watch ended, or if that member's act stands in its history. (4) A plan both closed and met says what came first. (5) Meetings are looked ahead 24 months, the next 8 looks kept, and a look is due when the notice must be out, on the jurisdiction's calendar; a body's own closures count only where the rule names them. (6) Changes of a marked thing are worked out from what its owners tell now. *Tradeoff:* a change its owner no longer tells, as a removal once the source is back, leaves the list, and no item says that it is back. (7) A document that repeats the version served just before is no change; a source `modified` with no other copy held is `source_changed`; a removal written on several versions is one until another version comes. (8) An entity's flags are told only to who may see a document naming it, where any does (`jkjtqp`), since a flag says that somebody looked into it. *Tradeoff:* who sees the entity alone isn't told that its flag is hidden. (9) Of an item of no project any hold in the team stops the confidential ground, and `over` is `null`. (10) The hold feed's positions are instants, so they are no count. (11) Marks on an expunged document leave no tombstone, which would say that somebody watched it. (12) A duty ends by withdrawal alone. (13) A name nobody resolved isn't told. (14) A to-do is known by the first link that its answer settles, and names the project only where the reader sees it.

**How following's family lands** (26 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A turn that meets a member's own reading is that reading, for a week: what it found is told to the project, and to the member besides. *Tradeoff:* a reading made between turns is told to that member alone. (2) The first whole reading of an import has nothing to compare with, and is told as no change. (3) `failing` tells a reason for each of its two counts, the source's and our own copy's. (4) What a look judged late finds, where later looks say otherwise, flags what cites the document and leaves its status. (5) `nameMeetings` moves the watches of every document that names the same body and rule, where the meetings come out otherwise. (6) `heldLater` is asked for each entry of a portal on the page answered. *Tradeoff:* a page of entries held nowhere takes as many questions. (7) After a copy is put back a follow waits as `browser_unread` until a member takes it over or acts. (8) `slice/following` leads to the words of `slice/follow-readings`, by a list that the compiler holds. (9) The end of a list works out how each thing with a turn to come stands, to find policies that are over. *Tradeoff:* one more pass over them there. (10) A world that links no watch to a plan may leave out three readers; where it needs one, an error names it.

**A meeting put off or canceled is named at the day it was expected on** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) `expectedMeetings` names it there with `held: false`, and `null` is left for a day that no meeting was to be on (`0sqc31`, `1c53r8`). Why it wasn't held the event itself says. *Tradeoff:* a reader that takes every meeting named must look at `held`, or take a moved one twice. (2) As many instances as can be name a meeting held on their day, and then as many meetings as can be are named: a meeting moved to an expected day that has another, which nothing else would name, is named only at the day it left. Where not all can be named, those never put off come first and the rest are `unexpected`. (3) An absence is told by day. *Tradeoff:* where two different meetings were expected on one day and one is on the record, both instances name that one, and the other's absence isn't told. (4) `unexpected` leaves out a moved meeting only where an instance of the answer names it. *Tradeoff:* one moved from a day before the range asked still reads as unexpected in it. (5) Which old days are told is the reader's to widen by the zones it names, and `substrate/time` never guesses them. *Tradeoff:* a reader that counts days in another zone and names none gets the answer for the team's zone.

For the canon: a followed portal's list is compared now with what the team holds, so the title of `1a76ee` and its "ruled and not built" go.

## Known faults

None. Those that the parts found beneath them are mended, on `main` or here.

## Left open

- `intake/file-safety` tells by no feed that a check ended with the file still held, so such a look is asked of again after as long as it has waited, from a minute to a day. No promise fails.
- No screen lists a portal's entries yet, nor offers `expunge_follow_words` or `expunge_second_look_notes`.
- No question for Bob: none was met.

## Notices closed by this pull request

- `slice/follow-readings`: `nkz9ndhs7`, `nvbagbdt2`, `n80c2fzma`, `nf7t4253g`, `nzqnww5qg`, `ne2em9a9w`, `nj4rcts2q`.
- `slice/following`: `n40ecwjhq`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `n4xy4nd6h`, `ncayvgnvg`, `n728sn36y`, `n3kk52dev`.
- `slice/watches`: `n1yetrjn6`, `n2cqqkmyz`, `n6ye68s5c`, `n9n5ws9v6`, `napd3hvmw`, `nj5sqk8gd`, `nmpe6kn04`, `ntmzfetv0`, `nxvk2hj9z`, `nqenbwt6n`, `nz0zb8jnb`, `nj31mw5pp`, `nyqch3be1`, `nwegvcp48`, `nbah37eff`.
- `substrate/calendar`: `nzsv4mkrt`. `substrate/time`: `nk2g307e8`.

## Open notices that this change doesn't touch

None is on something changed here; each is a flaw or a changed requirement for that package's own unit.

- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4`, `n4df3fj3s`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `n29z840w1`, `nyc4xngpb`, `n3jgfs3k5`, `nnpdkxr3q`, `nae866m3v`: the family changes `interestSource` alone here; each is a flaw or a changed requirement of imports, rows, files and proposals, which wave 9 writes anew.
- `ui/find`: `n8069cb71`, `ny06faz37`: Bob's rule on a register's files (item 713), which the screens take with wave 9.
- `slice/public-read`: `nkj0kn8ec`.
- `slice/import`: `nwyam7e8z`.
- `slice/inquiry`: `n5pfr92cg`: it offers no reader of questions that members mark; as on `main`, a question can't be marked until it does (on the page).
- `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`.
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`.
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`.
- `slice/export`: `n7gkjtvqd`.
- `slice/network`: `nhznt452y`.
- `slice/review-copies`: `nzp6r9we3`.
- `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`.
- `tool/case-checker`: `nht6agymd`.
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`.
- `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`.
- `slice/determinations`: `np71q4whx`.
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
