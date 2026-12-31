WAITS TO LAND: slice/plan-replies is written, joined to the rest and pushed on claude/six-plan-replies; it waits for claude/six-plans to merge. No pull request is open. No blind check was made.

**Done.** All of `slice/plan-replies` is bound, nothing left declared. `app/plane`: its start after `startPlans`, `registerReplyFollower`, the feed of removals under a hold, `RESTING`, items, work, readings. `edge/words`: acts, item, refusals, facts, codes, and two screen sentences (`screen.plan.run-cut-short`, `screen.plan.legal-beside`). `slice/restore`'s test binds its tables. `slice/plans` is unchanged by this unit. origin/claude/six-plans (1bd8b7695) is merged in, and `pnpm check` of the four packages passed on that state (190 tasks). Page: docs/engineering/slices/port/owed/six-plan-replies.md.

**Contract changes.** `canon merged --dry-run`, run before that merge: the changed items have no user in another package, no notice would be raised. Must act: none.
- `PlanRepliesStart.armPlans`: `adoptInto` wants the scheduler armed, which only `slice/plans`' own hold does; the root gives it.
- `PlanRepliesStart.zone`: a day on the line of time is the team's own.
- `proposeOption` also refuses with `not_a_session`, `capability_missing` or a position code: a member who sees the plan and may not act on it.
- `ReplyRun`: `cutShort` always has its request, no `null`; `refused` may be `reply_runs_off`, which `start` can answer.
- `LegalBeside`: a venue has `undetermined` in place of `name` and `how`, `bodies`, `basis`, a citation or `null`; an organization has `basis` in place of a citation, since no profile cites one, and `defends` may be `null`.
- `PlanMoment`: `did` tells which move of an escalation it was, in place of `proposed`, and that an action was taken up again; `ahead` is "still to come or still waited for".
- `EstimateShown` and `BeforeReply` are new names for types that stood inline. Comments alone: `optionProposals`, `expungeOptionProposal`, the rule of what a reply came to.

**Notices.** Taken: nxccyyr9q, n4y7ew6m4; this package's part of n4tscx3jk, n81m164bb, n2t9pdhcp, n8r7adkta. To be closed with the pull request's number.

**Decided, with the tradeoff.**
- One row a plan and reply, written with the request's id before asking. Where asking is refused the row isn't deleted but reads `notAsked` with why, otherwise than `newRequestId`'s comment has it, since the member is told why.
- `withheld` of `optionProposals` is said of the whole plan, so a hidden run answers as one that never was. *Tradeoff:* it doesn't say in which run.
- A question whose legs are hunches alone, through findings beneath too, supports nothing; one with no legs is open and does. Where something under it is hidden from the caller, nothing is said and the proposal is held. *Tradeoff:* it may rest on hunches the member can't see.
- A lens is told by its id's form (`BIAS`), held or not; a dependency on `slice/bias`.
- Of what a member writes in a proposal's place, `why` and `from` are kept nowhere.
- An expunged proposal can still be set aside, not adopted.
- An expunging's reason is kept and shown nowhere: no read of the contract asks for it.
- A next stage of an escalation stands on the day since when it could be moved to.
- The Status after a reply leaves out `askForOptions` where a run was started, by whomever, as the contract says; so its absence tells others that one was.
- New dependencies: `slice/bias`, `kernel/provenance`, `found/civil-time`.

**Not tested here.** A reply that reaches a plan of a linked project the member can't see (design's test 7); two replies at the very same moment (tested one after the other: judging that again is `ReplyRuns.start`'s); a refusal by `askForWork`. In the tests' world the journal, what gathers and checks a prepared case, and the public door are stand-ins, not the real packages; so are authority's marks.

**Read otherwise than told.** Looking for a supposed flaw I read parts of `slice/plans`' src (option-shown, sight, shown), and one grep showed three lines of its tests' world. The cause was my own world, and no flaw stands there.

**Left.** `slice/assistant`, with its code, fills `registerReplyRuns` and gives `runInstructions`; until then no reply starts a run and a proposal keeps no instructions. The fixed disclosure on a machine's suggestion (`mfsxfm`) has no words yet: whoever draws the plan's page.

**Questions for Bob:** none.
