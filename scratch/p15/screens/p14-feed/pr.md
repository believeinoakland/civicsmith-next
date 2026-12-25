## What it does

`ui/feed` gets its code: each member's one feed, and the task inbox. It runs beside the record, started last by `app/plane`, and has no screen yet.

- **The feed** asks every package's producer of items anew each time, puts each item under the questions and projects it bears on, orders them, and leaves out what the member muted or snoozed, or a project set aside. A source that failed or took too long is said to have failed, never "none", and the count in the frame of every page (`ui/shell`) says "3 or more" where one didn't answer.
- **The task inbox** makes a task of each document whose issuer nobody has determined, and routes it to an active owner who may see the document, else to an administrator who may, else to nobody in particular. It can be passed on, put aside undecided, or resolved by determining the authority; its history is kept, and one whose holder left is routed again. A project's owner may ask for a check by naming an expertise; one of those it reaches takes it and records what they found.
- `read_feed` takes the place of `/api/items`, which only the walks asked.
- **A document's authority is decided only by whoever has its task**, by anybody while nobody has it, or by an administrator who sees the document (`xpv23x`). On `main` any member who saw the document could decide another's. `determineAuthority` of `kernel/provenance` now asks the feed, in the act and in its preview, and refuses with the holder's name.

**What the feed raises itself**, beside what other packages raise:

| Class | Items |
|---|---|
| To-do | a document whose issuer is undetermined; a check asked for; a request to join a project; an open ballot on an administrator or an owner |
| Status | a check nobody has taken yet; an expertise declared and not confirmed; a project with no active owner; a signing key pending |

**What `ui/home` still has to draw:** the queue's screen, all of it. That is the feed with its orders and classes and each item's acts; mute, snooze and set aside, with what is quiet and how each is ended; a task with its history, passing it on and putting it aside; asking for, taking and recording a check; what was resolved lately, and what the member answered. Also the row on the security level's item, which opens Security at the last 24 hours. Until then only the count shows.

## How it was checked

- A blind check of the whole, and a second of what changed after it. Everything they found is mended, the last (the authority act above) in this landing.
- After `main` was merged in, `pnpm check` passed for `ui/feed`, `ui/document`, `edge/words` and `app/plane`, the last two on the tree as it stands, with 515 in it; `kernel/provenance` passed just before the merge. `ci` runs the rest.
- No screen exists, so none was walked.

## Contract changes, and who must act

Nobody must act. `canon merged --dry-run` raises no contract notice.

- `kernel/provenance`: `determineAuthority` may refuse `task_anothers` (`TaskAnothers`); the refusal is worded, and `ui/document` shows it as it shows any. `registerTaskJudge`, `TaskJudge`, `TaskJudgeRegistered` and `authoritiesRecorded` are new, for `ui/feed` alone.
- `kernel/authority`: `requestsAnsweredReader`, `RequestsAnsweredReader` and `RequestAnswered` are new, for `ui/feed`.
- `ui/shell`: `InterfaceParts.openItems` answers `OpenItems`, `{count, whole}`; `ui/interface` fills it, in step here.
- `ui/feed`: the contract as built. `app/plane`, `edge/words` and `ui/interface` alone import it, in step here. `app/plane` loses `ItemsAsked` and `PATHS.items`.

## For harvest map §6

**The feed and the task inbox stand in `ui/feed`** (25 December 2026, decided by the session that built them, under Bob's delegation, items 208 and 243; none of it Bob's words). No item is kept: every reading asks each producer again, so nothing names what a member may no longer see. An authority task is open while provenance says the authority awaits a member, so deciding it and resolving it are one write; provenance asks the feed whose the task is, by a judge the feed registers. A member who decides that the issuer can't be determined resolves the task too; only another arrival of the document raises a new one. A pending key and a project with no active owner are Status items: a To-do may not be resolved by an act open to the operator (`7e02jj`), and an ownerless project concerns all who see it. The project a task was routed by is told only to who sees it; to others the history leaves it out (*a reading of `s801ga`*). An untaken check may be put aside by anybody who sees its subject (*a reading of `xpv23x`*). *Tradeoffs:* a feed costs as many reads as there are producers, 25 or so, which share 8 seconds and give 50 pages each at most, beyond which the feed says there is more; a producer that fails on one page shows nothing of its others; a Status item can be muted; a long feed starts over when its items change while it is read.

## Left open

- `ui/home`'s screen, as above.
- `kernel/credentials` has no act by which a member alone approves or turns down a key; with one, a pending key could be a To-do.
- No project stands above anything until `slice/projects` has code; that part of the feed is untested.
- The check for question runs is `slice/inquiry`'s.
- Open in the canon already, and built as it now stands: `vjyj15`, `qxqtgv`, `vy4vc6`, `5bycf2`. No question was raised for Bob.

What is owed is in `docs/engineering/slices/port/owed/p14-feed.md`.

## Known faults

None.

## Notices

**Met by this pull request:** `nqk77h66s` (`kernel/provenance` `determineAuthority`: anybody who saw a document could decide another's task).

**Landed past, under item 533.** On packages this branch changes:

- `nt24c0r7d` (`kernel/provenance` `recordReceipt`): two arrivals of a document in one instant can't be told apart when an address is cut back. This branch touches neither receipts nor the cutting; pull request 400 has the mend, carried over in wave 3.
- `n2ajsad55` `npkpqvx27` (`app/plane`), `nvbbhjz0b` (`e2e/journeys`), `n317q9hgw` `nc81j0dzq` `nzc2vycb5` (`kernel/provenance`): the two kinds of a team's copy (item 556). They wait for the export itself; here only the feed's own tables are added to what travels.

On packages that `app/plane` or `edge/words` only use, and that this branch doesn't change; it touches none of the code or words they turn on:

- The two kinds of a team's copy: `nth26ce81` `n5qwgj44g` `n4hm1vaqs` `n3vnae3ns` `ng9whkjat` `nmdz5sztv` `neqnpx95g` `nzk02016z`.
- What a court order reaches (item 559): `njxj772mg` `nacsc5zn1` `ne7b6y98g` `ne355a6s9` `nhznt452y` `n2vk7fsz0`.
- Capture and fetch: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx` `n5maxxv4s`.
- Dates, duties, norms, calculations: `n5jmgdzwd` `n7j9tkp30` `n1f8brdc2` `n6kdt9e6v` `nyxxf5yaz` `nj4eqstbz` `n7w8yvbcx` `nq7rqpe67` `ndr821k2t` `n6a7ev269`.
- Inquiry (the feed reads only a question's words and state, by `slice/question-reading`): `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae`.
- Contradictions, the docket, actions, publication, the log of looks: `n0febwv3y` `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb` `nrc1mh7ag` `nsge677kq` `n66wnxbqy` `n8a83rg7f` `njkw330j4`.
- Filings: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`.
- Following and registers: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p` `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
