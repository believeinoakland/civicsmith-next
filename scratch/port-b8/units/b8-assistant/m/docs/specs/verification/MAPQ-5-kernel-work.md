# MAP-CHANGES question 5: asking, drafting and transcribing through `kernel/work`

Checked 17 December 2026 against spec 11, OPEN-QUESTIONS part 5, HARVEST-MAP §2 and §6, the old canon, and branch `lane/ai-design`. Old-repo paths are in `civicsmith-copy`; `lane:` means `origin/lane/ai-design:build/plan/lane-ai-design/`.

## What the recommendation says

Route through `kernel/work` everything whose result is meant to enter the record, "so the proposal label and the keep-away and payer rules are applied in one place"; leave "a plain conversation with the assistant that writes nothing" in the interface (MAP-CHANGES.md:193).

## Findings

1. **No entry settles it.** Spec 11 L247 and OPEN-QUESTIONS L452: "a design question; no entry on either side". HARVEST-MAP L336 carries the same alternative as the recommendation (member using the assistant directly from the interface, result entering as a labelled proposal). The recommendation adds nothing Bob has ruled, and none is needed; it is design.
2. **A conversation that writes nothing does exist in the canon:** the assistant pilot is "read-only and holds no mutating op" (`docs/development/ASSISTANT-PILOT.md`:132; "READ-ONLY AND WRITES NOTHING", :180). But it was never outside the machinery: "the assistant is the SAME construct as the investigative session seen from the member's side: the same credential class, the same fences, the same running-session surface, the same observation log" (`docs/architecture/BIO_Assistant_and_AI_Roles_v0_1.md`:94). The running-session surface is "designed once for every AI-based function" (ASSISTANT-PILOT.md:142-144).
3. **A conversation's content is kept, but never in the record.** Spec 11 rule 50 (L155): transcripts are internal notes, on the device, time-limited, deleted at publication, under legal hold (DEC-61, DEC-113; Roles v0_1 :67). The pilot's transcript is "live but not durable" (ASSISTANT-PILOT.md:149). So "writes nothing" is true of the record, not of the device.
4. **Keep-away and payer govern conversation too.** Rule 20 (L88) "never reads material under a keep-away limit" and rule 43 (L135) "Keep-away binds every account" are not limited to record-bound work. Rules 40-42, 41a (L126-130), disclosure (45), estimate before "an AI act" and use tracked "per type of use" (46, 46a), provider down (47a) and the test gate (48) all bind any AI use. The lane's design applies them to an ask exactly as to a draft or transcription: `ask` is one of six gate parts beside `draft`, `read`, `transcribe`, `run`, `account` (lane:draft-agent-run-path.md:12); `POST /ask` refuses before any model call for no grant, no account, path not ready, part not passed, disclosure due (:29); an ask reads only through its scoped ops (`ASK_OPS` = `AI_GRANT_OPS`, :30); asks are metered on the paying account (`countAskUsage`, lane:draft-ai-use.md:29; every model turn, :77).
5. **So the stated rationale fails.** If conversation stays out of `kernel/work` and `kernel/work` is where keep-away and payer are applied, they are applied in two places, not one. In the map they are not `kernel/work`'s job anyway: the payer is the assistant package's account transition (HARVEST-MAP L320), applied behind "the one seam every model turn passes through" (spec 11 L253, L263; map L318); keep-away is enforced where the assistant reads, by its caller class reaching only ops that look or propose (spec 11 L254, rule 12a L78; §6 item 53). `kernel/work`'s job is routing: choosing member or AI "without the asking package knowing which" (map L321; §6 items 6, 9).
6. **The proposal label likewise does not need `kernel/work`.** Rule 12a (§6 item 53) makes anything the assistant sends a proposal held apart, at the receiving op, whatever path it came by; rule 25 labels machine work wherever shown.

## What was inferred (not stated anywhere)

- That the enforcement points named in finding 5 are the right "one place" for each rule; the map places them so but no contract is written.
- That the natural test for `kernel/work` is who asks (a package that needs work done, with a member route beside it), not whether the result enters the record. The intake interview (spec 11 L180: "the same questions with or without the assistant"; one page by hand) and transcription of an unclear page asked for by the reading package fit it; a member's own question or a draft she asks for from the interface does not, since no package is asking.

## Sharper recommendation

Separate three properties, each enforced once, for every AI call:
- **Every model turn**, conversation included, passes the assistant package's one seam: payer and ordered list, disclosure, estimate, gate, metering (rules 40-48).
- **Every read the assistant makes** goes through ops its caller class may reach: keep-away and reading limits (rules 10, 20, 43, 12a).
- **`kernel/work` routes** only work a package asks for, which a member or the assistant may do and which returns a proposal. A conversation, or a draft or answer a member asks for in the interface, calls the assistant directly; whatever she then keeps enters through the owning package's op as a labelled proposal (rule 12a) and her act decides.
"Writes to the record" is then a property of the receiving op, not of the route. Settle the edge cases (drafting inside a package's flow) when the `kernel/work` and assistant contracts are written, as MAP-CHANGES proposes.

Verdict: amend. The division the recommendation draws is defensible and unruled, but its reason is wrong: keep-away and payer rules must govern a conversation too (rules 20, 43, 40-46a; lane ask path), and they belong at the model seam and the assistant's read ops, not in `kernel/work`. Put to Bob the sharper form above: every AI call under the same seam and fences; `kernel/work` for work a package asks for; record entry decided by the receiving op.
