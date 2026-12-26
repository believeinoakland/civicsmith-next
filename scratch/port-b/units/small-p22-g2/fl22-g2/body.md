A member determines against a standard whose text is kept inside the team (`5cajqx`), whole and by a portion, and a case shows it. The case, and a blind check after it, showed faults in what the assistant then reads. All are mended here.

**What it does**

- `tools/world/src/substrate-policies.ts` stands in for the layer of standards by one kind, a benchmark whose text is kept inside the team. No kind that was there changes. Its hold isn't offered, since no test needs it.
- One case in `slice/determinations`. A member's determination on such a standard, whole and by a portion, each row's `requires` in its text, is taken; a row from elsewhere is refused. The assistant and the scheduler can't determine. The assistant's comparison is refused by the same code whether its passage lies in the text or not, so nothing is told of the text.
- *One rule* (`normTold`) for what a call is told of whether a norm was in force and whom it bound. What reads to the call as it is is told. What doesn't is `null`, with word that something is withheld. Every reader asks it. It mends:
  - the standard, or a portion of it, that read as undetermined to the assistant for reasons that weren't so, with nothing said to be withheld;
  - a portion that read as withheld for an act with no date, which asks the norm nothing;
  - whom the norm binds, undetermined "for want of a date" once the portion was held no more, to a member too. It is the whole norm's answer, and a diverging row against a benchmark reads below it (`rq3rct`), in a comparison too;
  - `norm_moved` and `norm_reads_otherwise`, withheld though the assistant sees what moved, the norm's adoption.
- *Where a row points in a kept text* is no longer given to the assistant. The row is left out, and said to be withheld; an open comparison with such a row isn't shown to it.

**How it was checked:** a blind check of the first commit found three faults, a fourth it was less sure of, and one point to decide. The fourth is a fault: the contract gives every cause "but for one about a thing the call may not see". `pnpm check packages/slice/determinations` passed whole after the mend. The case fails when any one of the four mends is taken out. The mend itself was not read blind.

**Contract changes:** two comments, no type. `NormShown`: `inForce` and `binds` are "each `null` where what it turns on is withheld", where it said both, and only for a withheld event. The head's rule of what is withheld: a piece of a norm's text is judged by `normDocuments` of `substrate/norms` too. Without these they would be untrue. No package must act: `slice/escalation` and `edge/words` read `outcome` alone.

**Technical decisions, as a §6 item**

> A determination on a text kept inside the team, read by a caller from whom that text is kept (`slice/determinations`). (1) Whether the norm or its portion was in force on the day of the act, and whether it binds the office, are each told where they read to the call as they are; where not, they are `null`, and the answer says that something is withheld. *Tradeoff:* the assistant isn't told whether a portion was in force, though the member's outcome stands beside it. The rule holds for every caller: a member from whom an adoption or a date is hidden hears "withheld" where they heard another answer than what is so. (2) Whom a norm binds is the whole norm's answer, since `binds` of `substrate/norm-binding` takes no portion. (3) Where in such a text a row points, its document and address, is kept from the assistant, as `substrate/norms` keeps it (`normDocuments`, `normOf`), since by them `readContent` of `slice/content` answers the words. The portion's path is told: it is how the norm is cited, and leads to no words. *Tradeoff:* the assistant sees no row of such a determination, and no open comparison with such a norm. (4) A comparison that the assistant sends on such a standard is refused, by `portion_not_in_text` for the whole and `portion_unknown` for a portion, whatever passage it names. *Tradeoff:* the assistant prepares no comparison against such a standard, and the code doesn't tell it why; any other answer would tell whether a passage lies in the text. (5) The tests' world has one kind of standard, always kept. *Tradeoff:* a test that needs one whose text is free must add it. Nothing to fold.

**Left open:** nothing of this unit. The row of `OWED.md` and the line of `bn-2.md` that asked for it are named as met in `fl22-g2.md`, for the records worker. Found outside it: `readContent` of `slice/content` answers the assistant the words of a kept text, given a piece of it, against `5cajqx`. A piece of a kept text that a determination names without naming that standard is still shown to the assistant, since no contract says of a document whose kept text it is.

**Known faults of this change:** none.

**Open notices it lands past** (item 533; it closes none):

- `slice/determinations`: `nvw7c5mk3`, `nmv8bna9w`, `nxkdzv5js` and `nscep1k0p` are on `outcomesPublished`, the page of a matter, what a next edition carries, and the mark of what changed. None of them is touched here, and the last is `claude/dt-1`'s.
- `slice/case-preparation`: `n6h98r47s`, `n1psj4xka`, on held cases, which this doesn't touch.
- `substrate/entities` `nnkv475yw`, `substrate/money` `nbpt7z43f`, `substrate/norms` `nk29qkpb8`: what each keeps of an expunged document, which is each one's own to remove.
- `substrate/norm-binding` `nehfdky7q`: what `claude/dt-1` needs; `substrate/organisations` `nrwqxkb0h`: a comment for `slice/escalation`.
- `kernel/record-forms` `ne47fm3ct`, `nfgc61zfm`: rules on court orders that were retired or cut, cited there alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegKj1EgVTmKtMV5wac
