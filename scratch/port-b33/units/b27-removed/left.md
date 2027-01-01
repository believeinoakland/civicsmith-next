# b27-removed: built, nothing left open

On claude/sm-b27-removed, on the landing 12f2b20162, in five commits. n5q042jw6 stays open for its other parts.

**To run, once, after the reader:** `pnpm check packages/intake/withholding packages/ui/document packages/ui/question`, and `packages/edge/words`, since `intake/withholding` has a new op and a new type. By my reading that type writes no code of its own, so nothing was listed there. Run by me: the types of the first three, and the three new files (removal-told, went-for-good twice), each once.

**For the reader:** 
- ui/question src/seen.ts, `takenBack`: its made-up legs got `conditions: []`, without which `wantedFor` would have thrown on a question with something taken back.
- The one choice beyond what was agreed: by whom and the ground are read from `wholeExpunging`, not from `REMOVED`. Why is in pr.md.
- app/plane needed no line: it names none of this package's ops one by one. Its types weren't run.
- pnpm-lock.yaml: one link, `ui/question` to `intake/withholding`.
