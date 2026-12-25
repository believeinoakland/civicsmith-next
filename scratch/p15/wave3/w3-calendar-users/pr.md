`substrate/calendar` declares itself and is started, and every package whose code calls one of its functions by a handle takes calendar's. No code moves and no promise changes: `startCalendar` answers `substrate/time`'s own handle for now, so all runs as before. From "Owed by others" on `docs/engineering/slices/port/owed/w3-time-contracts.md` (harvest map §6 items 525, 528, 529, 531 to 535).

## What it does

- `substrate/calendar`: `CALENDAR_PACKAGE` (no table yet), `CalendarStart` and `startCalendar`, with what its paper says it takes, and `Calendar`. The rest is still passed on from `substrate/time`.
- `substrate/obligations` and `slice/following` take `calendar` in their start and ask `dueDate` by it; `substrate/money` names calendar in `dependsOn`, since its flow checks ask `readInstance`.
- `startNorms` no longer registers the read of what was in force; `app/plane` does, by `registerInForceResolver(calendar, inForceResolver(norms))`. The one test case that norms fills that slot goes, and norms no longer depends on calendar.
- `app/plane` starts calendar after time and gives its handle to obligations, following, `registerGoverningLines`, `registerLiveDeadlines` and `registerTimeItems`.
- `tools/world` has `calendarOf`, and the worlds of eleven packages' tests start calendar, as the page lists.
- `edge/words` lists calendar's `registration_refused` among the codes answered only as Civicsmith starts.

## How it was checked

`pnpm typecheck` whole; `pnpm check` of `substrate/calendar` (it has no test of its own: nothing it does is unproved elsewhere), `time`, `norms`, `money`, `obligations`, `analysis`, `slice/following`, `registers`, `case-drafts`, `contradiction`, `docket`, `import`, `inquiry`, `steps`, `app/plane`, `edge/words` and `tools/template`. That was before main's last changes. After main was merged in (no conflict), `pnpm check` ran again on the packages that both sides had changed, and passed: `app/plane`, `edge/words`, `slice/case-drafts`, `contradiction`, `docket`, `following`, `import`, `inquiry`, `registers`, `steps`, `substrate/analysis`, `substrate/time` and `tools/template`. `ci` runs the rest. Biome clean; the key lists are the canon's. No test was added.

## Contract changes, and who must act

None must act; each is in the unit's page (`docs/engineering/slices/port/owed/w3-calendar-users.md`), and `canon merged --dry-run` raises no notice. New: `CALENDAR_PACKAGE`, `CalendarStart`, `RegistrationRefused`, `startCalendar`. Changed: `ObligationsStart` and `FollowingStart` (one field more, given here by all who start them). Comments alone: `startNorms`, `inForceResolver` and `PassageStanding` of norms; `DueRead` and `liveDeadlines` of obligations; `flowChecks` of money; `registerInForceResolver` of time.

## The technical decisions, as a §6 item

**`substrate/calendar` is started before its code comes, and answers time's handle.** Technical (items 208, 243, 528, 529). So that nine tables and their code can move in one later step, calendar's declaration, start and handle come first, and its users take that handle now: `ObligationsStart` and `FollowingStart` have `calendar`, `substrate/money` names it in `dependsOn`, and the composition root, not `startNorms`, registers the norms core's in-force read. Until the move, `Calendar` is the type `Time`, so a caller who gives time's handle where calendar's is meant still compiles; the main tradeoff, which ends with the move, when the type becomes calendar's own. Reading: `startCalendar` keeps on its type the refusals of its paper, though it can give none yet, so that its callers don't change twice. Reading: its hold on items stays bound for `substrate/time`, which still raises them. Reading: comments of obligations and money that named time for a due date or a flow's instance now name calendar, by which they are asked. Reading: the callers in tests name calendar in `dependsOn` only where their cases ask an op of it. Not done here: its readings, rebuild, resting reader, `lateStage` and `stageKinds`, which rest on its own tables.

## What is left open

What the builder of calendar's code takes is in the unit's page. No question for Bob. No known fault of what this changes.

## Notices

Met: nm473151q, npxntfkp0; and nkfar3pdw, n99tmj158 (who must act on two comments that #519 changed: nobody, as the unit's page now says). Read, and asking nothing of the code (the package keeps no source's table; or the words of the rule alone changed): nrgrj7w51, nnnfe0pwq, ntqxkem84, npk5z4hcf, nrf9g4mar, n6xjtmxm3.

Landed past, by item 533:

- `substrate/calendar`: n490ktkmr, ncq3q58xk: they ask something of calendar's code, which comes next.
- `substrate/time`: nyxxf5yaz, nj4eqstbz: they ask something of calendar's code, which `substrate/time` still holds; only a comment changes here.
- `substrate/obligations`: n1f8brdc2, with `found/civil-time`'s n5jmgdzwd: a due date that an order states. It begins in `found/civil-time`; here only whom obligations asks changes.
- `substrate/norms`: nq7rqpe67: a flaw kept for its own job (item 532); only what starts the package changes here.
- `substrate/analysis`: nsj5sx3s1, ndr821k2t, n6a7ev269, ncn421v2n: only the world of its tests changes here.
- `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p: flaws of its follows and flags, kept for wave 8 (item 531); only its start changes here.
- `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nbaka9n47, nwjcac1yq: only the world of its tests changes here.
- `slice/case-drafts`: ndgrh5hw6, np65r1p8t: only the world of its tests changes here.
- `slice/contradiction`: n0febwv3y, nftb6qz2c: only the world of its tests changes here.
- `slice/docket`: n0hpsbvde, n94a77hjq, nyfgf1s8y, ng4reptpa, nc2c5ew9c, nw64wzkr0, ng4vytzhb, n74nm8zmk, nrfdfpwrn, n5e0wt0r1, naw8jef0m, ng6t9m0y6, nv5nq3h98, n5cqa3wqb, nab5ntm9r, ne7b6y98g, nj9dh2yzk: only the world of its tests changes here.
- `slice/import`: npf3wx2xw: only the world of its tests changes here.
- `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, ne3wdazfm, ne355a6s9: only the world of its tests changes here.
- `slice/steps`: nddaazns5: only the world of its tests changes here.
- `app/plane`: n2ajsad55, npkpqvx27: a copy of two kinds: `slice/export`'s and `slice/restore`'s job; no list of readings changes here.
- `kernel/instance`: n7j9tkp30: an op not built yet, in a package this doesn't change.
- `substrate/organisations`: n210vpge2, nb4vpjd8x: mended as wave 4 moves that code; it isn't changed here.
- `slice/bias`: nw93zrhr5: a line of its `CLAUDE.md` that comes true once `lateStage` moves to calendar; it goes with that move.
- `kernel/store`: nth26ce81: its flaws or rules, which this neither changes nor rests on.
- `kernel/provenance`: nt24c0r7d, nc81j0dzq, nzc2vycb5: its flaws or rules, which this neither changes nor rests on.
- `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx: its flaws or rules, which this neither changes nor rests on.
- `intake/fetch`: n5maxxv4s: its flaws or rules, which this neither changes nor rests on.
- `slice/looks`: njkw330j4: its flaws or rules, which this neither changes nor rests on.
- `intake/sources`: n4hm1vaqs: its flaws or rules, which this neither changes nor rests on.
- `slice/case-document`: nacsc5zn1: its flaws or rules, which this neither changes nor rests on.
- `slice/public-read`: njxj772mg: its flaws or rules, which this neither changes nor rests on.
- `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0: its flaws or rules, which this neither changes nor rests on.
- `slice/network`: nhznt452y: its flaws or rules, which this neither changes nor rests on.
- `slice/export`: n3vnae3ns, ng9whkjat, nmdz5sztv: its flaws or rules, which this neither changes nor rests on.
- `slice/restore`: neqnpx95g, nzk02016z: its flaws or rules, which this neither changes nor rests on.
- `slice/action`: nrc1mh7ag: its flaws or rules, which this neither changes nor rests on.
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h: its flaws or rules, which this neither changes nor rests on.
- Raised since the merge of main, each read:
  - `substrate/money`: n15d40k9z, nh4x3s1bj: new reads and a closed list of codes, with their words and screens in `ui/subjects`: a job over three packages. Only a comment, `dependsOn` and the tests' world change here.
  - `substrate/norms`: nfnfy1061, nr1596svw: kept for wave 4's job on norms; what the package's start fills changes here, not its acts.
  - `substrate/analysis`: n72b7t8zg: kept for wave 5; only the world of its tests changes here.
  - `substrate/time`: nn3xdjanm: a read for calendar's overdue scan, which comes with calendar's code.
  - `substrate/organisations`: n6tqctckp, n3vszsy56 (flaws mended in wave 4), nazrznpts, nej92tr68, ngmkenz6e, nm137bbve, nr47v0j2q, nt0mpfpkd (its split on paper; the entries' words are unchanged): not changed here.
  - `kernel/authority`: n5k65h8yj; `found/calc`: nyx6sqxfa: neither package is changed here.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
