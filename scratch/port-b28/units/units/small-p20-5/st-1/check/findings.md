V1 (defect) packages/slice/project-stances/src/flags.ts:112-129 lookAtStanceFlag
 It checks only the last instant shown, then settles every event open to the member NOW. An event that became visible after
 they read (its document opened to the team) at or before that instant is settled though they were never shown it.
 Probe (check/probe.cases.ts, case 1): limited cite replayed, then a reword; bo's stanceFlags shows one move; ann does openToTeam;
 bo's flag now has two moves with the same `last`; lookAtStanceFlag with the first `last` answers cleared, ann's flags are empty, and
 the record's flag is null. lookedAgain doesn't have this, since it goes by the stamp.
 Breaks: contract lookAtStanceFlag ("what they were shown is told no more"; cleared once everything was "looked at so"), CLAUDE.md rule 7, a7tmjt, z5zsfd.
V2 (defect) src/joined.ts:31,47-53 stanceWords (with flags.ts:122)
 A look at a flag of which only acts withheld from bo stood is told to bo: on "flag", by ann, her words, when. Probe case 2: bo's stanceFlags is
 empty and unsaid before and after, yet after ann's look his stanceWords has {on:"flag", by:"ann", at, words}. The act keeps `settled` only,
 so nothing can judge who may be told.
 Breaks: contract FlagEventSeen (told neither that the question moved nor when) and CLAUDE.md "said to nobody else, by no word"; aqdamk; m3nb22.
V3 (gap) src/flags.ts:85,115-118 (flagOnStance.isDoneWith)
 When the last event left becomes `nobody`'s after the last look (its document purged), the flag on a stance not concluded stands
 and nobody can clear it by a look: stanceFlags skips it and lookAtStanceFlag refuses not_flagged_here. Nothing clears it unless the
 project happens to conclude. Probe case 3: after bo's look and w.purge(paper) ann has no flag, her look is refused, flagOn still has the flag,
 and agedFlags gives it after 30 days as a finding that nobody can answer.
 Breaks: contract flagEventsSeen ("nobody", "holds no flag back"; cleared "once every event was settled or is nobody's"), lookAtStanceFlag; 92rbqw.
