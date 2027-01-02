# For Arch: the docket says something that isn't so any more

From $S/p19/b35-docket/paper.md. Nothing here is folded, raised or built. **Nothing is truly Bob's:** what is public changes only by an owner's signature, as he has it now.

## Folds asked for (with the pull request that builds it)

1. **`ar00xf`**, its parenthesis "(Not built yet: nobody is told that an entry on the docket is no longer true once the record bears the outcome out again.)". P1 builds that for outcomes and acts, so P1's fold takes it out. With this unit, in its place: "Where an entry on the docket says something that the team's record doesn't show any more, each owner who can be told so reads which entry it is, and takes it back with a reason or adds one that says how things stand. So it is of an outcome, an act, a calculation that differed, a flag on another team's work and something missing from it. Nothing in public changes by itself. (Not built yet: nobody is told so of an entry on a conflict in the record that was settled since.)" *Recommended: yes.*
2. **`5zc3q9`**, "An entry that says how an outcome of an edition stands now answers for it only while it is the docket's last word on that outcome": widen "an outcome" to "an outcome, an act, a calculation, a flag or a gap of an edition", and add "An entry on one edition answers nothing of a later one." *Recommended: yes.*
   Mind: of an outcome's key the second sentence isn't so in the code. `outcome_over <carried>` has no edition, since the act that carried it belongs to one edition. Either say it of "a calculation, a flag, a gap or an act", or check that an outcome is never carried twice. I'd say the former.
3. **`xxcn1b`**, one sentence more: "An owner whose case can't state something for that reason reads which entry deleted the document, and that an owner of that case can let it in again." *Recommended: yes.*
4. **A ruling** under the next item number, with rulings 1 to 12 of the paper and their tradeoffs (items 208 and 243; none of it Bob's words).

## Questions, each with what I recommend

1. **A conflict that an entry discloses and that is settled later: nobody is told.** It is the same gap, and about as heavy: the docket says that the record contradicts a finding about an office when it doesn't any more. *Recommended:* a notice on slice/docket-signing `docketOwes`, flaw, weight 3, to be done before a first case is published, on a paper of its own (some 150 lines). It isn't in this unit for two reasons: an owner who can't see the other side mustn't learn by it that a hidden thing was settled, and docket-signing's contract has 672 bytes left.
2. **An open flag goes silent once the leg that cited the work is withdrawn in the question,** though the published edition still rests on it. `acceptedWork` then gives no flag to that caller, and the docket says that nothing is owed. By `c0y74n` a flag is seen by whoever sees the work that cites it, and the published edition is such work. *Recommended:* a notice on slice/import `acceptedWork`, weight 4: a published edition of the team's that rests on it counts as citing it. By reading alone; not tried.
3. **May the keys get the edition without a migration?** Only if no team has published a case. *Recommended:* yes, by item 1399. If that has changed by the time this is built, an entry placed before would be owed a second time, and the builder has to stop and say so.
4. **When.** *Recommended:* `nb37g643z` and `nayna2wx2` in one small landing, once P2 is on main, before landing Y, and before a first case is published.

## Notices

- `nb37g643z` closes with the first commit. Its "to do" is met but for two points: a gap and a flag need the keys that entries answered, so slice/docket-signing changes too (a third argument); and the keys get the edition.
- `nayna2wx2` closes with the second. It is wider than the notice, by outcomes that are left out for the same reason; and narrower, since every deletion's entry is public, so there is nobody "who may not see it".
