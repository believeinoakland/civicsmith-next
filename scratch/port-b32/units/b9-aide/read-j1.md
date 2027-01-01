# Blind reading J1, at 5a7f7bfab, against origin/claude/six-assistant

Read: slice/assistant, answer-check, run-kinds, web-search, run-web, restore (what changed), and of ai-use, ai-accounts, content, rule-questions and app/plane what these rest on. slice/ai-use and fleet/agent do not differ from the older branch. No suite was run and no AI was asked. Probes: probe-j1/{check,quote,pay}.test.ts (run with `node --experimental-strip-types`).
"Proven" = a probe showed it; "read" = from the code alone.

## Faults, worst first

### 1. The words of a search that are withheld are told in `ownBrowser` (leak; new; read)
- Where: packages/slice/assistant/src/progress.ts:125-128. `searches` are spread and only `words` goes through `told.words`. `ownBrowser` (run-web/src/searches.ts:118) is `https://www.google.com/search?q=<the same words>`.
- Input: a member's run over a hidden project makes a search that is refused, has no credit, is not reached or has no engine ready; the member leaves the project (or may no longer see something the run read), then asks `runProgress`. `words` is `null`, `ownBrowser` holds the words whole. The AI chose them after reading the project's documents.
- Breaks: slice/assistant's head, "what its member may no longer see" ("the words of a search, are `null` unless `wordsWithout` lets them stand"); run-web's `WebSearched` ("`null` ... once its words are gone"); ehs7m7.
- Mend: in progress.ts, `const words = told.words(search.words)`, and `ownBrowser: words === null ? null : search.ownBrowser`. One case beside the one that has `words` withheld.

### 2. A move set for later is accepted and then doesn't go: the run waits for a payer's agreement, and for good (proven)
- Where: packages/slice/assistant/src/waiting.ts:115-129, tending.ts:153-156, against ai-use/src/choose.ts:294-307 (`decideAmong`), which refuses any owner but the act's payer so far, or the first on the list, unless named in `agreed`. `moveAt` never adds to `agreed`.
- (a) The usual case, there before this change too: a run over a project, whose account pays and goes down. The member sets `moveAt` to their own account; `own` lets it through. At the instant: `payer_not_agreed`.
- (b) New with `pays`: the member's own account is first and at its limit, the team's first account is down. The wait's `payer` is `detail.payer`, the owner of the account that is down (choosing.ts:216), here the team, who has paid nothing yet and whom the member never agreed to. `moveAt` to the team's second account passes as "who pays already". At the instant: `payer_not_agreed`.
- Then: no money moves unasked, but the run turns from `provider_down`, which goes on by itself once the provider is back, into `payer`, which nothing but the member's answer ends (`judgesAnew` leaves it, tending.ts:119). A member who set the move and left finds nothing done, and after seven days the run ends. They were told `movesAt`.
- Breaks: `WaitAnswered` ("to another account of the member's, of the owner who pays already or of one they agreed to"); `RunWait` ("an instant after which the run moves by itself"); 236385 ("the switch then goes ahead"); the code's own comment ("only where nothing is left to ask").
- Mend: (a) setting a move to their own account is the member's agreement to pay: write that owner into `agreed` in the same statement as the move. (b) `pays` must be who paid for the act so far, or the first of the list, not whose account is down. slice/ai-use knows it (`from`) and tells it only with `payer_not_agreed`; without it from there, drop `pays` unless the last step's `asks.on.payer` is that owner. The test (asking.cases.ts:495-507) sets the wait's `payer` by hand and never lets the instant come: let it come, with a `choose` that asks for agreement.

### 3. A passage that itself says a rule was followed or broken can't be proposed at all (proven)
- Where: packages/slice/assistant/src/composed.ts:142-151 (`wrongIn`) with answer-check/src/judge.ts:537 and :553-572. For `proposed`, a quote is known by its marks alone (`unquoted(..., false)`).
- Input: `proposeCitable` asks for `quote`: "the words found at the place, letter for letter". For a document that says "The contract was awarded in accordance with the charter." the exact words give `verdict_given`, and it is held back. In quotation marks the check passes it, but slice/content looks for the quote with its marks (`QuoteFinder`, words.ts:205) and refuses `quote_absent`. So neither form gets through, and mending can't help. The same field-by-field judging meets `words` of money facts ("exactly as written").
- What is new: "failed to", "violated" and "did not comply" were stopped by the older lists too; "in accordance with", and with it the rest of the finder's `followed_words`, is stopped only since `accuses`. These are the passages a norm's questions need most.
- Breaks: slice/assistant's head ("It finds such passages and proposes them"; "What a document read in this run says is quoted as that document's words"); answer-check's rule ("A document's words, quoted as it has them, may say it"); 4dhsem.
- Mend: in `checkProposed`, a text that stands whole and word for word in one part that was read is that document's quote, marks or none (as `isQuote` does for a sentence that says it is one). Safer still: only for the fields a tool names as a document's own words, so that a proposal's own statement can't pass by copying a sentence.

### 4. `by` gives a reason that nobody gave (false told; new; read)
- Where: packages/slice/assistant/src/entering.ts:179-181, called with `room_taken` from desk.ts:126, 319, 328 and 361. None of the four is a `room_taken` of slice/ai-use: they are a call that ended in trouble with its provider, a step with no hold, a hold that lapsed, and a `fits` refused for another cause. A real `room_taken` of `fits` goes to `hasNoRoom`.
- Input: the first account of an owner has no credit, the step is chosen again on that owner's second, whose call has none either. The run waits, and its member is told `by: { code: "room_taken", account: <the second> }`: that others hold its room. A minute later it is chosen anew and the true reason comes. Before this change only `until: null` was told.
- Breaks: `StoppedBy` ("as the refusal of `slice/ai-use` told it then"); `RunWait` `until` ("room is held by other steps").
- Mend: `by: null` in that branch. The other two codes there are true refusals and stay.

### 5. `stopped_by` leaves with a team's copy, for administrators (small; new; read)
- Where: packages/slice/assistant/src/tables.ts:42 and :47; written at moves.ts:211. `RUN` is `administrators_only`, so a full export carries the column.
- What: administrators get, by member and run, that this member's own account was at a limit, stopped or not connected, and the project whose account it was. `code` stood there before, but named no account. `MOVED`, which holds the accounts of a run, is `never`.
- Breaks: `StoppedBy` ("It is told to the run's own member alone"); jghyy1 ("A member's personal subscription's use stays the member's alone").
- Mend: keep it in a table of its own that never travels, or read it from `ANSWER.came`, which holds the whole end already and never travels; then the column can go. A copy put back then says `by: null`.

### 6. The quote of a pair handed over for judging leaves out what the run will do (small; read)
- Where: packages/slice/assistant/src/quote.ts:259-263. `is.uses` are the part's (`check`), and no part has `propose_judgment`; `toolsOf` does give that run its receiving op.
- Input: `quoteRun` for a request of `JUDGMENT_WORK` or `RECOMMENDATION_WORK` answers `uses: ["read"]`, though the run is there to propose a judgment.
- Breaks: `RunQuoted` ("what it may do"). The sentence added ("those of its kind that some tool given to its part serves") describes the gap rather than closing it. It was so before the filter too.
- Mend: for a run handed over, the uses are those of `toolsOf(state, waiting)`, each once; the comment says so.

## The builder's tradeoffs and open points (account.md, opened after the findings above)
- "A passage given without marks is judged as the AI's own words": not to be left. It is finding 3, by rule 7.
- `payer` in `WaitKept`, "stripped in `waitTold` alone": right, nothing else shows a wait. What is wrong is whose it is (finding 2b).
- A rule in the AI's own words ("whoever violates this section pays"), a denial, and a question without "whether" are withheld: stands. c02xkd accepts that a list stops a harmless one now and then, the AI is told why once, and "whether" or a quote says the same.
- `resultWithout` with no finder: stands. All it judges passed the finder before.
- A determination known by `DETR-`: stands. The id must also be a field's whole value in something that was read.
- An owner told as kept, were an account to change hands: stands; the contract says "told it then".
- `limit: null` for the provider's own: stands for `limit_reached`, as the contract has it.
- With no profile, every language's words: stands; it withholds more, never less.
- J2's lists of tools were not judged here.

## Found right
- `StoppedBy`: a hidden project's owner is taken out at each reading, in a wait and in an end; a teammate is told neither (`standing`), an item only the kind of end, a standing question only the code. Never how much a limit is.
- `barred`, a worker that is absent, and a team or project kept from AI name no account.
- The run's project is put in by code after the AI's words are read, before the check, and in the look for one sent before a stop.
- The finder is asked of every text that is shown or proposed: sentences, drafts, notes, interview, question back, what was understood, proposals, finds. A mark around one word hides nothing in words that rest on nothing; in a quote it passes only where the source says the whole sentence. "Whether" leaves open only its own clause; a sentence that asks whether, where the source states, still rests on nothing.
- `determinations`: only ids that were read, each once, and judged again for whoever lost sight.
- `parts`: the gate, the desk and the form of an answer ask the one `toolsOf`; the receiving op is always there.
- Without plans: `replies: null` starts nothing and refuses `request_absent`; only a type of slice/plan-replies is taken; slice/restore registers it no more and nothing there asks for it. No hole found.

END OF READING
