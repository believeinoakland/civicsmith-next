# For Arch: folds of like cases, units 1 and 2 (Port B #8, branch `claude/sm-b8-like`, contracts on paper)

All technical or following from Bob's rulings 954, 973, 990, 991, 995; nothing for Bob. Folded when the units are built or before, as you see fit; `like-cases` in fold 5 is unit 4's, whose own key comes with its contract. The reasons: `docs/engineering/slices/contracts/like-cases-units-1-2.md`.

## 1. New package key, under `prhh8k` (kind package, tier substrate)
Title: `substrate/office-acts`: what an office said and decided on one act
Text: What documents state of one act of an office: the reason it gave, what it decided, and of a waiver its scope, conditions and end, each in the source's words with its passage; and a member's word that a document they read states none. An assistant's proposal is refused where the document's text doesn't hold its words. An act is a use of a power or an occurrence of an obligation, both held by `substrate/obligations`. It lists no acts, measures nothing, and never says whether a rule was followed.
Why: Held with the obligations, it would pass the size that a contract is held to; and what an office says of its act has another source than the act.
Implements: `ka8qc0`, `g666ab`, `5cajqx`.

## 2. New rule, under `65y5rs`
Title: That an office stated no reason is a member's word on a document they read
Text: It names the document. Where nobody has looked, that is what is shown, and never that no reason was given. A machine never says that none was.
Why: Silence of the record isn't silence of the office.

## 3. New rule, under `65y5rs`
Title: What an office decided in a case is never told as whether a rule was followed
Text: Granted or denied is what the office did, in its document's words. Whether that followed a rule is decided by the evidence. The two never share a name, a column or a count.
Why: A denial can follow a rule, and a grant can break one.
Link: `mc3h9x`.

## 4. New rule, under `2bd3mr`
Title: An event may set an obligation running only where an amount held of it lies within stated limits
Text: Each limit is a money fact that the obligation cites. An event outside is listed apart and has no state; one of which it can't be told is undetermined, with why, whatever a member matched to it.
Why: "Over $50,000" is part of what a policy asks, and an act left out unseen might be one that is like.
Link: `0ek1dp`, `8ghvb1`.

## 5. New rule, under `4xbafs`
Title: A table of a duty's occurrences gives their states, and never says that the duty was followed
Text: It says for how many acts one that meets the duty is held, in time or late, and for how many none. A match is a member's act, and an overdue occurrence raises a question. A share of acts that followed a rule counts only acts of which Civicsmith has stated it. An act on whose day the duty's source wasn't in force, or that lies outside its limits, is counted apart.
Why: Else a member's word would pass for what the evidence shows.
Link: `mc3h9x`, `ssvp3f`, `9bf6xc`.
Tradeoff, for the ruling: a published share "followed" needs a determination of each act; until then only states can be compared, inside the team.

## 6. Reworded: `q74d9r` (the levels alone; note: "`substrate/office-acts` stands between obligations and datasets, and `substrate/like-cases` above analysis")
The substrate is built in levels: 0 `entities`, `traverse`; 1 `ties`, `time`, `contracts`; 2 `calendar`; 3 `money`, `norms`; 4 `money-sums`, `obligation-forms`, `organisation-forms`, `norm-binding`, `law`, `policies`; 5 `organisations`, `standards`; 6 `people`, `interest-checks`, `obligations`, `judgments`; 7 `office-acts`; 8 `datasets`; 9 `analysis`; 10 `like-cases`, `patterns`. A package depends only on packages of lower levels. Where a lower package needs a higher one's answer, its contract declares a registered read, the higher package fills it once at startup, and registration closes at the first call served. So the package of people asks obligations what binds a person; money asks organizations whether a line is visible and datasets how a table is bound; organizations take rosters from datasets, and obligations occurrence evidence from analysis; obligations registers with the package of binding the read of commitments made under contracts, and that package with the norms core what a search asks of it; and the composition root registers with the calendar the norms core's read of what was in force. No substrate package imports a slice: what a slice knows is pushed down through an op or read through a reader the slice registers with the kernel, and reads keyed by a document belong to their callers. No substrate table is exposed: every reader above uses typed reads, and a person's page is assembled in a slice from organizations' and people's typed reads.

`k7jj2s`, `ka8qc0`, `0ek1dp`, `tkkqcg`: unchanged.

## The pages
`owed/like-cases.md` and one line of `owed/held-to.md` (uneven use: counted by what Civicsmith states) now say 3 and 5. The order of units is 2, then 1.

## To know, on `main` today (nothing asked)
`substrate/obligations` derives an occurrence, and "overdue", for an act on whose day the duty's source was no longer in force: the in-force answer shown is of the day of the reading, and a withdrawal can't be dated back (`src/occurrences.ts`, `deriveAll`). Unit 3 goes round it by asking `obligationOf` at the act's day. Whether such an act should start no occurrence at all, as item 995 (3) has it for outcomes, is yours to settle; it would change every duty, so it was not put into unit 2.
