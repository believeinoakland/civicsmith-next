# six-filings: left for the lander (after part 5 of 5, 26 December 2026)
Worktree /home/user/six-filings, branch claude/six-filings, pushed. Every item of the contract is bound; every stand-in for an
unwritten package is gone, and the cases run over the real slice/action, slice/action-dates and slice/litigation-holds
(test/workers/family.ts starts the four packages of actions over tools/world-actions).
Merged in: origin/main at 848 with claude/w10-docket-family; claude/w14-action-dates 41a9f7828 (with w14-action 087cb55e3,
w14-litigation-holds 5b7ea5d33, w14-action-keeping 2779d651d); claude/w12-project-journal 5842abd9d.
## WAITS: app/plane's start
startFilings takes LitigationHolds and ActionDates, and neither is started in packages/app/plane/src/compose.ts yet: they wait for
claude/w13-case-preparation (left.md of w14-litigation-holds, 1, and of w14-action-dates). Ready and type-checked, called by
nothing: packages/app/plane/src/filings.ts (`filingsReaders`), and the feed in src/holds.ts (`holdFeeds` asks for `filings`).
Once both are started there, after startActionDates and before anything reads a hold:
- startFilings({...holds(FILINGS_PACKAGE), ...common, record: recordOf(FILINGS_PACKAGE, FILINGS_TYPES), work: workOf(FILINGS_PACKAGE,
  [FILINGS_WORK]), items: itemsOf(FILINGS_PACKAGE, FILINGS_ITEMS), actions, dates, holds: litigation, determinations: determining,
  stances, inquiries, reading, publication, importing, publicRead, capturing, texts, contents, norms, time, entities, organisations,
  profiles: jurisdiction}); see that `common` gives contribute, demandKinds, jurisdiction, whole, clock, randomness, and give
  ownMatter, stake and cover by authority's readers (`ownMatterReader`, the StakeReader) and slice/review-copies' CoverReader;
- `for (const register of filingsReaders(filings, { authority, holds: litigation, journal })) kept(register())`, authority being the root's hold;
- `[FILINGS_PACKAGE.name]: textsResting(filings)` in `resting`; `...FILINGS_TEAM_TEXTS` in the loop of `registerTeamText`; `filings` to `holdFeeds`;
- own.ts: PACKAGES, READINGS, RESTING, and `filingsRebuild(made.filings)` in `rebuildsOf` after the dates of actions; `filings` in `started`.
public-read has to be started before it. `registerWordsCopied` and `registerPublisherWordsCopied` it fills itself.
Until then test/program.test.ts of app/plane is red on one case, "every package that has code of its own is started here ...",
which names litigation-holds, action-dates and filings. The other 24 pass.
## State of the checks
`pnpm check packages/slice/filings`: all of slice/filings passed (85 s); the COMMAND ENDS RED on one task beneath,
slice/reevaluation#typecheck: its test world starts the docket the old way. Mended on claude/w11-reevaluation (now 124f06604).
So 15 tasks above that were not reached. edge/words: its 42 tests pass, run by themselves. Biome and typecheck clean on the three.
## For the landing
- origin/main moved on (859: slice/project-stances). It and claude/w11-reevaluation conflict with this branch in app/plane's
  compose.ts and own.ts: keep both sides. In tools/world-stances/src/reevaluating.ts keep `importingOf`, `beneathArrivalsOf`,
  `docketOf`, `stepsOf` and the docket's start with `renditions` and `jurisdiction`.
- claude/w14-action has moved since (its contract: ActionStart, ReasonedChange, ACTION_MAX): merge the finished branches, then see
  test/workers/family.ts, which gives startActions what it takes.
- Lands after claude/w14-action-dates and claude/w12-project-journal.
- Notices to close with its number: nhhkz177h, ny5y1n583 (slice/filings' part), n04wdshqh, nb42zqkk4, nd769mwqm, n4n4mt5xs,
  n0eydwcsg, ntgfk1rjj, nycr84pmv, npkrne1nr, nn26qb5gn, nt6ptzn01. Flaw raised by part 2: nw709wcjr (found/jurisdictions).
- Must act: none on slice/filings' contract. `canon merged --dry-run` names only notices that come from the branches merged in.
- `canon package-keys --check`: the three changed packages agree.
## Said plainly, for the checker
- test/workers/family.ts was made from test/workers/world.ts of slice/action-dates, which its writer read. Part 1's reading of
  slice/action-keeping, part 2's and 3's of found/jurisdictions and part 4's of slice/import-arrivals stand as told on the page and in account.md.
- Part 5 read four lines of kernel/work's src (the form of a draft's id) and grepped the actions' src for the ids of item kinds.
- One path that a stand-in once showed has no case now: a date of an action that goes by an event the caller may not see
  (`dates()` of src/blanks.ts, `answerBy` of src/lines.ts), since no helper of a world makes such an event.
## Questions for Bob
None.
