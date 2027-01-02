# A duty to pay, and a payment whose amount nobody found (n52y6r719); and a payment that a later paper opens

Read at claude/sm-b27-old-rest 41c8738001 (holds b26-match). Nothing was run. `O` = packages/substrate/obligations, `F` = packages/substrate/obligation-forms.
**Two parts that don't need each other. Build A now. B is real, but reached by no screen: raise it as a notice, don't build it in this unit.**

# A. The amount that wasn't found

## 1. The rule
**A payment meets a duty only where each of its figures was found in the words cited for it, or that can't be told. Where one was found not to be there, the duty is not due yet until it is due, and "undetermined" after that, with the amount as the reason. It is "overdue" only where the money itself is still to come.**

- The third answer is there already: `matchCame` (O/src/came.ts:61) says "unsure" of a payment that is only proposed, encumbered or withdrawn. `datesBy` (O/src/occurrences.ts:856) makes of that pending, then undetermined. A figure nobody found is one more such case.
- Canon: `rqr2w3` ("of a figure proposed or adopted … it isn't known"); `nee22w` ("not due yet until it is due, and undetermined after that"); `8ghvb1` (with its reason); `6t0dsw` and `8vc2p7` (who is told).
- `s9p9w3` decides it, by its nearest like: "Where a calculation that counts such a figure measures whether a duty was met, that is undetermined once the duty was due." The same figure can't say less through a calculation than by itself. It also has "an amount … found not to have sets no duty running".

**This departs from the notice**, which would go on saying "met" with a doubt beside it. That would have one unfound figure meet a duty when matched, and leave it undetermined when counted. Canon that says so for a payment's amount in words doesn't exist yet; see "For Arch" in 7.

## 2. Who is told what
"Sees it" is whoever sees the payment's paper. **Whoever doesn't is told exactly what they are told today, everywhere:** the match isn't there for them (`matchSeen`), and they read "not due yet", then "overdue", with "nothing that you can see here meets it". So only the first reader has a before and after.

| Place | Now, to one who sees it | After |
|---|---|---|
| The duty's page (ui/subjects) | "met" or "met late", "What met it: A payment" | Before the due day "pending"; after it "undetermined, because an amount … wasn't found". "Matched to: A payment", with who said so, when and why. The link leads to the figure, whose page says already that the amount wasn't found and what to do |
| What is "Noticed" (`overdueNow`, slice/understanding) | not listed | not listed (overdue-now.ts:157 passes over everything but "no") |
| The notice that a duty came overdue | none | none. Where it was told before the match, it ends by the change to "undetermined" |
| Recorded changes | "met", cause "matched" | "undetermined"; cause "due_passed", or "matched" where it was overdue before |
| Live deadlines and the calendar | gone once "met" is recorded | stays live, as every pending, overdue or undetermined one does (`liveDeadlinesRead`) |
| A date of an action (slice/action-dates) | own word of a member | unchanged: it reads no match |
| A finding that cites the duty (question-reading) | stands on "met" | flagged once as `occurrence_moved`, as for any change; each by their own sight |
| Determinations, success records | read no state themselves | move only through that flag |
| A case (case-checks/cited.ts) | states the duty, who owes it and when; never "met" | the same. `ended.ts:112`: a "met" no longer hides that its law ended before the due day, so that is then stated |
| A letter's sentences (filings/worked-out.ts:91) | may rest on the day it was met | no day it was met, so no sentence rests on one |
| A plan whose phase starts at "met" | starts | doesn't start; one that waits for "undetermined" does. A phase that started keeps its recorded change (`changedTo`) |
| A table of an office's acts (datasets/occurrence-acts.ts) | counted "met" | a row "undetermined", with its reason. A frozen table stays as frozen |
| The assistant (`occurrencesOf`, `arisingIn`) | "met" | "undetermined" with the code; it can open the figure by `readFact` |
| `standsOn` | names the facts | the same (`takeFacts`), so nobody new may read the answer |

A calculation that meets the duty by its own rule still does, match or no match. An exception excuses it still.

## 3. Older rows, and what happens later
- **A fact recorded before it was asked** has `in_text` NULL, so "can't be told" (money/src/in-text.ts:30). It meets the duty, as today. No migration.
- **"Met" recorded before this change**: it stays in the order. The next pass records "undetermined" beside it, cause `source_changed` (`isDoubted`, O/src/rests.ts:524). Nothing is installed, so none exist.
- **Found later**: the text is asked once, as the figure is recorded (item 1390, 3). A second member's word lifts nothing. The way is the one its page gives: withdraw it, read it in again, match the duty to the new one. Then "met" or "met late" by the day, cause "matched". In between it is undetermined (`match_unsure`, since the figure was withdrawn).
- **Its paper goes**: the fact goes for everybody, and the match with it. The duty reads "overdue" again, with the note under it that something matched to it was removed (`matchRemoved`). That is so for every match; no change.
- **Its paper is limited afterward**: whoever no longer sees it reads as in 2.

## 4. Files and lines
None of the packages is Port's.

| File | Change | Lines |
|---|---|---|
| O/src/came.ts | `Came` gets `"unfound"`. `matchCame`: after the days were asked, a "yes" or "unsure" becomes "unfound" where a fact's `inText?.amount === false`, or that of the fact it was read from, down the chain (as analysis/src/unfound.ts does, but for the amount alone). "No" and "withdrawn" stand before it | 22 |
| O/src/occurrences.ts | 907: `isUntold` holds for it as for "unsure" (only while no calculation meets the duty); 911: its reason. Two sentences of doc | 8 |
| O/src/rests.ts | 377 (`lateStands`): "unfound" beside "unsure" and "withdrawn" | 1 |
| F/contract.ts | `UndeterminedReason` gets `paid_amount_not_found`; one sentence there and one on `Match` | 8 |
| packages/edge/words/…/substrate-obligations.ts | its words (below) | 1 |
| packages/ui/subjects/src/due-met.ts:99 | the code joins `UNSETTLED`, so that what was measured still shows | 1 |
| O/CLAUDE.md:57 | one sentence | 1 |

About **42 lines of code and doc, 70 of cases**. `matchRests(match, true)` keeps `isUnsure`, so no kept form changes, and `causeOf`, the told readings and the feed follow by themselves. `neighbours.ts:144` asks of events alone; `stands-on.ts:37` and `overdue-now.ts:157` are right as they are.

**Words:** "because an amount that it was said to be paid by wasn't found in the words cited for it, as they were read". It says nothing of the office.
**On `Match`:** "Where the amount of one was found not to be in the words cited for it (`inText`), it can't be told either (`paid_amount_not_found`)."
**Contract sizes:** O 99,958, unchanged: it passes the type on. F 58,986, to about 59,400. Money (99,988) and time (99,980) untouched.
**Order of the reasons:** the event's condition and a due day that wasn't found are said first, as now. A payment that is only planned, or withdrawn, says `match_unsure` before this. One unfound in amount and in day says the amount: the day then decides nothing.

## 5. Cases
**Old cases made untrue: none found.** Held against every test that matches a payment (ahead, event-withdrawn, figures-in-text, matched, occurrences, resting, transitions) and every one that fills the reader of figures. Only `O/test/workers/figures-in-text.cases.ts` does both, and its team lacks days there, not amounts (84–113): `amount` is null, so its four answers stand.

New, in a file of its own, `O/test/workers/unpaid.cases.ts`. Its team lacks "$1,234.00": give the reader `figure.value` as money keeps it, and look that up first.
1. Matched before it is due: "pending", the match answered. After it: "undetermined", `paid_amount_not_found`, `met` null, and `overdueNow` empty.
2. Two figures, one found and one not: the same. A planned one beside the unfound: `match_unsure`.
3. A figure read from the unfound one (`source: { fact }`): the same.
4. Its day still to come: "overdue". It is withdrawn: `match_unsure`. Matched to a good one: "met".
5. Its paper limited to A, with the pass run: Ann is told "pending undetermined", Bo "pending overdue", each once.
6. ui/subjects (matched-to.test.ts, one line): `matched-to`, and not `met-by`.

**Suites, once, by the reader:** substrate/obligations, substrate/obligation-forms, edge/words, ui/subjects. Types of whoever uses the union: no other package switches over every reason (searched).

## 6. Left out on purpose
- **The doubt beside "not due yet".** `s9p9w3` asks it for a day. Here "pending" says nothing untrue and the figure's page tells it, one press away. But a member isn't warned on the duty before it is due. It would take a field on `Occurrence`, like `isDueUnfound`. No screen offers to match a payment yet (due-met.ts sends `payment: null`), so it belongs to the unit that builds that form.
- **Whether the sum paid is the sum owed.** Nothing compares them; a new product direction.
- **A payment matched as an event** (the one way that a screen offers). The event met the duty; its figure isn't asked, here or before.
- **Another paper that gives the same amount.** The duty is matched to that figure; nothing is taken over by itself.
- **The year or day not found**: settled already (`due_day_not_found`).

# B. A payment opened by a later paper: real, and narrow

**For a figure read from a document it isn't true.** A fact has one source, kept with it (`sight_document`), and no act gives it another. `attestFigure` adds a word and no sight. That the same paper is later opened to all opens the match, as with an event: that is a deliberate act on that paper (b26-match has it so). The event that set the duty off is asked with its time for payments too (`rowsFor`).

**For a figure read from a table it is true.** Its sight is its binding, and one binding may be adopted over several declarations of the same bytes (datasets/src/tables.ts, `MONEY_BINDING`; `bindingRow`, ingest.ts:160).
1. Ann declares a payments table from a file limited to project A, adopts the binding, and has the facts written.
2. She matches a duty to the row that paid it: "Our source gave us the ledger early."
3. Later Bo, who isn't in A, captures the same file from the city's site. He declares it (same bytes, so the same table) and adopts the same roles: the same key, one more row.
4. `boundOf` now answers Bo. `factOf` gives him the facts, and `matchSeen` (occurrences.ts:615) the match: Ann's reason, her name and a time before his paper. He learns that a hidden project had it.

The same through a crosswalk declared again in the open (`unseenThrough`). The facts opening to Bo is right, since the bytes are his too; the match with its words isn't (`8vc2p7`, `p80hn5`).

**How grave:** weight 3 as a leak, but **nobody reaches it today**: no screen adopts a binding or matches a payment. It has to be mended before either is offered.

**The mend, for whoever builds it:** a payment's match is read by whoever could see each fact as it was made.
- `bindingResolver` (ingest.ts:533): `at` is the later of the first adoption that the call sees or saw (`state.saw`) and, of each crosswalk, the first declaration so seen. Money has no reader of `at` yet.
- Money offers `factSince(money, ctx, id)`: that `at`, or null for a document's fact. Its contract has 12 bytes left, so some 350 of prose must be cut first.
- `matchSeen` asks it where `match.at` is given: seen unless `since` is after it. The same second counts as seen, or what is adopted and matched in one second closes.
- The recording pass has to follow, as b26-match found: once the first paper is expunged, the whole record still reads the match and the limits don't. So `limitsOfMatches` (transitions.ts:160) needs the limits of the documents gone too, from datasets, by another function. **This is what makes it no small mend.**
- About 75 lines of code, 110 of cases, in datasets, money and obligations. Old cases to hold against it: datasets money.cases.ts:381 (`at`); the made-up bindings of O's support.ts:586 and analysis' stay right (`at` in January 2026).

# 7. What I decided
**A payment whose amount was found not to be in its paper meets no duty, and leaves none overdue.** The duty is not due yet until its day, and can't be told after it, with that reason; whoever doesn't see the payment reads as before.
*Tradeoff:* a true payment that a bad scan hides, or an amount typed wrongly by a cent, leaves the duty undetermined until somebody reads the figure in again and matches it. Nobody is told that by a message. Also an office that paid late is called late by nothing then. One unfound figure of several holds back all.
- **Where it can't be told, the duty stays "met".** *Tradeoff:* a wrong amount behind a scan still meets a duty; the figure's own page says that it can't be told. Else no scanned payment would meet any.
- **A reason of its own, not `match_unsure`.** That one says that it isn't known whether the payment happened, which sends the member to look for the wrong thing. *Tradeoff:* one more code.
- **Money still to come leaves the duty overdue**, though its amount wasn't found: by nobody's word was it paid. *Tradeoff:* none seen.
- **B is a notice, and isn't built here.** *Tradeoff:* a known leak stands until then, behind two screens that don't exist.

**For Arch, a fold under `s9p9w3` (and a pointer in `rqr2w3`):** "A duty matched to a payment whose amount its passage was found not to have is not due yet until it is due, and undetermined after that, with that reason."
**For Bob:** nothing. `s9p9w3`, `rqr2w3` and `8ghvb1` settle it.
**Undecided:** whether B's notice goes on `Match` (obligations) or on `bindingResolver` (datasets); I would take `Match`, with the steps above. The coordinator raises it: I raised none.
