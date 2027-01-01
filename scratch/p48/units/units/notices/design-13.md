# Notices unit 13: facts and opinion in a case, marked and confirmed; and part 2 of `spirit`

Read on `origin/main` at 1bfff8ad0, on `claude/br-joint-34` at 92f67d563 (it holds `br-material` and `br-photos`), `claude/sm-b14-aside`, and in the canon, 29 December 2026. Nothing was run, no code changed, no notice closed. Paths are under `packages/`; `c.ts` is a package's `contract.ts`; line numbers are main's. Readings are a worker's, none of them Bob's words.

**In short.** Most of it stands: a sentence says how it is stated, a fact that cites nothing stops the signing, and no member's words may say that a rule was broken. Three things are missing: nothing looks for a claim in an opinion, nobody confirms the marking, and on the page an opinion is told from a fact only by a small word after it. The published *facts* need no new field for this, only the page's words. Of 33 notices 24 ask nothing more; the other 9 are parts A and B. Part C is `spirit`.

## 1. What is asked: 33 open notices, seven requirements

| | Requirement | Notices to build (9) |
|---|---|---|
| **R1** | Before signing, Civicsmith goes through the text as it stands, shows the publisher each opinion that seems to make a claim, and has them confirm how all is marked. Any later edit asks again (1088) | `1ps0f1`: `n88tsgtw8` `naapy77a0` `nq9wc6kn1`; `brt1ka`: `nx4asg9kz` |
| **R2** | On the page, in print and in the file no reader takes one kind for the other; an opinion is its author's, supports nothing and stands in no conclusion (1087) | `c5ryvs`: `nr5q4babn` `nm4m1wzc7` `nytgv3wzn` `ntvxh3k4d` |
| **R3** | The assistant proposes no opinion of its own (1094) | `581nzs`: `n49hte2wj` |

**24 fall away:** met, or asking nothing of their package. They hang on nothing below, so whoever checks them once more can close them now.

- `vkwbhb` (7): an author's opinion isn't framing, and framing stays out as before. `ncda081hv` (slice/case-check-forms c.ts:280, `factual_only`), `nc3nv16jj` (slice/case-checks src/words.ts:45; src/team.ts:77), `n38wh9rbj` (slice/case-document c.ts:182: a case's sentence has no place for a framing), `nk12fz4pe` (slice/case-drafts src/judge.ts:182), `nhkcx17cz` (slice/case-judging src/checks.ts:1303), `n063cf14n` (slice/review-copies c.ts:457), `ncefh4xc3` (ui/case src/case-statements.ts:67).
- `j08amc` (5): commentary and narrative stay in the draft, an opinion goes marked. `njgrrwdsr` (slice/case-check-forms c.ts:280), `ntpmdc5y1` (slice/case-checks src/words.ts:45), `nx99k5bhh` (slice/case-drafts c.ts:338), `nx12bmre9` (slice/review-copies src/copy.ts:41, c.ts:457), `nr2tzqfrx` (ui/case src/case-statements.ts:58). That nothing rests on an opinion holds by the form: no `Cite` names a sentence.
- `x4f8n3` (6): `nnn57xqne` (slice/case-document c.ts:182), `nzsxzy7dt` (slice/case-drafts c.ts:338), `ntx3s4r1m` (slice/case-judging src/sentences.ts:298, and `words_accuse`, c.ts:665), `natqxndvf` (slice/case-preparation src/preparing.ts:69: with a fault or a want it isn't ready), `n4ft2evh5` (slice/review-copies: the copy shows the same faults). `ny5h0mpdp`: slice/case-evidence holds no sentence.
- `brt1ka` (2): `nv2nvymf0` (slice/case-document: it says what a cite holds; the look at opinions is slice/case-judging's), `n5yp12gff` (slice/case-drafts: a machine's flag is of a sentence that its cites don't support, as before).
- `1ps0f1` (2): `n9qwg9xve` (slice/case-evidence holds no text of a member's to mark), `ny62jzm3r` (slice/case-preparation asks slice/case-checks for what is wanted, and a changed draft is prepared anew).
- `c5ryvs` (2): `nxbnb3s92` (slice/case-drafts c.ts:338: a draft's sentence has its kind), `n66w1f45c` (slice/case-facts: a recommendation has a field of its own, c.ts:359, which nothing fills any more, slice/case-checks src/chain.ts:154).

The notices of `cg6zej` and `tngehn` that design-14 keeps open for this unit (`n0p9zqa7s`, `n65asyv7n`, `n1xykp2kn`, `nmvnje1z7`, `n4tsh6yh6`, `nt3m7c9rt`, `nhb9ja7tv`) lose this one of their reasons with A and B.

**Holds on publishing:** the handoff's table should name A and B: a case signed before them has no confirmed marking, which Bob asked for in 1088, and its page can never change.

## 2. The design

**One table of kinds, by construction.** `WHOSE` of slice/case-judging (src/accusing.ts) already says of every text of a case whose words it holds, and a new text doesn't compile without a row. Its `"member"` is split:

- `fact`: titles, claims, grounds, terms, stakes, ties, events, acts, and what a unit 11 check holds to evidence (exclusions, words on a contradiction or a calculation);
- `reason`: why the bar is as it is, why an acceptance, why something self-attested is relied on, why a source is withheld, why a file was released from a hold, why a document was left out of a rule, and from `br-material` `personFacts[].why` and `people[].beside`;
- `stated`: the account and the six statements, by each sentence's own `as`.

A comment, the declared bias and the opened thinking keep rows of their own. `isMembersText` answers for the three alike, so `br-material`'s use of it stands. Every later unit (11, 12a, 12b, 15, the proposed determination) must thus say the kind of each text it adds; no check has to look for it.

**What seems to be in the wrong place** (slice/case-judging, new `src/marking.ts`): `seemsMismarked(document): readonly Seems[]`, pure, English, no AI. Each: where, the words, how it is marked, and why, one or more of:

| Code | What it finds | Asked of |
|---|---|---|
| `states` | a date, an amount, a figure, a quotation, or a person whom the case names | opinion, question, the team's own reason, comment |
| `says_a_finding` | a finding's claim, or its denial, in its own words (`placeOf`, `denies` of src/sentences.ts) | the same |
| `cause_or_motive` | "because", "led to", "in order to", "knew", "wanted to hide" | opinion, question, comment |
| `reads_as_fact` | none of the words by which one judges, wishes or proposes ("should", "too much", "unfair", "deserves", "we hope"). "We believe", "in our view" and "it seems" don't count: they are how a claim is dressed up | opinion, comment |
| `reads_as_view` | the other way round: such a word | a sentence marked as fact, a finding's claim, a ground's statement |

"The council doesn't care about small businesses" and "We believe that the mayor met the builder first" are shown (`reads_as_fact`); "The council should have asked the shops first" is not. The words stand in the package as its other English lists do (src/sentences.ts): a case is signed in English, and found/jurisdictions stays shut, with whose suites nearly all would run again.

**What stays refused, whatever anybody confirms:** a figure, date, name or quotation that nothing cited holds, in an opinion too (`sentence_fact_not_cited`); a denial of what is cited (`sentence_contradicted`); that somebody broke or followed a rule (`words_accuse`). *New:* `words_accuse` reads an outside reader's comment too, where src/accusing.ts:387 passes it over today.

**The confirming** (slice/case-check-forms, slice/case-checks). A want, `marking_confirmed {seems, shown}`, told to the owners; the act is `acknowledgeForCase` with `of: {marking: true}`, by the pattern of `person_facts_said` in `br-material`. Where it differs, and must:

- It is asked of **every** case, one without an opinion too: that all of it is fact is a marking as well.
- `shown` stands for each member's text and each comment **with its kind**, sorted. Words alone aren't enough: a sentence turned from opinion into fact keeps its words. Any later edit moves it, so it is asked again. The opened thinking is left out, so the choice to open it asks nothing anew.
- It is **the preparing owner's own** (`thing` is the member's id): another owner's word doesn't serve, nor does it overwrite theirs.
- It isn't pinned on the prepared case (`rests.acknowledged`). The prepared text is fixed, and `acknowledgedMoved` would else void a held case as soon as the same owner confirms a newer draft.
- It joins `STATED_STILL` (src/compose.ts), so the text is still made and shown while it is wanted.
- `RecordCheck` gains `marking_unconfirmed`, which the open checker lists among what only the publisher's record can say. The checker doesn't run `seemsMismarked`: nobody asked for it, and a suspicion is no fault.

**The page a reader signs and reads** (slice/case-document `Teller`, words; the same on ui/published):

- The marking stands **before** the words, no longer after them: "Opinion of the author: …", "A question, which states nothing: …", "The team's own reason: …". ui/published sets each such sentence apart in a block of its own, where `account` (src/cites.ts:145) runs all of a part into one paragraph; so also printed without color.
- What an opinion cites is what it "speaks of", not what it "rests on" (`cites(…, how)` of `br-material` takes such a word).
- The section of the account opens with a fixed line: "This case holds two kinds of content. What is marked as an opinion, a question, a comment or a reason is its author's and is not shown by the evidence. All else is stated as fact, with what it rests on. The opinions are those of {publisher}, who confirmed how each is marked."
- Comments are headed "What reviewers said: their own views, not part of what this case shows".
- Each `reason` is printed behind a word that says so. The builder looks at each of them once in `words.ts` and `about.ts`; most have one.

`Sentence.as` keeps its four values, so the facts, `document-shape.ts` and an importer's copy don't change. One slip: `caseEvidence` counts a recommendation among what a finding bears out (slice/case-document src/evidence.ts:350), so an opinion could support a fact. It is taken out there.

**The assistant** (slice/case-drafts): a proposed sentence `as: "opinion"` from an assistant (`ctx.class`) is refused as `stated_as_refused`, and src/model-uses.ts:51 offers "fact" and "question" alone. A member's proposal may hold one. Putting the publisher's own opinion into words when they ask is Port B's; the part then carries the mark of a machine's draft as any does (`711200`).

**On the screens** (ui/case). In the draft, beside a sentence that seems mismarked: why, with "Change". In the ceremony a step of its own, "Facts and opinions", after "leaves": all that is marked as other than fact, then what seems mismarked, each with "It is an opinion" to tick (or "It states a fact") or "Change it". One act at the end, open once each is ticked: "I have read how each part is marked, and it is right." Beside it: "Civicsmith doesn't find every claim that is put as an opinion." A comment can't be changed, only left out. Its refusal says: "This comment says that a rule was broken, so the case can't carry it. Its writer can add it to the case's docket once it is published."

## 3. Part C: what a case says of a law's open words (`spirit`, part 2)

Notices `np8wrzgqb` (slice/case-document), `n3y4w6wx0` (slice/case-facts, which asks nothing of it). Canon `1g7jyk`; item 1158.

- **The form:** `CaseRule.open?: OpenWords`, left out where the owners say nothing: `{words, says, unsettledOn}`. `words` are the rule's own, each standing in its text, as `RuleRow.requires` must. `says` is a list of `{is, said: SaidAndShown}`, `is` being `can_be_read`, `did`, `office_reads`, `written_by`, `gained` or `bore`: every one a statement of fact with what shows it, so the check of rows and causes (`wordedIn`) judges it, and `words_accuse` with it. Kinds `fact`. Not on a rule whose words the case doesn't give.
- **`unsettledOn`:** a day, or `null`. The fixed sentence: "The team says that, on {day}, its record held no binding text or court decision that settles these words." It is the team's word, marked so, since no program can work it out; never that none exists.
- **In the draft:** an entry of `rules` gains `open`, written by whoever writes the part, never carried into a next edition, and drafted by no machine. `keyOf(rule)` and the pins stay on the rule alone.
- **Room for part 3:** the proposed reading of the spirit is a field of its own later. `open` suggests nothing of the spirit; its help says that a motive is quoted as a document's words, never claimed.
- **The page:** under the rule, after "Not looked at", marked as the team's words with their passages. A line for `did` stands beside one for `office_reads`, so that both sides show.

## 4. The cut

| | **A: the look and the confirming** | **B: the screens and the reader's page** | **C: open words** |
|---|---|---|---|
| Does | R1, R3; the signed page of R2 | R1 and R2 on the screens | `1g7jyk` |
| Packages, in this order | slice/case-judging, slice/case-document (page words, `evidence.ts`), slice/case-drafts, slice/case-check-forms, slice/case-checks, tool/case-checker (its specification and one word), edge/words (codes), ui/case (three rows that don't compile without it, and one plain act) | ui/case, ui/published, edge/words | slice/case-document, slice/case-drafts, slice/case-judging, slice/case-checks (cut-rules.ts too), tool/case-checker, edge/words, ui/case, ui/published |
| Notices | `n88tsgtw8` `naapy77a0` `nx4asg9kz` `nr5q4babn` `nm4m1wzc7` `n49hte2wj`, and the 24 if still open | `nq9wc6kn1` `nytgv3wzn` `ntvxh3k4d` | the two of `1g7jyk` |
| Size | about 900 lines, a third of them tests; 320,000 tokens | about 550 lines; 220,000 tokens | about 800 lines; 300,000 tokens |

Two workers in turn: A, then B. C is a third task after B, or goes on its own before the first case; nothing hangs on it. A leaves the plain act in ui/case, so that between A and B a case can still be signed.

**Tests:** in slice/case-judging a table of sentences, each with its codes; in slice/case-checks one case (asked, confirmed, a kind changed, asked again; another owner's word doesn't serve). The helpers that bring a case to be signed confirm once more: `test/workers/support.ts` of slice/case-preparation and of slice/case-signing, and the cases of slice/case-checks and slice/success-records that go so far. The page's expected text changes in slice/case-document, ui/published and perhaps app/plane.

## 5. How it meets the others

| Unit | What is shared, and the order |
|---|---|
| `br-joint-34` | must be on main first: `isMembersText`, `person_facts_said`, `cites(…, how)`, two rows of the table |
| 11 | before A. It holds exclusions and the words on a contradiction to evidence; without it they can't be called `fact`. It opens `sentences.ts` and `checks.ts` too |
| 12a | before A. A suggestion that was set aside and is named by the case (1235, 1239) is neither fact nor its author's opinion: a row of its own, `suggestion`, in its own marked block, and not looked through, since its words aren't the publisher's to change. Its reason is a `reason`. Unit 11 or 12a needn't wait for the split: A gives their rows |
| 12b | before A (the same files of ui/case and ui/published). Its warning that a sentence could point to a source stands in another step |
| 14a | nothing shared but slice/case-checks: not at the same time. An owner who agrees confirms nothing ("No second member's confirmation is needed"). Where another owner prepares, the marking is confirmed anew by them |
| 14b | after B: every owner reads the same marked text, with who confirmed the marking |
| 15 | after B or before A, not beside |

## 6. Where two readings are possible

None is truly Bob's: his items 1087 and 1088, or an entry, settle each, or little hangs on it. So there is no `q-13.md`. **Tell him 1, 2 and 3 as a session's readings.**

1. **A comment of a reader outside that says a rule was broken** (session's reading): refused, like the publisher's own opinion. His words in 1087: "Opinions and comments can not make claims", and `1ps0f1` refuses an opinion that says so. duality-code.md, 16, had left it for him before he said that. *Cost:* such a comment is only on the docket, never in the case.
2. **Every case is confirmed, not only one with an opinion** (session's reading). 1087: the version "must be reviewed and confirmed". *Cost:* one more act for each edition, and again after each edit.
3. **Facts that read as a view are shown too** (`reads_as_view`; session's reading). 1088 names only opinions that seem to make a claim; 1087 asks that both kinds be "properly declared", and that conclusions hold no opinions. Only shown, never refused. *Cost:* more to tick. One row of the table takes it out again.
4. **Whose opinion it is** (session's reading): the publisher's, who confirms it, whoever typed it. The draft knows a part's last writer, not a sentence's. *Cost:* a colleague's view goes out under the publisher's name or cover.
5. **Questions and the team's own reasons** (session's reading) are of the second kind and keep their own labels, since a question can hide a claim ("Why did the mayor wait until the vote was over?"). In the account a reason still counts as a fact (slice/case-judging src/checks.ts:119).
6. **An opinion with a figure that a cite holds** may stand (session's reading): it is shown (`states`), not refused. *Cost:* a reader may take the figure for a part of the opinion.
7. **That no binding text settles the words** (C; session's reading) is said by a member and printed as the team's word, though spirit.md calls it a fixed sentence: Civicsmith can't know it. *Cost:* it weighs less.

For Arch to fold: 1 (`c02xkd`, `1ps0f1`), 2 and 3 (`1ps0f1`), 4 (`c5ryvs`), 7 (`1g7jyk`).

## 7. Risks

- **Too much is shown,** and owners tick without reading. The list of words of judgment decides that; it is read by somebody new against a real account before A merges, not measured by a run.
- **Too little is found.** No list finds a claim in other words. The screen says so, and Bob was told ("no check catches every disguised claim").
- **It changes the signed page,** which is free only until a first case is signed: A and B before that, with 11, 12 and 15.
- **Sizes** (`br-joint-34`; the limit of 100,000 bytes is for contracts): slice/case-document c.ts 90,671, and `act-named` B, 11, 12a, 12b and C all add to it: C measures first, and `OpenWords` goes into slice/case-document only if it fits, never into slice/case-facts (96,562). slice/case-evidence (92,085) isn't opened. slice/case-judging 79,269, slice/case-drafts 78,479, slice/case-check-forms 68,342 and slice/case-checks 67,658 have room. slice/case-document `src/content.ts` is no contract but has 98,739: A moves the sentences and comments out of it into a file of their own.
- **ui/case** is opened by `act-named` B, 12a, 12b, 14b and this: never two at once.
