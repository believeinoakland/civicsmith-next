# Like cases, units 1 and 2: the contracts on paper

Port B #8, 27 December 2026, for [`like-cases.md`](../port/owed/like-cases.md) (items 954 to 956, 973). Unit 1 is built (its rulings below are as built). Read on `main` at `35262cf58`; the rebuild (items 990, 991, 995, 1018) governs where the page differs. Brought in line on 27 December 2026 with pull request 1089 (an occurrence rests on whether its source was in force on the day that sets it off, [`b8-force.md`](../port/owed/b8-force.md)); and on 29 December with the end of a duty's source (items [1141](../../../harvest/rulings/1141.md), [1196](../../../harvest/rulings/1196.md)); the diff is against `main` at b656b4096.

| Contract | Bytes |
|---|---|
| `substrate/office-acts`, new: [`contract.ts`](../../../../packages/substrate/office-acts/contract.ts) | 42,016 |
| `substrate/obligation-forms`, by `like-cases-unit-2.diff` (built since; the drawing is on branch claude/sm-b13-like) | 35,627, then 48,369 |
| `substrate/obligations`, by the same | 96,520, then 94,994 |

A second reader has read both without the reasons below; what that changed is in them. The new contract type-checks. So does the diff with stand-ins for its three new functions; what broke then is named under "Who changes".

## Unit 1: rulings

1. **One statement is one row: act, part, words, passage.** The parts are the reason, the decision, and a waiver's scope, conditions and end. *Why:* each needs its own passage, and "none stated" is wanted of each (a waiver with no end is a finding of its own).
2. **What is said of a use is held of the event and of the office whose power it used, not of the pair of event and power.** It is asked by power and event, and is there only while that link stands. *Why:* the reason belongs to the act; an act that uses two powers would hold it twice and be corrected once (rule 12), and `freezeUses` makes one row of it. *Why the office too:* `linkUse` takes one event for powers of two offices, and what the one gave as its reason would read as the other's, by name. *Tradeoffs:* one letter that grants one thing and denies another needs two events; and a power revised to be another office's brings nothing along of what the first said.
   **What is said of an occurrence that an event set running is held of the duty and that event,** and not of the key alone (`ActHeld.startedBy`). *Why:* the key is made of the event's id, so a merge gives another, and the reason would read "not looked for" in silence.
3. **An occurrence takes a reason, never a decision.** The page gave it both. *Why:* what came of an occurrence is its state, worked out from the record; a member who wrote an outcome there would say whether the rule was followed (990, 991). An office that excused somebody made a decision of its own, held as a use of that power. *Tradeoff:* such a decision must be linked as a use before its reason can be compared.
4. **What the office did with a case is called its *decision*, not its outcome,** with codes of its own: granted, granted in part, denied, imposed, not imposed, other. The words stand beside it. *Why:* one word for both would sooner or later put them in one column.
5. **"None stated" is a member's word on one document they read.** It gives way, at the read, to a statement from any document the call sees. A reason the office gave only later counts as stated; the date of its document stands beside it. "Not looked for" is what a part reads where nobody said either. The assistant can't propose "none stated" (`g666ab`). Of a use, the document must be one that an attestation of its event cites (`not_of_the_act`), or a member could make reasons missing at will by naming the city's budget, and a count of them is made where nobody looks. *Tradeoff:* the member first attests the event by that document. Of an occurrence nothing can be asked so: what set it off isn't what the office did about it.
6. **No statement governs another.** Two reasons are both shown; two decisions that differ read `differ`. *Why:* choosing would be a judgment, and a later decision is another act (`reverses`). *Tradeoff:* a wrong one counts until somebody withdraws it.
7. **Whether the document's text holds the words is asked once, as they are given** (`registerTextReader`, filled with `textReader` of `intake/text`, as in `substrate/ties`), and kept with them (`inText`). The assistant's proposal is refused where it doesn't; a member's is taken and marked. Where the text can't be asked, the assistant's is refused too (`texts_unreadable`), since unproved words would be taken up with one press. *Why:* else a machine, or a member, could put a reason in the office's mouth (`g666ab`, 995). *Tradeoff:* a scan's text may be wrong, so a member's true quotation may be marked. Whatever goes out is still held to its quotations there (1018 (3)). Nor are telephone numbers or addresses looked for: the conditions of a permit name its property, and a quotation is no bulk copy (`vkn739`). *Tradeoff:* unit 6's look must cover these words too.
8. **Expunged, purged or its file replaced:** the words, passage, decision and day go, and the statement is answered to nobody from that commit; who said something of which act and when stays, and `removed` tells that something went. Hold, export, limiting to projects: as `substrate/norm-binding` has them.
9. **A statement is no row kind of the record, and is not searched for.** A finding cites the passage. *Tradeoff:* a statement has no page of its own.
10. **Nothing tells that a statement was left out for want of sight,** not to a package that asks either. *Turned down:* a mark (`unseen`) by which whoever prints a figure leaves it out: the figure left out would tell of the document, and what a hidden project holds counts for nothing elsewhere, and nothing says so (1023 (3)). *Tradeoff:* a figure on reasons may be printed though somebody in the team holds one more; it says in which documents it looked.
11. **Words kept inside the team are marked for a member too** (`membersOnly`), so a table made of them is kept as they are; to anybody else the statement names its document alone.
12. **It gives no feed.** *Why:* a frozen table that says "none stated" of an act whose reason was found since is told of by `frozenStands` of `substrate/datasets`, which hears of new acts and classes too; nobody else would read one.
13. **A statement says whether its document is the office's own or another's that tells what the office said** (`said`: `by_office`, `reported`). *Why:* the words of a complaint are truly in its text, and would else be told as the reason of the office. A reported one is stated, and a number counts it apart. *Tradeoff:* one more choice for the member, and a code that nothing can check but the document beside it.
14. **What says the same is judged by the words, the document, the decision and the day,** and not by `said`: one that only says otherwise whose words they are is refused, so that nobody is counted twice, and the wrong one is withdrawn first.

## Unit 2: rulings

1. **A condition's limit is a money fact the obligation cites, not a number in it** (`0ek1dp`). The figure is read once, with its passage, currency and standing. *Tradeoff:* a member records the limit as a fact first.
2. **It names which amount counts,** by kind, phase and stage. *Why:* an award's event has what was awarded and what was paid. *Tradeoff:* an amount recorded under another kind reads "not held"; the words must say of which kind. A stage that the kind never has is refused, since nothing would ever be held.
3. **`conditionStands` alone judges,** by the table in its comment. Nothing is added, netted or converted. Several amounts settle it only where each by itself does.
4. **Four new reasons** for `undetermined`, said before any other: `amount_not_held`, `currency_differs`, `amount_unsettled`, `limit_not_held`. A match doesn't turn such an occurrence to `met`: nothing may have been owed. Nor does one to an exception turn it to `discharged`; only a canceled event does. The match stays, and counts once the amount is held. Where the source is known not to have been in force on the day that sets it off there is no occurrence at all, whatever is known of the amount. Where it ended before the due date, such an occurrence reads `discharged` with `sourceEnded`, since nothing is owed either way; but where a match would have met it in time it stays undetermined, what was met being kept (1141 (6)).
5. **An event outside sets off no occurrence, and is listed** (`Occurrences.outside`) with the facts that put it there. *Why:* a case left out must not go unnoticed (956 (2)). *Turned down:* an occurrence that reads `discharged`, which would mix it with what an exception lawfully freed, and record a change for every small award. A change is recorded only of one that was recorded as an occurrence before (6). Such an event is there whether or not the source was in force that day, and never in `notOwed` as well, so each event has one place. It has what was recorded beside it, a member's match too, as `notOwed` has.
6. **When an amount or the condition changes, everything is derived anew at the next read;** the key stays, so matches and recorded changes stay with it.

   | Then, now | The occurrence | What was recorded |
   |---|---|---|
   | undetermined, within | takes its state; `source_changed` is recorded | stays |
   | undetermined, outside | is no more; stands in `outside` | stays; `discharged` is recorded once, by `source_changed`, and told in the feed |
   | within, outside | the same; `occurrenceAt` refuses it, with why | the same. "Overdue as known on 30 March" stays readable (`ar2gpe`); from the pass that records it `stateKnownOn` answers `discharged`, and it is no live deadline |
   | within, undetermined | undetermined; `source_changed` is recorded | stays |
   | outside, within or undetermined | takes its state again, under the same key, with its old match | its state is recorded anew, and noticed anew where it is overdue |

   *This is how `main` does it for a source found not to have been in force (1089),* and there is one mechanism for both. `recordPart` (`src/transitions.ts`) records `discharged` only where a change was recorded before and the last isn't that; one that is both outside and of a day out of force is recorded once; and one that is an occurrence again is recorded anew even where its state is `discharged`, its event having been canceled (`isTakenBack`, which must ask of the condition too). So `Rests` keeps, beside `force`, how the event lay and by which amounts. No state is added: `discharged` stands so in a recorded change alone, and the event itself has none (`gswtca`). *Why not nothing:* the last recorded state would go on reading "overdue" of what was never asked.

   *Who is told, as there:* each reading by the projects that the limited documents make (`readingsBy`, item 1196), the first four told apart. The documents of the event's amounts and of the limits join those of the source (`limitsBehind`), and each reading holds the event against the condition by the amounts that it sees, one it can't see being `amount_not_held`. So nobody loses a deadline by an amount they can't see, and nothing hints at one. *For the builder:* there a reading parts from another only in whether anything is owed; here each may have a state of its own, so `stands` is worked out for each reading, and `isLacking` compares by it.

   *`overdueNoticed` keeps the change to "overdue",* as it keeps every one since moved on; what stands overdue now is `overdueNow`'s to say.

7. **An amended amount.** A corrected figure is another state of the same one: if the states lie on two sides, `amount_unsettled`, until the wrong fact is withdrawn. A later change to a contract, held as an adjustment that concerns the award, does the same; held on an event of its own, it moves nothing here. So a contract raised past the limit afterward is not caught by an award's duty: that is a duty with the amendment as its trigger.
8. **A changed threshold** is a new version of the source, and an obligation of its own. The old one gives no occurrence for an act on whose day its source is known to have ended: a norm or an order is asked of the day that sets the occurrence off, the act's own or the due date where that comes first (1089). Where that isn't known the occurrence keeps the state that its dates and matches give it, and `derivation.sourceInForce` says so beside it. So no act is held to both versions, once the old one's end is recorded; until then an act may stand under each, and under the old one it is told that this isn't known.
9. **`heldUses` can be asked by power** (`powers`, left out by those who ask today). *Why:* a member chooses a power or a provision; by office alone, one with over 5,000 uses is refused though the power has ten.
10. **The forms of a list of occurrences move to `substrate/obligation-forms`** (`SourceUnread`, `NotOwed`, `EventOutside`, `Occurrences`), and `substrate/obligations` passes them on, so nobody who uses them changes a line. *Why:* with the diff it would come to 100,200 bytes. Whatever comes next needs the second cut first, drawn in [`splits/obligations.md`](../splits/obligations.md).

## Who changes (unit 2)

| Package | What |
|---|---|
| `edge/words` | Must: four reasons and `condition_refused`. It stops compiling until then. New words of unit 1 with that unit |
| `slice/plans` | Must, in `readFrom` (`src/phases.ts`): a phase that waits for a duty's first occurrence would take one that is only undetermined by its amount for the first, and wait on it for good. Leave out those whose reason is in `CONDITION_UNDETERMINED`, and count the list as not whole, as it does for those with no date. A phase on a named one reads `discharged` once its event has come to lie outside, as it does where the source is found not to have been in force (1089), and is treated alike |
| `ui/subjects` | The page of a duty says the condition, the amounts and those outside. Its reads of `Occurrences` compile unchanged. Its two revisions send only what they change, so they drop no condition |
| `slice/case-checks`, `slice/case-evidence`, `slice/filings`, `slice/question-reading`, `app/plane` (`offices.ts`) | They compile, and treat one refused by `occurrenceAt` as one no longer given. Whoever prints an occurrence should print the condition and amount it rests on: with unit 6 |
| `slice/understanding` | Nothing: `overdueNow` never has an undetermined one. `slice/reevaluation`: nothing, it hears of the change by `state_recorded` |
| `slice/watches` | Nothing: it reads whether a duty stands and who sees it (`obligationOf`, `dutiesOutside`), and both take the limits' facts in by `moneyFactsIn` |
| `substrate/analysis`, `substrate/patterns`, `slice/action-dates` | Nothing |

Within `substrate/obligations`, five places read `performance.moneyFacts` for what a duty rests on and must ask `moneyFactsIn` (`src/held.ts` twice, `src/fields.ts` twice, `src/behind.ts`; `src/model-uses.ts` gets the new shape); `src/money.ts` and `src/matching.ts` stay with the performance. `amountNamed` needs no change: no key of a condition is one it refuses. `substrate/obligation-forms` comes to depend on `found/calc`.

## What units 3 and 4 may rest on

- **A use:** `heldUses` (by `powers`, those whose source is the provision), then `saidOfActs` for up to 5,000 at once, without waiting. Columns: `reason` (each statement's words, joined by "; "), `decision` (`decided`; `differ` is undetermined). **An occurrence:** `occurrencesFor`, then `saidOfActs` for its reason. An act on whose day the source is known not to have been in force is no occurrence: it is taken from the events themselves (unit 3, ruling 3).
- **Three answers, never two:** stated, none stated, not looked for. Reasons missing are counted from the second alone, with the third beside them.
- **Counted apart:** those on whose day the source wasn't in force, or of which that isn't known (of a use by `obligationOf`, once for each day; of an occurrence by `derivation.sourceInForce`, and the first are none); `outside` (the rule asked nothing), `CONDITION_UNDETERMINED` (not known whether it asked), the other undetermined ones, `pending`, `discharged`.
- **Sight:** each cell rests on `cites.document` of its statements, or `document` of a "none stated". Where one says `membersOnly`, the table is kept inside the team.
- **The provision** is the power's or duty's own source (`obligationOf`), at its version.
- **A stale table** is told by `frozenStands` (unit 3).
- **An act taken back** still reads as decided: the event that reverses it (`substrate/time`) is told beside it, and is an act of its own.
- **Unit 4** asks nothing of these packages: it reads tables.
- **Decided, by the rebuild:** the table carries a duty's `state` under its own name, never as "followed", and never in one column with `decision`. The page says so now.

## Canon, for Arch

**New package key,** under `prhh8k`, tier substrate:

- *Title:* `substrate/office-acts`: what an office said and decided on one act
- *Text:* What documents state of one act of an office: the reason it gave, what it decided, and of a waiver its scope, conditions and end, each in the source's words with its passage; and a member's word that a document they read states none. An assistant's proposal is refused where the document's text doesn't hold its words. An act is a use of a power or an occurrence of an obligation, both held by `substrate/obligations`. It lists no acts, measures nothing, and never says whether a rule was followed.
- *Why:* Held with the obligations, it would pass the size that a contract is held to; and what an office says of its act has another source than the act.
- *Implements:* `ka8qc0`, `g666ab`, `5cajqx`.

**New rules,** each with its reason:

- Under `65y5rs`: *That an office stated no reason is a member's word on a document they read.* "It names the document. Where nobody has looked, that is what is shown, and never that no reason was given. A machine never says that none was." Why: silence of the record isn't silence of the office.
- Under `65y5rs`: *What an office decided in a case is never told as whether a rule was followed.* "Granted or denied is what the office did, in its document's words. Whether that followed a rule is decided by the evidence (`mc3h9x`). The two never share a name, a column or a count." Why: a denial can follow a rule, and a grant can break one.
- Under `2bd3mr`: *An event may set an obligation running only where an amount held of it lies within stated limits.* "Each limit is a money fact that the obligation cites. An event outside is listed apart and has no state; one of which it can't be told is undetermined, with why, whatever a member matched to it." Why: "over $50,000" is part of what a policy asks.
- Under `4xbafs`: *A table of a duty's occurrences gives their states, and never says that the duty was followed.* "It says for how many acts one that meets the duty is held, in time or late, and for how many none. A match is a member's act, and an overdue occurrence raises a question. A share of acts that followed a rule counts only acts of which Civicsmith has stated it. An act on whose day the duty's source wasn't in force, or that lies outside its limits, is counted apart." Why: else a member's word would pass for what the evidence shows.

**Reworded:** `q74d9r`, levels: 7 `office-acts`; 8 `datasets`; 9 `analysis`; 10 `like-cases`, `patterns`. `k7jj2s`: nothing. **Sent with it:** `ka8qc0` and `0ek1dp` stand as they are.

**For Bob:** nothing. Every point here follows from his rulings or is technical.

## For the builders

- Two that meet: two members stating the same at once (the second is `already_said`); a document or its file going while a statement waits (judged again as it writes); a use unlinked meanwhile (`act_unknown`).
- A use is looked up by `heldUses` with its power, one call for all the acts of a power; an occurrence by `occurrenceAt`. So unit 1's code needs `powers` of unit 2: 2 lands first, or 1 brings that line along.
- What was said of an event merged since is found by `Event.aliases`, one `eventOf` for each act, as `freezeUses` asks one already. `inText` is asked before the transaction begins, and the rest judged again in it.
- `packages/substrate/office-acts` has its contract, `package.json` and `tsconfig.json` alone, with its lines in `pnpm-lock.yaml`. Its `CLAUDE.md` waits for the key. Every item is `declare const` until it is bound to code.
- One order as an occurrence is derived: outside the condition, then `outside`; else the source known not to have been in force, then none; else whether the amount can be told; else the rest. `deriveAll` and `occurrenceAt` of `main` judge the second already (`isOwed`).
- First tests: the table of a part; the table of an event against a condition, line by line, one of them on a day after the source ended; each row of the table of what changes.
