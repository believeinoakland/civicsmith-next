A member opens their part of a complete copy that was put back. Until now, what this release could not read was told once and then forgotten, and some things that can never be read kept a part closed for good. This finishes the mend whose heart merged with #722 (harvest map §6 items 525, 531, 533 and 556; `j3d8gp`, `m99y27`).

- All that can be read comes back. While a row is unread the part stays closed with its pages and its lock, and is opened again with the same passphrase after an update.
- Its own member alone is told how many rows are unread, later too: `SourcePartStanding.copies[].unread`. A part of a later form is told as unread, and no longer as opened by the wrong passphrase.
- What went by a purge or an expunging is left out and not counted, so it keeps no part closed.
- The words of `open_my_part` and `choose_passphrase` say so.

What is owed, and the list of all that each owner counts as unread: [`fe-parts.md`](docs/engineering/slices/port/owed/fe-parts.md).

## Flaws found by the blind check, all mended

- **The alarm.** It is set after a partial opening too, and where an owner throws after another put its rows back. Before, the owners' consumers weren't woken.
- **An item cleared here before the opening** counts as one that every member could see, so the entry learned from it is seen by its member. Before, it stayed hidden from them.
- **After a purge of the whole store** no part brings a source link back, in a first opening or a later one.
- **Two calls at once:** the one that finds the pages no longer closed answers when the part was opened, no longer `part_not_opened`.
- **What an entry was learned from** counts as unread where its item is unread. Where the item is known only to have been expunged, it is left out and not counted.

## How it was checked

- `pnpm check` of `intake/source-parts`, `intake/sources`, `intake/inbox` and `substrate/people` passed before `origin/main` was last merged in. That merge had no conflict and changed none of the four.
- After it, `pnpm check` of `edge/words`, which both sides changed, passes, and the five key lists are current.
- Each of the five mends has an assertion that fails without it. In the second, the case where another member's part brought the item, and it was cleared before this opening, runs through the same code and has no case of its own.
- `ci` runs the rest.

## Contract changes, and who must act

Nobody must act. `canon merged --dry-run`: the merge would raise no contract notice.

- `intake/source-parts`: `SourcePartStanding` (`sourcePartStanding`) has the optional `unread`, which its readers don't need yet. `openMyPart`, `ChooseByCode` and the head: comments alone.
- `intake/inbox`: new `itemLetGo(inbox, item)`, for `intake/sources` alone, which takes it here. It answers `cleared`, `expunged` or `null`.
- `substrate/people`: `peopleLocked`, its comment alone.

## Technical decisions, as the text of a harvest map §6 item

**A part of a copy stays closed only for what an update may bring back, and says so to its member alone** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `intake/source-parts`, `intake/sources`, `intake/inbox` and `substrate/people`, for item 556. (1) How many rows are unread stands in a table of its own, `unread`, and not in a column of `opened`. *Tradeoff:* one table more, but no reader of `opened` learns a second condition. (2) *Reading* of `j3d8gp`: what a purge or an expunging took here is read and left out, not unread. (3) A statement of who gave an arrival that names nothing here is left out before it is compared. *Tradeoff:* an altered row naming an unknown arrival isn't counted either; the two can't be told apart, and nothing of it is written. (4) `substrate/people` asks only whether this store was ever purged whole, never when, since a copy goes only into a store where nothing was purged. (5) A later form is known by another number in `form`, and keeps the other names of the first line. *Tradeoff:* one that also changed what its pages are bound to would still be answered `part_not_opened`; whoever makes such a form keeps to that. (6) That the owners are being woken is held in memory only while the alarm is set; what they owe stands in their own tables. Nothing to fold.

## Left open

- `ui/settings` and `ui/intake` (claude/tc-screens): the sentence that shows `unread`; the page says what it must say.
- claude/tc-source-key, which begins once this is on `main`: a sender put back whose digest or key mark differs from the one held counts as unread in `putSender` of `intake/inbox`. Nothing brings that about before that unit, whose point 7 changes it.

No fault that this branch makes is known. No question is raised for Bob.

## Notices

**Met:** `n16rq51sf` (`openMyPart`), in full; it no longer stands among the open ones.

**Landed past (item 533), on packages this branch changes**
- `n01nen2cc`, `n6qpdspz3` (`intake/source-parts`), `n06ezktzn` (`intake/sources`), `nq3e5jb3r`, `ns1gae2cw` (`intake/inbox`): item 736, the key of sources' secrets in a complete copy. Nothing here touches that key; claude/tc-source-key builds it.
- `nb4dwtpyv` (`attributionsChanged`), a flaw that is on `main` today, of two senders who are the same: how a changed answer is followed and when doubts are judged isn't changed here.

**Landed past, on packages this branch only uses.** It changes none of them, nor how it uses what these speak of; most come with `edge/words`, of which it changes two sentences.
- `kernel/provenance`: `nzc2vycb5`
- `intake/gathering`: `nrwahawp8`
- `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`
- `slice/public-read`: `nkj0kn8ec`
- `tool/case-checker`: `nq2hqr0zk`
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
- `slice/content`: `nnvqx8dy3`, `nnc71w5xb`
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
- `slice/determinations`: `np71q4whx`
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`
- `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`
- `slice/import`: `nwyam7e8z`
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`
- `slice/network`: `nhznt452y`
- `slice/operations`: `nhdkf31v4`
- `slice/standing-acts`: `nmdg8vjsh`
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`
- `substrate/analysis`: `n2wrjj1pq`
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
