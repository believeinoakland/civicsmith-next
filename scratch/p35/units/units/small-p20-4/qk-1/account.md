qk-1: nhz76abt1 mended in slice/question-keeping. Commit 0a971c8b5 on claude/qk-1 in /home/user/qk-1, one commit over origin/main f98a4f4a3. Not pushed, no pull request.

DONE
- Judged first: the causes of slice/reevaluation do NOT cover every such act. They are read off the legs a finding has; a limited leg cited, grouped or cleared that weakens nothing is no cause above, and a project's conclusion on a frozen version is never told of the live basis. So the notice's recommendation (no cascade) is not built: everybody would lose the event.
- Built: the cascade stays as it is. A new table, act_on (src/tables.ts, src/acts.ts), keeps the legs or subject documents each act was on, with the instant the record gave the cascade. Two new items answer by sight at each reading, so what is released later is told then: movesSeen (events of a flag whose source is a question) and linesSeen (lines of the history). An act is told to whoever sees one of the things it was on; an act on the question itself, to whoever sees the question.
- The like, found and mended here: lines of legs_grouped and subjects_tied named nothing to be judged by; the stamp Seen moved with a leg or subject withheld from the caller (they were refused question_moved for it). The stamp now holds what the call sees, and whether a leg is withheld. slice/citing and slice/inquiry read the question again in their own transaction and write from that, so nothing unseen is overwritten (I read citing/src/state.ts and inquiry/src/state.ts for this, though neither package is changed).
- Looked at and left: an expunging's line is told to all, since it empties reasons and earlier states that all could read; words, state, conclusion, opening, versions and waits are the question's own.
- **The leak a member could meet closes only when the users act.** slice/question-reading on main still answers such events and lines until it asks the two items.

CONTRACT (76 to 79 KB). New: linesSeen, movesSeen. Comments alone: Seen, HeldQuestion (its seen), QuestionChanged, ActSaid, actsHeld, heldFlag, the head, and the prose under the table of acts. No type or signature changed. Users by canon merged --dry-run: citing, inquiry, question-reading; typecheck of dependents not run, as nothing they use changed its type.
Must act (docs/engineering/slices/port/owed/qk-1.md): slice/question-reading, two notices: flagOf, and passing movesSeen on; questionHistory, BasisHeld and QuestionShown.structure (which today gives who grouped last and when, even where the grouping was of withheld legs).
On branches, so reached by no notice, said on the same page: slice/project-stances drops its promise that a flag tells of nothing the caller may not see, and asks movesSeen; slice/reevaluation needs nothing but that an event nobody may see holds no flag back.

NOTICE TAKEN: nhz76abt1 (open until this merges; close it then). No other was open on the package.

TESTS: two cases in test/workers/writing.cases.ts, one for each promise. "pnpm check packages/slice/question-keeping" passed (55 tasks), biome clean. The first run of the check failed: Durable Object storage timeout in the walk case, with the machine's load at 34. My first way of finding the cascade's instant had doubled that case (11 s on main, 22 s); it now reads the feed only from where the last act left it (14 s, under load). The world of the tests lets a document be brought in by a named member.

DECISIONS
- Things kept, not limits: a limit kept would not follow a release. Tradeoff: some rows for each act on legs, and sight worked out at each reading.
- The instant is read from the feed of cascades, not from the package's clock, since only the record gives it and a project's flag carries no more. Tradeoff: one short read of the feed for each act that flags.
- Several acts on one question at one instant are one event, as heldFlag already has it: told to whoever sees one of them.
- An act that says only how the legs belong together is on every live leg.
- A purge's word is written on act_on in the same daily turn, as a third part. Tradeoff: that turn takes one firing more.
- A question that gains its first withheld leg changes the stamp once, since its page then says that something is withheld.
- The table is new, so no migration of an older one.

LIKELY MERGE: claude/w10-docket-signing changes contract.ts, consumer.ts, flag.ts and state.ts at other lines; "git merge-tree" finds no conflict in this package (textually; not built or tested together).

QUESTIONS FOR BOB: none. m3nb22, s801ga and aqdamk settle it.
