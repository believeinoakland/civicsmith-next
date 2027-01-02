flb2-p1 is built and checked by its own tests, and ready for the blind check. Branch claude/sm-b3-p1, pushed at 346e6fa6b; no pull request. It holds claude/sm-b3-k at 38c67db42 and origin/main at 0f19a879f.
Page: /home/user/sm-b3-p1/docs/engineering/slices/port/owed/flb2-p1.md. Design, with the list of places about a person or an organisation: /tmp/claude-0/s/621068003472/scratchpad/p19/small-p1/flb2-p1/design.md.

**Checked after the merges:** `pnpm check` on kernel/passages, judgments, calendar, contracts, ui/subjects and edge/words: 192 tasks, 0 failed. Biome passes on them. 14 packages above them type-check, app/plane among them; their tests are left to `ci`.

## Done in this last part
- Merged K, its side kept in kernel/passages, for lists too. flb2-k.md no longer names judgments, calendar and contracts as owing.
- The three packages take `ReadThen` as { readIn, seenBy, at }. All rows are handed over, hidden ones too. No row's sight rests on anything but documents, so none gives `sees`. In contracts, a requirement is read in its own document and seen with its clause's.
- `about: "party"`: one place, a body's recurrences in calendar (`ExpectedMeetings.removed`). A proceeding, a progression and a contract with its joins aren't such places. ui/subjects has none of its own.
- Calendar's walk of the states also shows that who sees the letter, but not what went from it on a confidence, isn't told on the body.

## Done before, by the task's letters
- (a) contracts: `files: true`; bundle first, then its history, with `until`; its walk shows removed too.
- (b) All three tell by `removedNotes` alone: `ProceedingFacet.removed`; `DefinitionRead.removed`, `ExpectedMeetings.removed`; `TermsVersion.removed`, a withheld `PeriodBound`'s, `clauseAt`'s in answer and refusal, `ContractRead.joinsRemoved`.
- (c) A contract or a progression that a search found by what went is found by what is left, by whoever may see the letter. The search tells nothing.
- (d) ui/subjects says the one sentence on Proceeding, in its list and at a flow's basis on the Timeline. The ops' answers carry the note, and the texts for the assistant tell it to say so. No screen draws a contract yet.

## Contract changes, and who must act (the dry run raises these two notices for this unit)
- contracts `clauseAt`, `TermsVersion`, `PeriodBound`, `ContractRead`: one field more each. Must act: substrate/obligations, hand the note on.
- calendar `ExpectedMeetings`: one field more. Must act: slice/watches, ask in the member's own sight and say it beside the coming meetings.
- calendar `DefinitionRead` is new (`readProgression`, `declareProgression`); judgments `ProceedingFacet`: one field more. Must act: none.
- kernel/passages: nothing of this unit's any more; it is K's.

## Notices
Met: `nyqcncy6a`; `ndy655zg6` in contracts; the three packages' part of `nyvvgkc2t`, but for an event's day in calendar. `nedtcxjvg` is a unit of its own.

## Decided (technical), with the tradeoff
- New: in the whole team's sight calendar tells nothing of a recurrence that went. `removedNotes` answers for the caller, and the scheduler sees every project, so a confidence could reach every member. Tradeoff: who shows a member those meetings asks for the note in that member's own sight.
- A facet's caption and a definition's basis are noted on their own version. Tradeoff: the next version says nothing of it.
- calendar: where the caller is told that a basis went, stating one anew is written though nothing else changed (a reading of `eqp3bt`). Tradeoff: one version more.
- contracts keeps no mark: the passage's document and the row's instant stay. Tradeoff: a list says for good that something went.
- contracts: whoever may not see every document a contract rests on still doesn't find it in a search. Tradeoff: they can't tell why.
- judgments: no facet can be read before `judgmentsFollowExpunged` is called; app/plane calls it at its start.

## Open, for whoever lands it
- substrate/time (the next unit): an event's day read in the old file, and what was raised by it, stays shown until time hides it. The page says exactly what calendar needs. This must be in before anything calls `removePassage`.
- substrate/organisations: that a contract's party went. contracts knows only a yes or no of it, so `readContract` may say `none_recorded` with nothing told. On the page.
- For the checker: the task says nothing changes for who may not see the letter, but a proceeding's number and description, which they were shown, read empty. They came from the letter.
- kernel/dimension's walk has no room for a note: a join that went is told where either contract is read, and nowhere if neither has a record.

No question for Bob: what is told was decided by the session with Arch #16 (item 931).
