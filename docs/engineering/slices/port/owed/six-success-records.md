# `six-success-records`: the code of `slice/success-records`

Written to its contract, by [`six-determinations-contracts.md`](six-determinations-contracts.md) and [`determinations-build.md`](../../contracts/determinations-build.md), in two parts. How it is built, its tables of states and who answers each fact: the package's `CLAUDE.md` and the head of `src/state.ts`.

## Met

- `slice/success-records`: `na7x9y2ym`, in `carryOutcome` and `holds`: a success shown by the team's own acts alone is no outcome. `nxkdzv5js`: a harm or a cure is carried, and holds, only while the breach is found.
- *Where nothing says it:*
  - *Of a question, only what supports it shows anything:* a leg that cuts against it doesn't, nor a hunch, nor one on a thing out of use, taken back, gone, or no longer accepted. *Tradeoff:* evidence against the claim, though another's, never counts as evidence for it.
  - *A leg on the team's own published finding is judged by that question's answer as it stands now,* since the edition doesn't tell what its version rested on at once. Where that question has no answer now, it can't be told (`own_acts_unreadable`). *Tradeoff:* a finding published and since reopened shows no cause until it is answered again.
  - *Another team's finding is never the team's own act,* though it may rest on something the team sent: what it rests on isn't in this record.
  - *A calculation, a rule or an occurrence is asked about by its own id,* and not by what it was made from. *Tradeoff:* a figure worked out from the team's own letter would count as evidence beside it; the grade of the figure says what it is made of.
  - *A piece that was taken back, or is held no more, shows nothing.*
  - *A question given as evidence has an answer,* the project's own or the team's, as in `slice/determinations`; any other is `question_unknown`.
  - *That a success was replaced sets the record's flag on what cites it* (`source_status`), so it reaches an action; and the flag on the one replaced is settled by that act.
  - *An outcome carried on an earlier statement,* where the part was since said to be put right anew, holds no more, and the new statement may be carried beside it. *Tradeoff:* the earlier waits until somebody withdraws it, and is shown as one that doesn't hold.
  - *An outcome of a breach that rests on a held finding may be carried,* while that determination stands: `outcomeStands` tells nothing of it, so this is asked of the determination itself, and only for a member, never for a case.
  - *What shows a cure* is what shows the later act that is one, since a cure has no evidence of its own.
  - *A published case whose project the call can't read has nothing waiting,* where a case unknown is refused: the case is public, and that something waits for it isn't.
  - *Which field a refusal is about is told as a code:* `says`, `sequence`, `cause`, `why`, `label`, `on`, `shown_by`, `figures`, `reason`.

## Owed by others

- `slice/success-records` (its contract): `OutcomeCarried` has no `withheld`, though the rule "what is withheld" has it that whoever sees a record is told that something it names is kept from them; what shows an outcome is left out in silence. *Recommended:* `withheld: boolean`, as `SuccessShown` has it (`98qhc1`; technical). Nobody uses the type yet but `edge/words`.

## Must act

- `slice/success-records` * -> none: its items are bound to their code, and promise the same.
