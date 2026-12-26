WAITS: claude/w14-litigation-holds and claude/w13-case-preparation, for the start of slice/action-dates in app/plane; and claude/w11-reevaluation, for a green check.

# slice/action-dates: account of both writers (branch claude/w14-action-dates, pushed; no pull request)

**Done.** Every item of the contract is bound. Writer 1: dates, reminders, letters with a date, the page. Writer 2: proposals, `beforeStarting`, `expungeFromAction`, items, the consumer, a case's record of actions, the readers, feeds and rebuild; the stand-ins for slice/action and slice/litigation-holds taken away; edge/words; ui/find's line. The case that crosses the four is written and passes over the real packages.

**Not done.** app/plane does not start the package. `startActionDates` takes the handle of litigation holds, which no branch starts in `compose.ts` yet, and `registerOutwardActs` that of slice/case-checks. What the root will give stands type-checked in `src/dates.ts` and `src/holds.ts`, called by nothing; app/plane's tests were not run. The steps are in left.md.

**Checks.** slice/action-dates 34 tests pass, ui/find 30, edge/words 42. `pnpm check` itself ends red each time on one task beneath, slice/reevaluation's type-check, mended on claude/w11-reevaluation and not here; 26 tasks above it were not reached. Merging that branch was tried and taken back: tools/world-stances lacks `signing` for it.

**Doesn't work yet:** taking up a proposal of what a request seeks is refused `progression_unknown`, since substrate/calendar answers no flow's stages at once and `changeIn` of slice/action can't wait. Not covered by a case.

**Contract changes.** `ActionDatesStart` gains `counselMatter` (without it `outwardActs` can't answer `null` for a counsel matter that sent nothing); used by app/plane alone. Comments: `ReplyFollower`, `registerReplyFollower` (slice/plan-replies is named), and the values that come with the three items' codes. Must act: none.

**Notices to close with the pull request:** nzg03wq9j, nk3xv3mer, na19nd85d, n6bf59vwn, nhd415jyb; n90awym4h once all four shares are in.

**Found and mended on the way**
- A proposal taken up kept a copy of its words that an expunging of the date left behind: its content now goes as it is taken up. A case holds it.
- A date that goes by an event was not told anew once the event was moved: nobody tells this package, so while such a date is open it looks once a day.
- `recordSentFor` and `takeReminder` wrote in the caller's transaction without joining it, and failed for every package above.
- `openRequestsFor` missed requests that only advance a question.
- Three files of app/plane and edge/words had conflict marks committed by writer 1's merge (60e760b35). Whole again.

**Decided, with its tradeoff** (all on the page, "Decided")
- The record of actions is told in fixed sentences with the label of whom an action was addressed to. A label corrected since stays the earlier one.
- It "moved" where the answer differs, or where two acts since could each have changed it. Two such acts that changed nothing void a held check too.
- An acknowledgment, fee estimate, fee waiver decision or extension doesn't answer a step's request; a refusal does.
- The item on who left goes by the contact, else the starter. A contact who never joined reads the same, so the sentence claims no leaving.
- `takeReminder` serves members who joined the project alone; for another the plan keeps its own.
- What the machine first wrote can't be read once a member took it up edited.
- One wake a day while an open date goes by an event.

**Owed by others** (the page): slice/network a place for the dates' feed; `ClockProposed.anchor`, `BasisMalformed`, `ClockSettled` and `recordReceived`, four gaps of the contract left as they are, each with a recommendation.

**Questions for Bob:** none.

Files: /home/user/w14-action-dates/packages/slice/action-dates; /home/user/w14-action-dates/packages/app/plane/src/dates.ts; /home/user/w14-action-dates/docs/engineering/slices/port/owed/w14-action-dates.md; /tmp/claude-0/s/053059964164/scratchpad/p18/wave14-pieces/w14-action-dates/left.md
