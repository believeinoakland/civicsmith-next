# Part 2a of item 1229: where it stands (29 December 2026)

Branch claude/sm-b14-signing, pushed (its newest commit mends A and B of read.md and gives `others` for finding C), with origin/claude/sm-b14-aside (30cfa6252) and origin/main in. All code, words, pages; types pass by folder (citing, assistant, question-reading, question-keeping, ui/ai, ui/question, edge/words, app/plane, world-questions, inquiry). biome, package-keys and `canon merged --dry-run` are clean.

**NO TEST HAS RUN.** Part 1's own tests weren't run when this was finished, so by my prompt I stopped before running.

## Left, in this order
1. Once part 1 has passed: merge its newest pushed branch and origin/main, `pnpm install --frozen-lockfile`, types of the folders above.
2. Once each: `pnpm check packages/slice/citing packages/slice/assistant`, then `packages/ui/ai packages/ui/question`, then `packages/edge/words packages/app/plane`. question-keeping and question-reading changed in comments alone: ci runs them.
3. Look at first if a case fails: assistant's alone.cases.ts expects `read: [document]` of a find (what its AI had read may hold another id), and puts a rest under answer 1 of the exploring run.
4. "Tested" in pr.md; then a blind reader.

## Needed of part 1
Nothing more than what is pushed: `ProposalsAsked`, `parseProposalsAsked`, `SetAside` and `OpenProposal` of kernel/work. The contract of slice/assistant is at 99,994 bytes: nothing more goes in without a cut. Both of us edit docs/engineering/slices/port/owed/set-aside.md ("Must act": my lines stand after theirs) and set-aside-beside.diff (only slice/operations is left in it here).

## For Port
- kernel/ops makes no context of a project's own sight. app/plane narrows one for the assistant (src/assisting.ts); slice/case-checks needs the like handed to it. An owner's own context must not be given in its place: a suggestion made for a hidden project of theirs would come with it.
- `undecidedAgainst` for an owner who isn't in the call: by `awayCredentials` of kernel/credentials.

## Part 3 (screens)
The place of its own and the taking up on ui/question; the reason beside a find set aside in ui/ai (`Find.setAside.reason` is told).
