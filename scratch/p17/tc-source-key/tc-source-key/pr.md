When a team moves to another Civicsmith by a complete copy of its record, a source could no longer be known there by their secret, and so could no longer withdraw. Now the one key by which sources' secrets are known goes along, inside the locked parts of a complete copy and nowhere else (harvest map §6 items 736, Bob's, and 737; `5871np`, `e7sb3z`, `m99y27`, `t0cxsk`).

- **In the copy:** a member's part holds the key only where it holds a sender with a secret, sealed under that member's passphrase like the rest of the part. A reduced copy never has it.
- **Put back in another Civicsmith:** once a member who may see a source has opened their part, that source is known by the same secret, and keeps their pseudonym. The new Civicsmith keeps its own key and holds the earlier one beside it, encrypted. Its own sources go on as before.
- **Until then, and after a reduced copy:** the secret isn't recognized, by the one answer that every failure gets. The page tells everyone what that may mean and that they may try again later.
- **Two that turn out to be one source:** where one came from before the move and one after, they are told as one once the secret comes again with a knock or with an answer that is taken. What the one withdrew then reaches the other.

No complete copy can be taken yet. This lands before claude/tc-program, so none will exist without the key.

What is owed, and the whole account: [`tc-source-key.md`](docs/engineering/slices/port/owed/tc-source-key.md).

## Flaws found by the blind check, all six mended

- **Senders joined by a part** weren't all told of in the feed. Every item of each is now, in the same commit.
- **A digest written over in a join was lost**, so the order in which parts were opened mattered, and a sender could be told as unable to answer although one of their keys was held. The table `other_digest` keeps each other digest.
- **Doubts about consents** weren't judged again when two turned out to be one after a part was opened (`intake/sources`).
- **An answer kept for one sender alone** didn't join the others whose secret it was.
- **Documents that a member stated to be from the other of two joined senders** weren't told of (`intake/sources`; it was so on `main` too, `nb4dwtpyv`).

## How it was checked

- `pnpm check` of `intake/inbox`, `intake/sources` and `edge/words` passed (159 tasks) on this branch with claude/fe-parts and `main` merged in. Only words of the page changed after that. Merging `main` again, now that it holds claude/fe-parts, changed no file, so nothing was run again.
- New cases: a second move, an altered key row, the installation's own key replaced, and parts opened in either order (`copies.cases.ts`); two who turn out to be one, by a knock and by an answer, with a doubt and a stated document (`doubts.cases.ts`).
- The tests of `intake/source-parts` and `app/plane`, where comments alone change, weren't run here. Their types were last checked before the mends above, which changed no comment-only package's code; the five key lists are current.
- `ci` runs the rest.

## Contract changes, and who must act

Nobody must act. `canon merged --dry-run`: the merge would raise no contract notice.

- `intake/inbox`: `takeAnswer` has an optional third argument, every sender whose secret came. `intake/sources`, its one user, gives it here. Comments alone: the rule "a copy put back", `INBOX_PACKAGE`, `InboxStart`, `inboxLocked`, `Pseudonym`, `Sender`, `itemsChanged`, `knock`, `senderBySecret`.
- `intake/sources`, comments alone: the rule "a consent in doubt", `startSources`, `attributionsChanged`, `NoSecret`.
- `intake/source-parts`, comments alone: the rule "a member's part", `sourcePartStanding`.
- `app/plane`, a comment alone: `Installed`.

## Technical decisions, as the text of a harvest map §6 item

**Senders of one secret are known as one in whatever order a copy's parts and the secret come** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `intake/inbox` and `intake/sources`, for items 736 and 737. (1) Each other digest of a secret stands in a second table, `other_digest`, beside the one that stands for it; 737 planned one table. *Tradeoff:* a table more, and one update for each digest in a join, but no order of opening loses anything. (2) The digest that stands for the others is that of the sender held longest, not the one under the team's own key. A secret is looked for by all of them, so it changes nothing about who is known. (3) An answer that is taken joins senders too, where 737 (6) left it to the next time the secret came. One that isn't recognized joins nobody: *reading* of `e7sb3z`, by which nothing of it is kept. (4) That two are one is said of every item of each, in the join's own commit; `intake/sources` judges doubts at the next run of `sources-tell`, as it follows all else in the inbox. *Tradeoff:* until that run, a name consented to of the one may still be shown though the other had withdrawn, as it was before the two were known to be one. (5) `sources-tell` follows a batch of 50 items in one commit. *Tradeoff:* a stop repeats the batch, which doubles nothing that counts. (6) That `Sender.answers` changed isn't said in the feed, since `askConsent` alone reads it, at each use. Nothing to fold.

## Left open

- `tool/team-copy` (claude/tc-program) and the screens (claude/tc-screens) have sentences to say about it; the page lists them.
- A member who opens their own part outside Civicsmith can read the key there, and test guesses at the secret of a source they can see. Bob was told of that cost when he decided (item 736). It lets nobody answer for a source.

No fault that this branch makes is known. Point (4) was judged by the contract: the rule "a consent in doubt" says from when a doubt stands, and what holds publication (`withdrawalsWaiting`, `withdrawnOf`, `sameGiver`) is asked at each use and is right at once. No question is raised for Bob.

## Notices

**Met, to be closed by this pull request:** `nq3e5jb3r`, `ns1gae2cw` (`intake/inbox`); `n01nen2cc`, `n6qpdspz3` (`intake/source-parts`); `n06ezktzn`, `nb4dwtpyv` (`intake/sources`); `ndfbs7y6r` (`app/plane`).

**Landed past (item 533), on packages this branch only uses.** It changes none of them, nor how it uses what these speak of. Most come with `edge/words`, of which it changes five sentences about sources, and `app/plane`, of which it changes one comment.
- `intake/gathering`: `nrwahawp8`
- `kernel/provenance`: `nzc2vycb5`
- `slice/public-read`: `nkj0kn8ec`
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`
- `slice/content`: `nnvqx8dy3`, `nnc71w5xb`
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`
- `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`
- `slice/import`: `nwyam7e8z`
- `slice/network`: `nhznt452y`
- `slice/operations`: `nhdkf31v4`
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`
- `slice/standing-acts`: `nmdg8vjsh`
- `substrate/analysis`: `n2wrjj1pq`
- `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
- `tool/case-checker`: `nq2hqr0zk`
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
- `slice/determinations`: `np71q4whx`
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw
