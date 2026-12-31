# What only another project's paper tells of a law counts for nothing in a project

**Not to be merged before item 1304 is on main** (it is merged into this branch).

Closes `nb0k0387x` and `npn2recxk`, both reports of each.

## Rulings (technical, by a session of Port B, under Bob's delegation, items 208 and 243; none of it Bob's words)
**What only another project's paper tells of a law counts for nothing in a project, whatever it is: an end, a move, a later version, a correction, an override, or the day of any of these.**
1. A version counts by the papers of its text, its first day by the paper that gives it. *Tradeoff:* where the day alone is hidden the answer stays "not known", and somebody may guess why.
2. A hidden correction is as none. A visible one after it corrects the first only where both have one key and it surely starts no later. *Tradeoff:* the project may go by the entry that was wrong.
3. What only a hidden paper made firm is firm no more. *Tradeoff:* fewer firm answers until the paper is opened.
4. All that bears on a law's end is listed by `mayEndBy`, beside `BindingTurnsOn`. *Tradeoff:* two reads for whoever leaves things out.
5. `bindsWithout` tells norms that count for nothing (`without`) from those that only say nothing themselves (`silent`). *Tradeoff:* one more argument.
6. **A repeal, a move or an override goes by its own letter alone,** though another part of the text of the law that makes it doesn't count: a project never reads "binds" against a repeal that a paper of its own states. The letter of an override doesn't show that its norm held, so by one of such a norm it isn't known whether the other gave way (unless such a day excludes it), and that norm isn't named. What such a law tells beside the letter counts only where a paper that counts is cited for it: a first or a last day that it states by a passage of such a paper counts, so an override whose own letter says that its order was over displaces nothing. An event at which it started or ended, the vote by which it was enacted and what is a later version of it count for nothing, since only its whole text tells that they are its own. *Tradeoff:* the project knows of a repealing law whose whole text it may not see, as its own paper already says; an order that ended at an event may still read as not known to be over; and a vote that took back that law's own enactment isn't told where only the hidden part would link the two.

7. **A leg of a case is told by the same list, twice: by what counts in the project, and by what of that may go out.** `restingElse` names in one place all that is left out, the first day of each norm on the way and the records that it was known in force too, and `bindsWithout` alone judges the rest; item 1304's second working of it (`stoodByLost`, `bindsBy`) is gone. Where the two workings differ, or the project's own papers tell otherwise, the leg is undetermined. Where it is firm and the whole record tells otherwise, 1304's statement of a conflict stands beside it. *Tradeoff:* a case has more papers judged alone (versions, orders and their days), each a document that may bear on the law.
8. **A known-through record is left out by its own id, and the day through which a codifier's copy is current by its document.** A copy whose day only a hidden paper gives reads as the project's own sight reads it, as stating none. *Tradeoff:* the law reads in force there past that day, with the conflict beside it in a case.
9. **A prepared case is void once the day moves of an event by which a law on the way may give way:** of a later version that starts at it, of one until which an override holds, of what these rest on. No feed tells of such a day, and until now the mark (`measuredMark`) had only the events of the norms on the way and of those that override them; so a leg could go on saying "binds" though an open later version had come to begin before. Of the events so added only those that the project's own sight sees are in it, and of every event there the day and the status are read by that sight: what another project's paper says of a visible vote is no cause ("held otherwise now") that an owner is told of and can't find. Where it makes a difference to the rule, the case is judged again (`ruleMark`). A case prepared before this change is void in any event, since item 1304 gave what a case keeps a new form. *Tradeoff:* a case is void more often, also where the day moved and the answer stays.
10. **Which paper may go is asked only of a thing all of whose papers count in the project.** The case keeps which were asked of, and nothing may tell of a thing that another project's paper is part of. *Tradeoff:* none known.

## Beyond the plan, where the code asked for it
- `mayEndBy` also names what took back a vote behind an **overriding** norm: `boundedAt` goes by it, so a hidden letter left the law "not known". And behind every other version of the norm, by its key alone too.
- A version that counts for nothing no longer says of the end of the one before it that it stands: before, a hidden version between kept a norm ended for certain where a still later vote had taken back the one that enacted the next (first reader).
- "In force" names in `covered` no bound whose document counts for nothing; it would have named the hidden paper. No case of its own yet.

## Who must act
Nobody else (docs/engineering/slices/port/owed/sm-b19-versions.md). substrate/norms has 44 bytes of contract left for `nxy87nzpv`.

## Canon texts for Arch
None. Four canon lines left the comments of `VersionInForce` and `inForce`; each key still stands elsewhere in that contract.

## Notices met
Both above, and the second report of `nzt3s5hmb` (that notice stays open for its other two). Raised: `twrmqr` on slice/norm-answers `stoodFor`, for slice/case-checks too: a policy that a project keeps to itself, though its paper is open, makes the answer "not known" in another. It stood before this branch, and makes nothing firm falsely. What notice-7.md says of `composeCase` is met too, by 1304 and by rulings 7 and 8: nothing is raised.

## Old cases changed, by reading, not yet run with their files
- slice/case-checks, rule-not-shown: a rule that a hidden order repealed reads "binds", with the conflict beside it, where it read undetermined. Its helpers stand in a file that the new cases share.
- slice/norm-answers:
- provisions: the repealed section and the later version, `not_recorded` to `in_force_undetermined` (two).
- between: an order whose end only a hidden paper dates, `noVersionDecides` to `overriddenBy` (three); a version whose stated end only such a paper dates, `not_recorded` to `noVersionDecides`. The plan took these four to stand; walked, they don't: the norm's owner now gives an undetermined answer too, and its reason is told.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
