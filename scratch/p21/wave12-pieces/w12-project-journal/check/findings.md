# Second blind check, 00924df02 and 86c16c6dd..146c19e0c

V1 (defect) packages/slice/project-journal/src/words.ts:64-67 (textsTold), src/flags.ts:55-90, src/acts.ts:73-79.
A look at a flag whose cause is a thing (a document), not an act on a question, is told to everybody who may read the project, its words included, though the flag itself was withheld from them. `textsTold` asks only `flagLookSeen`, which answers `seen` for a `not_asked` event ("whether its source may be named is the asker's to judge"), and the look keeps only opaque names, so nothing judges the source. Probe (check/probe, first run): a document limited to MINE is selected in TIPS and expunged; bo's journalFlags is {flags: [], withheld: true}; ann looks with "SECRET Mrs Vole gave it."; bo's journalWords gives those words, by whom and when.
Breaks: journalWords ("What was written on looking at a flag of which they aren't told is left out unsaid"); FlagEventSeen of slice/project-stances; canon aqdamk, s801ga; rule 3 of CLAUDE.md.

V2 (defect) src/flags.ts:67-71 (underFlag), 137-145 (clearSpent).
The flag on a report whose question was purged stands for ever where it has a cause that is no act on a question. `eyes.of(question)` reads `untold` as withheld, from every caller, so nobody is shown the flag and lookAt answers not_flagged_here to all; the daily consumer clears only what is `nobody`'s or settled, and a document's event is `not_asked`. Probe (check/probe, second run): report on a question, resting on a document; document expunged (flag shown), question purged: ann and bo get no flag and `withheld`, ann's look is refused not_flagged_here, and after four days the record's flag still stands. It ages into a finding nobody can answer.
Breaks: ProjectJournalConsumer ("those that nobody can be told of any more ... it clears the flag ... since no member is shown it and none could look"); lookAtJournalFlag; canon 92rbqw, a7tmjt.

V3 (gap) src/words.ts:165-195 (onPurged), 64-67.
The words of a look at what moved in a document stay shown to every reader after that document is purged, and {purged: document} doesn't find them. flagLookPurged finds only looks that settled an act on a question. Same probe as V1, then a purge: bo and ann still read the look's words; askJournalWords {purged} answers held: []. The `why` of a selection of that document alone is withheld and found so.
Breaks: canon arfayn; WordsNamed ("words that are withheld from every member since something they are on was purged"). Same root as V1: a look keeps nothing of what its events were on.

V4 (standard) src/reminders.ts:1-3 and src/tables.ts (KEPT).
Comments made untrue by the change: "the package has no consumer, so what ends one is worked out as it is read" (it has project-journal-flags now), and KEPT "The last place given in a project's order of acts" (it keeps also when the flags were last read, src/consumer.ts). Breaks canon t0er24 (commenting).
