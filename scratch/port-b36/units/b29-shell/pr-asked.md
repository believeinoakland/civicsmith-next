## A raised question says at whose request (notice n6twwn2r3, reports 6 to 9)

**What people see.**
- On the question's page: "Raised by Civicsmith, while it worked for ann, January 1, 2027 at 12:44 AM", where it was "Raised by Civicsmith January 1, 2027 at 12:44 AM".
- It doesn't say "at ann's request": a run that explores on a member's own account is that member's, and nobody asked for it.
- In the queue, under how it was found: "The assistant raised it while it worked for ann. No member has taken it up yet.", where it was "Undetermined, because how it was worked out is not told here".
- Once a member takes the question up or words it otherwise, its owners publish it, or its words are removed for good: as before, for everybody.

**The ruling, which narrows item 1274.** *At whose request the assistant raised a question is told only while the question stands in the AI's own words and nobody has taken it up, and only to a member who may see the run. After that it is told to nobody, neither to that member nor to who may see the run. The run itself stays told to nobody (1274).* Technical, decided by Arch #44 on 1 January 2027 (its points 3 and 8); none of it is Bob's words.
- *Why:* a question that stands in the AI's words isn't there for whoever may not see all that its run had read, what it was over included. So a name missing there tells of no hidden project. Once taken up it is everybody's, and a name missing beside one that stands would tell of one.
- *Tradeoff:* at whose request it was is no longer found once the question is taken up, by those who could see the run either. Who took it up stands there then.
- *To undo it:* `raisedForTold` answers `null`; nothing is kept, so nothing else changes.

**Who reads what.** Ann asked, Bo may see the project, Cy may not see the run's hidden project.

| The question | Ann | Bo | Cy | An AI, the scheduler |
|---|---|---|---|---|
| as raised, or set aside untaken | the name | the name | no such question | no name |
| worded otherwise by a member | no name | no name | no name, where the question may be seen | no name |
| taken up | no name | no name | the same | no name |
| Ann gone from the team, untaken | - | the name, as on every other act of theirs that stands | no such question | no name |
| raised by a run over the whole record | the name | no name | no name | no name |

A page without the name says "Raised by Civicsmith" and the day, in the same words whether the run was over the whole record (its member alone sees it), the team's account explored, no run is known, or the name has gone. Neither the queue's order, its count nor any refusal depends on the name, and the stamp `seen` leaves it out.

**How.** `MachineRaised.askedBy` in `slice/question-keeping`, through a slot `registerRaisedFor` that `app/plane` fills with `runMember` of `slice/assistant`; `at_request`, a code more of the queue's item in `slice/inquiry`. No column, no migration.

**For Arch, canon texts.**
- `5cnh6y` (packages/slice/question-keeping/contract.ts:355 and :545, packages/slice/question-keeping/src/raised.ts:178, packages/app/plane/src/compose.ts:2935): add "At whose request a run raised a question is told while the question stands in the AI's words, to who may see the run; after that to nobody."
- docs/harvest/rulings/1274.md: a line that the new ruling narrows it.

**Old cases changed.** packages/edge/words/test/say.test.ts: the values of `question_surfaced` have `member` too. In ui/question, question.test.ts, concluding.test.ts and unexplained.test.ts: their made-up origin has `askedBy: null`; what they assert stands. ui/home home.test.ts stays true: `unjudged` is still a code.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5enP5jFdVedtms9pbW8
