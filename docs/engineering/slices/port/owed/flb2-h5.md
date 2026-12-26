# `flb2-h5`: the feed of determinations tells what each rests on

Each change that `determinationsChangedAfter` of `slice/determinations` tells also says whether the determination rests, from then on, on a held finding not yet published (`restsOnUnpublished`), kept with the feed's row in the change's own transaction. Notices `nn54fvwh1` and `npddn0jnw`.

## Decided

- `slice/determinations`: every change tells it, and not the three kinds alone that can move it, so that a user needs no list of which do. A look, a making and a coming out move it; at any other it says how things stand.
- `slice/determinations`: it is read as `rests` reads at that instant, and not by what the consumer last kept. So between a case's publishing and the consumer's round `rests` already reads published while the last change told still says `true`; another change of the determination then tells `false`, and `republished` follows with `false` again. The contract says that `republished` is told later than `rests` reads so.
- `slice/determinations`: `republished` is told of a superseded determination too, and once for each time held findings of it came out, whichever number did.
- `slice/determinations`: a look, or a determination that takes the place of another, first tells `republished` where a held case was published and the consumer hadn't come by. Otherwise nothing would tell that the finding was out before the look had it rest on another held one.
- `slice/determinations`: the changes told before this say `null`, by a second step of the table `changed`, which never leaves the team.

- `slice/determinations`: `restsOnUnpublished` counts a finding hidden from a caller too, so the contract has a member answered by the `rests` and `withheld` of `determinationOf` alone.
- `slice/determinations`: as many bytes were taken out of `contract.ts` as this put in, by shorter wording of its head and of the two items of the feed; no rule of the head changed.

## Must act

- `slice/determinations` `DeterminationsChanged`, `determinationsChangedAfter` -> `slice/escalation`: `movedAfter` of `escalationActs` reads `restsOnUnpublished` off the feed in place of what `stoodBetween` of `src/outward.ts` works out, and that function goes, with `happenedTo`. How an escalation stood at a position is what the position itself kept of it when everything was read (`open` of its `Place`), and never what the last change up to there says: between a case's publishing and the consumer's round that one still says `true` though the escalation already reads public, and the `false` told after it would then count as a move, which voids a held check for good. From that start on, each change after the position says how the determination stands until the next. Of an escalation opened since, there is no such start: it was not public before, and the changes since its opening are read in the same way. `null` is a change from before this was kept, and stays "can't be told". `republished` is now told of a superseded determination too, and before the `settled`, `superseded` and `made` of an act that came between the publishing and the consumer's round.
- `slice/determinations` `DeterminationsChanged`, `determinationsChangedAfter` -> none: beside it, `slice/success-records` reads what happened and of which determination, and a superseded one that a carried cure is of is now told as published, as it should be; `app/plane` reads the cures linked and ended alone.
