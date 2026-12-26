A member determines against a standard whose text is kept inside the team (`5cajqx`), whole and by a portion, and a case shows it. The case showed two faults in what the assistant then reads, both mended here.

**What it does**

- `tools/world/src/substrate-policies.ts` stands in for the layer of standards by one kind, a benchmark whose text is kept inside the team. No kind that was there changes. Its hold isn't offered, since no test needs it.
- One case in `slice/determinations`. A member's determination on such a standard, whole and by a portion, each row's `requires` in its text, is taken; a row from elsewhere is refused. The assistant and the scheduler can't determine. The assistant's comparison is refused by the same code whether its passage lies in the text or not, so nothing is told of the text.
- *Mended:* of a determination on a portion that is kept from the assistant, `inForce` and `binds` read undetermined for reasons that weren't so (no version decides; the act has no date), and `withheld` was `false`. Now `inForce` is `null` and withheld, and `binds` is told.
- *Mended:* an open comparison with such a portion, against a mere benchmark, read "diverges" to the assistant. It reads `below_benchmark`, as to a member (`rq3rct`).

**How it was checked:** `pnpm check packages/slice/determinations` passed whole before `main` was merged in; the merge had no conflict and brought no change to the files changed here, so nothing was run again after it. Biome on the changed folders. No blind check was made.

**Contract changes:** `NormShown`, its comment alone: `inForce` and `binds` are "each `null` where what it turns on is withheld", where it said both, and only for a withheld event. The task asked for no contract change; without this one the comment would leave out the new `null`. No package must act: `slice/escalation` and `edge/words` read `outcome` alone.

**Technical decisions, as a §6 item**

> A determination on a portion of a text kept inside the team, read by a caller from whom that text is kept (`slice/determinations`). (1) Whether the portion was in force on the day of the act is `null`, and the answer says that something is withheld. *Tradeoff:* the assistant isn't told whether the portion was in force, though the member's outcome stands beside it. (2) Whether the norm binds the office is told all the same, from the whole norm, since `binds` of `substrate/norm-binding` takes no portion. So a diverging row against a benchmark reads below it to the assistant too, in a determination and in an open comparison. *Reading:* that a kept standard binds an office is no part of its text. (3) A comparison that the assistant sends on such a standard is refused, by `portion_not_in_text` for the whole and `portion_unknown` for a portion, whatever passage it names. *Tradeoff:* the assistant prepares no comparison against such a standard, and the code doesn't tell it why; any other answer would tell whether a passage lies in the text. (4) The tests' world has one kind of standard, always kept. *Tradeoff:* a test that needs one whose text is free must add it. Nothing to fold.

**Left open:** nothing of this unit. The row of `OWED.md` and the line of `bn-2.md` that asked for it are named as met in `fl22-g2.md`, for the records worker.

**Known faults of this change:** none.

**Open notices it lands past** (item 533; it closes none):

- `slice/determinations`: `nvw7c5mk3`, `nmv8bna9w`, `nxkdzv5js` and `nscep1k0p` are on `outcomesPublished`, the page of a matter, what a next edition carries, and the mark of what changed. None of them is touched here, and the last is `claude/dt-1`'s.
- `slice/case-preparation`: `n6h98r47s`, `n1psj4xka`, on held cases, which this doesn't touch.
- `substrate/entities` `nnkv475yw`, `substrate/money` `nbpt7z43f`, `substrate/norms` `nk29qkpb8`: what each keeps of an expunged document, which is each one's own to remove.
- `substrate/norm-binding` `nehfdky7q`: what `claude/dt-1` needs; `substrate/organisations` `nrwqxkb0h`: a comment for `slice/escalation`.
- `kernel/record-forms` `ne47fm3ct`, `nfgc61zfm`: rules on court orders that were retired or cut, cited there alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegKj1EgVTmKtMV5wac
