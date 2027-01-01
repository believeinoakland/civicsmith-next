# First reader of b26-cure: findings
1. **The unit's ruling 2 opened a way round m3nb22; mended.** Without a withdrawal a member from whom something of a norm's answers is withheld is told of no breach, harm or cure. With it they were shown both: withdraw the event, read the harm, bring the event back. Nothing beside the cure said that anything was withheld (the determination's page did, in its norms). The rule at the head of slice/breach-effects' contract asks the contrary. Older where nothing else held the event; the branch had widened it to the hidden case.
2. **`mayTell` mended in slice/determinations, breach-effects' own taken back.** It answers no for a withdrawn act in both cases. Turning it to yes in both would have been worse: slice/escalation then shows `breach` from the whole record, "live" with a hidden paper and "none shown" without.
   Who goes by it: slice/escalation `toldOf` (breach, pursues, exit, opening, reopening, declining, ending, edges, stages) and slice/plans `tellsOfBreach` (a matter's escalations). Both told the two cases apart until now. app/plane asks `determinationSight` only whether a determination is seen, and its project: unmoved. Case packages, success-records and filings ask neither; success-records reads cures and harm by the whole record.
3. **`causesSaid`** (`keepsAnswers`) alike in both now. By reading, no case.
4. **Table.** The cure, harm, `breachEnded` and linking rows changed with 1 and 2. The filings rows hold as written: a letter's dates reach `undetermined` because slice/action-dates answers an undetermined due date, not null, to who could see the event; a line of an office bounded by a withdrawn event is judged alike in both. (a): `eventWithdrawn` is empty for them, nothing changes but what the whole record says of whose a paper is. (c): the same, judged by all held.
5. **The office** is never told of as not having cured, or as having, by a withdrawal: the cure is as none; by its own paper, `not_the_office`. Harm that comes back does so with the event, unchanged.
6. **Filings.** A sentence on such a duty can be approved: it is told beside the sentence as borne out by nothing, and not among what refuses the approval, by the contract's rule on sentences. An open `act_day` refuses it (`blank_open`). A sentence that cites the determination itself still tells the cases apart: raised, nk597bfwe, since Port has those files open.
7. **Old cases:** none of the three packages, nor escalation or plans, withdraws an act's event and then reads a cure, a harm, `mayTell` or `causesSaid`. None to change.

Commits: 39f9bd0c1f (determinations), c3111bff87 (breach-effects). Ran: breach-effects test/event-withdrawn.test.ts, once, passed; types of both packages; biome ci; package-keys. No needless run.

## Lines in slice/determinations (39f9bd0c1f), for Port
- src/spelling.ts: `isActWithdrawn`, new, after `eventTold` (6 lines, 4 of them comment).
- src/beneath.ts: its import; in `mayTell`, `if (isActWithdrawn(state, ctx, kept.event)) return false;` after the scheduler's line.
- src/reading.ts: its import; in `keepsAnswers`, `|| isActWithdrawn(state, ctx, kept.event)` in its first `if`.
The contract is unchanged.
