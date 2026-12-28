# Audit of the code against the duality: evidence supports everything in a published case; the member has the final say on what goes in

Asked for by Bob on 27 December 2026 (`qfahwq7eq`). A reading by a worker of the discussion session, read only: its findings and proposals are nobody's decision. The other half is [`duality-canon.md`](duality-canon.md).

Kinds: **A** something unsupported can enter a published case; **B** something enters that no member chose, or that can't be taken out; **C** something supported is refused or needs another's leave; **D** a member decides what is true; **E** the evidence, Civicsmith or an AI decides what goes in; **F** which member has the final say; **G** evidence that cuts the other way is left out; **H** a condition isn't stated.

**Bob's answers since govern over what stands below:** see the table at the head of [`duality-canon.md`](duality-canon.md). They turn over what finding 4 proposes, and settle 8 and 11.

Repository `/home/user/civicsmith-next`, `main` at d406ac5d, read on 27-28 December 2026. Nothing was changed, built or run; what is said of behavior is read from the code. Paths are under `packages/`. Condition 1 = the evidence supports it. Condition 2 = the member has the final say.

## How a case is put together, checked and signed today

1. **A finding.** A member writes a version of an answer (a claim with legs, each "supports" or "cuts against") and concludes on it for the project. Any joined member with the right to contribute may (`slice/project-stances/src/acts.ts:46`, `actingIn(..., "member")`). It is refused without a claim, without any leg, with an uncleared hunch, or with words that say a rule was broken or followed.
2. **A determination.** Any joined member may set an act beside rules, on findings (`slice/determinations`). No act takes an outcome: `slice/norm-answers` works it out from what is laid before a fixed list.
3. **A draft.** Any joined member writes any part of it: title, account, statements, findings and roles, what was left out, people, comments (`slice/case-drafts`). Only the acknowledgment is an owner's (`src/drafting.ts:195`). The AI may propose the account, what changed, and flags. It changes nothing itself.
4. **Composing.** `slice/case-checks/src/compose.ts` takes the draft's words and adds from the record: documents, calculations, timeline, the team's outward acts, what was searched, bias statements, contradictions, stakes, ties, determinations, outcomes carried, which parts a machine drafted, and the edition before.
5. **Checking.** `slice/case-judging` judges the document, `slice/case-checks` holds it to the record, `slice/publication` checks again.
6. **Preparing and signing.** An owner prepares; that same owner alone signs, after being shown the whole text ("This is the page word for word. Read it to the end before you sign.", `edge/words/src/words/screens.ts:12047`). No vote. The last look is repeated right before publishing.

**Where condition 1 is enforced:** `checkSentences` (`slice/case-judging/src/sentences.ts`) over the account and the six statements, and over the words of determinations and outcomes (`checks.ts:98-135`); passages against documents; grades and calculations worked out again; outcomes of rules by `stateRule`. `checkSentences` looks for quotations, dates, figures and names that no cite holds, and for denials of a claim. By its own contract it does not show that a sentence is supported.

**Where condition 2 is enforced:** by the draft (members choose findings and words), by AI writing being proposals only, and by the owner's signature on a text they have seen. So nothing is published unseen. But the owner's choice over the parts composed from the record is all or nothing: sign, or don't.

## Findings, by weight

### 1. A finding's claim is never held to its evidence, and then counts as evidence itself (A)
- `slice/citing/src/concluding.ts:77-78`: only `if (claim === null)` and `if (version.legs.length === 0)`. `slice/project-stances/src/acts.ts` `versionConcluded` asks the same. After that only accusing words are judged. `slice/citing` and `slice/project-stances` never call `checkSentences`.
- In the case, `claim` is looked at by `benchmark_called_violation` and `words_accuse` alone. `finding_text_differs` and `finding_moved` hold it to the record's version, not to its legs.
- `slice/case-document/src/evidence.ts:328-329` gives `finding.question, finding.claim` as what a cite of a finding holds. So a sentence that repeats the claim, or a figure standing only in the **question**, passes.
- *Example:* a leg quotes an invoice of $10,000. The claim reads "The city paid Acme $4 million". It is concluded. The account says the same, cites the finding, and passes. The case prints $4 million twice.
- *Change:* hold a claim to what its legs hold, by the same `checkSentences`, as it is concluded and again in the case; take the question out of what a finding "holds"; let a sentence that cites a finding be checked against that finding's legs for figures, dates, names and quotations. *Size:* several (`citing`, `project-stances`, `case-document`, `case-judging`; the checker bundles the last two). A changed check is free only while the format's version 1 is open, that is before a first case is signed. *Planned:* no; not found in any page read.

### 2. A claim with nothing for it can be a finding (A)
- The only test is on the number of legs, whatever their role (as above). `slice/basis/src/method-1.ts:215` skips legs that cut against, so strength is "unrated"; `finding_below_bar` finds nothing where no bar is set (`basis/src/grading.ts:76`, `if (bar === null) return { stands: "no_bar" }`), and is never asked of a supporting finding.
- *Example:* "The council never discussed the contract" with one leg, the minutes that show the discussion, marked "cuts against". It can be published; with no bar set, even as the finding the case rests on.
- *Change:* ask for at least one supporting leg to conclude and to publish. *Size:* small, two or three packages (`citing`, `project-stances`, a check in `case-judging`). *Planned:* no.

### 3. A later edition must state every live determination on its findings; nobody can leave one out (B, F)
- `slice/success-records/src/for-cases.ts:162`: `else if (is === "live") this.#placeOf(determination);` puts each in. `slice/case-judging/contract.ts` (about 571): refused where "a determination of the project's on a finding of this case, published before, is left out though it stands". `slice/case-checks/src/checks.ts:349` enforces it.
- Drafts have no part that names determinations to state or omit. A determination cannot be withdrawn: only another takes its place. Ways out: drop the finding, set another determination on other findings in its place, or don't publish.
- Any joined member can start one: `slice/determinations/contract.ts:637`, "It waits for no other member." It voids an owner's held case (`determination_changed`).
- *Example:* edition 1 is about what a contract cost. A colleague sets the signing beside the council-vote rule. Edition 2, meant to correct one figure, must now carry that act and Civicsmith's statement on the rule, or drop the finding.
- *Supported by the evidence:* yes. *Chosen:* no. The owner sees it before signing, but can't take it out.
- *Change:* a draft part by which the publisher chooses which acts go in; one left out is told to the owner and named in the case as left out. What stays forced is the wording and the outcome of whatever is stated. *Size:* several (`case-drafts`, `case-check-forms`, `case-checks`, `success-records`, `case-judging`, `ui/case`, words; canon `q97db6` says it "goes with the case's next edition"). *Planned:* no. **6b-2 rewrites this very code and keeps the behavior**: `docs/engineering/slices/contracts/case-held-answers.md` §7 says "nothing here words an outcome, or chooses which of them a case has". Cheapest to settle before 6b-2 lands.

### 4. Opinions, questions and "own reasons" need cite nothing (A)
- `slice/case-judging/src/sentences.ts:298`: `if (sentence.cites.length === 0 && sentence.as === "fact")` is the only case refused. Contract line 88: "An opinion, a question or the team's own reason need cite nothing."
- In the account a "reason" is treated as a fact (`checks.ts:118`), but an opinion or a question isn't. In the six statements all three pass. The AI may propose opinions and questions (`case-drafts/src/model-uses.ts`, "Whether it states a fact, an opinion or a question").
- *Example:* "The council doesn't care about small businesses", marked an opinion, with no cite. It has no figure, name or accusing word, so it is published, labeled "stated as opinion".
- Against condition 1 as Bob worded it, and against item 990, "no narratives, only statements of fact/evidence". The label is honest, but the sentence is unsupported.
- *Change:* for Bob: refuse opinions and questions in a case, or ask at least one cite. A team's own reason for choosing its subject is of another kind and could stay. *Size:* small in code (`case-judging`, `case-drafts`, `ui/case`, words). *Planned:* no.

### 5. A sentence of fact passes with any cite, if it holds no figure, date, name or quotation (A)
- `sentences.ts:300-330`; `case-judging/contract.ts:90` onward: "it is not thereby shown to be true or well argued". Nobody is asked to say that the cite shows the sentence.
- A flag that "what they cite does not support" a sentence, raised by a member or the AI, is shown beside the draft (`ui/case/src/case-suggested.ts:182`). Nothing in `case-checks`, `case-preparation` or the signing screens reads an open flag. The canon (`brt1ka`) says of a flagged sentence that "the member ties it to evidence or removes it".
- *Example:* "Staff warned the council beforehand", citing an invoice. It passes. The assistant flags it; the owner who prepares isn't told.
- *Change:* no program can judge meaning, so the honest mend is (a) tell the owner of every open flag as a notice before signing, and (b) say in the words that the check finds figures and names, not support. *Size:* (a) `case-check-forms`, `case-checks`, words; (b) words. A stop on open flags would let a machine refuse a member's words, against condition 2: not proposed. *Planned:* no.

### 6. Members' own words bear each other out (A)
- `slice/case-document/src/evidence.ts:493` `texts(exclusion.what, exclusion.why)`; `:517` `publisherSays`; `:489` `look.asked` (the words of a search); also a bias statement's text, a declared outcome's words, the earlier edition's claims. Each counts as what a cite holds.
- `:538` `names: [document.title, ...]`: a name in the title may be used in any sentence whatever it cites. The title itself is checked for accusing words and "violated" alone.
- *Example:* the list of what was left out says "An invoice for $2 million that we didn't get". The account says "There is an invoice for $2 million", cites that entry, and passes.
- *Change:* what a member wrote bears out only a sentence about what the team says or did; hold the title to what the relied-on findings hold. *Size:* two packages (`case-document`, `case-judging`). *Planned:* no.

### 7. Texts of the case that nothing holds to evidence (A)
By the table `WHOSE` in `slice/case-judging/src/accusing.ts`, these are judged for accusing words only: `title`, `exclusions[].what/why`, `contradictions[].publisherSays`, `calculations[].disclosed` and `methodNote`, `chain[].grounds[].statement`, `falsifier`, `relatedWork[]`.
- *Example (title):* "How Oakland lost $9 million on parking", over findings that show $900,000.
- *Example (related work):* `case-drafts/src/judge.ts:361` checks form alone, so a title and an address nobody opened can be printed.
- *Change:* run the sentence check on the title, the publisher's words on a contradiction, a disclosure and exclusions that state figures or names. *Size:* one or two packages. *Planned:* no.

### 8. Contrary evidence can be dropped, and the case doesn't say so (G)
- `slice/citing/contract.ts:402-408`: "Any member who may contribute withdraws any leg", with a reason that stays inside; or a version is written without the leg. `slice/case-checks` composes from the version concluded on alone. No `CaseNotice` in `case-check-forms/contract.ts` tells the owner of a contrary leg withdrawn or left out of that version.
- What does hold: a contrary leg that is in the version always travels and is labeled; a conflict the record has recognized must be disclosed; before a rule's question every tied document is laid or left out with a reason, and the case prints that; what was left out must be stated for each edition.
- That statement is free text. The screen offers "If it leaves nothing important out, say so in a sentence." (`edge/words/.../screens.ts:11440`), and such a sentence, marked as the team's own reason, passes with no cite.
- *Example:* a memo that contradicts the finding is withdrawn as a leg. The case says "We left nothing important out." Neither the reader nor the owner who signs is told.
- *Change:* leaving it out is the member's right. Tell the owner before signing which contrary legs were withdrawn or not taken in, and offer them for the list of what is left out. Whether the case itself must say so is Bob's. *Size:* `case-check-forms`, `case-checks`, `question-reading`, `ui/case`, words. *Planned:* no. Near it: open question `qkm4h3vs8` (a hidden document shows otherwise; of rules only).

### 9. The record of actions states a member's word as fact, and forces it in (A, B, D)
- `slice/action-dates/src/outward.ts:53`: `complied: "it was complied with"`. The end of an action is a member's choice (`slice/action/contract.ts`, `MoveAsked`: `as: Resolution`), with a reason and no evidence asked. The case prints "Our records request to the City ended: it was complied with."
- Every outward act must stand (`case-checks/src/checks.ts:348`), so it can't be taken out.
- *Example:* a member closes a request as complied with though half the papers are missing. The case says it was complied with, and cites nothing.
- *Change:* "We closed it as answered", or what the office's own reply shows. *Size:* one package and words. *Planned:* the page for units 8 and 9 doesn't name it. *Unverified:* whether the words check would itself refuse this sentence.

### 10. An escalation still tells of a breach in the team's voice, and of a member who judged (D, E). Planned: 8b
- `slice/escalation/src/outward.ts:66`: "We opened an escalation with ${office}, over what we found to be a breach"; `:85`: "a member judged again and found that there was no breach". Both are signed into cases as acts.
- Also `edge/words/src/words/codes/slice-escalation.ts:47`, `refusals.ts:1694, 1701, 1702` ("Judge the act anew").
- *Planned:* yes. `action-answers.md` gives the new sentences (table before §3.5) and the refusals in 8b; branch `claude/br-8b`. Not a new flaw.

### 11. The rule told to every AI says that a member decides (E). Known: `qfahwq7eq`
- `fleet/agent/src/rules.ts:21`: "Whether anyone broke a rule or did wrong is for a member to decide, never you."
- Suggested: "Whether a rule was broken is decided by the evidence, never by you or by a member. What goes into a case is for its member to decide, never you." No rule tells an AI today that the member has the final say on a case, nor that everything in it must be supported.
- *Size:* words of one package, its tests, and Bob's approval (`mhtmea`). *Planned:* it is the question Bob's words were typed under.

### 12. Words of a cause, a harm or a cure escape the check where the case doesn't carry what shows them (A)
- `slice/case-judging/src/checks.ts:133`: a missing fact counts only `&& !beyond`; `determined.ts:28`: something "not carried" is enough to count as shown. A cause needs one thing carried (`success-records/src/stating.ts:247`), an outcome none.
- *Example:* "The late notice cost 40 families their appeal", shown by "something in the team's record that this case does not carry". A reader can check nothing.
- *Change:* an outcome or a cause is stated only where all its facts stand in what the case carries; else it is left out and the owner told. *Size:* `case-judging`, `success-records`. *Planned:* in part. 6b-2 makes stated rules bring their documents, but its page says that what an outcome or a cause is shown by "brings in none".

### 13. Until 6b-2, an outcome can rest on a document the case can't show (A). Planned: 6b-2
- `success-records/src/stating.ts` still fills the earlier form (`norms`), with "not carried" for what can't go. `docs/harvest/HANDOFF.md` forbids any publishing until 6b-2 is on `main`. Known, not a new flaw.

### 14. Which member has the final say differs by package, and any member can undo an owner's held case (F)

| What | Who |
|---|---|
| Conclude, withdraw a conclusion, withdraw a leg, begin a determination, carry or withdraw an outcome | any joined member who contributes |
| Write any part of a draft but the acknowledgment | any joined member; the later writes over the earlier |
| The bar, acknowledging a conflict, the acknowledgment, preparing | an owner |
| Signing | the owner who prepared, nobody else |
| How a member is named; a source's consent | that member; that source |

- The packages agree at the end: the publisher is the owner who signs (`ybm701`). But "the member" in Bob's words has no single meaning in code: one who wrote the finding has no say over its going into a case, or over its role.
- *Example:* an owner holds a case ready; a colleague withdraws the conclusion, and it is void (`finding_moved`).
- *Change:* words in the canon first; code perhaps none. *Planned:* no.

### 15. The timeline can't be edited (B)
- `slice/case-checks/src/timeline.ts:73-106` takes every event of whomever the questions are about that a document of the case dates; one that no document dates is left out and counted. No draft part names events.
- *Example:* a case on a contract with Acme also lists every other dated event of Acme's that its documents state.
- *Supported:* yes. *Chosen:* no; the owner sees it. *Change:* let the publisher leave an event out, said in the case ("events left out: 3"). *Size:* several (`case-drafts`, `case-checks`, form, `ui/case`). *Planned:* no.

### 16. Other people's words travel unchecked (A)
- A comment by a reader outside is passed over even for accusing words: `case-judging/src/accusing.ts:374` `return !("recipient" in ...)`. An owner chooses each comment (condition 2 holds). The project's thinking, where opened, is labeled as no evidence.
- *Example:* the publisher includes a reader's comment, "The mayor pocketed the money." It is printed under the case's signature.
- *Change:* for Bob, with 4: is a labeled comment "in" the case? If so it is a way round `c02xkd`. *Size:* one package. *Planned:* no. Canon `nw5e3w` lets the publisher include them; `50fjkk` allows the thinking.

### 17. A true statement of what was left out is refused if it is the last edition's (C)
- `case-checks/src/checks.ts:162-170`. *Example:* nothing changed in what is left out; the member must reword a true sentence to publish. It rests on canon `23zjx3` and `r61a2m`, not on evidence or law. *Change:* let the member confirm the same words anew. *Size:* one package and words. *Planned:* no.

### 18. Words and terms (E, words only)
- `edge/words/.../slice-case-judging.ts:81`: "A sentence states a fact and cites nothing that shows it." The check knows only that it cites nothing at all, or something that isn't there. "…and cites nothing" is true.
- `ui/case` never says the two conditions together. `screen.case.stated-as-help` says "A fact needs something it rests on. Everything else is marked for the reader as what it is", which teaches finding 4.

## Forced into a case, and why it isn't counted as a flaw
The owner sees each before signing. Each is a disclosure that the canon asks for, not a claim: bias statements in force (`sa8jnn`), declared stakes and ties (`rhyyaf`, `ebenw9`), contradictions on a finding (`1a89rd`, `kz6rn4`), what was searched (`8wzbyj`), which parts a machine drafted (`711200`), the edition before, and that an outcome reads otherwise than in the last edition (`kjhgd2`; asked of Bob as `qk0wcfwf2`). They do limit condition 2 as he worded it, so the canon should name them as its one exception, or he should say otherwise.

## Refusals that rest on something other than lack of evidence (C)

| Refusal | Rests on |
|---|---|
| A member's words that a rule was broken | Bob, items 990 and 995 |
| Words that it was followed; "failed to" with an ordinary verb | item 1018, a session's reading; `qfa275cgc` is open |
| No outcome for a rule without a shipped list | item 994, a session's, from Bob's 991; the facts can still be published |
| No outcome where a document that matters can't be published | items 1023 and 1028, sessions' |
| Commentary, narrative, framing by a bias | canon `j08amc`, `vkwbhb`, `0d6pq9` |
| Home addresses, telephone numbers, photo marks, a source's consent, a person without a basis, a counsel matter, a sold standard's text | privacy and law |
| A relied-on finding below the bar | the project's own owners set the bar; it can go in as supporting |
| An unnamed source's word alone | the weight of evidence (`dd0nv6`) |

Someone else's leave is needed from: the project, which concludes a finding; a source; a member for their own credit; an owner, who signs. No AI and no administrator can refuse a case.

## Checked and found to conform
- **No act takes an outcome.** `slice/determinations`, `slice/norm-answers` (rule 1: "No act takes an outcome, a yes, a no, an amount or a day"), `ui/matter`, `ui/published`, and the words around them ("No member chose or worded an outcome").
- `chain.ts:151` states `againstOffice: null`: no member's yes or no on an office reaches a case.
- **AI drafting:** proposals only; it can't write a reason, a statement of what was left out or the acknowledgment; its marks stay. It proposes no outcome (`run-kinds/src/kinds.ts`, `determinations`' comparison).
- **A document left out of a rule's question** on a member's word is printed with that word, and the copy refuses reasons that it finds untrue (`norm-answers/src/leaving.ts`).
- **Another team's work:** only by an acceptance in force of a named edition; what was missing and what is still open is printed; lapsing voids the case.
- **Grades, calculations, passages, register rows, custody** are worked out or compared again, by the same code in the stranger's checker.
- **An outcome carried** (a success, a harm addressed, a cure) goes in by a member's act, and can be withdrawn before publishing.
- **Editions:** none is made by the program. A published one is never changed; what is late is told to the owner, who signs an entry.
- **Signing:** the owner's own session and key; the whole text shown; any change since voids it.

## Not covered
- Unmerged branches (`claude/br-6b2`, `br-6b2-d`, `br-8b`, and those of the screens): out of scope. Only their pages on `main` were read.
- Letters, filings, counsel packets and docket entries beyond a look: they are not the case. Whether a docket entry's words are held to evidence was not settled; its contract has an owner write and sign them.
- `slice/import*`, `slice/review-copies`, `slice/public-docket`, `slice/publication`, `slice/assistant`, `slice/answer-check` and `tool/case-checker`: `CLAUDE.md`, parts of contracts or searches, not whole. `ui/*`: the case, signing, left-out and suggestion screens and a search of the words; not every screen.
- `found/rule-questions` was taken at its contract; whether each list is right wasn't judged.
- No finding was reproduced by running anything. The examples are read from the code.
