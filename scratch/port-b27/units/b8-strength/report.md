# b8-strength: report

Commit on claude/sm-b8-strength, draft pull request 1079 with pr.md as its description. Closes n676jnt0t once merged (not closed by me). Raised: nnnbq0p3c on `Paired` of slice/import-lens.

What was built: see pr.md and docs/engineering/slices/port/owed/b8-strength.md.

Like faults looked for:
- slice/question-reading: strengthOf, whatIf, basisRead, legRead have the note already. QuestionListed says it gives no strength; a conclusion gives none.
- slice/project-stances: stanceOf had the same omission and is mended by the same field. importReader.reading (for slice/import) takes the strength alone and hands on no note, because OwnReading of slice/import-lens has no place for it: raised as nnnbq0p3c.
- slice/projects: NeedProgress.removed of an evidence need was read from the team's strength, not the project's reading; mended.
- ui/question: a project's own reading was shown with the team's notes alone; mended.
- ui/projects: only "Questions" shows a ProjectReading; a rerun (project-rerun.ts) shows `Paired.own`, which waits for that notice. ui/case reads `stances`, which has no reading.

Checks:
- pnpm check of edge/words, ui/projects, ui/question, slice/question-reading, slice/project-stances, slice/projects: 199 tasks, 2 failed. Five cases in slice/question-reading (conditions, legs, reads) and slice/projects (begun, life) ended with "Durable Object storage operation exceeded timeout", at a machine load of about 11. Those five files were run again one at a time, the code unchanged: all pass (10, 11, 11, 4, 8). The whole check was not run again.
- canon package-keys --check: in step. canon merged --dry-run: would raise no contract notice.
- contract.ts of slice/project-stances: 98,461 bytes.
- git merge-tree with origin/main (after 1071): clean.
