ACCOUNT wizard-scripts, both parts (branch claude/wizard-scripts at 97d35ec84, pushed; no pull request opened)

DONE
- `slice/wizard-scripts` (/home/user/wizard-scripts/packages/slice/wizard-scripts), new, canon a9j964. Contract 44 KB, every item bound: keeping, revising, copying, using, retiring, reading; share / take in / approve; finishing and counts; asking, proposing, open proposals, taking up, setting aside; removing for good, with the feed of removals under a hold; the item for a broken wizard; readings and rebuild.
- `app/plane`: its start (compose.ts), declaration, readings, rebuild (own.ts), feed (holds.ts), and the new src/screens.ts. `edge/words`: 14 acts, refusals, codes, the item. Neither contract changed.
- Fold chka6n86h (docs/canon-index/population/rulings/fold-431-wizard-scripts.json): adds a9j964 under hdn4pz, implements 9c19n5, source §6 item 431; takes that link from 2e0tnh. Key list written.
- Page: docs/engineering/slices/port/owed/wizard-scripts.md. "Must act": none (`canon merged --dry-run`: no contract notice).
- Tests: 16 cases in workerd (9 of part 1, 7 of part 2; the case on what a script lets be done gained two rows). `pnpm check` of the three packages: 190 tasks passed, 0 failed. Biome clean.
- origin/main merged in up to pull requests 980 and 981; 951 has landed since: merge main once more before ci.
- Not read by anybody but its writers.

CHANGES TO PART 1'S CONTRACT (unmerged, no user but app/plane)
1. `askForScript` refuses with `script_not_approved`, else another team's text came in by way of a proposal without approval; and passes on `RouteAbsent | ForeignCode` as other packages do, so `request_refused` is gone.
2. `expungeScriptWords` answers `stillHeld` as versions and proposals (`TextHeld`), at any distance by copy or proposal: a proposal still holding the words went unnamed.
3. A proposal from a run over a project is seen, taken up, set aside or removed only by whoever sees that project.
4. `scriptWordsExpungedUnderHold` has the form of the other packages' feeds (`null` for the start, `expunged`).

NOTICES: none on the new package or on edge/words. Open on app/plane, and left: ns4q2n2nb (waits for slice/assistant), n3127b7gv (says itself that it waits), nzjcd9bs3 (nh6ewp, cited by a test of offices, outside this unit; not judged).

DECISIONS, each with its tradeoff
1. A revision, or what a member writes in place of a proposal, never adds a screen or act that wasn't recorded or proposed: else it is the editor by hand. A new step means recording again.
2. No version is written with a fault but missing words. A copy of a script whose side trip is gone waits for a revision.
3. "Tells a member what to conclude" (3f44sq) is judged by structure: a draft beside an act above `reversible`, or beside none. Some acts are `reasoned` only for want of a rung (bw2r6f), and take no draft either.
4. Broken is worked out at each reading and kept nowhere. No instant since when.
5. A side trip that is gone breaks nothing (`tripsGone`). The guide has to pass over it.
6. Retiring is taken back by using a version. A wordless draft retired is gone on with by a copy.
7. A list's position is the last script's id, unsealed: no script is hidden.
8. `shareScript` is beyond the task's list: without it no file exists to take in. One more act; the reason stays with the team.
9. A copy of Civicsmith's script keeps the digest of the text the interface sent. A member could send another; it would only read as changed.
10. The screens' ids are a list in app/plane, held to the titles in edge/words by the compiler, both ways: importing the words would bring over a megabyte into the program. Each new screen adds a line there, and the type check says so. `cases` (a title, no screen) and `published-edition` (a screen with another's title) are named there.
11. Finishing is counted as often as it is sent, since nothing may say who finished. One member could count twice.
12. A file taken in twice is told by comparing the texts of those awaiting, with no digest kept (925). It costs a comparison for each.
13. Setting a proposal aside is `reasoned`, as slice/guides has it (bw2r6f), though the reason may be left out.
14. A file is read by its form and not byte for byte, so one re-indented by an editor still opens; nothing proves who wrote it (bdshj6), and the screen shows it as another team's.

OWED BY OTHERS (on the page): the ids of Civicsmith's own scripts, for `library` in app/plane, which answers none today (ui/wizards); the assistant's run for `wizard_script` (slice/run-kinds, slice/assistant).
FOR THE CANON (not folded): 1zf3sf's acts "Submit for approval; Approve" to read "Put in use; Approve one from another team", by ka5293 and qb6wyp.
POSSIBLE QUESTIONS: none for Bob. Technical, 3f44sq: is point 3 enough? Recommended: yes, and no check of words.
