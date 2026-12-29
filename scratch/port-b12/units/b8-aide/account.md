# claude/sm-b8-aide: the assistant without plans, jobs J1 and J2 (27 December 2026)
Over main 93246043d. No pull request, no notice closed, no real AI asked.

## Built
1. **The package alone** (first commit, 9d3d0eefb): slice/assistant and what it changes in slice/ai-use, slice/run-kinds, fleet/agent, app/plane, edge/words, slice/restore, e2e/journeys. What of plans was left out: plan-parts.md. slice/assistant takes only a type of slice/plan-replies; the work that a recorded reply starts is `AssistantStart.replies` (D8), `null` in app/plane.
2. **slice/answer-check** (D1, D2; `nz953m7qb`): `accuses` asked first of every sentence, wherever the check is asked; `determinations` in the form, the check and `resultWithout`.
3. **slice/assistant, run-web** (`nxv1js2ms`, `nfmjy3d3j`, `ne4qycd8t`): `StoppedBy` kept with a wait (`until`) and an end (`refused`), whose owner is judged as each is read; `ownBrowser`.
4. **slice/run-kinds** (`nwf3867d3`, by its comments): `parts`, `ofProject`. The assistant's half of both is coded too (`toolsOf`, `takesOf`), since its contract promises them; the lists themselves are J2's.
5. Words: `verdict_given`, `limit_reached` (it told everybody to ask the owner to raise a limit that may be the provider's).
Checked: `pnpm check` of the ten packages changed passed (.turbo/check-1798377014044.log); e2e/journeys type-checked only. slice/assistant's contract: 94,220 bytes.

## Where it differs from contract.diff, and why
- `StoppedBy.code` is also `account_absent` or `secret_unreadable`: an account can fail as a call is to be paid for, after it was chosen. Its comment says so, and that an owner hidden at the refusal itself stays untold.
- `parts`: what a package's work alone allows (`WorkTaken.only`) is offered whatever the part, else the judge of a pair could lose its one look.
- slice/counsel-packets' part of the diff is not here (J3).

## Found while coding
- **"Whether" was withheld by the check's own list** (`verdict` in lists/english.ts has "violated"), so no theory ("Whether the session violated § 54956.9") could ever have been proposed. What the finder passes over behind "whether" is now left out of that list too. The finder doesn't say what it passed over, so it is asked a second time with "whether" taken out, and the difference is it.
- `accusingWords` passes over words in quotation marks, and a mark set around one word ("violated") would have hidden it. So the finder sees the text without marks, and what is a quote is told by what the run read.
- No AI is told anything of the fields of an answer. `determinations` alone has a sentence in its form, or no AI could know what goes there: "The id of each determination you read that bears on what was asked. Say nothing of what it states." It is no rule of the 23 (`mhtmea`).

## Tradeoffs
- A rule told in an AI's own words ("whoever violates this section pays"), a denial, and a question without "whether" ("Did the council violate the Act?") are withheld as `verdict_given`, and mended once. Before, a question put back passed the second list (`accuses`), never the first.
- What a member who left may still read is judged with no finder, since `resultWithout` isn't given one: the words passed it before. A verdict word behind "whether" is let stand there for the same reason.
- A determination is known by its id's prefix (`DETR-`), as slice/action-keeping does.
- An account's end is told with the owner as it was kept: were the account to change hands, the old owner is told.

## J2: the tools (app/plane, with small changes in slice/assistant and slice/run-kinds)
1. **Each part has its own list of looks** (`LOOKS_OF`, src/tools.ts; F3, D4). Measured in bytes of name, purpose and form, web and captures included, against three quarters of the usual tokens a call: ask 29,456 of 30,000; draft 29,070 of 37,500; explain_rule 19,787 of 28,125; check 36,191 of 37,500; case_account 41,244 of 45,000; investigate 46,419 of 46,875; extract 36,271 of 37,500; explore 36,922 of 37,500. Proposing tools are told in the form of the writing step alone, never in a look.
2. **What a document says is proposed only for a request** (`withItsWork`, `parts: []`): seven tools. 25zm7h rules out a sweep, and `AskedFor`'s `read` promises passages and connections.
3. **`ofProject`** wherever a form names the project it is made for. Two places the job's list had not: the focus of a duty, and a hypothesis, whose owner refuses any but `null`. `open.args` is given the project too (contract of slice/run-kinds), for `proposeToNorms`.
4. `same` for comparisons; one spelling; a determination in `requestConcerns` (by the caller's sight) and `knownIds` (by its line).
5. Out of `DRAFTED`: `declareStake`; and `recordLead`, whose words are the member's reason (4kb8pd). Out of `OFFERED`: `captureAddress`, `askForCapture`, whose weight says an effect outside. The other 31 read: reversible, nothing outside.
6. **A run through the main program with the real tools** (test/workers/assistant.cases.ts): a signed list of one made-up AI of the hosting platform's own, no key, the worker played by the case. It found one fault, mended: with no profile chosen `accuses` had no list and withheld every word, so every profile held stands in.
7. From Port B #9: `quoteRun`'s `uses` only where a tool serves; `moveAt` to another account of the owner who pays already (vm0wjs). The payer is kept with the wait and never shown.

## Tradeoffs of J2
- A plain question can't reach a rarely needed op; twelve ops are no tools at all now (the page names them).
- A run over a project makes every duty it reads that project's focus, where the AI said none.
- A comparison is known again without its portions: two of one run on one norm with the very same rows and other portions would be taken for one.
- A run over no project may still propose a sweep or a comparison, which its owner then refuses.
- With no profile chosen, a sentence is judged by every language held.

## For the blind reader
- Hardest at: `LOOKS_OF` (does a part lack what its work can't do without? A part with a kind of work of its own: `check` takes steps, comparisons, actions, texts and theories; `extract` eight kinds), `madeFor` against each owner's form, `requestConcerns` for a determination, `payer` in `WaitKept` (stripped in shown.ts `waitTold` alone).
- `readCandidate` is read by `check` as well as by its judge; `pairsToJudge` by its judge alone.
- An instruction ("Ask the clerk for the lease") is withheld by slice/answer-check, so few steps can be proposed: notices/imperative.md. It is so on main today.
- The case of the whole program proposes a step whose words are a question, for that reason.
- A passage that a document has, given in a proposal without marks, is judged as the AI's own words; with the finder "in compliance with" is stopped there too. Not every form was read for it.
- `limit` is `null` for the provider's own limit; whoever shows `StoppedBy` (ui/ai) must say which it is.
