slice/case-signing: written whole, started in app/plane, and tried over the real packages beneath it. Branch claude/six-case-signing, pushed; worktree /home/user/six-case-signing. No pull request opened. It lands after claude/w13-case-preparation and claude/w12-projects, both merged in here (e2f289213, a84d03b13), with origin/main at PR 885.

DONE
- Part 1: the tables of every part, the act (whatToSign, signCase, goOnPublishing), files, the one road to publishEdition, case-publishing, what follows publishing, the rebuild, registerOpenRequests.
- Part 2: signings, askToSign, judgeThinking, thinkingJudged, the items and their producer, the consumer held-references, registerOpened of slice/project-stances (filled by the start).
- app/plane: startCaseSigning with stances, projects, preparing, publication, reading; its package, readings and rebuild in src/own.ts. publishEdition is called by nothing else.
- edge/words: its acts, items, refusals, facts and codes. Where slice/case-preparation has the same refusal, its words stand and this package's own differ only where the advice does (case_not_ready, case_too_large, not_held, signature_refused).
- The stand-ins are gone. The tests run over slice/case-evidence, case-checks, case-preparation and projects, started by their own starts in test/workers/world.ts; each case is prepared, signed and published by a member's acts. Two slots of case-checks are filled by hand there, and the stake is the test's. Three files: signing (7 cases), publishing (5), beside (8). No code of the package had to change for it.
- slice/restore's test: names no table of this family, nothing to change. tools/world-stances: leaveOpened.

CONTRACT CHANGES, against the paper (users: none; "Must act": none)
- CASE_SIGNING_PACKAGE: why a signing was stopped travels for administrators only.
- askToSign: an asking whose draft is set aside is told to nobody and stands again when the draft is taken up (accepted by the coordinator).
- PUBLISHING_TRIED_HOURS: "being destroyed with a document deleted from what is published" (n3ktxn40b).

NOTICES to close with the pull request
nczn60sdx nfkf51p9g n83t174zr ndjefycm8 nnkqn7m54 n9wn4akjs ntnnz63wk n3ktxn40b

LEFT FOR OTHERS
- registerOpenRequests: slice/action-dates has no code on main, so the slot is empty in app/plane; whichever lands second fills it (the line is on the unit's page). Until then ToSign.requests is null, "can't be read".
- No case can be prepared in the program until slice/success-records fills registerDeterminations of slice/case-checks (case-preparation's page), so none can be signed either.

DECISIONS, technical, each with its tradeoff (docs/engineering/slices/port/owed/six-case-signing.md, "Decided")
- 10 minutes of carrying a call, a claim of 15: a slow store costs one more call with the password.
- A refusal after a wait gives way to another press's signing: none known.
- The last day of an unnamed source by hour_told's days: a later hop may put the day later than needed.
- A lost file is carried by the next call: one more password, hardly ever.
- An id in the record's form is a record, an entity's excepted: another id of that form that the record doesn't hold stays back.
- A thing is judged at its bundle's version: a question only cited to is judged again.
- A held reference links to the edition in which the other question first came out.
- What is judged is an id of at most 200 characters without a space, and each once a call.
- New: a divided question is closed for good and can be in no case after (slice/citing), so what is held of the question a finding was divided from is, as things stand, never linked; the findings beside it are, and the tests show those. A row more is looked at after each edition.
- New: a call cut off between the edition and the note of it is found by its signer's next goOnPublishing at once and by case-publishing within the hour.

FOR THE BLIND CHECK
- Two things the stand-ins could bring about and the real packages can't here are tried no more: a link to the divided question itself (above), and `preparedWithheld` answering `withheld: null`, which refuses as `not_held`.
- In the tests' world slice/projects is given nothing for the journal, understanding and aspirations, which it doesn't ask there.
- "tells_of_none" adds up over cases only while the words are the same version.
- A thing hidden from the caller has the same stamp as one that isn't there.
- heldStateOf tells a void once a look has written it: the consumer of slice/case-preparation runs in the phase before case-publishing, so a cause no act wrote is found at the hourly firing.
- Merge: packages/app/plane/src/{compose,own}.ts take both branches' lines; packages/edge/words/src/words/refusals.ts keeps case-preparation's words for shared codes.

CHECKS
- `pnpm check` passed: slice/case-signing (after the last change), edge/words, app/plane. Biome ended by itself on every changed file. The case-signing suite took 7 minutes on the loaded machine, so it runs in three parts: test, test:beside, test:publishing (turbo.json).
- slice/projects: one line of its tests' world, which lacked `worked.preparations` of slice/network once the two branches were joined; its type check passes, its own tests were not run again (`ci` does).
- slice/restore's test was not run: nothing it rests on names this package. origin/main has moved since (to 896, which has slice/case-checks): merge it once before the first `ci`.

QUESTIONS FOR BOB: none.
