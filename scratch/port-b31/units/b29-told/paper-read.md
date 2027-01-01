# Unit 9, read blind (1 January 2027)
Read at /home/user/sm-b29-shell 93dcba6693 by reading alone; nothing run, no AI asked. **Order: arch-answers.md governs, then this page, then paper.md.** What isn't named here stands as the paper has it. as/ = slice/assistant/src/, ac/ = slice/answer-check/src/. "Not looked up" is said where so.
The paper's reading of the code is right wherever I held it against it, but for the findings below. The heaviest: **its two bolts don't hold (1), and a name on a raised question does tell of a hidden project as drawn (2).**

## Changed mends, by weight
**1. Weight 9. The two bolts of 3.3 let false sentences through.** Each way passes the paper's rule:
- **A name of two words or more is gone before the bolt looks.** `failsBy` (ac/judge.ts:98) blanks every such name that was read anywhere, and hands `absenceFails` the blanked text (`open`). So "Nothing was found on Finch Holdings", on an empty look for Dray, names nothing unknown. It is the notice's very case.
- **Listed words are bound to nothing.** An empty look for Dray bears out "Nothing was found on the lease", "No contract was found."
- **"What was read of that thing has it" is too wide.** Dray's entry may name Finch (a former name, a relation, a field): "Nothing was found on Finch" then passes.
- **Another body by way of this one:** "Nothing was found on the owner of Dray", "on anyone but Dray".
- **An earlier look:** empty, then the run captures a page that names Dray and looks again. `rested` (ac/readings.ts) is content with *any* empty look.
- **Found at one level, empty at another;** and a text that the run read itself names Dray, with no reference taken from it: `namingDocuments` counts references, not words.
- Not a way through: a list cut short (`after`, `next`), a refused look (no look is kept), a narrower place or period (true where the whole is empty).

**The mend, in place of both bolts.** `ReadInRun.looked` gets `of: Id | null`, the entity looked for. In `absenceFails`, a part that says something wasn't found passes only if all of this holds:
  1. It names, whole, by its `label` or one of its `aliases`, the entity of a look at `content` with `found: false`, those fields being read in this run from the object whose own `id` is `of`. The name is sought in the sentence as written (`sentence.whole`), before anything is blanked.
  2. With that name taken out, nothing is left of `about` but articles; and of `of` only a word of `sought`, `kept` or `had`, articles, and "on, about, of, for, from, by, with". A second name, "or", "and", "but", "owner", a year: refused.
  3. No look of this run for the same entity, at any level, has `found: true`.
  4. No words of a document that this run read (`parts`) hold that name.

  Nothing named ("Nothing was found.") is refused too. Absence in a `text` (a draft for a field) is never borne out by a look, since the line beneath doesn't go along into the field. "The documents were searched" needs the same empty look. What a *source* tells of an absence stays as it is (`borne`). Some 45 lines instead of 25.
- **Old cases that turn** (the paper says none does): sentences.test.ts:164, :165; borne.test.ts:292 (the searched documents), and :311 to :314 with `null` before them; :318 (the web: no look of a run's at `internet` ever reaches the check; it becomes a refusal); answers.test.ts:54 ("No audit was found."). Give `looked` an `of`, and a reading with that entity's label. `without.test.ts` judges nothing: unchanged.
- **New cases, one table:** passes: "Nothing was found on Dray and Sons", "No contract with Dray and Sons was found in the documents". Refused: each way above.

**2. Weight 9. Arch's point 3: yes, as drawn a member can tell.** `raisedFor` gives `MachineRaised` for taken-up questions too, and ui/question `raisedBy` shows it there.
- *The way:* in hidden H a run raises a question; Bo takes it up in other words, and it becomes the team's. Ann reads "Why it was raised" as withheld, and no name. Of a run over a project she sees she reads the name, even where the reason is withheld for a limited paper. Of Bo's run over the whole record she reads the reason, since such a run has nothing limited. So name *and* reason missing leaves almost only a hidden project, in an ordinary team with exploring off.
- *Why it isn't so of a question nobody took up:* `isTold` (slice/question-keeping src/raised.ts:145) lets such a question be seen only by who may see all that its run had read, **what it was over included** (`hadRead`, as/read.ts). So a hidden project's isn't there for Ann at all, and a missing name there means the whole record, or the team's account exploring.
- **The mend:** `askedBy` is given only while the question still stands in the AI's words (`raisedOf(...).isStanding`), and the call may see the run. Otherwise it is `null` **for everybody, its asker and the run's own member too.** The name stands in the head and in the queue alone, never in `raisedBy`.
- Case: the same question, before and after it was reworded and taken up, as Ann and Bo, from H and from an open project: after, no name for either. *For the ruling:* the name goes as the question is taken up. Loss: small, since who took it up then stands there.

**3. Weight 7. A refusal while mending would lose what had passed.** fleet/agent src/table.ts: after `mend`, whatever came, `send` follows: "Only what passed the check is sent, however the mending came out". The paper's end in `told` comes first, and `ends` drops what wasn't sent (`dropUnsent`).
- **Mend:** in `told` (as/desk.ts) the run ends `declined` only where `run.work.stepName !== "mend"`; at `mend` it goes on as today. Case: compose passes one of two proposals, the mending is refused, the one goes out and the run ends `finished`.

**4. Weight 7. `declined` from a single asking would be paid for again each day.** slice/watches src/judged.ts:41, `PASSED_OVER`, lists `unreadable`, `too_long`, `form_refused`; any other code makes the look wait for tomorrow and ask the same again, without end. The paper names no reader of as/once.ts's codes.
- **Mend:** `declined` into `PASSED_OVER`, one line and one row of its case; slice/watches joins A and the suites due. It stays out of `PASSES` (as/once.ts), so a transcription isn't asked again by itself. Words for the code in edge/words, where a translation and a transcription show theirs (the exact file not looked up; the types of codes tell).

**5. Weight 7. Beneath "nothing was found" one sentence isn't enough to be true.** A run over A sees no paper limited to B, and none kept from AI. Ann, in both, reads that nothing was found on Dray, with the one remark on members' texts. Arch's sentence stays word for word, and after it always, for everybody: **"Nor were documents limited to another project, or kept away from AI."** It says of none that there is any. Same place, same function (ui/ai `restsShown`).

**6. Weight 6. 3.1: three holes, and one thing to keep.** `mayStillHave` as drawn, and also:
- **The same function at the first reading and at every later asking,** or a step begins anew for ever: what `reads` lets in, `lostSome` would throw out.
- **Of a thing that is no document and is held no more** (a fact or a note removed between two steps): not had, as `seeing` has it for members (as/read.ts:244). The paper goes by `wholeRestriction` alone, which is `null` there and lets it through. **Of a document among the things:** `null` means purged or released, for it stands there only because it was limited: not had.
- **What the earlier run was over** isn't among the rows that `tellable` reads. A question limited since: its answer is given again in a follow-up over the record. `tellable` takes `rowsOf(state, run, said, null)` of as/carried.ts, which adds just that, in place of its own loop over the documents; it keeps the test of `old`, and of no answers.
- Another project's open work: by keep-away alone, as the paper has it. The run's own sight can't be used, since the gate answers a run `project_absent` of a project that its member hasn't joined: what was rightly read would go at each step. That a project's thinking is closed again doesn't happen (a publishing isn't undone), as far as I looked.
- `readSoFar` needs the change only for likeness: `lostSome` has run before it in the same request. One line, no case.

**7. Weight 6. The request (3.1) is also to be judged as it is handed over.** As drawn, a request that names a paper which the run may not have is taken, estimated, begun, and ends at its first step. as/handed.ts asks `mayStillHave` of `proposes.names(ask)` beside `mayHandOver`, and refuses `request_absent` before anybody pays. *Tradeoff:* a request over a question that names several papers, one of them limited, isn't taken by the assistant any more, and a member does it; today its AI is told that paper's name and the words with it.

**8. Weight 6. The words of a refusal by the model (3.7).** "Ask it in other words" comes first and reads as if their words were wrong; of a package's request and a standing question the member wrote none. `content_filter` is the provider's rule, often set off by a paper's words.
- Panel: **"Its AI declined to answer. An AI does so by rules of its own, and it says nothing against your question."** Then: "Choose another AI, or do it yourself." Only where the member wrote words (`ask`, `explain`, `pursue`, `draft`): "Choose another AI, ask in other words, or do it yourself."
- Queue, for every kind: **"It ended, because its AI declined to answer, by rules of its own. Choose another AI, or do it yourself."**
- Feed: "The assistant's AI declined to go on, by rules of its own. Proposals of its that you can see: {proposed}."

**9. Weight 5. 3.3 isn't reached without as/using.ts.** `kept` makes `looked` `null` for every `looked_indeterminate`. With the condition `members_only_uncounted` alone it is `{ level, found: false, of }`; with any other it stays `null`. The condition needs its words in edge/words codes/slice-looks.ts: "Texts that only members may read weren't counted." In the log it never reads "not there".

**10. Weight 5. 3.6: the setting has a form and a condition.** By the provider's page (kept in keep-out/b29-told-docs) it is `thinking: { ..., block_binding: { prefix_mismatch_behavior: "drop_block" } }`, with the header `anthropic-beta`, and it needs `type: "adaptive"`: with thinking off it is refused, or would switch it on.
- **Smaller:** `binds` sends both **on every request** where the settings' `thinking.type` is `adaptive`, and nothing otherwise. The provider then drops what follows an emptied or rewritten block as well, so the paper's first point (taking later thinking out ourselves) goes: 15 lines and case 12. Case 13 stays: with `binds`; with it and thinking off; without it, today's body to the byte.
- The same page warns against leaving it on to hide a change that the code goes on making. Here `max_uses` is that change, so the line in protocols.md says so, as the tradeoff.

**11. Weight 4. Sentences that aren't true in every state (3.8, 3.9).**
- 6-4: a search of the open web *is* in the team's log, without its words (slice/run-web src/searches.ts:145). So: **"Where it looks for one person or body, your team's log keeps that it looked, and that it searched the web. Its searches by words in what your team holds aren't kept."** In the fold: "Its searches by words in what your team holds aren't kept." No button only where `looks` is 0 **and** no web search was made.
- Key question: another member may have saved the AI. **"This AI was saved as one that takes no key. If its address asks for one, add it again."**
- "You stopped it" is true: a run ends `stopped` by its member's stop, by their own removal of its words (as/expunging.ts:172), or as their standing question is closed (as/standing.ts:249; who may close one not looked up).

**12. Weight 4. 3.4: where the id must stand.** "In what the run read" takes in a document's own words, where somebody may have written such an id. Hold it against the **whole** values alone that the record answered or the request handed over (`textsOf`), never a stretch within one.

**13. Weight 3. 3.5.** `reads` keeps the page's line break (`asWritten`), or the AI is shown a line that the page doesn't have. Otherwise it stands: it lets nothing through that doesn't pass today, and gives words that the AI had read.

**14. Weight 2. 3.2 stands.** `toolsOf` with an empty `only` still gives what receives the work, and no look. Cost: the step `look` still asks the AI once, with nothing to look with.

## What goes out, or elsewhere
- **No notice asked for it:** `myAi` every 45 seconds (6-10 asks for it as a run ends); thinking taken out by ourselves (10); shortening the contract by 400 bytes (below); the heading question, §6, by Arch's answer 6.
- **6-9 of `n6twwn2r3` isn't this unit's:** the order has it in unit 7. It brings slice/question-keeping, slice/inquiry and ui/question, 80 lines and some 50 of cases, and touches nothing else here. Recommended: a small landing of its own, by finding 2. The ruling stands either way.
- **Cases to join:** 1, 3 and 4 in one world with three papers; 2 with 5; 6 as one line on `WORK_TAKEN`; 7, 8 and 9 in the one table of finding 1; 12 out.
- **Sizes then:** about 575 lines and 420 of cases without 6-9. Still above 750 in all: the ways to a passage (6-7, 75 lines) are the next to go alone, if it must be less. I would keep them, since the notice asks for just that.

## The questions of the task, in short
- **Does any mend loosen a check?** As drawn, 3.3 does (1), and 3.4 a little (12). With both mended, none: 3.3 then opens one closed form of sentence, which 1385's table and Arch's answer 1 ask for.
- **Who may learn of what.** *Limited, or B kept from AI, between two steps:* dropped by `lostSome`, the request by 7. *Expunged:* of a document by today's code, of anything else by 6. *Withdrawn:* still held, still read: right. *Under a hold:* what the hold keeps isn't given to the AI, since the paper is held no more as far as `aiMayHave` asks. *Ann and Bo:* members' sight (`seeing`) is untouched; only 2 changed what one of them learns.
- **Words to an AI.** Changed are: `reads` (1315; Arch 1), the three marks of a figure (Arch 2), no looks for a policy's run (1385). All covered. The 24 rules and `INSTRUCTIONS_VERSION` stay untouched: no mend writes in fleet/agent src/rules.ts or instructions.ts.
- **Sizes.** 400 bytes aren't needed, and nothing has to move: `declined` takes some 21, and its words in the contract at most 95. These two stretches save 115 and lose no promise; with the 7 that are left that makes 122:
  - Rule: silence, second sentence: "A call is under way from its leave until told of, 25 minutes at most: twice `CALL_MINUTES` of `fleet/agent`, the statement before it included, and five more."
  - Rule: what counts to a bound, from "Once it is told of" to "whatever became of the run.": "Once told of, each figure metered replaces what was held for it; one not stated counts on as held, or a provider that states none would never spend the bound; told again, only what was left unsaid counts. One untold for an hour counts as made, as held, its cost not known. Its account is told first, so that one it would not take is told again; of one untold, that what it took isn't known. While one may be under way its step's room is kept, whatever became of the run."
  - slice/citing stands at 99,985 on this head: the paper's warning is met.
- **Section 6.** Fallen away by Arch's answer 6.

## The cut
- No file is in two hands, with two additions to **A**: slice/watches (4), and edge/words codes/slice-looks.ts and the words of `declined` among the refusals. **B** keeps screens.ts and both sentences beneath an empty look.
- **1396 changes edge/words items.ts, refusals.ts and screens.ts, and ui/document keeping.ts, parts.ts and reading.ts** (claude/br-rest-after against main). So *both* wait for it with those files, not B alone: A builds everything else first and writes its words in items.ts and refusals.ts from the joint. 1397 (claude/br-split-filings) changes the same files of edge/words, and app/plane compose.ts, own.ts and package.json. A's changes there are in tools.ts, assisting.ts and asked-runs.ts, so they don't meet, but for compose.ts if 6-9's slot is filled there.
- Both begin once 1398 has landed (Arch 7).
- To the suites due comes slice/watches; without 6-9, slice/question-keeping, slice/inquiry and ui/question go from them.
