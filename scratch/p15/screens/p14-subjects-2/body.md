## What it does

Three more screens in `ui/subjects`, listed by `ui/interface`. "Follow from here" on a person's page leads to the first and the last.

**Timeline**, `/app/timeline/<id>` (one thing or several, or an event)
- What they did and what the team did, in two lanes that are never one; what has no date, apart; the dates that documents state.
- Where two neighbors' dates leave open which came first, a box says so, with the ways to settle it (up to 20); every other pair whose dates meet is counted at the event whose date says less.
- Recording an event, who took part, how two are linked, and a further source for one.
- One thing followed through a declared progression: what stands in each step, what that finds, keeping a finding or setting it aside, and writing or revising the steps.
- *Missing:* "Keep a suspected cause as a hunch" (`slice/understanding`), a project's own timeline (`slice/projects`), what the assistant proposed in time (`slice/assistant`), a list of the progressions declared, and recording a date that a document states by itself.

**How this date was worked out**, `/app/due-date/<obligation>/<occurrence>`, or worked out as a member asks, which is kept nowhere
- What sets the day, from when it is counted, the days counted, passed over and moved, and each day it may be where that stays open; what the duty rests on, whether that was in force, the passage, and where what met it was looked for.
- The holidays, hours and zones to confirm, each with its value and what members said, to confirm, dispute or correct.
- *Missing:* "Confirm the due date", "Remind me" and the file for a calendar (`slice/action`); a list of the places' rules to choose from (`n7j9tkp30`).

**Proceeding**, `/app/proceeding` and `/app/proceeding/<id>`
- The list, and entering one; its court, number, kind and label; parties by role; the registers followed, with what is new, changed or gone; its dates beside what the team did; decisions, whether each still stands and whether its citation is verified, and linking one to the law or rule it interprets; the duties held from its orders and reports, listed with who owes them and by when.
- **"Hold an order as an obligation" is not on it, by the coordinator's decision of 25 December 2026.** The act would have written into the team's record that the body set the day itself, where an order or a report states it (`n1f8brdc2`, `n5jmgdzwd`). A unit may land past a flaw only where it doesn't touch it (item 533), so the act is taken out whole, in commit `94423917`: its form, its words, its test and what How this date was worked out said of it. It comes back in the job that mends the two flaws, after `substrate/calendar` has moved.
- *Missing:* the team's own deadlines (`slice/action`), "Now: awaiting the hearing" (told by no op), a list of the places' kinds of proceeding (`n7j9tkp30`). A decision itself is entered on Standard, the next unit's screen.

Beside these: Declared bias (`ui/settings`) leads to People, where a subject is added first; `edge/words` has about 50 more sentences, and seven reworded. All that is owed is in `docs/engineering/slices/port/owed/p14-subjects-2.md`.

## How it was checked

- A blind check found 32 things and 3 of the account; the 32 and one of the three are mended, and two are flaws of other packages: the act that touched the first is taken out, and the second is under "Left open".
- `ci` passed on the branch before the act was taken out. After that, and after main was merged in again without a conflict, `pnpm check` of `ui/subjects` (43 cases) and `edge/words` passed. `ci` runs the rest.
- Pictures were drawn from made-up answers, before the act was taken out, in light alone, on a desktop and a phone. Timeline, the due date, Proceeding, its list, a matter and "Revise the steps" were looked at on the desktop; of the phone's, only the due date and "Add a copy". No screen was walked on a deployment.

## Contract changes, and who must act

`timeline`, `dueDate` and `proceeding` are new in `ui/subjects`; `people` and `person` are as they were. Nobody must act: `ui/interface` lists the three here. `canon merged --dry-run` raises no contract notice.

## For harvest map §6

**The Timeline, How this date was worked out and Proceeding stand in `ui/subjects`** (25 December 2026, decided by the session that built them, under Bob's delegation, items 208 and 243; none of it Bob's words). The Timeline is of what its address names, not of a project, since no op yet tells which things a project is about. The order of two events is `substrate/time`'s answer, asked for the 20 pairs of neighbors most in doubt at most; the rest are counted. A day recorded for the team is in the zone of its place, never the browser's; where none is known, the form says so. What is to come is asked for: a duty's own day however far, else 2 years ahead, and on Proceeding the next within 10. A step's key is never used again, since what was placed in a step stands in it by its key. Entering a proceeding takes two steps, since two acts record it. An overdue day is "Noticed", with a sentence that it is a question; *the sentence is a reading of the canon*. *Tradeoffs:* more is asked at once (a further read for each duty on Proceeding, up to 500 events for each thing), so that what is still to come and what couldn't be read are said; past 500 the page says that it stops. For events within an event, who took part is left to that event's own timeline.

## Left open

- What the screens miss, as named under each. Each waits for the package named, and the pages say what they can't offer.
- No op lists the places' deadline rules or kinds of proceeding (`kernel/instance`, `n7j9tkp30`), so working out a date from a rule needs the rule's key. It is a new op in a built contract, for that package's own unit.
- The zone of the team's place is taken from `propose_deadline`'s answer, since no read gives it by itself.

## Known faults

None.

## Notices

**Met by this pull request:** `n0tg9w1jd` (Timeline), `njcv8r28z` (How this date was worked out), `nsg66fnyr` (Proceeding), and `nacxsas3x` (People: the server orders the list, with accents among the plain letters, and the screen shows it in that order; it asks nothing more of the code).

**Landed past, under item 533:**

- `nrmq5g5hj` (`ui/settings`): the log says which kind of copy an export is. It rests on `slice/export` (`nmdz5sztv`); this branch changes only a link on Declared bias.
- `n1f8brdc2` (`substrate/obligations`) and `n5jmgdzwd` (`found/civil-time`): nothing here records such a duty any more. Their mend begins in `found/`, held by another unit.
- `n7j9tkp30` (`kernel/instance`): under "Left open".
- `substrate/time`: `n6kdt9e6v` (the grade of a dated fact), `n7w8yvbcx` (a passage in what isn't a captured document), `nyxxf5yaz` (a stage overdue again), `nj4eqstbz` (taking an item out of a stage). Each is mended in that package's own acts, or in the calendar's, by its running units; the screens show what the ops answer.

The rest are on packages that `edge/words` or these screens only use, and that this branch doesn't change; of theirs it touches no code, and no word they turn on:

- Norms and analysis: `nq7rqpe67`, `ndr821k2t` `n6a7ev269`.
- Capture, fetch, looks, provenance: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx`, `n5maxxv4s`, `njkw330j4`, `nt24c0r7d`.
- Following: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p`.
- Registers: `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y`.
- Understanding: `nx6xfn98f` `ntz2fwgdq` `nzqzsrf99` `nsht4gy8k` `ndbpzm81t`.
- Inquiry: `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae`.
- Contradictions, the docket, actions, publication: `n0febwv3y`, `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb`, `nrc1mh7ag`, `nsge677kq` `n66wnxbqy` `n8a83rg7f`.
- Filings: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`.
- What a court order reaches (item 559): `njxj772mg` `ne355a6s9` `ne7b6y98g` `n2vk7fsz0` `nacsc5zn1` `nhznt452y`.
- The two kinds of a team's copy (item 556): `nth26ce81` `nc81j0dzq` `nzc2vycb5` `n3vnae3ns` `ng9whkjat` `nmdz5sztv` `n4hm1vaqs` `neqnpx95g` `nzk02016z`.

No question was raised for Bob.

---
_Generated by [Claude Code](https://claude.ai/code)_
