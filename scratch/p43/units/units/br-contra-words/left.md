# Left of br-contra-words
Head b0ff990c68 on claude/br-contra-words, pushed; it stands on origin/main at a9aa739852 (nothing newer at 30 December's push). **No test was run, `once` neither.** No pull request. Whole typecheck, biome, package-keys and stale citations (local) of the three packages passed. No dependency added; the lockfile is as it was. Read once by somebody new (findings.md); the two commits of that reading, on top of 0278131531, are read by nobody but their writer.

## Runs, lowest first (the new file of each first, by `pnpm -w once`)
1. slice/contradiction: test/free-words.test.ts, then the check (its part `leaving` too)
2. slice/contradiction-acts: test/free-words.test.ts, then the check
3. slice/docket-inbox: test/free-words.test.ts, then the check (workers/expunging.cases.ts has three new lines; it runs with docket-inbox.test.ts)
4. By ci: app/plane (compose.ts one line, tools.ts); slice/docket, slice/docket-signing, slice/reevaluation (tools/world-docket has who may see what runs had read, and what removes words); slice/plans, slice/plan-replies, slice/run-web, slice/assistant (tools/world-contradiction gives `work`); all else that stands on slice/contradiction

## Landing
- With claude/br-case-words (its page of a docket is the one for slice/docket-inbox): land that first or together. `git merge-tree` finds one conflict, docs/engineering/slices/port/owed/b16-why.md, two bullets beside each other: keep both changes. In owed/br-case-words.md "Owes: slice/docket-inbox" is then done, and `br-case-words` in owed/br-contra-words.md may become a link.
- slice/contradiction's contract stands at 99,970 bytes: whoever adds to it next splits it or shortens first. contradiction-acts 68,716, docket-inbox 47,515.

## To be read with care
- slice/contradiction src/free-words.ts holds all of it. `ContradictionStart` has `work` now, bound with no kind.
- Its forgetter is its own and not `forgetsWords` of kernel/passages: the package keeps the hold's answer in a table of its own (`keepHold`), so one feed tells all and app/plane src/holds.ts needs nothing. The same in slice/docket-inbox (`EXPUNGED`).
- The history of a conflict: an expunging of the machine's words of why, or of why a recommendation was set aside, is left out for whoever wasn't told these (`ofRaised`, `ofAside` in `actsTold`). A new `said.ofRaised`; acts from before have none and are told as they were.
- A recommendation whose words a member expunged goes whole, as before, and the act is told only to who was told the words and to who did it; one that the forgetter emptied stays with its respects.
- No `uptakeKept` in slice/contradiction: a member takes a respect in words of their own, never the machine's sentence, so nothing of these becomes theirs.
- slice/docket-inbox: `from.name` of somebody whom the case doesn't name is `whole` (nothing holds it to the record; item 1261, reading 10). That of the subject or a holder is held by slice/docket, so there only why is hidden. The one constant given to app/plane can't tell the two apart, so in the counts of a run a suggestion from the subject too is counted only to whoever may see all.
- `WENT` is told by the name and no more by why, since an AI may give no reason. The rows of `EXPUNGED` for what goes in part have " but some <n>" after the id, in place of " but the reason"; the feed cuts either.
- A new column `theirs` in `suggestion_decided` and `suggestion_taken` (second migration).
- A position to read on from that names a suggestion which the caller may not see, by its document too, is refused as an unknown one is; before, it told that something stands there.
- turbo.json of the first two packages: `free-words` is left out of the parts that are kept by themselves.
## Known, and left as it is
- Among a machine's reasons for several respects of one recommendation kernel/work judges the place as a whole.
