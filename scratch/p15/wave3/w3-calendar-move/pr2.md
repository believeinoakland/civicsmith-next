What is due, expected or late has its own package now. The code of `packages/substrate/time/src/calendar/`, its nine tables and its tests move to `substrate/calendar`, and `substrate/time` keeps what happened and when. The move changes no promise. From `docs/engineering/slices/port/owed/w3-time-contracts.md` (harvest map §6 items 525, 528, 529, 531 to 535).

## What it does

- `substrate/calendar`: due dates and their rules, the local calendar's confirmation, recurrences, progressions and their stages, lateness and the overdue scan; the id kinds `RCR` and `OVD`, the consumer `overdue-scan`, the item names `time_overdue` and `time-1`. `startCalendar` answers a handle of its own and registers a dimension of its own: the kind `placed_in_stage`, its walk and its search. It asks of time by time's contract alone.
- `substrate/calendar`'s contract is `docs/engineering/slices/splits/contracts/substrate-calendar.ts`, but for what the next unit builds: `takeOutOfStage`, `NotPlaced`, `StagePlacing`, `placingsIn`, `placingsOf`, `Instance.weakest`, the new words of `overdueRaised`, and the words that rest on them. Those comments say what they said in time. The paper stays in the folder.
- `substrate/time`'s contract is its paper, whole, which leaves the folder. It passes nothing on, and no longer depends on `substrate/traverse`, `found/jurisdictions` or `kernel/notice`.
- `app/plane`: calendar's readings, rebuild and resting reader, its items under its own name, and `slice/bias`'s measure of a stage met late, a slot nothing filled before.
- `TimeStart.traverse` goes, one line in each world that starts time. `substrate/norms`, `law`, `policies`, `standards` and `slice/restore` started traverse for time alone and no longer do.
- `edge/words`: calendar's codes stand under its name. `ui/subjects`: a step to a stage, and the words that the Timeline, Proceeding and How this date was worked out take from calendar's codes, are named by their new owner. `slice/bias`: its `CLAUDE.md` names what fills `registerMeasure`.

Nothing is installed, so no table is handed over. Nobody took `eventKinds(time).placed`, and `ui/find` asks for no act of calendar: nothing to change there.

## How it was checked

`pnpm typecheck` whole, again after main was merged in. `pnpm check` of `substrate/calendar`, `substrate/time`, `app/plane`, `edge/words`, `ui/subjects`, and of each package whose test world drops a line. Every case of `substrate/time` stands in one of the two packages; the five that proved both are divided, each half with its assertions. New are the halves for calendar's own start, dimension, pages of a search and copy put back. After main was merged in, `pnpm check` of the 17 packages that both sides changed in code or tests. Biome clean.

## Contract changes, and who must act

None must act, and `canon merged --dry-run` raises no notice; each is in `docs/engineering/slices/port/owed/w3-calendar-move.md`. `substrate/time` loses calendar's items, `TimeStart.traverse`, `eventKinds(…).placed`, and `recurrence` and `progression` in its search. `substrate/calendar` declares them, with `CALENDAR_READINGS`, `calendarRebuild`, `stageKinds`, `stagesResting`, `CalendarRecordType`, `CalendarField` and `CalendarPart`.

## The technical decisions, as a §6 item

**`substrate/calendar` holds its own code, and `substrate/time` passes nothing on.** Technical (items 208, 243, 528, 529). Calendar has a dimension, a search, a walk, a resting reader and a rebuild of its own, where one start served both. The small plumbing (parsers, shapes, transactions, citing) is written in both packages; the tradeoff is some copied code, against a shared package that both would then rest on. Its position in a walk is the id of the last placement, since it registers one kind, where time's also numbers the kind. Its tests have a world of their own, over the real `substrate/time`, copied from time's and cut to what they use. Reading: the contract keeps time's words wherever the paper speaks by the rule "an item in a stage", which no code keeps until an item can be taken out. Reading: `app/plane` fills `registerMeasure` of `slice/bias`, as the contracts' page asks by `lateStage(calendar)`; until now nothing filled it, and a statement of a stage met late couldn't be measured. Reading: `NotAnAdministrator` stays declared in time, which no act of time refuses with any more, since calendar's paper takes it from there.

## What is left open

The next unit of `substrate/calendar` builds the items named above. No question for Bob. No known fault of what this changes.

## Notices

Met: n490ktkmr, nw93zrhr5. Read, and asking nothing of the code (the package keeps no source's table): n7gxnk577, nrh79ka8y.

Landed past, by item 533:

- `app/plane`: n2ajsad55, npkpqvx27: the two kinds of a team's copy, `slice/export`'s and `slice/restore`'s job; only which package's readings are listed changes here.
- `intake/acquisition`: ndm92jdry: only the world of its tests changes here.
- `slice/case-drafts`: ndgrh5hw6, np65r1p8t: only the world of its tests changes here.
- `slice/content`: n0fy78zga, nz4zhhww6: only the world of its tests changes here.
- `slice/contradiction`: n0febwv3y, nftb6qz2c: only the world of its tests changes here.
- `slice/docket`: n0hpsbvde, n94a77hjq, nyfgf1s8y, ng4reptpa, nc2c5ew9c, nw64wzkr0, ng4vytzhb, n74nm8zmk, nrfdfpwrn, n5e0wt0r1, naw8jef0m, ng6t9m0y6, nv5nq3h98, n5cqa3wqb, nab5ntm9r, ne7b6y98g, nj9dh2yzk: only the world of its tests changes here.
- `slice/export`: n3f7kadte, n3vnae3ns, nabnj6w2t, nap4j8g1v, ng9whkjat, njswq6e80, nmdz5sztv, ntq0d6rf9, nxv0wrp77: only the world of its tests changes here.
- `slice/find`: nayrfd9vb: only the world of its tests changes here.
- `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p: only the world of its tests changes here.
- `slice/import`: npf3wx2xw: only the world of its tests changes here.
- `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, ne3wdazfm, ne355a6s9: only the world of its tests changes here.
- `slice/operations`: n3np5ve7y, nb9q994hh, n59vp8q4c: only the world of its tests changes here.
- `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nbaka9n47, nwjcac1yq: only the world of its tests changes here.
- `slice/restore`: n049b2t3n, neqnpx95g, nrm72yf4t, nyrt5zb4p, nzk02016z, n6c5b8h02, n23gykytp: only the world of its tests changes here.
- `slice/steps`: nddaazns5: only the world of its tests changes here.
- `substrate/analysis`: nsj5sx3s1, ndr821k2t, n6a7ev269, ncn421v2n, n72b7t8zg: only the world of its tests changes here.
- `substrate/calendar`: ncq3q58xk: an item taken out of a stage, which the next unit builds.
- `substrate/money`: nh4x3s1bj, n15d40k9z: only the world of its tests changes here.
- `substrate/norms`: nq7rqpe67, nfnfy1061, nr1596svw: flaws of its reads and comments, wave 4's (item 532 for the first); only the world of its tests changes here.
- `substrate/obligations`: n1f8brdc2: waits for `found/civil-time`; only the world of its tests changes here.
- `substrate/time`: nyxxf5yaz, nj4eqstbz, nn3xdjanm: they ask for something new in calendar's code or for a new read of time's; this moves the code as it stood, and the next unit of `substrate/calendar` takes them.
- `slice/public-read`: njxj772mg: its flaws or rules, which this neither changes nor rests on.
- `kernel/store`: nth26ce81: its flaws or rules, which this neither changes nor rests on.
- `found/civil-time`: n5jmgdzwd: a stated day that an order sets, its own job; calendar passes on what it answers.
- `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx: its flaws or rules, which this neither changes nor rests on.
- `intake/fetch`: n5maxxv4s: its flaws or rules, which this neither changes nor rests on.
- `intake/sources`: n4hm1vaqs: its flaws or rules, which this neither changes nor rests on.
- `kernel/instance`: n7j9tkp30: its flaws or rules, which this neither changes nor rests on.
- `kernel/provenance`: nt24c0r7d, nc81j0dzq, nzc2vycb5: its flaws or rules, which this neither changes nor rests on.
- `slice/looks`: njkw330j4: its flaws or rules, which this neither changes nor rests on.
- `slice/network`: nhznt452y: its flaws or rules, which this neither changes nor rests on.
- `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0: its flaws or rules, which this neither changes nor rests on.
- `slice/case-document`: nacsc5zn1: its flaws or rules, which this neither changes nor rests on.
- `slice/action`: nrc1mh7ag: its flaws or rules, which this neither changes nor rests on.
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h: its flaws or rules, which this neither changes nor rests on.
- `substrate/organisations`: n210vpge2, nb4vpjd8x, n6tqctckp, n3vszsy56, and of its division into three packages n27xhk4ty, n5aydz0y5, n5st2dqj4, n9a3w85qn, nazrznpts, nej92tr68, nfcwxcynw, ngmkenz6e, nk8ng871p, nkk8hcqxb, nm137bbve, nm4jzdcz2, nqqnswfyb, nr47v0j2q, nt0mpfpkd: wave 4's; only the world of its tests changes here.
- `ui/subjects`: n0p066v33, nv42rfdrc, nyg4ps1p1: three screens still to be built; only the name of the owner of a step's words changes here.
- `found/calc`: nyx6sqxfa: a sentence its comment lacks, which this neither changes nor rests on.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
