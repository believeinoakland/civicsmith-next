# br-6b2, part B: left
**C1 and D may begin,** from 761166c91.

**Doesn't compile, and until when**
- slice/case-checks: `src/compose.ts` (form of the pins, now 4; `heldBack` and `judgedAlone` to be given) and `src/slots.ts` (`states`; the four of `CarriedInCase`) until C1; its tests' `world.ts` too. `src/notices.ts` (`why` of `outcome_left_out`; the six new notices) until C2, or C1 if it needs the package to compile before.
- slice/success-records: `src/for-cases.ts` until D (`couldBring`, `settles`, six answers of `read`).
- Every package above the two typechecks but for these, since they build on them.

**C1 must know**
- `registerDeterminations` hands `couldBring` to `registerRuleEvidence`; a refusal there throws.
- `settles` answering `null` in a round: nothing is brought, part `determinations` unread.
- A judged-alone paper that is `unread` leaves the part unread; one whose covered copy isn't made is waited for by nobody.
- `asCarried`, `listed`, `mayGo` answer of judged-alone papers by what the rounds found.
- `caseStates` in `src/seen.ts`: yes of `judgedAlone`, no of `heldBack`. `seenOfCase` and `maySeeAll` ask neither: nothing to do there.
**C2 must know:** `src/checks.ts` types its table over `RecordCheck`; the third set is `StatedCheck`.
**D must know:** `stoodFor` takes `mayGo` and gives `by`, from which every ground is worded; "The team's record shows it." is gone. The kind and the participants go by the stricter row now, and by `asCarried`. `gate` is asked before anything that went.

**Notices:** none closed by B alone. The notices of retitled entries on these packages (section 14, 4) close with the pull request.
**Nobody has read** 9227b4def and 761166c91 but me.
**Not merged in:** origin/main; part E does.
