# w9-registers-family: both writers done (points a to f), pushed on claude/w9-registers-family; no pull request opened
Next: the blind check of `ui/find` and its words, then the landing. The description's parts are description.md of w9-register-list, w9-registers, w9-register-imports and w9-registers-joined; what this unit adds is below. origin/main is in as of 845, and nothing newer was on it at the end.

## Done, in packages/ui/find and packages/edge/words (screens.ts alone)
- (a), (b), part 1 (1b6668c52): the ops' present names, the vocabularies that moved, `lastRead` null, `since`, a kept file beside its register's name, an address told no more, `unsearched`; correcting from `Register.stated`; each file's period, date and reason before a register comes in (`registers-files.ts`). No act removed a whole import, so none went.
- (c) `registers-kept.ts`: "Show its files" on a register held. A sheet for each part and period, the latest first, those out of order on a sheet of their own; the mark that nobody confirmed one, standing in the source's words, the reason or that none was given, and `settle_file` on the file. A file told only to who sees a hidden project's reading says so.
- (c) `registers-versions.ts`: a row's versions by their files, each with its date and file, those out of order apart; the rows of the same entry under them, said never to be added together. A row found says its period and its file's day. `registers-cells.ts` took a row's cells out of `registers-rows.ts`.
- (d) `registers-between.ts`: two files chosen in that list, side by side; which rows (four choices), what each says otherwise, `cite_difference`, then one press that cites both versions in a question. Where it can't be cited yet, that and the way to make it so stand in place of the act.
- (e) `test/find.test.ts`: the row's test in step, one test for (b), one for (c), one for (d).
- (f) `docs/engineering/slices/port/owed/w9-registers-family.md`; the five pages of the pieces, the ground and the joining are gone; `w9-registers-contracts.md` and `fg-registers-papers.md` point to it under "Owed by others". `ui-drawings.md` and `ui/find/CLAUDE.md` (table, rules 11 and 12) are in step.

## Runs, all passed
- `pnpm check packages/ui/find packages/edge/words` once whole; ui/find once more after a small change of layout; both once more after two words were corrected. Biome clean on both.
- `canon package-keys --check` on the seven packages: right. `canon merged --dry-run`: no contract notice.
- app/plane wasn't run: this unit changed no file of it.
- The screen was drawn in a browser from made-up readings, at 1280 and 390 pixels, and looked at: nothing overflows. The script and the pictures are in draw/ beside this file (start it with ME set to a member, as in `own_facts`). Its "reading 'team'" errors are the script's: its made-up team page lacks what the frame reads of the team's name.

## Not checked
- Nobody but its author has read e5603ba46 (nz270fskv, joined branch), nor any commit of this unit.
- CourtListener's answers with a key; the screens against a running program; no walk.

## Contract changes: none in this unit. Those of the pieces: their descriptions. Must act: none (the page has the three lines).

## Notices the landing closes, each read by a writer of this family
- ui/find: `n8069cb71`, `ny06faz37`, met by (b) to (d).
- slice/registers, the 19 open: `n5xgxk5p4` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y` `ndq3mkvfv` `ne3tezdp4` `n4df3fj3s` `nkd028mj3` `ns51gq5c6` `ncfd20abg` `n29z840w1` `nyc4xngpb` `n3jgfs3k5` `nnpdkxr3q` `nae866m3v` `nnkp9131b`.
- slice/register-imports, the 8 open: `n40j35hz8` `n9ka54wtx` `nwahwd564` `ndxc5gnx7` `nsf1swrdj` `ngfk4knp9` `np8nd3zgk` `npy8e4dhw`.
- Not of this family: `nxvmjcb0z` (slice/case-checks).

## Technical decisions, each with its tradeoff
- What a member says otherwise of a file is worked out anew before it is begun. Tradeoff: one press more.
- Each part's period is confirmed by a choice of its own, nothing chosen beforehand; and a reason given later doesn't confirm a period nobody had confirmed. Tradeoff: more presses.
- One reason serves all lesser files of an import, as `importRegister` takes one. Tradeoff: two reasons need `settle_file`.
- Two files are chosen one after the other in the list, and the earlier stands first where both are on one page of it. Tradeoff: else they stand as chosen, and "Turn them round" is there.
- A difference is made something to cite by one act and cited in a question by a second, as a row is. Tradeoff: two presses; `cite_leg` is sent once for each version, so one may be refused and the other stand, which the button then names.
- The files, two files and versions are asked for only once opened. Tradeoff: a file without a reason is seen only there.
- A row shows at most 20 rows of the same entry, and says that there are more.
- What no screen asks yet (an import's earlier readings, last day, taking over, removing a row or words, a member's word on standing, citing an older version) is on the page under "Owes".

## Left to the landing
- The pull request, with the description from the five parts; `canon notices-done` for the notices above; no rows moved.
- For the records worker: the CourtListener row of OWED.md goes under slice/register-imports.
- For the discussion session: the fold that takes `0vxfpt` away; `1a76ee` says that a part of a register can't be given a reason yet, which is no longer so.

## Questions for Bob: none.
