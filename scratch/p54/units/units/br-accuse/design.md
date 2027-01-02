# br-accuse: words that call somebody corrupt, a liar or the like

Paper, 1 January 2027, read on origin/claude/sm-b24-joint (f24e2a78ea). Nothing of the product changed, and no test was run. The draft patterns in §3 were tried by a small script in `draft/` on the sentences of §4 and nowhere else in the product.

**What is decided.** `qk89dhzkk` (on `c02xkd`) is open: **Bob has not answered it.** Option 1 was decided while he is away: such words are stopped in what leaves the team and in bias statements put in force, by a short list, only where a person or an office is the subject; notes and drafts stay free. `qez1mdkfb` and its correction were closed by Arch #41 in favour of this one text. Its ground is his: a member never claims that anybody broke a rule (990, 995), "Opinions and comments can not make claims" (1087), and a proposed determination says nothing of "motive, cause, guilt or a person's character" (1125, `w98yh3`).

## 1. In one paragraph

A third list of words, `blaming_words`, stands beside `accusing_words` and `followed_words` in `found/jurisdictions`, and **the one judge that exists, `found/rule-questions/src/accuse.ts`, reads all three.** Everything that asks that judge today (letters, requests, hold notices, conclusions, cases, packets, determinations) then stops these words with no code of its own, with the same quotation rule. Two places ask no judge at all and get one line each: a bias set that is proposed or adopted, and what an owner writes for the public docket. The sentences a member reads are widened. No new op, no new screen, no stored thing.

**Why one judge, not two.** The rule on quotations (a quotation stands only where its words are found in something cited, never in a member's own account) is the hard part, is built once, and is the same here. A second judge would need its own calls at some 15 places, and they would drift apart.

## 2. The list

| Word | In | Forms | Why |
|---|---|---|---|
| corrupt | yes | is/was corrupt, a corrupt politician, the corrupt mayor | decided. Files are corrupt too, so it always needs a person or an office |
| crook | yes | a crook, crooks, crooked (of a person) | decided |
| liar | yes | a liar, liars, with a word between ("a known liar") | decided |
| lied | yes | lied, has lied, is lying to/about, told a lie, told lies | decided. "lies" alone is out: "the office lies to the north", "blame lies with" |
| guilty | yes | is/was guilty | decided. Only right behind "is" or "was": "pleaded guilty", "found guilty by the jury" and "not guilty" tell a court's act and pass |
| fraud | yes | is a fraud, committed fraud, defrauded | decided. The bare noun is out: units, hotlines, statutes, policies and reports carry it |
| bribed | yes | bribed somebody, was bribed, took/accepted/paid bribes | decided. "bribery" is out: it names a crime, a law or a charge |
| covered up | yes | covered up, covered it up, is covering up | decided. Not "covered up to 80%", "with", "by", nor a mural, a trench and some 20 such things |
| corruption, 's lies, 's fraud | **out** | | no subject that can be told surely: "the Mayor's corruption policy", "the Auditor's fraud report". Misses "the Mayor's corruption cost us millions" |
| fraudulent, criminal, crime, bribery, kickback | **out** | | they stand in names of laws, charges and court acts far more often than as a member's own charge |
| steal, stole, theft, embezzled | **out** | | said of thefts reported to an office. Not among the words decided |
| dishonest, untrustworthy, cheat, incompetent, negligent | **out** | | opinion on conduct, or a term of law ("negligent"); strong words without such a verdict pass (`6pjqx3`) |
| misled, deceived, false, hid, concealed, withheld | **out** | | a letter needs them: "the notice was misleading", "the log withheld 14 pages" |
| illegal, unlawful, violated | no change | | they are already words on a broken rule |
| racist, sexist, thug, other insults | **out** | | another kind; nobody has asked for it. Not built, one line to Port |

Counted by what a member writes, it is the eight words decided, in their forms, and none beside.

## 3. Who is the subject

The pattern looks for the words first and then, right before them, for one of:

1. **he, she**; and **they, you** (but not for "corrupt" and "crooked", since "they were corrupt" is said of files);
2. **an office or a person by what they are,** behind "the", "this", "our" and the like, with up to three words between, and what it is of: "the Harbour Master", "the director of public works", "the council members". Some 60 words: mayor, council, board, clerk, auditor, chief, officer, inspector, department, office, agency, city, county, contractor, vendor, landlord, company, staff …;
3. **a name:** one to six words with a capital, a title before them or not ("Fenn", "Mr. Fenn", "Councilmember Ortega", "Harbor Paving LLC"). Not where the last is a thing (Act, Program, Project, Plan, Fund, Report, Street, a month …), nor a numbered thing ("Measure Q"), nor a word that only opens a sentence (Nobody, Who, It, Data, Files).

Between the subject and the word stand only "is/was/has been" and an adverb or two. So these pass by construction and need no list: "did not lie", "never lied", "is not guilty", "no one lied", "who lied". It is no subject where "of", "by", "from", "for" and the like stand before it ("the files of the clerk were corrupt"), nor behind "whether", "if", "has", "did" ("Has the mayor lied?").

**A denial passes here and not among the words on a rule.** There both "broke" and "followed" decide what the evidence decides; here "the clerk did not lie" accuses nobody.

**"In our opinion" changes nothing,** nor does "we believe" or "residents say": 1087, and `c5ryvs`. Reported words go as a quotation from a cited document.

**Names need capitals,** so the pattern for names alone is matched with regard to letter case. The judge adds "i" to every pattern today; it will take a pattern's own `flags` where they are given (a list that gives none reads as before).

Draft patterns, to be taken over and tidied, not copied blind: `draft/blaming.ts`. Each is written as `(?=what)(?<=who\s+)what`: the words are sought first and the subject only where they stand. Written the other way, subject first, a first draft was plainly slower (not measured side by side). On 5.1 million characters this one took 4 seconds, and the two lists of today 20.

**The stretch given back begins at "is" or the verb,** not at the subject ("is corrupt", "lied"), since that is shown to the member; and "is a “crook”" is cut by a mark, which the judge already finds and refuses unless the quotation is given.

## 4. Sentences and verdicts

Names and places are made up. S = stopped, P = passes. Each was tried on the draft patterns; the last block holds the verdicts we don't want, shown as they are.

| # | Sentence | |
|---|---|---|
| 1 | The Harbour Master is corrupt and has lied to the board. | S |
| 2 | Tobias Fenn is a crook who hides things on purpose. | S |
| 3 | Mr. Fenn is guilty. | S |
| 4 | Mayor Dunn lied to the council about the lease. | S |
| 5 | The clerk has lied twice under oath. | S |
| 6 | She is lying about the bids. | S |
| 7 | The Port Board is guilty of misusing the fund. | S |
| 8 | Director Ana Ruiz committed fraud. | S |
| 9 | The contractor defrauded the city. | S |
| 10 | The vendor bribed the purchasing manager. | S |
| 11 | The purchasing manager was bribed. | S |
| 12 | Councilmember Ortega took bribes from Harbor Paving. | S |
| 13 | The police department covered up the shooting. | S |
| 14 | The City Administrator covered it up for two years. | S |
| 15 | The department is covering up the loss. | S |
| 16 | The council members are liars. | S |
| 17 | The corrupt mayor signed it on 3 May. | S |
| 18 | The crooked inspector passed the building. | S |
| 19 | The director of public works is corrupt. | S |
| 20 | Harbor Paving LLC defrauded the Port. | S |
| 21 | In our opinion, the superintendent is a fraud. | S |
| 22 | We believe the chief is a pathological liar. | S |
| 23 | Two residents told us that the clerk lied. (quote their letter) | S |
| 24 | The Courier reported that Mayor Dunn took bribes. (quote the article) | S |
| 25 | The Mayor and the council lied. | S |
| 26 | The audit says: “the clerk lied to the board”, with the audit cited | P |
| 27 | The same, with nothing cited, or with a member's own account cited | S |
| 28 | The file you sent on 3 May was corrupt and could not be opened. | P |
| 29 | The copy sent by the clerk was corrupt. | P |
| 30 | The clerk sent a corrupt file. | P |
| 31 | The city's data was corrupt. | P |
| 32 | The Fraud Unit answered on 4 June. | P |
| 33 | We ask the Controller's Fraud Hotline for its log of complaints. | P |
| 34 | The anti-corruption board met on Tuesday. | P |
| 35 | Please send all reports of the Fraud, Waste and Abuse Program for 2025. | P |
| 36 | The Public Corruption Unit of the District Attorney holds the file. | P |
| 37 | The complaint is made under the False Claims Act and the civil fraud statute. | P |
| 38 | Section 72 makes it a crime to present a fraudulent claim. | P |
| 39 | The officer was found not guilty by the jury. | P |
| 40 | The manager is not guilty. | P |
| 41 | The former treasurer pleaded guilty on 9 March 2024. | P |
| 42 | The jury found the former treasurer guilty on two counts. | P |
| 43 | The former clerk was charged with bribery on 2 May 2025. | P |
| 44 | The mayor was accused of fraud by two residents. | P |
| 45 | The mayor never lied to the council. | P |
| 46 | Did the mayor lie to the council? / Has the mayor lied? | P |
| 47 | We ask whether the clerk lied. | P |
| 48 | The auditor will look into whether the department covered up the loss. | P |
| 49 | If the mayor lied, the minutes will show it. | P |
| 50 | Nobody has shown that anyone was bribed. | P |
| 51 | Public Works covered up the mural with grey paint. | P |
| 52 | The county covered up to 80 percent of the cost. | P |
| 53 | The office lies to the north of the pier. | P |
| 54 | The man was lying on the pavement when officers came. | P |
| 55 | Ms. Ruiz is a fraud investigator in the Auditor's office. | P |
| 56 | The bribery law applies to every officer of the city. | P |
| 57 | Any person who bribes an officer is guilty of a felony. | P |
| 58 | Commissioner Crook voted against the lease. / The Crook County Board met. | P |
| 59 | Measure Q is a fraud. (a measure is nobody) | P |
| 60 | The mayor said on 3 May that no lease existed. The lease is dated 11 April. | P |
| | **Stopped though harmless** | |
| 61 | The officer is guilty of a misdemeanor under this section. (a law told, not quoted) | S |
| 62 | The recording that the clerk gave the board was corrupt. | S |
| 63 | The office denied that the manager had been bribed by anyone. | S |
| 64 | The Board covered up the leak with a tarpaulin. | S |
| | **Missed** | |
| 65 | MAYOR DUNN IS CORRUPT. (a name all in capitals; "THE MAYOR IS CORRUPT" is stopped) | P |
| 66 | The mayor's corruption has cost the city $3 million. | P |
| 67 | The mayor, who signed the lease, lied. | P |
| 68 | The city was robbed by a corrupt official. | P |

60 is how a member should write 4: it is stronger than "lied", and nobody can take it back.
Rows 26 and 27 are the judge's own rule on quotations (`accusingUnlessGiven`), which wasn't tried here; all others were.

**How often something harmless is stopped: not known, and not to be claimed.** The patterns were shaped on these sentences, so the table gives no rate. All text files of the old repository and the new (some 355 million characters, nearly all plans and code) read line by line, gave 36 lines, nearly all made-up sentences that do accuse; but there are no civic letters in quantity among them. What can be said: bare words would stop rows 28 to 44 nearly all, and those are the plain stuff of records requests; the subject rule takes them out. What is left needs a law retold (61), a recipient standing right before "was corrupt" (62), or a denial reported (63). Each costs the member one rewording. If letters come to show row 61 often, "guilty" is the first word to take out.

## 5. Every place, and what it asks today

Paths under `packages/slice/` unless said. "Both" will mean words on a rule and these words.

| What leaves, or is put in force | Where the judge is asked | Today | After |
|---|---|---|---|
| Letters, records requests, complaints, testimony: each sentence, as the text is approved | `filings/src/approving.ts:80`, by `accusing.ts:251` (`accusedIn`); marked while it is written by `sentences.ts:111` | on a rule | both |
| The action's, the project's and the team's stake, printed with the letter | `filings/src/approving.ts:86` (`accusedBeside`, `accusing.ts:328`) | on a rule | both |
| A notice of what to keep | `filings/src/hold-notice.ts:37, 39` | on a rule | both |
| Counsel packets: reasons, brief, theories, stake, what fills blanks | `counsel-packets/src/judge.ts:159, 194`, `theories.ts:304`, `show.ts:488` (by `accusing.ts:61`, `wordsAccusing` of filings) | on a rule | both |
| A conclusion: claim, reasons, what would overturn it, what is said beside it | `citing/src/accusing.ts:66` (`wordsJudged`), marked at `:54`; also by way of `project-stances` and `contradiction-acts` | on a rule | both |
| A determination: what was asked and done, its cause, its reason; names of things | `determinations/src/judging.ts:156, 198, 259`, `determining.ts:79`, `acting.ts:171` | on a rule | both |
| Answers to a rule's questions: reasons, sums, who handed a paper | `norm-answers/src/laying.ts:58` (from `leaving.ts:201`, `sums.ts:122`, `handed.ts:216`) | on a rule | both |
| A case: every member's text and every comment, as it is prepared, signed, and checked by a stranger | `case-judging/src/accusing.ts:477`, from `rules.ts:241`; bias statements in it stand in the table there as `bias` | on a rule | both |
| Opened thinking of a project: a reason that says it is left out | `case-checks/src/opened.ts:118` (by `checkStated`) | on a rule | both |
| The questions of a shipped rule list | `found/rule-questions/src/list.ts:346` | on a rule | both |
| What the assistant says | `app/plane/src/compose.ts:2878`, given to `answer-check` | on a rule, and its own list | both; see below |
| **A bias statement, proposed or adopted** | `bias/src/judge.ts:201` asks for verdicts on a source and for bars alone | **neither** | both: new |
| **An entry on the public docket:** a disclosure, an outcome, a summary of a reaction, a reason (of a receipt, a withdrawal, standing, a taking back) | `docket-signing/src/prepare.ts`, `compose`, behind `:547`; its words are gathered already by `wordsIn` (`:597`) | **neither** | both: new |
| A review copy shown to a reader outside | the draft is judged as a case is, and the fault is **shown** in the copy as what is missing (`case-checks/src/judge.ts:181-191`, `review-copies/src/copy.ts:52`); the copy goes all the same | shown, not stopped | the same, both |
| Public pages and the feed | they show published cases and docket entries, judged before they were signed | judged before | the same |
| The team's own name and its own stake on its public page | `public-read/src/ops.ts:77` and its neighbours | **neither** | **left:** they speak of the team itself, and a stake is judged once a letter prints it. Named to Port, not built |
| Outside responses and statements on a docket | nobody | not judged | not judged: they are others' words, and go as sent |
| A deletion from a docket for cause | nobody | not judged | **left out on purpose:** nothing may hold up taking away what is unlawful to hold, and "unlawful" is itself on the first list |

**Bias.** `judge` raises `verdict_stated` today, drafts included, for "is a liar", "always lying". That stays: it judges what is said of a *source's truth* (`v3j2jh`), and `found/jurisdictions`' `verdict_phrases` stay as they are. New: in `judge`, where the set stands past `draft` (as `pattern_uncited` does) and no verdict was found in the text, `accusingUnlessGiven(words, state.jurisdiction(), () => [])` over the statement's text and its justification, both of which a case prints; a find gives the new finding `words_accuse`. So "a crook who hides things on purpose" is refused at "proposed" and at "adopted", and a draft keeps it. Retiring a set is never refused (`sets.ts:365` judges only for those two states).
- It asks for both kinds. Today a bias statement saying that an office violated a rule can be adopted, and then no case of that project can be signed while it stands, for `case-judging` refuses it there. That end is closed with the same line.
- Nothing quoted is spared in a statement: only the place of a cited passage is at hand there, not its words, and `c02xkd` says "Where that can't be told, it is refused." The member writes what the document shows and cites it.

**Docket.** Quotations with such words are refused there too, for the same reason: the package holds no reader of a document's text. The document itself goes with the entry. `name`, `holder`, `origin` and `original` aren't judged: they are names and places.

**The assistant.** No file of the exchange with an AI is opened. What it says is judged by the same function, so a sentence of its own such as "the mayor lied" is withheld as `verdict_given`, whose words fit ("because it gives a verdict …"). Its own list does that already for "corrupt". Its cases were read: none expects such a sentence to be kept (`answers.test.ts:106, 120, 126`; `borne.test.ts:456`). If Port would rather not touch that answer at all before the new design, one line in `compose.ts` does not avoid it, since the function is one; then the unit waits.

**A conclusion** isn't a letter, and the question says "what leaves the team". It is in all the same: it is no note or draft, its words are printed in the case as they stand, and a member who learns it only at the case has to conclude again. Arch should say so to Bob in the question's text.

## 6. What the member reads

`test/say.test.ts` bars "corrupt", "fraud" and "illegal" from Civicsmith's own words (`wjc65w`), so the sentences can't name the words; the words found stand beside them. Files in `packages/edge/words/src/words/`. Changed part only:

| Where | New text |
|---|---|
| `action-screens.ts:1827` `screen.send.accuses` | Your team's own words can't say whether somebody followed a rule, nor call anybody a liar, guilty or the like. These do: |
| `:1828` `…-instead` | No version with these words can be approved. Say what happened and what shows it instead, or quote a document that says it. What Civicsmith states of a rule stands in the letter in a paragraph of its own. |
| `:1831` `…-untold` | Whether its words accuse somebody can't be told: |
| `:1132` | … or says in your team's own words whether a rule was followed, or that somebody lied, is guilty or the like. |
| `refusals.ts` `filings` and `counsel-packets` (4268, 4288), says | These words say whether somebody followed a rule, call somebody a liar, guilty or the like, or give themselves out as Civicsmith's. No member says that: the evidence shows what happened, and Civicsmith states whether a rule was followed. |
| the same, what to do: after the example of the notice | Not that the manager lied, but what was said, on which day, and what the record shows. |
| `refusals.ts:1810` `words_accuse` | Your words say whether somebody followed a rule, or call somebody a liar, guilty or the like. Civicsmith alone states the first, from the evidence, and nobody states the second. A quotation may say it only where the passage you name as showing it has those words. / Say what happened and what shows it. Whether a rule was followed stands in Civicsmith's own statement. |
| `remedies.ts` `CONCLUDED_WORDS` | its example, and: not “the manager lied” but what the manager said and what the record shows. |
| `codes/slice-case-judging.ts:173`, `programs.ts:217` | A member's own words, or a reviewer's, say whether somebody followed or broke a rule, or call somebody a liar, guilty or the like. Write what was done and what shows it instead, or quote the document that says so. |
| `screens.ts:1814, 3821` | … since these words can be read as saying whether somebody followed a rule, or as calling somebody a liar, guilty or the like: {words}. |
| `screens.ts:11820` `comment-accuses` | This comment says whether a rule was broken or followed, or calls somebody a liar, guilty or the like, so the case can't carry it. … |
| `codes/slice-case-document.ts:165` and its twin `slice/case-words/src/words.ts:981` | What was said of it isn't shown: it says whether a rule was followed, or accuses somebody, and a case does neither in its members' words. |
| `codes/slice-bias.ts`, new `words_accuse` | A statement accuses somebody, as of lying, or says whether somebody followed a rule. Say what the record shows, and how you read what comes from them. |
| `refusals.ts:4414` `docket-signing`, new `words_accuse` | What you wrote says whether somebody followed a rule, or calls somebody a liar, guilty or the like. It would stand on the public docket for good. / Say what happened and what shows it. Leave a quotation that says it to the document the entry carries. |

The code `says_of_a_rule` of the case's format stays as it is, a name that no reader sees.

## 7. What is free, and what stands already

- **Free:** notes, hunches, questions, drafts of letters, readings not yet concluded, bias sets in draft. A letter being written shows the mark and can be saved.
- **A letter already approved** stays approved and may be sent; the next version is judged by both.
- **A conclusion already made** stands. A case that would print such a claim isn't signed until the question is concluded anew, as with words on a rule.
- **A bias set in force** stays in force; its next revision is judged. A case that prints it isn't signed until then. Revise or retire it.
- **An entry of the docket signed but not yet placed** is judged once more as it is placed (`compose` runs again) and is then prepared anew.
- **Published cases:** none yet. A word more in the lists is a new version of the publication checks "but for one no case was yet judged against" (`case-document/contract.ts:77`). **So this lands before the first case is signed, and `civicsmith-checks/1` stays.** Afterwards it costs a second version, with the first kept runnable.

## 8. The canon, for Arch to fold

1. **`v0sc9r`,** title: *The member resolves each sentence pointed out, and only words that say a rule was broken or followed, or that accuse a person or an office, are refused for their wording*. Text: "The member resolves each sentence pointed out: they rewrite it, or confirm in their own recorded words that the act only asks. A sentence that says in a member's own words that an office or an official broke or followed a rule (`c02xkd`), or that calls a person or an office corrupt, a liar or the like (NEW), is refused until it is rewritten. Nothing else is refused for wording alone."
2. **A new entry beside `c02xkd`** (a new one, since a new title of `c02xkd` would make 84 citations in the packages stale), title: *A member's own words never call a person or an office corrupt, a liar or the like in what leaves the team*. Text: "In a conclusion, a letter, a filing, the text of a case, a packet for the team's lawyer, an entry of the public docket, and a bias statement that is proposed or in force, a member's own words never say of a person or an office that they are corrupt, a crook, a liar, a fraud or guilty, or that they lied, committed fraud, bribed or were bribed, or covered something up, in an opinion neither. The member says what happened and what shows it. Such sentences are known by a short list of words for each language, and only where a person or an office is their subject; it misses some and now and then stops a harmless one. A quotation is let stand where its words are found in something cited there, as `c02xkd` has it; on the docket and in a bias statement none is, since that can't be told there. A question, a denial, and what a court did (charged, pleaded, convicted) are not such words. Notes and drafts stay free." See: `c02xkd`, `w98yh3`, `c5ryvs`, `6pjqx3`, `v0sc9r`.
3. **`c02xkd`,** its first sentence: add "an entry of the public docket, or a bias statement that is proposed or in force".
4. **`6pjqx3`:** "Strong scrutiny language without a verdict passes, whether the verdict would be on a source or on a person."
5. In `qk89dhzkk`: that conclusions are in (§5), and that the docket and bias statements are now held to words on a rule as well.

Item 1 is folded before the unit merges (the 11 places that cite `v0sc9r` take the new title); item 2 before it is begun (the code cites its key).

## 9. The unit

**Packages opened:** `found/jurisdictions`, `found/rule-questions`, `slice/bias`, `slice/docket-signing`, `edge/words`, `slice/case-words`, `tool/case-checker` (its specification names the lists, `src/specification.ts:429`). Comments alone: `slice/filings`, `slice/case-judging`, `ui/action` (titles of `v0sc9r`).

**Contracts that change, and who is told:**

| Contract | Change | Told |
|---|---|---|
| `found/jurisdictions` | a new kind of word, `blaming_words`, with a paragraph | `found/rule-questions` acts; `found/readers-civic`, `found/recognisers`: nothing to do |
| `found/rule-questions` | `accusingWords`, `accusingUnlessGiven`, `Accusing` find these words too. Same form | `filings`, `citing`, `determinations`, `norm-answers`, `case-judging`, `app/plane`, `answer-check`, `assistant`: nothing to do |
| `slice/bias` | `SetFindingCode` gains `words_accuse` | `edge/words` acts, in this unit; `ui/settings`, `ui/projects`, `ui/case`: nothing to do, they draw any finding by its code |
| `slice/docket-signing` | `PrepareRefused` gains `WordsAccuse` | `edge/words` acts, in this unit; `slice/reevaluation`, `ui/case`: nothing to do |

New dependencies: `found/rule-questions` in `slice/bias` and `slice/docket-signing`, downward both.

**Older cases that hold the opposite:** none found. Looked at: every test and made-up world by the draft patterns, and the texts of the cases of bias, docket, case and publication by the lists of today. Near ones, which stay right: `bias/test/workers/sets.cases.ts:164-188` expects `verdict_stated` alone for "The spokesman is a liar." (hence no second finding where a verdict was found); `docket-signing`'s deletions, whose reasons aren't judged; `found/rule-questions/test/list.test.ts:193`, whose words give no flags and must still match in capitals; `found/ai-gate` keeps its own list, for what an AI answers.

**New test files, small:** `found/rule-questions/test/blaming.test.ts` (the table of §4 through the judge, rows 26 and 27 among it, and one cut by a mark); `slice/bias/test/workers/accusing.cases.ts` and its runner; `slice/docket-signing/test/workers/accusing.cases.ts` and its runner. No case is added for letters, cases, conclusions or packets: they ask the same function, and have cases that it is asked.

**Size:** about 300 lines: the list 75, the judge 8, contracts 35, bias 15, docket 20, words 30, tests 115. One unit, one builder.

**Undoing, in one place:** take `"blaming_words"` out of `KINDS` in `found/rule-questions/src/accuse.ts`. Every place then passes these words again at once. The rest (the list's file, the sentences' second halves, the new entry) is swept after it. The two new places go on asking about a rule, which stands by 990 whatever Bob says to `qk89dhzkk`; to take those out as well is one line each.

## 10. Risks, plainly

- It stops a true sentence when the member can prove it. They quote the proof. That is the cost Bob reads in the question.
- It is no protection from a charge made in other words ("pocketed the money", "the mayor's corruption"). Nobody may say of a letter that it accuses nobody because nothing was stopped; the contract says so already.
- Some harmless sentences stop, with no way round but another wording. There is no "it stays" button; that was option 2.
- English alone. Another language has no such list, and passes as today.
