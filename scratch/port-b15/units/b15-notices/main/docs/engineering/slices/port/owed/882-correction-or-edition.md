# Item 882: a correction, or a later edition

**Built** in `substrate/norms`, `substrate/standards`, `substrate/norm-binding`, `ui/subjects`, `ui/find` and `edge/words`: [`flb2-c2.md`](flb2-c2.md), which says where it was built otherwise than below: a place is opened only by a correction of the very entry that keeps it, and not where that correction still names it with its access not known.

For the builder. What is built: item [882](../../../../harvest/rulings/882.md); in the canon `aj7pvs`, `5cajqx`, `d369t4`, `mfmh17`, `qczjb6`. It starts from `main` once 888 (`keptTexts`) and unit K (`substrate/norms`, what is expunged) are on it.

## `substrate/norms`, the contract

- `declareNorm` and `DeclarationGiven` take `corrects: boolean | null` beside `supersedes`: `true` for a correction, `false` for a later edition or a newer copy. It must be said where the norm superseded holds a text kept inside the team (`textKeptInTeam` of its kind, by its own detail), and be `null` everywhere else: a new refusal, `correction_refused`, for either.
- `Norm` answers `corrects`, `null` where it wasn't said, to whoever may see `supersedes`.
- `keptTexts`: its comment says today that a place no later norm holds stays kept. The new rule: of a passage, take the last norm of the line that holds it. The passage is free where that norm's text isn't kept, or where the norm that supersedes that one says `corrects: true`; else it is kept. Another norm that keeps the same place still keeps it, since the places of all are put together.

## Its code

- `src/tables.ts`: a column `corrects` in `NORM`, added by a new step; rows from before hold none, and keep their places closed. `norm.json` carries it too.
- `src/declare-norm.ts`: judged where `supersedes` is, against the row superseded. `src/kept.ts`: `after` gives each later norm's `corrects` as well, and `passagesKept` follows the rule above.
- `src/inforce.ts` stays as it is: `laterThan` reads a correction by its start, for every kind of norm.
- `substrate/norm-binding`, `acceptNormsProposal`: passes `corrects` on from the member's declaration. A proposal never carries it: only a member says it.

## Who reads kept texts

Nobody changes. `keptFrom` of `intake/text`, and all who ask it, get the new answer at their next call, since `keptTexts` is worked out at each asking. The norm that was corrected still gives the assistant no passages in its own reads.

## The screens

- `ui/subjects`, `declared` in `standard-forms.ts` (entering a rule, and taking up a proposed one): once the entry it replaces is chosen, and its text is kept inside the team, a menu with nothing chosen, "What is this entry?":
  - "A correction: the earlier entry was mistaken. The place it named is opened to the assistant, unless this entry or another keeps it with your members."
  - "A later edition, or a newer copy. The earlier text stays with your members."

  Sending without an answer says that one is needed. The menu goes when another entry is chosen.
- `standard.ts`, the relations: "Corrects" or "Follows" where it was said, else "Replaces"; on the earlier entry "Corrected by", "Followed by", else "Replaced by".
- `ui/find`, `recording.ts`: replaces nothing, so it sends `null`.
- `edge/words`: these words, and those of `correction_refused`.

## Who uses what changes

To be said again under "Must act" on the unit's own page.

- `substrate/norms` `declareNorm`, `DeclarationGiven` -> `substrate/norm-binding`, `ui/subjects`, `ui/find`: each gives `corrects`; all in this unit.
- `substrate/norms` `Norm` -> none: a field more. `keptTexts` -> none: it answers in the same form.
