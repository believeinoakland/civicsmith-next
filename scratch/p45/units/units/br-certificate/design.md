# A certificate that an office handed to a member (item 1348)

**Read blind on 1 January 2027 against g7b99s and the code of claude/br-case, and corrected; these lines govern over the text below:**
- **`brought` stands on `QuestionRead`, not on `Missing`** (sections 5 and 6, trap 1): `dayNeeded` speaks of a question that is in no `Missing`. So `statesOf` needs no exception. Built.
- **What counts as brought:** every kind laid as such, though it gave a reading ("about $49,000"); never a paper without a copy, not shown to be of its kind, had from elsewhere, or of another day, since that kind is needed still. The next writer adds the two `handing_` codes to `NOT_BROUGHT` of `src/questions.ts`.
- **The sentence** is "Brought, without telling it surely: the signed contract.": "was brought" is wrong of "the council's approved minutes".
- **G6 also turns `leaveOut`** (norm-answers `src/leaving.ts:146`): a good keeper's writing can no longer be left out as saying nothing of it. Right so, and no work.
- **`handing_unsaid` is read by `readLaid` too**, by `keptSays` of `src/silence.ts`, the one place where "for a keeper's writing alone" can be held.
- **slice/case-facts' contract stands at 99,664 bytes**: nothing of section 4 needs room there but the words of `civicsmithSays`; shorten before adding.
- **BUILT: G6, G1 and G4 (section 6).** Left: sections 2 to 5 (see left.md).

Read on 1 January 2027: `claude/br-case` at 942512059a, `origin/main` at 4ebb9823fd. No code, no test. Paths are under `packages/`. Reasons and what was turned down: [apart/reasons.md](apart/reasons.md).

**Build it on `claude/br-case`** (section 8). Nothing needs Bob (section 9).

## 1. What is so today

- Only a kind of paper that the list marks `fromBody` is held to this. In the lists held, that is one: the Town Clerk's certificate, as the record's **keeper** (`found/jurisdictions`, `port-ellery-contracts-over-50000.ts:47`).
- `hadFrom` (slice/norm-answers `src/laid.ts:211`) says `from_body` by the address that served the copy, else `otherwise`. `documentCode` (found/rule-questions `src/passages.ts:45`) then passes the paper over as `not_from_body`.
- At upload the member writes where the file came from (`170x29`). It gives no day, and nobody else agrees to it. It stays as it is.

## 2. The two words

**Where they are kept:** in `slice/norm-answers`, for one paper, one act and one norm. They cover every question of that norm for that act. Laying the paper anew keeps them. Another act or norm asks again.

One new table, `answers_handed`: the pair, the document, the digest of its file (`digestsOf` of `intake/capture`), the act that said it, the day, the act that agreed, and the act that took either back. The words "from whom" stand in `answers_words`, by their act, as all members' words here do. Both are exported and purged with the project.

**Three ops**, each a member's own act in their own session, `reversible`, and never admitted to the assistant:

| Op | Takes | Who |
|---|---|---|
| `say_handed` | the paper, from whom, on what day | a member who may act in the project and sees the paper |
| `agree_handed` | the paper, and the id of the word agreed to | the same, but not whoever said it |
| `take_back_handed` | the paper, and the id of the word | whoever gave that word; once they have left the team, any member who may act |

- **From whom:** one line. Its help: "Name the office, or the role of whoever gave it, such as “the Town Clerk's office”. A published case prints this." It is refused where it says that a rule was broken (`accuses`, as for other words here), or is the handle of a member (`hpw9ba`).
- **The day:** a whole day, no later than the day on which the copy came in, in the zone of the list's place.
- **The paper:** one laid as the keeper's writing before this norm. Refused: one that Civicsmith itself fetched from elsewhere (`transportOf` holds a fetch), and one whose source is kept unnamed (section 4).
- **Never the same member twice.** Civicsmith knows a member by one handle, kept when they leave and come back. It can't tell that two handles are one person, and the contract says so. No check is added.
- **The second has looked:** beside the button stand the paper's name with its link, how it came in with the words of its upload, the passage laid, and the first member's words. The button: "I have looked at the paper, and I agree". The op is bound to that very word: if it was changed meanwhile, it is refused with `handed_changed`.

## 3. When it stops, or doesn't

Each change is worked out anew (`note`). A prepared case is then stale by `markOf`, which must take in the words' acts and whether the words are still there (`behind`, `noted.ts`).

| What happens | Then |
|---|---|
| the first takes their word back, or says another | the agreement falls with it; the paper counts for nothing until both are given anew |
| the second takes back | it waits for a second member again |
| the paper's file gave way to another | the digest differs: both words fall. A new document is another paper too |
| the paper is expunged | the row's words go with it, and its act and day stay, as for what was laid (`clearGone`). The question is held as after any removal |
| the words "from whom" are expunged | the paper counts no more (`removeAnswers`, by its act; `wroteOn` learns `say_handed`) |
| the paper is limited to another project | `countsHere` already leaves it out. Its two words are told to nobody who isn't told of the paper |
| a member who gave a word leaves | the word stands |
| the team shrinks to one | what two members vouched for stands. Nothing new can be agreed |
| a case was published with it | the edition stands; a new one says what changed (`krb8v7`) |

In a team of one the form isn't offered. In its place: "In a team of one, a paper handed over doesn't count here. Only a copy fetched from the public body's own site does." (`t624x6`)

## 4. What stands beside it

It is told at the question's own sentence wherever the outcome rests on the paper, by `civicsmithSays` of `slice/case-facts`. So a letter, a case and a page say the same, and no letter can cut it out.

> This rests on a paper that the team says it was given, and that Civicsmith didn't fetch from the office itself: the Town Clerk's certificate, given by “the Town Clerk's office” on 3 March 2026. One member says so, and another has looked at the paper and agrees.

- **In the team**, at the paper on the matter's page: "{first} says that {from} gave it to them on {day}. {second} has looked at the paper and agrees."
- **In a letter and a published case:** the sentence above. It names no member (`OutcomeTold`, `yd7a3e`).
- **In the case's evidence,** beneath the paper, where "This copy was had from the body itself." may stand today: "The team says that this paper was given to it by “{from}” on {day}." The same in `ui/published`.
- **To the case's checker:** the limit `had_as_said` exists. Its words become: "And this: that a copy came from the body itself or was handed to the team by it, or that an unnamed source's document is genuine, where the case says so." The specification describes the new `had`.
- **A word not yet agreed to never leaves the team:** outside, the paper reads as `otherwise`, and the case tells that it gave no answer.
- **A paper whose source is unnamed:** "by whom and on what day" would tell of the source (`yt47r5`, `tk2hrm`). `say_handed` is refused, and `slice/case-checks` states no outcome that rests on a paper whose source the case withholds.

## 5. Form in the contracts

`found/rule-questions`:
- `DocumentLaid.had`: `"from_body" | "otherwise" | { handed: { from: string; on: Day; agreed: boolean } }`.
- `QuestionRead.handed`: for each keeper's writing that the reading rests on, `{ calls, from, on }`. `civicsmithSays` gets it with `worked`, so its arguments don't change, and `slice/filings` isn't touched.
- Three reasons (`NotReadCode`), one for each cause: `handing_unsaid`, `handing_unagreed`, `kind_not_shown` (G1).
- **For a keeper's writing alone** does `handed` with `agreed` count (`silence.ts:221`). Anywhere else a list asks `fromBody`, all but `from_body` stays `not_from_body`: Bob was asked about "wasn't done" alone.

`slice/norm-answers`: the three ops with their refusals, and `LaidShown.handed`, for a call that is told of the paper: who said what and when, who agreed, and what this caller may do. `NormStatement` needs no new field.

**The reasons as the page says them:**

| Code | Words |
|---|---|
| `not_from_body` | "because only a copy fetched from the public body's own site counts here" (as `claude/br-rest-matter` has it) |
| `handing_unsaid` | "because this copy wasn't fetched from the public body's own site, and nobody has said who gave it to your team, and when" |
| `handing_unagreed` | "because another member has yet to look at this paper and agree to how your team got it" |
| `kind_not_shown` | "because nobody has pointed yet at the words that show what kind of document it is" |

`screen.matter.from-body-only` becomes, for a keeper: "A copy fetched from the body's own site counts. One handed to a member counts once two members vouch for it."

**How a second member learns of it:** at the paper, on the page of the matter, whoever may agree sees "Another member's look is wanted here", with the button. The project's owner may ask somebody with `ask_for_check`, which exists. No new item in the feed (`q0wdm6`).

## 6. G6, G1 and G4

- **G6, the cause, found by reading.** `readBeforeLaying` asks `readLaid` (found/rule-questions `src/work.ts:58`), which asks `readOne`. That looks for the paper's kind in `settledBy` alone. A keeper's kind is never there, so **every** keeper's writing reads `not_that_document` in the preview, a good one too. Once brought it is read by `silenceOf`, which gives the true reason. Mend: take the steps of `silence.ts:219-238` that need no day into one function, and let `readLaid` use it for the kind that the question's keeper names. The days stay the question's ("It holds the day against nothing").
- **G1:** `documentCode` answers `kind_not_shown` where the list asks for words (`holds`) and `marks` is empty. Where words were given and aren't the kind's it stays `not_that_document`. `readOne` puts both at rank -1 (`passages.ts:282`), or an unmarked paper would outrank others.
- **G4:** `Missing` gets `brought`, what the list calls each kind that was laid there and didn't tell. `neededWords` (case-facts `src/says.ts:193`) and `dayNeeded` (`:155`) then say "The signed contract was brought, and doesn't tell it surely.", and "Needed to tell" only of the kinds not brought.
- **Older answers:** no row is changed. A certificate laid before reads `handing_unsaid` instead of `not_from_body`, and counts as little as before. Outcomes are the same, so no history line is written.

## 7. Traps

1. **`statesOf`** (norm-answers `src/statement.ts`) compares the outcome in the team with the one outside. `brought` must be left out of it, as `restsOn` is, or a paper that may not go would hold back a case that says the same.
2. **The stated case is worked out again from its own `answers`.** `laidDocument` (case-facts `src/rules.ts`) must carry `handed` by named fields, and the shape in `slice/case-document` take it, or the case is "not stated" with no reason told.
3. **`agreed: false` must never reach a case:** the shape there takes `true` alone.
4. **`documentCut` and `workedCut`** (slice/case-checks `src/cut-rules.ts`) copy `had` whole and the rest by name. Where a document may not be shown, `from` is cut as `said` of a sum is, in both.
5. **`from` is a member's words in a case:** it joins the table of `case-judging` `src/accusing.ts` (as `fact`; it doesn't compile without) and the texts of `hour.ts`, beside `sums[].said`, which **does** compile without.
6. **A contrary paper left unvouched.** A certificate against the team's view stays passed over until two members vouch, as the canon says. The page says what it waits for, and the case that it was laid and gave no answer.
7. **`KNOWN`** (norm-answers `src/outcome.ts:177`) gets the two `handing_` codes, as `not_from_body` is there. `CODES` (rule-questions `src/told.ts`) gets all three; a code left out there sorts first and nothing fails.
8. **The version of the method** stays `civicsmith-outcome/1`. `kind_not_shown` changes what an old case's `worked` would hold, and a checker compares that letter by letter. That is free only while no case of this format is published, which the branch, changing the format already, rests on too: whoever lands it confirms it.
9. **Two who agree at once:** each act is judged again within the transaction; the later is told `handed_agreed_already`.
10. **Another team's case** or a drafted finding may bring the paper, and never a word of who handed it over. The form isn't filled in from the upload's words (`jszacq`).

## 8. Where, and what it costs

| | On `claude/br-case` (recommended) | On main, before the case |
|---|---|---|
| Suites | 11, of which the branch makes 10 due anyway. New: found/rule-questions alone | the same 11 on main, then 10 of them again with the case |
| Merging | none | 10 of these packages were changed on the branch too |
| A team has it | when the case lands | sooner |
| Risk | 700 lines more on 10,300 | two forms of the case's text in turn |

It can't be cut so that the team's half goes to main first: the codes and `had` are types of the case's own file, so `slice/case-document` and `edge/words` don't compile without theirs.

**What differs on main:** found/rule-questions is the same file for file, and so is `hadFrom`. case-facts differs in its contract and a calculation's shape. norm-answers differs in 14 files on how a rule stood, nothing of section 2. The case's other packages differ much. Of all these, main has touched only case-checks, ui/matter and edge/words since the branch left.

**Packages and contracts** (limit 100,000 bytes):

| Package | Contract now | More, about | Suite |
|---|---|---|---|
| found/rule-questions | 82,562 | 1,600 | new |
| slice/norm-answers | 82,864 | 4,500 | due anyway |
| slice/case-facts | 99,296 | **at most 300**, in the words of `civicsmithSays` | due anyway |
| slice/case-words; tool/case-checker | 26,123; 74,386 | 100 | due anyway |
| slice/case-document, slice/case-judging, slice/case-checks, ui/published, ui/matter, edge/words | | 0 | due anyway |

Typecheck alone: app/plane, slice/determinations. Not touched: slice/filings, slice/success-records, ui/feed, ui/shell, intake, kernel, and the frozen AI packages.

**About 700 lines.** Two writers in turn: rule-questions with norm-answers, then the rest.

**Order on the branch:** after whoever works in `slice/case-checks` has pushed, and after `claude/br-rest-matter` is on main and taken in, since both change ui/matter and `codes/found-rule-questions.ts`.

**Cases, the fewest, in small new files:**
- rule-questions: a keeper's writing unsaid, unagreed, agreed, and the same in the preview; `kind_not_shown`; `brought`; `fromBody` that is no keeper's.
- norm-answers: say, agree, the same member refused, taken back, file replaced, paper and words expunged, a member who isn't told of the paper.
- case-facts, case-judging, case-document: the sentence; the case worked out again alike; `from` that accuses.
- ui/matter: the form, the wait, the team of one.

## 9. Canon

- **Implemented:** `g7b99s`. **Cited:** `170x29`, `hpw9ba`, `6yerxn`, `j7dqx8` (its pattern), `m8t6ry`, `e2accy`, `8vc2p7`, `yt47r5`, `yd7a3e`, `c02xkd`, `t624x6`, `d5kpaf`.
- **For Arch, one fold once it is built:** the last sentence of `g7b99s` ("Not built yet ...") goes. With it, as sessions' reading and none of it Bob's words: who may take a word back; that the words stand when a member leaves or the team shrinks; that an unnamed source's paper can't be vouched for so; that it holds for the keeper's writing alone.
- **Notices closed by it:** `naq0y1baa`, and `ncxmcpcwh` with its G1, G4 and G6 (G2 and the words of G5 are on `claude/br-rest-matter`).
- **For Bob:** nothing. The reading nearest to his words is the team that shrinks to one. He agreed that "in a team of one it doesn't count"; here that means that nobody can agree there, not that what two members agreed to falls.
