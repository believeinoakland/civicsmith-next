# Like cases and what a government is held to, the ground: whom a norm binds, which acts a duty covers, and what an office's own documents say of an act

Units 7, 2 and 1 of [like cases](docs/engineering/slices/port/owed/like-cases.md) and [held to](docs/engineering/slices/port/owed/held-to.md) (items 1212, 1213, 1214; Bob's item 954), and the split of `substrate/datasets` that unit 3 needs (item 1220). They lie low in the tiers and rest on each other, so they land together and the suites above run once. Each contract was read blind on paper before its code, and each unit's code by somebody other than its writer; the readers' own mends were read by the coordinator.

# Unit 7 (item 1212): the two records
Unit 7 of [what a government is held to](docs/engineering/slices/port/owed/held-to.md). `substrate/norm-binding` holds two records more, each with its passage: that an office relied on a policy or a commitment for a decision of its own (`recordReliance`), and that an office is outside a norm, or outside all that a body issues, passes and adopts (`recordOutside`). They are listed at the norm (`whomItBinds`, `readNorm`) and at the office (`outsideOf`), told in the feed, withdrawn, and taken out with their document. **`binds` goes by neither yet**, which its contract says; unit 8 does that. No page shows or offers them until `ui/subjects` does.

**Decided here** (technical, under Bob's delegation, items 208 and 243)

1. **A record of all of a body names the kinds of norm its passage does** (`kinds`), or `null` for every kind. *Reading of `3va9ag` and 957, for Bob to overturn.* A passage that frees an auditor from policies says nothing of ordinances. *Tradeoff:* one more thing to say in the form.
2. **A reliance is for the office's own decision:** the event has a date, wasn't put off or canceled, and names the office among who took part or what it concerns. *Reading of `eznhp2`.* *Tradeoff:* a member first records that the office took part. Whether the words are the office's own isn't judged; the passage stands beside them.
3. **No day stated means every day on that side,** before and after the document. *Reading of `3va9ag` ("once").* *Tradeoff:* it favors the office, though being part of a body asks for both sides (`bze10j`).
4. **It is listed at a norm only where the caller sees what puts it there:** the body issued it, or adopted it by an adoption they see. Never at a court's or an agency's decision, which holds for no parts.
5. **Before a document is limited, a record of all of a body is told by itself,** not at each norm it is listed at: no contract tells what a body issued, and it would be missed where the body issued nothing yet. The limit is refused either way.
6. **Expunging leaves a mark where the days stood,** not "every day". The bodies and the kinds stay, by which the lists go on saying that something went.
7. **The two kinds have tables of their own, and no older table changes.** The feed reads the body all of whose norms are meant (`allOf`) from the record's row, as it reads the office. No migration touches rows that a team holds.
8. **"Find in this" tells who recorded a reliance, or an office outside one norm, at a passage,** as it does of an adoption (`r36beb`). A record of all of a body isn't told there: that search tells of norms alone, and it names none.

**Contract:** `BesideNorms` of `substrate/norms` says so in its comment (its code is unchanged). `WhomItBinds` has four fields more; `BindingChanged` has two kinds more and `allOf`; new are `Reliance`, `Outside`, their three ops and refusals. Who must act: `ui/subjects` (the page's "Must act").

**For the canon:** nothing.

**Closes** `nfdyt29y7` (`t780te`): each reliance and each office outside is listed at every norm's read, proved by `test/workers/outside.cases.ts`.

**Checks:** `pnpm check packages/substrate/norm-binding packages/edge/words` passed once, after main was merged in, and `packages/substrate/norm-binding` once more after the first reader's change; `ui/subjects` type-checks as it stands. `canon package-keys --check` is clean; `canon merged --dry-run` raises one notice, to `ui/subjects`.

# Unit 2 (item 1213): which acts a duty covers

Unit 2 of "like cases" (item 1213): "every contract over $50,000" can be said of a duty, and an award below it sets nothing running.

### What changed

- `substrate/obligation-forms`: a trigger by an event may hold a condition: a lower limit, an upper one or both, each a money fact, and which amount counts by kind, phase and stage. `conditionStands` alone judges how an event lies to it. The forms of a list of occurrences moved here from `substrate/obligations`, which passes them on.
- `substrate/obligations`: an event outside the limits is no occurrence and is listed apart with its amount and its match (`Occurrences.outside`); `occurrenceAt` refuses it and says why, and nobody can match to it. One whose amount can't be told is `undetermined`, with one of four new reasons, whatever a member matched to it.
- What is recorded: one that comes to lie outside is recorded once as `discharged`, told once, and is no live deadline; it is recorded anew once it is within again. Each reader is told this by the amounts that they see.
- `heldUses` can be asked by power. `slice/plans`: a phase that waits for a duty's first occurrence isn't started by one whose amount isn't known.

It is in two steps to be read apart: the forms, the derivation and the reads; then the recording (`recordPart`, `src/whom.ts`, `src/rests.ts`).

### Decided (technical, by the session; none of it Bob's words)

1. **The order of judging:** outside; the source not in force on the day; the event canceled; the source ended before the due date; the amount can't be told; the rest. An occurrence undetermined by its amount so reads `discharged` once its source ended, since nothing is owed either way, but not where what met it was in time.
2. **Who is told is kept beside what a change rests on (`Rests.told`), for every kind of source.** Before, it stood with the word on a law or an order, so a duty of a clause, a practice, a recommendation or a dependency had nowhere to keep it. Changes recorded before are read as they were.
3. **The documents of the amounts and the limits join the readings for each event apart, after those of the source,** since only four projects are told apart. *Tradeoff:* past four projects somebody may be told otherwise than they read now, never by a document they can't see.
4. **A recorded change says how its event lay (`derivation.heldAgainst`: the facts and `within`, `outside` or `undetermined`).** Whoever doesn't see every fact behind it is told how the event lies by those they see.
5. **A state that turns on an amount alone rests on no match.** Else a match to a hidden event would hide the change from a member, whose deadline would stand. *Tradeoff:* the change doesn't name the match; the occurrence does.
6. **A limit whose figure has several states is passed only where each state says so;** else `amount_unsettled`. `substrate/money` says of itself that it never tells which state counts, so there is no current one to take. *Tradeoff:* a limit that was corrected leaves the amounts between the two figures open until a member withdraws the wrong fact or states the limit again.
7. **`heldAgainst` names the amounts and what adjusts them, not the limits,** which the trigger names.
8. **A kind, phase or stage that is none is `arguments_malformed`,** not a word of its own; a stage that no amount of the kind or phase has is `condition_refused`.
9. **What went for one ground stays where another takes its place** (out of force, then in force but outside): `discharged` stands once, with the first why.
10. **An amount whose event is no occurrence for two different reasons to two readers is recorded an hour apart,** as a source's two grounds are already: a change's key has one row for each state and instant.

### Tradeoffs to know

- A duty with a limit warns of nothing until the amount is recorded; the page has to show those apart.
- Withdrawing the fact of a limit makes every occurrence of its duty undetermined; its words say that the limit has to be stated again.
- An amount from a table whose document is limited reads as not held in everybody's recorded changes, while the duty's page is right: a flaw notice on `factOf` of `substrate/money` asks for that document.

### Contract changes and who must act

`docs/engineering/slices/port/owed/b13-condition.md`: `ui/subjects` (the page and the form; until then a condition is reached by the op alone) and `substrate/datasets` (unit 3). Nobody else. The refusal `condition_refused`, the reasons and the words are in `edge/words`.

### Canon

Nothing is asked: `gswtca`, `2pb6vf` and the rest stand as folded (item 1057).

### Checks

`pnpm check` of `substrate/obligation-forms`, `substrate/obligations`, `slice/plans` and `edge/words`; the packages that read occurrences type-check. No case walks more than four projects, a limit's fact that is itself limited, a purge of an amount's document, or an adjustment through the store (its line of the table is tested): these were read in the code.

**Notices closed:** `nqabaj7kx` (`gswtca`: `conditionStands`, `condition.cases.ts`), `nh6zfbtq2` (`2pb6vf`, for this package: `heldUses` by power, `powers.cases.ts`). `n9s40my49` stays for unit 8.

# Unit 1 (item 1214): what an office's documents say of an act

A new package, beneath the tables: of a use of a power, the reason the office gave, what it decided and a waiver's terms; of an occurrence of a duty or a prohibition, the reason alone. Each stands in its source's own words with their passage, "none stated" is a member's word on one document, and "not looked for" is what a part reads where nobody has said either. Its ops are worded in `edge/words` and started by `app/plane`. No screen shows it yet, and no run of the assistant is given the tool to propose to it (both unit 5); the tables read it with unit 3.

No member picks whether a rule was followed: an occurrence takes a reason and no decision, and the codes of a decision say what the office did with the case (`xp48ts`, `mc3h9x`).

### Decided, as rulings (technical; each open to be overturned)
1. **A statement says whether its document is the office's own or another's that reports it** (`said`, required). A complaint's words are truly in its text, and would else be told as the office's own reason. *Tradeoff:* one more choice for the member.
2. **"None stated" of a use is taken only by a document that an attestation of its event cites.** Else reasons could be made missing by naming any document. It is asked again at each read, so one whose attestation a split moved to another event is left out. *Tradeoff:* the member attests the event by it first. Of an occurrence it can't be asked.
3. **What is said of a use is held by the event and the office.** One event can be linked to powers of two offices, and the one's reason is not the other's. *Tradeoff:* a power revised to be another office's brings nothing along. An office that was corrected and the one read in its place are one.
4. **Where a document's text can't be asked, the assistant's words are refused** (`texts_unreadable`); a member's are taken and marked.
5. **Whoever shows a decision, or a number made of it, leads to its words,** since the code is a reading that nothing can check. It stands in the contract as a duty of units 3 and 6.
6. **The same words said otherwise as to whose they are count as said already,** and the wrong one is withdrawn first, so that nothing is counted twice.
7. **Rows are changed in place, not written anew:** a withdrawal stands in its row, and what was read of an expunged document is emptied there, the row staying with its act, its document's id, who and when. Its removal so runs by the hold on the document itself.

By a line in the head, reasons that name a group are a column by race or the like once acts are counted by reason, and are held outside the team to what binds one (`ew2jnz`, `wg6dga`): a reading of Bob's items 1180, 1185 and 1207.

### Contract changes, and who must act
`substrate/office-acts` is new: nobody. It reads `heldUses` by `powers`, of unit 2, which must be merged first; this branch holds that branch.
The drawing's `Extract<Statement, …>` gave no type for a reason; it is `Statement & { part }` now.

### For the canon
None beyond what is folded (`0qkhff`, `xp48ts`). The package's entry `mkze59` may say "of the event and the office".

### Checks
The package's own tests: 10 cases in workerd (parts, none stated, occurrence and merge, two powers and two offices, two decisions and two members at once, a hidden document, expunging and limiting, a file that gives way while its proposal is taken up, kept texts, proposals), its shapes and its readings.
`app/plane` passes whole, so the program starts. `edge/words`: all but `test/bound.test.ts`, which waits for three things of unit 2's own (`Derivation` and `SourceUnread` of `substrate/obligation-forms`, and `condition_refused` of `substrate/interest-checks` in `test/read.ts`); of this package nothing is left there.

# The split (item 1220): `substrate/dataset-forms`

Nineteen types of `substrate/datasets` moved word for word beneath it, and it passes them on: no user changes a line, no table or code moves. Its contract was 88,769 bytes and would have passed 102,000 with unit 3; shortening alone saved 1,615. *Tradeoff:* a third contract to look in, and a column that changes is changed in the forms and told in datasets. The drawing: `docs/engineering/slices/splits/dataset-forms.md`. The canon's entry `xwr9r5` stands. No notice is closed by it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2V5FsWT1qzwwK4G9Qq
