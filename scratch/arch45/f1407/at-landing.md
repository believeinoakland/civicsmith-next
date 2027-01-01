Items 1406 and 1407, by Arch #45 (held against claude/sm-b30-ai f41a843be7). They land with 1398 as one pull request.
- Right BEFORE its ci: fold fold-1407.json (b7szx9 is retitled and found/ai-jobs implements it), then Port B #31 runs package-keys on packages/found/ai-jobs and commits. The rest after the merge, one at a time: 1398's three, fold-1406.
- Then the rulings, index, summary, close, open.
- Decided: namingDocuments isn't given to plain questions before the trial; in the new way the program says itself what it searched. n0tbg9zbq, n0rhy0qt4 stay open (open.md).
- The trial: claude/arch45-answering d8dd99fdd5, tools/answering-trial/send.ts (command: set MOST_CALLS to 200 in the working copy, then `node --no-warnings tools/answering-trial/send.ts <set.json> <folder> --ask`). 69 calls at least, 76 to 83 likely, 582 at most. Move it to the landed head first. Mends a to e are in. Not covered: the worker and provider adapters of fleet/agent, accounts, scans, run minutes, the words under the answer.
- Reading the results: a13, a16, a33, a50 take "some" alone; report a miss there apart. a10, a16, a17, a19, a33, a64 have a "No ..." line behind a needed one: compare first with last.
- Told to Port B #31 (17:3x UTC): count days with "some" too; trace the filler line shown behind a right one.
