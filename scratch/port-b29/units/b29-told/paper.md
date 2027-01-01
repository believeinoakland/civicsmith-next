# Unit 9: what an AI is given and told is right
Read on 1 January 2027 by reading alone, at /home/user/sm-b29-shell efc206c17b. Nothing was run, built or changed; no AI was asked anything. Provider pages were fetched as plain files (§2e).
(P) = Port's package: **none is changed here.** BLIND = read blind before it is built. ASK n = waits for answer n of §7. Paths are under packages/; `as/` = slice/assistant/src/.

## 1. What stands of each notice
| Notice | Met already | Left |
|---|---|---|
| nb130nq5g | Another member's sight alone (`seeing`, as/read.ts:202) | All of it, and four like places (2a) |
| ndcgpp9s7 | **All but one package.** Item 1261, from c8014a8abd: `registerRunReads` of kernel/work, filled at app/plane src/assisting.ts:479; 27 packages ask `proposalsTold`. Its three paths are closed | One kind of work, a policy read into statements (2b) |
| n0rhy0qt4 | Nothing (app/plane src/tools.ts:395) | All; the check needs two bolts first (2c) |
| nbbywq8as | The request's own id (as/composed.ts:159) | Every other id |
| nkx8wje3j | Nothing | A way round that loosens nothing (3.5); beyond that it is Bob's (§6) |
| n0tbg9zbq | Nothing. The guide says so still, and now more exactly | Both |
| n1kzr03j2 | Nothing | All |
| ndv3ngsqk | Report 1: 46dd5eaccc (`PAGELESS`, ui/ai src/conversation.ts:632) | 6-4, 6-7, 6-8, 6-10, 6-15, 6-18 |
| ngmd09t0a | Nothing | Three |
| nq3ftmqwz | Nothing | Both |
| nvfsxd2z9, 2nd | Nothing (substrate/money src/find.ts:207 leaves `as_printed` out and says nothing) | All |
| n6twwn2r3, 6-9 | Nothing | All. Both things that the shell's paper left open are so (3.11) |

## 2. The notices as questions of the whole code
### a. What is an AI given again that rests on a paper, or a project, that it may no longer have?
One cause: six places ask `aiMayHave` (as/read.ts:335) of the `documents` alone. What was read stands in three sorts of row; `thing` and `work` are never asked.
- as/asking.ts:131-135 `tellable`: an earlier answer, in a follow-up turn.
- as/entering.ts:116-121 `lostSome`: what the run holds so far.
- as/composed.ts:97-105 `readSoFar`: what its next words are checked against.
- as/carried.ts:78-83 `mayHaveTold`: what another run proposed.
- as/read.ts:236-240 `lostFrom`: the run's own proposals, looked for again (as/sending.ts:110).
- as/using.ts:166: **the first reading too,** where the gone paper's other project is kept from AI already. So it isn't only "again".

Two kinds the notice doesn't name:
- **`work` rows.** A run over the record read an open project's work; that project is then kept from AI; the follow-up is given the old answer still. (The run's own sight leaves such a project out, so only what is given *again* leaks.) A rule or a table gone, and limited, stands there too: app/plane src/named.ts:78 says that it is judged so, and nobody does.
- **What a package's request names** (as/desk.ts:246, `request: given`). Its rows are kept under the id `request` (as/carried.ts:47) and never asked again: `lostSome` goes through the uses alone. Limited or kept from AI meanwhile, the paper is named, and its words told, at every step.

Right: as/standing.ts:148 (things by the run's sight), as/captures.ts:76, as/looking.ts:109, as/once.ts:145, as/handed.ts:89 and :213, as/forgetting.ts:315, as/runs.ts:298.
### b. Which free words reach a reader, or an AI, that may tell of a paper they can't see?
- Every op of app/plane src/tools.ts:568-800 was held against its package. All whose proposals have words of an AI's own give `free`, and their packages ask.
- substrate/time: rightly none, its proposals hold no text. `surfaceNoticed` and `proposeCitable`: no words, or the document's own.
- **slice/bias `proposeStatements` (tools.ts:611-627): open.** Its texts are `repeats`, whole sentences "of a text that an answer gave", of *any* answer. The run has the part `extract` with every look (`only: null`, assisting.ts:143, :163). So a sentence of a limited paper may come as a policy's and be shown to the whole team.
- Told rightly: finds (`restsFor`), what was understood, the words of web searches (as/progress.ts:125), why something was set aside.
### c. Where is silence, a refusal or "nothing is held" told as something else?
- app/plane src/tools.ts:395: an empty look is no look, since each answer to an AI has `membersOnly` (substrate/entities src/kept.ts:33).
- **Once that is mended, the check would let wrong sentences through,** which nothing reaches today:
  - slice/answer-check src/judge.ts:437, :460: an empty look for *one* body bears out "Nothing was found on *another*", if only that other's name was read somewhere.
  - judge.ts:442: a look by meaning (`concerns`: names already settled) bears out "no document's text mentions it".
- As "couldn't be read": a refusal, at as/composed.ts:216 by fleet/agent src/worker/stretch.ts:612, and as/once.ts:139 (translation, transcription, a look). The queue says "Try again" (edge/words items.ts:58), app/plane src/asked-runs.ts:31 "its time was over, or there was a fault".
- A cut answer of a single asking (as/once.ts:139) is told as unreadable too; `too_long` would be as untrue, so it stays.
- A provider that is down, or a limit, is told as such (`endedInTrouble`): right.
- ui/ai src/conversation.ts:313: "What you asked isn't kept here any more" before the device was read.
- "Show where it looked" answers "Nothing here" after six searches (conversation.ts:776-797; the words in edge/words screens.ts:252).
### d. Which right id or true sentence is refused, and which wrong one let through?
- as/composed.ts:163-184: any id proposed alone may read as a telephone number. Nowhere else: the packages beneath look through names and words, never ids.
- slice/answer-check src/quotes.ts:158-178 (nkx8wje3j). `repeats` goes by the same function. `cell` and `name` don't: a name ends at its line's end.
- Let through wrongly: only the two of 2c.
### e. Which request must a model refuse?
Anthropic's guide for Sonnet 5.6, read again today (`docs/` beside this page), and its page on prefix checks: a thinking block sent back holds only while the system, the tools and all before it are unchanged, **its own message included**; else 400 by default. Opus 5.6 likewise; Opus 5.5, Sonnet 5.5 and Haiku 5.5 "possibly".
- fleet/agent src/adapters/messages.ts:203-206: an empty text is dropped, and a call's name, id or arguments may be rewritten, before a later thinking block of the same answer.
- messages.ts:108: `max_uses` is what is left of the searches, so `tools` changes between the calls of one step; it goes altogether at 0.
- Not touched: each step begins a conversation of its own; the other forms have no such check that I know of. No Claude model is in the list yet, so nobody meets it now.

## 3. The mends
### 3.1 nb130nq5g. BLIND. slice/assistant
One function beside `aiMayHave`: `mayStillHave(state, run, of: WordsOf)`. `documents` as today. Each `thing`: the projects it is limited to, or was as it went (`wholeRestriction`), must be none, or hold the run's own with none kept from AI: the rule for a held paper. Each `work` row: its project isn't kept from AI. The six places ask it. `lostSome` also asks the rows of `request`: where they are lost the run ends `refused`, `subject_absent`, since the work itself is about that paper.
- Before: "Why is the fee due?" in A is answered by way of a table whose paper, limited to A and B, is gone; B is then kept from AI; the follow-up has that answer. After: that turn is left out, and the member reads how many were (`leavesOut`, as today).
- *Tradeoff:* more turns are left out. 55 lines. No column. No word to an AI changes.
### 3.2 ndcgpp9s7. BLIND. app/plane
`POLICY_STATEMENTS_WORK` goes by `within("extract", …)` with no op beside (src/assisting.ts:153, :163): the policy comes whole with the request, so its AI needs no look. Then nothing of another paper can come into a statement, and slice/bias stays as it is (96,044 bytes). 2 lines. Turned down: `free` with a forgetter in slice/bias, some 90 lines. What an AI is given changes: lifted by 1385.
### 3.3 n0rhy0qt4. BLIND. app/plane, slice/answer-check, slice/assistant; ASK 1
- `lookOf`: where nothing was found and nothing follows, `membersOnly` no longer undoes the look. **The log gets `looked_indeterminate` with the condition `members_only_uncounted`,** not `looked_absent`: that would tell the whole team "not there" though a text for members may name it. `ReadInRun.looked` gets `found: false`.
- `ReadInRun.looked` gets `of`, the thing looked for. In `absenceFails` a word that the lists don't know stands only if what was read of *that* thing has it. A statement about contents or texts, or about no place at all, needs a look at `content`. **Both only tighten.** An older row without `of` bears out no name.
- Whoever shows such a sentence says beneath it, always and in the same words: **"Texts that only members may read weren't counted."** (ui/ai `restsShown`, each look with `found: false`.)
- Before: an empty answer. After: "Nothing was found on Dray and Sons in the documents. / Looked for and not there: content. Texts that only members may read weren't counted."
- **It reaches only what has an entry of its own in the record.** Of a name that no document ever had there is no such look, only a search by words. What the member then reads is 3.8's first line; whether that search may bear a sentence is ASK 5.
- 60 lines. The AI is told `membersOnly` already, so no word to it changes.
### 3.4 nbbywq8as. slice/assistant
In `wrongIn`, `contact_given` alone isn't asked of a text that is, whole, an id by its form (a file's digest; `work-`, `proposal-` or `draft-` with 32 digits; one of the record's grammar) **and stands letter for letter in what the run read or was handed.** Any other is judged as today, so no number can be dressed as an id. Lifted by 1385. 18 lines.
### 3.5 nkx8wje3j: the way round. slice/answer-check, slice/assistant; ASK 1
The AI gives the whole sentence, and is told only `rests_on_nothing`. But the line before *with* the sentence passes already (`isWhole`). So what is sent back gets `reads`: the whole stretch as the page has it, from the document's own words that this run read.
- Before, sent back: `why: ["rests_on_nothing"]`. After: also `reads: "Notice of closing The pier is closed from 1 August until further notice."` The AI gives that, it passes, and the member gets the passage with its heading.
- Nothing is let through that isn't today. New item `sentenceAround(words, against): string | null`; `null` past 1,000 characters. 30 lines.
- Item 1315 leaves how an answer is sent back to the session; 1385 doesn't name this notice, so Arch's word is needed. Whether headings may be left out as well is Bob's: §6.
### 3.6 n0tbg9zbq. fleet/agent
- **Within one answer:** from the first block that is left out or rewritten, later thinking blocks of that answer are left out too. The provider allows leaving out the newest.
- **Between the calls of a step:** a new setting of the adapter, `binds` ("its thinking is bound to what went before"). With it, an AI's own search and turns sent back, the request carries the header `thinking-binding-controls-2026-08-01` and `prefix_mismatch_behavior: "drop_block"` in `thinking`: the provider then drops what no longer fits, and refuses nothing. Without the setting all is as today, to the byte.
- *Tradeoff:* the model loses some reasoning after a search. Turned down: one `max_uses` all through, which breaks the limit on searches and money; taking the thinking out ourselves, which the provider forbids in an open call.
- **Not tried, and can't be (1135):** the first real asking of such a model shows it. Whoever lists one sets `binds`; docs/…/owed/protocols.md gets the line. `INSTRUCTIONS_VERSION` stays. 45 lines. Lifted by 1385.
### 3.7 n1kzr03j2. slice/assistant; ASK 1
`RunEnd.why` gets `declined`. In `told` (as/desk.ts:390), a call that `ended: "refused"` and is no statement about the account (`opening === null`) ends the run so, with what stands of its answer; fleet/agent stays as it is. as/once.ts:139: the code `declined` likewise.
- Before: "Its AI's answers couldn't be read", and in the queue "Try again, or choose another AI". After: **"Its AI declined to answer"**, and in the queue **"It ended, because its AI declined to answer. Ask it in other words, choose another AI, or do it yourself."** In the panel, beneath: "Ask it in other words, choose another AI, or do it yourself."
- app/plane src/asked-runs.ts: `declined` is `run_refused`'s neighbor, a new code `run_declined` of ui/feed: "The assistant's AI declined to answer. Proposals of its that you can see: {proposed}."
- No column: the end is stored as text. 35 lines.
### 3.8 ndv3ngsqk. ui/ai, ui/document
- **6-4.** "Each search it makes in what your team holds is kept in your team's log of searches." becomes **"Where it looks for one person or body, your team's log keeps that it looked. A search by words isn't kept there."** In the fold, before the button: **"It searched and read {looks} times, over {what the run was over}. Its searches by words aren't kept."** An empty log reads "Your team's log has nothing of this work." No button where `looks` is 0.
- **6-7.** The link says place and words: "Minutes of 14 March, page 3: “The Board voted …”". It leads to `/app/document/<id>/at-<place>`, where the document opens at that place with the passage chosen. **The notice errs here:** the address's last part is a project or a question today (ui/document document.ts:338, :359; keeping.ts:594; naming.ts:466), so these four learn the third form. 75 lines.
- **6-8.** In place of three times "something your team holds": **"They stand on the page of the document each was found in, under “Passages”."**, with the document's name where the work was over one. That page's list is asked again every 45 seconds (`refreshed`). That one can be set aside there: not looked up; slice/content has no such act, so that half goes back to Arch (ASK 4).
- **6-10.** `myAi` is read again as a run of one's own ends (the keeper asks it and the panel takes the later answer), and every 45 seconds.
- **6-15.** Until the device was read once, a turn without its words says nothing of them, nor of its answer. Where it was tried and failed it says so, as today.
- **6-18.** The first line of a new answer is `lit`, without `brings`, so it comes into view and the keyboard stays where it was. Only for a run that ended while the panel was open.
### 3.9 ngmd09t0a, nq3ftmqwz. ui/ai, edge/words
- "A limit was reached." becomes **"A limit is reached, or too little is left of it for more work."** To oneself "You stopped it" where `stopped` and the run is the reader's own; a member can't tell who stopped, but only they can.
- "Whose use counts" isn't asked of a member's own account; `everyone` is sent.
- An estimate has two places behind the point, or two that count below a cent, the low end rounded down and the high end up (`moneySpan` alone; prices and what was spent stay exact).
- **The key question:** the member stated `takesKey: false`, which can't be changed later, and a team's work never sends such an AI a key; only a test could (`withKey`), and would then show what the team never gets. Before: "Does its address ask for a key?" After: no question, `withKey: false`, and the line **"You saved this AI as one that takes no key. If its address asks for one, add it again."** 25 lines in all.
### 3.10 nvfsxd2z9, second report. substrate/money, ui/find; ASK 2
`candidate` shows `amount_unfound`, `period_unfound`, and `beneath_unfound` for a figure read from such a one, each only where the kept answer is `false`; nothing where the text is kept from the call. `recordMarks` says: **"The amount wasn't found in the words cited for it, and is what a member entered."**; likewise of the year; and "It was read from another figure, whose amount wasn't found in the words cited for it."
- An AI that searches is told the three parts as well. That is a changed thing told to an AI, held by 1313 and not lifted.
- No contract item changes (`FindPart` is open). 45 lines. Canon: `s9p9w3`, "nor beside one in what Find lists", goes from its "Not built yet".
### 3.11 n6twwn2r3, 6-9: who asked. BLIND. slice/question-keeping, slice/inquiry, app/plane, ui/question
- **Settled:** a run without an asker does raise questions: exploring by the team's account has no member (as/slots.ts:14, slice/run-kinds `explore`). The member is to be had from `runMember` of slice/assistant, which app/plane fills in already for intake/gathering.
- `MachineRaised` gets `askedBy: Actor | null`, from a slot `registerRaisedFor`. It is `null` wherever `run` is, wherever the call may not see the run, and for an AI.
- **Why it doesn't break 1274:** the name is missing too where the team's account explored, where the run was over the whole record (seen by its member alone), and in a copy put back. So no name tells of nothing hidden. **I checked one doubt:** with exploring off, "over the whole record" still remains, and is an ordinary way to ask.
- Page, before: "Raised by Civicsmith January 1, 2027 at 12:44 AM". After: "Raised by Civicsmith, at ann's request, January 1, 2027 at 12:44 AM".
- Queue, before: "How was this found? Undetermined, because how it was worked out is not told here". After: **"The assistant raised it while it worked for {member}. No member has taken it up yet."** A new code `at_request` of the item in slice/inquiry; ui/home shows it as it is, so it isn't changed. Otherwise as today.
- 80 lines, no column. ASK 3: the words.

## 4. Sizes
| Contract | Now, bytes | After |
|---|---|---|
| slice/assistant | **99,993** | `declined` with its words needs 130. Shorten "Rule: silence" and "Rule: what counts to a bound" by 400 first: 99,750 |
| substrate/money | 99,841 | the same (no item) |
| slice/answer-check | 27,977 | 28,800 |
| slice/question-keeping | 90,736 | 91,500 |
| slice/inquiry 50,969, ui/feed 67,456, fleet/agent 39,891, app/plane 20,236 | | each under 300 more |
| slice/run-kinds, kernel/work, ui/ai, slice/find | | the same |

**slice/citing stands at 100,012 bytes on this head,** over the bound if it counts bytes. Not this unit's; the landing of 1398 should look. No migration and no column in the whole unit.

## 5. Tests
**Old cases made untrue**
- app/plane test/tools.test.ts:252, its name and :255: `membersOnly` gave `undefined`, and gives `looked_indeterminate` now.
- slice/answer-check test/sentences.test.ts:164-172 and borne.test.ts:293-315: `looked()` of test/support.ts gets `of`; their sentences name only listed words, so none should turn. `looked("content", false)` at :165 stays right.
- ui/ai test/ai.test.ts:1059, :1085: `answer-device-unread` only once the device was tried.
- Made-up `MachineRaised`, for the types: ui/question question.test.ts:292, concluding.test.ts:242, unexplained.test.ts:16; ui/find said.test.ts:172; ui/document document.test.ts:927.
- ui/home home.test.ts:166 stays: `unjudged` is still one of its codes.

**New cases, each proving what nothing else does**
1. nb130: the notice's own way; the follow-up lacks the turn, and has it while B isn't kept away.
2. The same of a run at work: what rests on it goes, and its step begins anew.
3. Another project's open work, then kept from AI: not given again.
4. First reading: the same table, B kept away beforehand: `subject_absent`.
5. A request whose paper is limited meanwhile ends the run, and its words go out no more.
6. ndcgpp: a policy's run is offered no look.
7. n0rhy: an empty look bears out "Nothing was found on Dray and Sons", and the log doesn't say "not there".
8. The same look doesn't bear out the sentence on Finch, though Finch was read of.
9. A look by meaning alone doesn't bear out what the texts hold.
10. nbbyw: a digest that reads as a number passes where it was read, and is `contact_given` where it wasn't.
11. nkx8: what is sent back has the whole stretch; given so it passes; "accept the money" from "did not accept the money" stays refused, and is sent back with the "not".
12. n0tbg: thinking, empty text, thinking, call: the second thinking goes, the call stays.
13. With `binds` and searches 3, then 1: header and field are there; without it the body is today's.
14. n1kz: a refused call ends `declined`; a refused *statement* doesn't.
15. 6-9: named for who sees the run; `null` for who doesn't, for the team's, and for an AI.
16. ui/ai: an empty log; the sentence beneath an empty look; the limit gone after the run's end; nothing said before the device was read; "You stopped it"; $1.17 to $21.78.
17. ui/document: an address with a place opens there; one with a question still leads back to it.
18. ui/find: a figure not found says so, one that can't be told doesn't.

## 6. For Bob: a question for the viewer (left out of the build)
> **May the assistant offer you a sentence without the heading that stands above it?**
>
> A page reads "Notice of closing", and on the next line "The pier is closed from 1 August until further notice." If the assistant proposes only the second line as a passage to mark, Civicsmith holds it back today: it can't tell a heading from the beginning of a sentence. From now on it tells the assistant to give both lines, and then you get the passage with its heading.
>
> Should it also let the second line through alone?
>
> 1. **No: the heading comes along (recommended).** Nothing can be quoted without what stands above it. *Cost:* some passages begin with a heading or a date that you didn't want. You can mark the sentence yourself.
> 2. **Yes, where the line above ends early and has no verb.** Passages look neater. *Cost:* a heading can change what a sentence means. Under "Motions that failed", the line "The Board accepts the offer." would reach you as if the Board had accepted. A sentence broken over two lines can look like a heading too: "Contrary to the letter" and then "The pier is closed."
> 3. **Yes, but the line above is shown beside it, in gray.** You see the danger. *Cost:* the passage itself is still marked and cited without it, and whoever reads the case later doesn't see it.

## 7. Questions for Arch
1. **Lift 1313 for n0rhy0qt4, nkx8wje3j (the way round) and n1kzr03j2?** 1385 names five notices, and these three aren't among them. No rule among the 24 changes, and no check loosens. One word to an AI changes: `reads` with what is sent back, which 1315 leaves to the session. *Recommended:* yes, all three.
2. **May an AI that searches be told that a figure wasn't found in the words cited for it (3.10)?** *Recommended:* yes. It already reads the digits, and without this takes them for the document's.
3. **The words "at ann's request" on a raised question, told by 3.11's rule?** *Recommended:* yes, recorded as a ruling that narrows 1274: the run stays told to nobody.
4. **Setting aside a passage that the assistant proposed (6-8):** slice/content has no such act. *Recommended:* a unit of its own. `b386fv` asks for it, so it stays a flaw and isn't something new; my reading stopped at the contract.
5. **May a search by words that found nothing bear out "Nothing was found on “X”"?** It would be bound to the very words searched, and only where the search wasn't cut. It lets a new kind of sentence through, so I left it out. *Recommended:* with the job of answering (ai-answering.md §3), whose "not in what was read" is the truer sentence. Until then n0rhy0qt4 stays open for names without an entry.

## 8. The cut
No file is in two hands. **A goes first;** its contracts (`declined`, `askedBy`, `looked.of`, `run_declined`) come before B begins on what needs them.
- **A, what is given and checked:** slice/assistant, slice/answer-check, fleet/agent, app/plane, slice/question-keeping, slice/inquiry, substrate/money, ui/feed (one code); in edge/words items.ts, codes/slice-assistant.ts and the codes of the looks. 3.1 to 3.7, and 3.10 and 3.11 beneath. About 370 lines and 330 of cases.
- **B, what is shown:** ui/ai, ui/document, ui/question, ui/find; in edge/words screens.ts, codes/slice-ai-use.ts. 3.8, 3.9, the sentence of 3.3, and 3.10 and 3.11 above. About 260 lines and 190 of cases. ui/document was changed by 1396 as well: B begins from the joint that has it.
- Together about 1,150, against the 750 of the order; the ways to a passage (75), who asked (80), and the two bolts of the check are what it lacked.
- **Ties to 9a:** it changes `next`, `lostSome` and `using.ts` too (paper-read §3). So A lands before F and 9a, or is their first commit. Nothing here touches `exchange`.

**Suites due, once, at the joint:** slice/assistant, slice/answer-check, slice/question-keeping, slice/inquiry, substrate/money, app/plane, edge/words, ui/ai, ui/document, ui/question, ui/find, ui/feed, and fleet/agent. By changed contracts also slice/run-kinds, run-web, ai-use, ai-catalog, citing, question-reading, plans, litigation-holds, restore, ui/projects, ui/shell and ui/case (P, by contract alone). In ci alone: fleet/ai-tester, ui/shell. The gate's own count governs.

## 9. What stays open, with its reason
- n0rhy0qt4, for names without an entry: ASK 5. Setting a passage aside: ASK 4. Both are flaws, named and not dropped.
- nkx8wje3j closes with 3.5, unless Bob picks 2 or 3.
- n0tbg9zbq closes as built and **not tried**: no AI may be asked.
- Not looked up: whether ui/feed's other readers of `says` need a row for `run_declined` (the types tell); and what of a policy's own document goes as that is expunged, in slice/bias.
