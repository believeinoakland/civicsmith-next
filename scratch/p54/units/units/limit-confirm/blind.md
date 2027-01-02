# Blind list (reader), written before design.md was opened
(The coordinator told me meanwhile Arch's answers: whoever entered the rule may confirm; the form comes after the joint. Neither shaped the rest.)

**Who may confirm**
1. A member alone (never the assistant, never by a proposal taken up): op class "authored", `not_a_member` else.
2. Only one who is told `targetInText` now, so who sees the target's own part (every passage and event it rests on, and the text where that is kept inside the team). Anybody else gets exactly what a norm WITHOUT a target answers, and that what an unknown norm answers where the norm itself is unseen. A refusal "nothing to confirm" mustn't show a hidden target.
3. Only where it is `null`, or also `false`? `false` is said of a text read whole and not by a machine: a member confirming there overrules the text. Notice asks only for `null`. Of `false` the way is a correction. Confirmable `false` would let a wrong limit be the norm's: refuse.
4. `undefined` (a norm declared before it was asked, or without a target): nothing to confirm.
5. What was compared: the act must name the figure and the passage it was shown, or the norm's id suffices since a norm never changes (id suffices; but the FILE beneath may have given way: then the part is hidden).
6. The passage's document must still be in use (not withdrawn, not purged, this version).
7. Twice, or two members at once: second refused or both kept; taken back: by whom? A mistake must be undoable, with a reason, or "met" stands wrong for good.

**Who learns of it**
8. Name, day and reason of a confirmation told only where the target's part is told. The reason is free words: may quote the paper. So it is hidden with the part and goes with it.
9. The change feed: a new `did`/`is` read by every consumer; `normChangesSeen` must judge by the detail part, not only by the norm, else a member who sees the norm but not the target learns that it has one.
10. Litigation hold, export class, `norm.json` (what the file of the bundle says), resting (a document limited afterward: the fact left behind?), search.
11. Duties: a duty's state moves for whoever sees the calculation only; recorded change's cause doesn't name the confirmation to others.

**What becomes of it**
12. Paper withdrawn (not in use any more): confirmation stands as the norm's own citations do, no new ones.
13. Paper limited: hidden with the part, both value and name.
14. Expunged: the confirmation, its reason included, is deleted with the part (`without` in expunged.ts), its feed row tells nothing more.
15. Another copy in its place (file gave way): it was read in the old file; hidden from the commit on as the part is, by the time of the CONFIRMATION and of the norm's declaration both. A norm declared before, a confirmation made after the file gave way can't be (the part is hidden then). OK if judged by the norm's own time.
16. Text typed or read anew for the same document: nobody asks again; fine, the member's word stands.
17. Norm corrected: the correction is a norm of its own, asked anew; the confirmation isn't carried. The old keeps its own.
18. Confirming member leaves the team: their name as elsewhere.

**Frozen tables, old calculations**
19. `targetInText` of Calculation is read live, so old calculations turn at once from undetermined to met / not met. `target` held is unchanged. Good, but: `countsUnfound` is by `false` alone: unchanged.
20. What was kept elsewhere: duties' recorded changes (obligations' consumer must be woken: does analysis' feed tell of it? If nobody tells it, a duty stays undetermined as RECORDED until something else moves it, and reminders, overdue lists and followers say the old). `staleAgain` / `registerOccurrenceEvidence`'s second reader is where.
21. Case frozen: for-case.ts leaves `targetInText` out; a case holds `target` with met/not_met and no word that the limit wasn't found or that a member confirmed it. Determinations, success records, letters the same: they say "met" by `target` alone?
22. Taking the confirmation back: everything of 19, 20 back again.

**Sentences said of a government that could become untrue**
23. "The target wasn't met" resting on a member's reading of a poor scan, with nothing saying so: MUST say beside it "a member confirmed the limit at the page", name, day. In: calculation's page; the lists of calculations; the rule's own page; the duty's page (met / overdue); the assistant's reads (read_norm, read_policy, read_standard, read_norm of analysis, read_calculation); a case and a letter that carries the calculation.
24. `targetInText: true` for a confirmed one would tell the assistant "found in the text": false. So a separate value or a field of its own, never a bare `true`. Every consumer of `=== true`/`!== undefined` looked at.
25. "Late", "overdue", "met in time" of a duty after a confirmation: duty rests on a member's word.
26. The old sentence "limit-help" ("no form takes a limit... entered again") becomes untrue for `null` once it can be confirmed; stays for `false`.
27. Metric and period words aren't confirmed by this: the sentence may not say "the target was confirmed", only its limit.
28. Canon s9p9w3's text: "told as the document's own only where they were found there".

**Smallest thing**: one act beside the norm + its undoing, one optional field, two sentences on the page. Nothing like a queue, a second confirmer or a re-asking reader.
