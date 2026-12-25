Found on paper by the unit of wave 14's contracts (`docs/engineering/slices/port/owed/w14-action-contracts.md`), 25 December 2026.

What goes wrong: `tellsOfSource` takes `ActId | Id<string>`, where `ActId` is the id of an act of a project's own packages. `slice/determinations`, `slice/action`, `slice/filings`, `slice/plans` and `slice/escalation` are to ask it of the words of their own acts, whose ids are types of their own (`DeterminationActId`, `ActionActId`, `FilingsActId`, `PlanActId`, `EscalationActId`), and the compiler refuses each. So none of them can ask whether a member's words would tell of a source that a published case withholds, unless it casts. `judgeThinking` of `slice/case-signing`, by which an owner judges it, takes the id of any act.

What it breaks: 98qhc1: whatever opens of a hidden project's thinking, what would reveal a withheld source stays withheld.

How sure: the compiler says so of the type; no run was made.

Who mends it, and when: `slice/project-stances`, with its code: `what` as the id of any act, of its own packages or of one above, or of a thing the record holds (`string`), in `OpenedReader` and in its item `tellsOfSource`, before the first of the five has code that asks it. Its paper on `main` (`slice-project-stances.ts`) has the same type.
