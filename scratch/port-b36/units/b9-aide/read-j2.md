# Blind reading of J2, the assistant's tools (5a7f7bfab)

By reading and by one short probe (`probe-j2/proofs.ts`, `tools.ts`). No suite was run and no AI was asked. Paths are under packages/. The findings were written before the builder's account was opened, except number 4, which the account names as a tradeoff.

## Findings, worst first

**1. Everything on registers that is given to the assistant is refused, always.**
- Where: app/plane/src/tools.ts:230 and :245 (`searchRegisters`, `readRow`), :499 (`proposeForRegisters`); app/plane/src/assisting.ts:130 (`REGISTER_WORK`), :177 (`askForRegisters` in `OFFERED`).
- What happens: `REGISTERS_WAIT.assisted` is `until_providers_proven` (slice/register-list/src/declare.ts:37). Until it is `null`, slice/registers/src/reading.ts:43 and search.ts:149 refuse the assistant's class, and slice/register-imports/src/assisted.ts:69 and :207 refuse whoever asks or proposes, a member too: `assisted_waits`.
  - Investigating or exploring, an AI that searches registers is refused, and the look counts to its bound (`assisted_waits` isn't in `NOBODY_ASKED`, slice/assistant/src/using.ts:38).
  - A proposal from `ask` or `investigate` is held back.
  - An answer may offer its member "ask for registers", and the act refuses them.
- Breaks: 3gq50j (the assisted part comes after); `AssistedWaits` of slice/register-list; `ToolGiven.parts` ("a part is given what it needs").
- Mend: leave the two looks, the proposal, the kind of work and the offer out while `REGISTERS_WAIT.assisted !== null`, by that one constant, so that ending the wait brings them back. `registers`, the list, answers the assistant and stays. This also frees room in `investigate` and `explore`, the two fullest parts.

**2. The assistant may draft the content of a bias set, each statement's justification with it.**
- Where: app/plane/src/assisting.ts:145, `[createBiasSet, "content"]`.
- What happens: a member asks for help with `content`. That argument is the whole set: title, opening and, for every statement, its text and its required `justification` (slice/bias/contract.ts:347). Nothing in `DraftField` leaves the justification out, so the draft may write it.
- Breaks: hvxmph ("Generating new words for a justification is forbidden"); dfk3b4 and 4kb8pd, both cited above the list; the list's own comment ("a field that states a member's reason ... is none of them"); beside it tm2t8x ("writes no statement"). The wizard's list (app/plane/src/drafted.ts) leaves `createBiasSet` out.
- Against it: slice/bias has a draft mark for a justification (contract.ts:352), so that contract expects one. The canon is the stricter, and a policy that is read already leaves the justification to the member.
- Mend: take the line out. If a title or an opening is to be drafted, that needs a field of its own. The mark in slice/bias is for its owner: a notice on that item.

**3. Work handed over for a project may be run over the record alone, where it can bring nothing.**
- Where: app/plane/src/tools.ts:436 (`madeFor("proposes", "for", "project")`) with slice/assistant/src/handed.ts:53 (`overFor`) and assisting.ts:195 (`requestConcerns`).
- Input A: a member asks for parts to interpret, `for: { question: null, project: P }`, in a document limited to nobody. `askForReading` gives the document as the subject (intake/interpretation/src/proposals.ts:75), so the run is over the record. `ofProject` then writes `for: { question: null, project: null }`, which the owner refuses as `parts_malformed` (src/proposed.ts:422). Every proposal of that run is held back, after its AI was paid for. With a question that all may see, the proposal is held but no longer says that it is for P; with a question kept to P it is `purpose_unknown`.
- Input B: pairs to judge, or a candidate, whose sides are limited to P, or a candidate still P's own. Both ask with subject `null` (slice/contradiction-acts/src/judging.ts:121, recommendations.ts:98). `mayHandOver` lets them go by the member's sight, and the run sees neither side.
- Breaks: 72p2gr; 4d7cme; `assistantRoute` ("over the question or the project that the request concerns"). 1096 mended the same for theories and sweeps.
- Mend: what a request concerns must reach `overFor`. For A, take the project of `ask.for` before the document's own, or have intake/interpretation give it as the subject where there is one. For B, slice/contradiction-acts gives the project the sides are limited to, or refuses to hand over. The part outside this branch needs a notice on `askForReading`, `askForJudgments` and `askForRespects`.

**4. A comparison with other content is taken for the one sent before.**
- Where: app/plane/src/tools.ts:348 (`compared`), :487.
- Input: one run sends two comparisons of one act, office and norm with the same rows, which differ in portion, in a row's reading, or in `unanswered`; the program stops between the second's sending and its answer. `same` finds the first (probe: `{ as: { proposal: "p1" } }`), the second is settled as held twice, and is never sent.
- Breaks: `ToolGiven` ("one of the same content"). The account names the portions as a tradeoff; by rule 7 it is a fault. It leaves out `unanswered` and the readings.
- Mend: compare `unanswered` too, which its owner keeps as sent; and `reading`, with `below_benchmark` read as `diverges`. For the portion, which its owner spells anew, compare by the owner's own spelling, or treat two that differ there as not known.

**5. Three proposing tools reach parts that have no way to what they need.**
- Where: app/plane/src/tools.ts:432 (`suggestResponse`), :460 (`surfaceNoticed`), against `LOOKS_OF`.
- `surfaceNoticed` takes a finding's key, which only `noticedFindings` answers. `investigate` is told of the first and not of the second.
- `suggestResponse` takes a case and its edition, which `listCases` and `readCase` answer. `investigate` and `explore` have neither.
- `proposeGuide` in `ask` takes the guide it is written from (`basedOn`), and `ask` has neither `guidesInForce` nor `procedureGuides`. Asked to change a guide, it can only propose one from nothing.
- What happens: such a proposal is refused or guessed at, and its form is told to the AI at each writing step.
- Breaks: `ToolGiven.parts` ("a part is given what it needs").
- Mend: give these tools `parts` of their own: `surfaceNoticed` to `check` and `explore`, `suggestResponse` to `extract`. Give `ask` `guidesInForce`; `ask` stands near its byte bound, so measure it.

**6. A passage that a member had marked already is told as proposed by the run.**
- Where: app/plane/src/tools.ts:429.
- Input: the AI proposes a place a member marked before. The owner answers that piece with `madeBy: "member"`; `made` returns `{ thing }` (probe). It counts to the bound, is told among what the run made, and becomes the product of the step the run does (slice/assistant/src/sending.ts:72).
- Breaks: `ProposedAs` ("`null` where there is none, as of what a member had done already").
- Mend: `null` where `madeBy` isn't `assistant`. `suggestHeldCapture` has the like for a pair whose suggestion a member took up, but `HeldSuggestion` doesn't say that it was: a notice on that item.

**7. For the coordinator to judge: what is offered may still ask something of a source.**
- Where: app/plane/src/assisting.ts:172, and the comment above it ("nor asks anything of a source, which can't be taken back").
- `watchDocument`, `plantRequest` and `followSubject` fetch nothing by the act but are "due at once", and the first two may have a public archive save the page. `captureAddress` and `askForCapture` were left out for just that. Their owners state no effect outside, so the contract's words hold by the weight; the comment doesn't.
- Mend: correct the comment, or leave out `plantRequest`, which is a capture under another name.

## The account's tradeoffs
- **Comparison without its portions:** a fault, number 4.
- **A run over no project may propose a sweep or a comparison, which is refused:** kept by the contract's own words ("refuses, and the proposal is held back"). Not a fault.
- **Every duty read in a project's run has that project's focus:** follows `ofProject`, and fits 1096, which hides such a proposal by its run whatever focus it names. Not a fault.
- **A plain question can't reach rare ops:** a choice within the contract. Not a fault, but for `guidesInForce` (5).
- **No profile chosen, every language judges:** the safe side. Not a fault.
- "An instruction is withheld, so few steps can be proposed" is on main and has its own note. I didn't read it further.

## Found right
- **Numbers and bytes:** 58 tools at most in a part (`investigate`), of 128. Looks are within three quarters of the usual tokens in every part. `investigate` is within it by about 450 bytes by the account's measure.
- **Receiving ops:** each of the kinds of work has its receiving op among the tools; the seven that read a document out are offered with their work alone.
- **`ofProject`:** the place is right for every variant of all 28 proposing ops. Those with none name no project, or take it from the run (`proposeGuide`, `surfaceQuestion`, `suggestVersion`) or from the action or text. `proposeHypothesis` gets `null`, as its owner demands. An AI's own project is always overwritten.
- **With 1096:** they fit. Owners that put the run's project in put the same one, so `same` still finds it. `proposals` of norm-binding asks by the run's project, which is right for a force or a relation only since 1096: land this on a main that has it.
- **`same`, the other owners:** read in the code of 14 of the 21 that list: each lists what was sent as it was sent, or trimmed, which `isAlike` allows for. One exception, not proven to be reachable: `openMoneyProposals` tells the figure of a passage kept for members in other digits, so such a fact would be sent twice after a stop; but an AI isn't given that passage's words. Not read in code: norm-binding, organisations, time, guides, contradiction-acts, interpretation, and bias in part. Another run's is ruled out by `isOurs`.
- **Hidden things:** a run's sight holds its own project alone, so another project's work is refused to every tool; a project that says no AI is fenced; and each document answered is judged again (`aiMayHave`). Steps, hypotheses and candidates name their project under other fields than `project`, but their ids are judged by their owners at each showing, so nothing leaks.
- **`OFFERED` and `DRAFTED`:** nothing attested, irreversible or beyond undoing; nothing that begins a determination or says anything before a norm's question (990, 995, 1061). `askForComparison` asks for rows with no outcome.

END OF READING
