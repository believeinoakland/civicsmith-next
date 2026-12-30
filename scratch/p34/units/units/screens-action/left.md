# Part 1 of the action screens is done (30 December 2026): read this, then plan-34.md
Branch claude/ui-action, pushed; no pull request. The older left.md and account.md in ui-action/ still hold for how the package is made; what they say of claims, grounds and "unestablished" is over.
- main was merged in as of e1c1c2d43 (pull request 1282). Every package but ui/action is main's, but for the unit's small parts in ui/projects, ui/home, ui/interface, app/plane src/screens.ts, edge/words, docs. ui/find has none.
- The words of these screens stand in packages/edge/words/src/words/action-screens.ts: one list with the rest was longer than the compiler writes down (TS7056). Add there.
- New file: src/stating.ts, the one place that draws Civicsmith's statement. Its users: start-rests.ts (`carries`, `whatItCarries`), action-says.ts, send.ts. Counsel has its own by `states` of a packet.
- A determination in a list tells no outcome any more (`listedSaid`): the statement is shown once it is chosen.
- Compiles: ui/action, ui/projects, ui/home, ui/interface, edge/words, app/plane, tests included.
- Run by `pnpm -w once`: action, action-page, send, counsel, all passing. action and action-page passed before the last change (counsel*.ts, titles of citations). request.test.ts and hold.test.ts were NOT run on this code; nor any test of ui/projects, ui/home, edge/words (say.test.ts: new words), app/plane.
- Nothing was drawn in a browser. Nobody but the writer has read this part.
- Raised: a flaw on `beforeStarting` of slice/action-dates (notice-before-starting.md): it doesn't tell which statement can't go, nor why.
Next: part 2 of plan-34.md.
