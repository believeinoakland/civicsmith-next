# Like cases and what a government is held to, the ground: whom a norm binds, which acts a duty covers, what an office's own documents say of an act, and how uses of a policy are counted

Units 9a, 7, 2 and 1 of [like cases](docs/engineering/slices/port/owed/like-cases.md) and [held to](docs/engineering/slices/port/owed/held-to.md) (items 1211 to 1214; Bob's item 954), and the split of `substrate/datasets` that unit 3 needs (item 1220). They lie low in the tiers and rest on each other, so they land together and the suites above run once. Each contract was read blind on paper before its code, and each unit's code by somebody other than its writer; the readers' own mends were read by the coordinator.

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
5. **A state that turns on an amount alone rests on no match.** Else a match to a hidden event would hide the change from a member, whose deadline would stand. Where the source ended and what met it in time alone keeps it open, the change does rest on that match, and goes to whoever sees it: else "undetermined" would hint at a hidden match. *Tradeoff:* the change doesn't name the match; the occurrence does.
6. **A limit whose figure has several states is passed only where each state says so;** else `amount_unsettled`. `substrate/money` says of itself that it never tells which state counts, so there is no current one to take. *Tradeoff:* a limit that was corrected leaves the amounts between the two figures open until a member withdraws the wrong fact or states the limit again.
7. **`heldAgainst` names the amounts and what adjusts them, not the limits,** which the trigger names.
8. **A kind, phase or stage that is none is `arguments_malformed`,** not a word of its own; a stage that no amount of the kind or phase has is `condition_refused`.
9. **What went for one ground stays where another takes its place** (out of force, then in force but outside): `discharged` stands once, with the first why.
10. **An amount whose event is no occurrence for two different reasons to two readers is recorded an hour apart,** as a source's two grounds are already: a change's key has one row for each state and instant.

11. **`standsOn` answers at once all that must be seen to be told the source's answer for some days, an occurrence's state, or that an event lies outside:** norms, documents, events and the calculation that counted. A money fact of a table and an item of a trigger source stand by their own ids, since their documents aren't told here. For unit 3's tables, which are shown to others later.

### Tradeoffs to know

- A duty with a limit warns of nothing until the amount is recorded; the page has to show those apart.
- Withdrawing the fact of a limit makes every occurrence of its duty undetermined; its words say that the limit has to be stated again.
- An amount from a table whose document is limited reads as not held in everybody's recorded changes, while the duty's page is right: a flaw notice on `factOf` of `substrate/money` asks for that document.

### Contract changes and who must act

`docs/engineering/slices/port/owed/b13-condition.md`: `ui/subjects` (the page and the form; until then a condition is reached by the op alone) `substrate/datasets` (unit 3), `slice/question-reading` and `slice/case-evidence` (a leg on such an occurrence takes the amount in) and `slice/filings` (nothing is said to be withheld from whoever is told why an event lies outside). Nobody else. The refusal `condition_refused`, the reasons and the words are in `edge/words`.

### Canon

Nothing is asked: `gswtca`, `2pb6vf` and the rest stand as folded (item 1057).

### Checks

`pnpm check` of `substrate/obligation-forms`, `substrate/obligations`, `slice/plans` and `edge/words`; the packages that read occurrences type-check. A second reader's mends ran `substrate/obligations` and `edge/words` once more. No case walks more than four projects, a limit's fact that is itself limited, a purge of an amount's document, or an adjustment through the store (its line of the table is tested): these were read in the code.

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

# The screens of units 7 and 2, in ui/subjects

The screens of units 7 and 2 (items 1212 and 1213). It lands with both.

**On a rule's page** (`standard-outside.ts`): the offices that relied on it, each with the decision, and those outside it or outside all that its body makes and adopts, with the kinds of rule and the days the passage names. Each has its passage, who recorded it, when and why, and can be withdrawn. Two forms add to them; an office's decision is chosen from its events, 500 to a page. What went with a letter or a document is said. **On an office's or a body's page** (`person-outside.ts`): what it is outside of, and a form that takes one rule, or a body with every kind of rule or the kinds named. Both pages say that neither record changes yet whether a rule is said to bind an office.

**On a duty's page** (`due-limits.ts`): its limits with their figures and sources, and which amount counts; beside each time it falls due, the amount and how it lies; apart from these, by name, the acts whose amount doesn't settle it, and those outside the limits, with what a member had matched. A form states limits, and one act takes them away.

**Decided here** (technical, by the session; none of it Bob's words)

1. **Reliances and offices outside stand in a section of their own,** not under "Whom it binds", and count for nothing in "nothing recorded says whom it binds", since `binds` goes by neither.
2. **A reliance is offered on a policy and a commitment alone, an office outside on any rule but a court's or an agency's decision,** as the package takes them. *Tradeoff:* elsewhere the page doesn't say why the form is missing.
3. **Which kinds of rule a body's record covers is asked outright.** Leaving it out sends nothing, so "every kind" is never taken by silence.
4. **A limit's figure is chosen from those already read in a document** that the member finds, never typed: an obligation holds no amount. *Tradeoff:* a figure not read in yet is entered on the Money trail first.
5. **Whether just that amount counts, and which kind, phase and stage of amount, must each be said;** "any" is a choice, not what silence means.
6. **The act reads the duty again before it sends,** so what another member changed of its trigger stays.
7. **`SCREEN_WORDS` of `edge/words` is typed as two lists joined.** As one inferred type it grew past the length the compiler writes down (TS7056), so no more words could be added. A key written in both lists still doesn't compile. *Tradeoff:* it buys some 60 KB of words; after that the file has to be split.

**Not there, and not asked by the canon:** an office's own page doesn't list what it relied on. `t780te` asks for reliances on the rule's page and `pex8b5` for the act there; `eznhp2` and `m2h4y2` say what a reliance does, not where it is listed. `substrate/norm-binding` has no read of reliances by office.

**Contract changes:** none. Who must act: nobody.

**For the canon:** nothing.

**Checks:** `pnpm check packages/ui/subjects packages/edge/words` once, with both units and main merged in: `edge/words` passed; three tests of `ui/subjects` failed on fixtures that named no trigger or participants, and that package passed after the fixtures were mended. A second reader's mend (an office's events by pages, the acts named) was checked once more by `pnpm check packages/ui/subjects`: passed. Nobody has seen these pages in a browser.

**Notices closed:** `nd2a8kndz` (`pex8b5`: both acts, `standard-outside.ts`), `nsd1gjnzk` (`t780te`: both lists, and their test), and the two contract notices to `ui/subjects` that units 7 and 2 raise as they merge. `n9f3syks1` (`m2h4y2`) stays for unit 8, which makes these records count.

# Unit 9a (item 1211): the counting

Unit 9a of "what a government is held to" (item 1211): the new pure package `slice/use-counts`. It counts how often an office followed a policy and what the acts left out have in common, and holds the one place where such a count is worded. A team's page, a case and a stranger's checker will run the same code. Nobody uses it yet.

**What was built**
- `countsAs`, `countUse`: each act counts by what the evidence shows of it, on the part of the policy that the list asks about. An act whose outcome speaks of another part can't be told.
- `groupsOutside`: how numbers by race, ethnicity, sex, age or the like are told outside the team.
- `besideEarlier`: whether they may be told beside what is public already. Both ask one judgement (`nobodySingledOut`). `src/groups.ts` has the proof, by reasoning, that neither anybody's group nor a number of one to nine people can be worked out: not from the numbers, not from which groups were joined, not from several editions side by side, and not from an edition that says it gives none.
- `countUse` gives the team alone the columns that no edition may mention (`keptBack`).
- `useSays`, `columnCalled`: the words.
- `edge/words` names the package's types of codes. None of them needs words there.

**Rulings on numbers of people (sessions' readings, for Bob to overturn)**

They rest on "Other numbers only where nobody can be singled out" (item 1109, option 2) and on `rh116q`.

1. *People alike in all their acts cover one another.* The ten is of different people, and the numbers told are of acts. People with as many acts in each number are alike; of each group they are none, or ten or more, and they are of two groups at least. Those with several acts whom fewer than twenty are like, such as a vendor with three contracts, don't stop the column where all their acts together would fit into either of two groups with ten to spare. *Tradeoff:* where a few vendors hold most of the acts, or a panel has people of many patterns, no such column is given. A search for a place for each person gave more columns, but told small numbers: of 25 people with two acts each, how many of the five with two approvals are of one group.
2. *An act of which it isn't known who the person is has no group.* How many there are, and what came of them, is told apart from the groups, whatever a document says of the group. *Tradeoff:* a group that a document states of somebody unnamed isn't counted outside the team. The other way, to count it, would let one unknown person be ten.
3. *A number isn't given where the way of joining would tell it.* More values are joined, or the column isn't given. *Tradeoff:* a few columns fall out whose numbers look harmless, also one where all who came out in one way are among those joined.
4. *Those of whom no document states a group are no cover for one.* Where all who were refused are of one group or "not stated", the column isn't given. *Tradeoff:* fewer columns.
5. *A corrected outcome can be told anew.* `8g2s0y` asks for ten "in every group that changed". When 20 acts go from followed to not followed, 10 in each of two groups, no group has more or fewer people, and only its numbers changed. That is read as allowed, since it is what Bob was asked and answered. A number that didn't change is no hindrance.
6. *Beside what is public, the ten holds of every number told, and of each part by itself:* of the acts that came, of those that dropped out, of those corrected in one way, each by group. So ten that came and ten that left don't hide one another, and the sum of two quarters can't leave one act over. More is refused than Bob's ten alone would: a change that lies whole in one stated group; another column of people; other values joined over the same acts. *Tradeoff:* a rightful correction is told in words more often than in numbers. The other way is to go by the ten alone: then a year published after three months could tell the race of every person added, whom the case names.
7. *Editions with a person in common are compared too, not only those with an act in common.* Of 50 vendors who all came out alike in two years but one, the two years' numbers side by side would tell that one's group. Beside what is public everybody needs people alike in all these editions. *Tradeoff:* where the same vendors come back each year, a later year's column is given only if ten or more of each group changed alike, or nobody did. Editions that hang together only through another are compared as well, and what the same edition tells before.
8. *Whom a case names beside such a fact, with a reason (item 1185), is counted as everybody is.* *Tradeoff:* a reader can take that person off the group's number. The case tells that one itself.
9. *An edition that gives no numbers tells of people too.* If the first says it gives none for 39 people, and the next, with one more, tells ten and thirty, that one is of the ten. So where nothing is public before it, an edition doesn't mention that the column was kept back; the team alone sees it, and among the columns nobody counted by no column of people is named, whether anybody did or not. *Tradeoff:* a reader can't tell it from a column nobody asked for. Where it must be said, since numbers are public already (item 1109), that edition is compared from then on like one with numbers. *Tradeoff:* after it, numbers over those acts are seldom given again.
10. *One reason is told, whichever failed:* by themselves or side by side with those that are public, they could tell of a person. And once a column of people is told, each further one is said to be left out for that, whether it could have been told or not. *Tradeoff:* the reader learns less of why.
11. *That earlier numbers were counted wrongly is said where an act of them counts as something else today, or is of another group by what a document states,* also where the changes even out: silence would tell that those corrected are of one group. *Tradeoff:* it is then said of numbers that come out the same.

**Other rulings**
- `countUse` is given what is public for each column of people and judges it itself, so the first column that can really be told is told.
- The words name the policy and the office first, each in quotation marks, and always say what the policy's own limits are. They say of a part "On that", and of the whole that this speaks of all that the policy asks.
- The handling of quotation marks is the same as in `slice/case-facts`, copied, since that package doesn't give it out. *Tradeoff:* two places to change together, which this package's `CLAUDE.md` says.

**Contract:** new; no contract that somebody uses changed, so nobody must act. What units 4, 6, 9b, 10a and 10b must give it is on `docs/engineering/slices/port/owed/b13-use-counts.md`.

**Texts the canon needs** (for Arch)
- `8g2s0y`: that the number of a group's people may stay the same while what came of them changed; that editions with a person in common are compared too; and the grounds of ruling 6 beside the ten.
- `8g2s0y` too: that an edition which says it gives no numbers is compared like one with numbers, and that one with nothing public before it doesn't mention the column.
- `rh116q`: that the ten is of different people, that no number of one to nine people may be worked out, and rulings 1 and 9.
- `7xt021`: outside the team, those not stated don't hide a group, and acts of which it isn't known who the person is are told apart.

**Checks:** `pnpm check packages/slice/use-counts packages/edge/words` passed on the last code; only comments changed since. No notice is open on the package, and none is closed.

# The split (item 1220): `substrate/dataset-forms`

Nineteen types of `substrate/datasets` moved word for word beneath it, and it passes them on: no user changes a line, no table or code moves. Its contract was 88,769 bytes and would have passed 102,000 with unit 3; shortening alone saved 1,615. *Tradeoff:* a third contract to look in, and a column that changes is changed in the forms and told in datasets. The drawing: `docs/engineering/slices/splits/dataset-forms.md`. The canon's entry `xwr9r5` stands. No notice is closed by it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
