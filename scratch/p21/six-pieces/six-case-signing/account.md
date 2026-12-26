WAITS: for the code of slice/case-preparation (claude/w13-case-preparation is a contract alone), and for claude/w10-docket-family and claude/w13-case-checks joined to app/plane. Until then app/plane can't start this package and the tests of edge/words can't load it. The cases that need it: all 12 of signing.cases.ts and all of beside.cases.ts but the table of files; they pass over a stand-in for slice/case-preparation and slice/projects. What is left, step by step, with the lines for app/plane: left.md.

Branch claude/six-case-signing, pushed; worktree /home/user/six-case-signing. No pull request. Lands after claude/w13-case-preparation (WAITS TO LAND).

DONE
- Part 1: the tables of every part, the act (whatToSign, signCase, goOnPublishing), files, the one road to publishEdition, case-publishing, what follows publishing, the rebuild, registerOpenRequests.
- Part 2: signings, askToSign, judgeThinking, thinkingJudged, CASE_SIGNING_ITEMS with their producer, the consumer held-references, and registerOpened of slice/project-stances, filled by the start. Nothing in contract.ts is `declare` any more.
- edge/words: acts, items, refusals, facts, codes; they add no type error, and say.test.ts passes. bound.test.ts was not run to its end: it loads the contract. types.test.ts was not run again after the words were added.
- slice/restore: its test names no table of this family, so nothing was changed.
- tools/world-stances: `leaveOpened`, for the world of the package that fills registerOpened itself.
- Merged in: main at 853, w13-case-checks at 746e7b9d4, w12-projects at 44480b67e (unchecked). Not the docket family: it conflicts with w13-case-checks and still gets mends.
- `pnpm check packages/slice/case-signing`: its own suite passes. The command ends FAILED by two type-checks beneath it, slice/docket-signing and slice/import-keeping (`deletedBy` of EditionStanding), which come of the docket not being whole here.

CONTRACT CHANGES (users: none, "Must act" none)
- CASE_SIGNING_PACKAGE: why a signing was stopped travels for administrators only.
- askToSign: an asking whose draft is set aside is told to nobody, and stands again when the draft is taken up. The paper had it ended for good; slice/case-drafts says only whether a draft is set aside now, so one set aside and taken up between two looks could not be known. To be read by the coordinator. The other way: DraftHeld says when a draft was last set aside.

NOTICES taken, to close with the pull request
nczn60sdx nfkf51p9g n83t174zr ndjefycm8 nnkqn7m54 n9wn4akjs ntnnz63wk n3ktxn40b

DECISIONS, technical, each with its tradeoff (docs/engineering/slices/port/owed/six-case-signing.md, "Decided")
- 10 minutes of carrying a call, a claim of 15: a slow store costs one more call with the password.
- A refusal after a wait gives way to another press's signing: none known.
- The last day of an unnamed source by hour_told's days: a later hop may put the day later than needed.
- A lost file is carried by the next call: one more password, hardly ever.
- An id in the record's form is a record, an entity's excepted (new dependency substrate/entities, for ENTITY_ID), since the record tells no package its kinds: another id of that form that the record doesn't hold could never be cleared, and stays back. None is named today.
- A thing is judged at its bundle's version: a question only cited to is judged again.
- A held reference links to the edition in which the other question first came out: a reader may meet an edition that has later ones, which it says.
- What is judged is an id of at most 200 characters without a space, and each once a call: none known.

FOR THE BLIND CHECK
- "tells_of_none" adds up over cases only while the words are the same version.
- A thing hidden from the caller has the same stamp as one that isn't there, so a thing that became hidden after it was read answers thinking_moved, and then not_judged.
- held-references checks everything a project holds after each edition published; a firing makes at most 100 links and reads at most 200 moves a project.

QUESTIONS FOR BOB: none.
