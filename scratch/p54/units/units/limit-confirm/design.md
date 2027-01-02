# A member confirms a target's limit, and the form that enters a rule takes a target (nvcdx4787, ntmz1qedf)

## 0. The contract part, for the joint of P2, B2, S and 1426
(reader) Changed from the first draft: the act takes no place and is open only where it can't be told (`null`); one refusal in place of four; withdrawn readings are told too. Why: sections 3a and 4.

| Package | Contract item | How it changes | Used by (code; * must act) |
|---|---|---|---|
| `substrate/norms` | `LimitRead` | **new** type: `{ id: FactId; norm: NormId; by: Actor; at: Instant; reason: string; withdrawn: Withdrawal \| null }` (reader) | `norm-binding`*, `analysis`*, `ui/subjects`* |
| | `confirmLimit` | **new** op `confirm_norm_limit`: `Op<{ norm: string; reason: string }, LimitRead, ArgumentsMalformed \| TextMalformed \| NotAMember \| NormUnknown \| LimitNotOpen \| CitationRefused, "authored">` (reader) | `ui/subjects`* (part B); its words in `edge/words`* |
| | `LimitNotOpen` | **new** refusal: `limit_not_open`, the only one (reader) | `edge/words`* |
| | `limitReadsOf` | **new** read, beside `knownThroughOf`: `(norms, ctx, norm) => Outcome<readonly LimitRead[], NormUnknown>`, the latest first, at most one of them standing (reader) | `norm-binding`*, `analysis`* |
| | `NormChanged` | `is: "portion" \| "force" \| "known_through"` gains `\| "limit_read"`; the comment of `normChangesSeen` says that of such a one whoever is told the target is told (reader) | named by `slice/determinations` alone, which answers nothing for it and compiles as it is |
| `substrate/norm-binding` | `NormRead` | gains `limitReads?: readonly LimitRead[]`, left out where there is none that the call is told (reader) | `ui/subjects`*; `slice/determinations`, `slice/norm-answers`: these two do nothing |
| `substrate/analysis` | `Calculation`, `Trial` | `targetInText?: false \| null` gains `\| "member"`, with one sentence | the field is read by `ui/subjects`* alone (src/calculation.ts). `Calculation` is named in `slice/case-checks`, `determinations`, `filing-facts` too: nothing to do. `CalculationForCase` leaves the field out |

**Not changed, by choice: `Norm`.** Putting the reading on it was the first thought; 15 packages name `Norm` in code or tests, and `substrate/obligations` wouldn't compile without a word more. Beside it, as the days in force stand, `norm-forms`, `obligations`, `policies`, `standards`, `law`, `judgments` aren't opened, and `registerLimitReader`, `withdrawFact` and `app/plane` stay as they are.

**Bytes (bound 100,000):** `norms` 83,607 > about 86,000; `norm-binding` 89,451 > about 89,700; **`analysis` 99,915 > 99,978, 22 left**, counted with just this text: after "whatever `target` says." add " `member`: a member read the limit there.", and the literal twice. Anything that B2's or S's last mends add to analysis' contract breaks that: then this sentence goes first.

**What must go into the joint with it, so that nothing runs twice:** the whole of part A, not the types alone. A contract names its code in `src`, and a later op would change `norms`' contract once more. Part A is: the code of `norms`, `norm-binding` and `analysis`; in `edge/words` the op's words and the one refusal (reader) (its own test asks for them); in `ui/subjects` the few lines of `againstTarget` with their sentence, since today's would show `"member"` as "not found". **Part B, the forms, touches `ui/subjects` and `edge/words` alone.**

**Settled by Arch, 2 January 2027 (told by the coordinator; not Bob's word) (reader):**
1. Whoever entered the rule may confirm its limit themself. It is told with the name, as what a member read there.
2. The form that holds a calculation to a target (part C) comes after the joint; its notice stands on `ui/subjects`.
3. **Parts A and B go whole into the joint.**

---
On paper, 2 January 2027. Read in /home/user/br-b2-joint at 9a89afe3d0 and in the canon. Nothing run but told.mjs, which counts what an AI is told; nothing changed. None of it is Bob's word. Arch's is the ruling in nvcdx4787: a limit that can't be told reads "undetermined" until a member has compared the passage with its page and confirmed it.

## 1. In short
1. **One new op:** a member says "I read this rule's limit here", with their reason, where Civicsmith can't tell (reader). It is a fact beside the norm, built like `recordKnownThrough` and taken back by the `withdrawFact` that exists.
2. **It counts** for calculations and duties from then on, told as "a member read it there", never as what the rule's words were found to say.
3. **The form that enters a rule takes a target** and shows that of the entry it replaces; the rule's page shows its target, which it does not today.
4. **A gap that neither notice names:** no form lets a member hold a calculation to a target, or tie one to a duty. Until one does, 1 to 3 move nothing that the pages alone can reach (part C, after the joint).

## 2. How the record treats the like today
| What | Where it is in doubt whether the words have it | A member's second word |
|---|---|---|
| Figure of money, figure typed into a calculation | `null` counts, with the mark; `false` doesn't | none: "an attestation doesn't lift it, nor does a better reading"; it is read in again (money's CLAUDE.md) |
| Date of a document given by a member | told as whoever gave it read it | none |
| A typing of a page (`slice/content`) | undetermined | another member's `attestText`; the typist's own is refused |
| Day through which a rule was in force | "stated" where no capture shows it | the record is that member's own, withdrawn with a reason |
| Target's limit (B2) | `null` and `false` read "undetermined" | none: this unit |

So here too: what the text was found to have is **kept as it was found**, and a member's word stands beside it under their name. It differs only because `null` counts for nothing here, by Arch's ruling.

## 3. Why nothing smaller
- **A correction through the form, with no op: no,** not to confirm. `d369t4` makes a correction a new norm, so a right entry would be called wrong. Adoptions, impositions, provisions, forces, benchmarks, relations, duties and calculations name the old id, and would all be entered again. And the new entry, citing the same scan, reads `null` again. It is the way where the **figure** is wrong, or where a **better copy in another document** is cited.
- **Asking the reader again once the text was vouched for (`attestText`): no.** That vouches for every word of a piece, so a scan misread in one word can't be vouched for truly; it lifts the document's grade too; and a `substrate` package would listen to a `slice`.
- **Setting `targetInText` to `true`,** as the notice says: no. It would tell a member's reading as the text's own (`s9p9w3`).

## 3a. What the reader took out, and why (reader)
The first draft let a member name **another place** in the rule, also where the words had been read in full and lack the limit (`false`), and asked the reader of that place again. Where it found the number there, nothing was marked: the limit was told as the rule's own.
- **That told a member's figure as the source's.** The reader finds a number, not a target. The unit isn't judged: of a rule that says "30 days" elsewhere, a limit of 30 minutes that its cited passage lacks would count as the rule's own, with no name beside it, and a government would be said to have missed it. Declaring has the same weakness, but there the passage stands as the target's own citation for all to look at.
- **Arch's ruling asks for less:** of a limit that *can't be told*, until a member has compared the passage cited with its page.
- It cost three refusals, a field `inText`, a second asking of the reader and a form for a passage.

So `false` has one way out, the correction (section 9), since either its figure or its citation is wrong. Cost: what names the old entry is entered again.

## 4. The act
- **Who:** any member in their own session, as for `record_norm_known_through` (`authoredOp`, rung "reasoned"). Whoever entered the rule may too (reading 1). Never an AI.
- **When:** only where the call is told `targetInText: null` and no reading stands. Not of `true` (nothing is in doubt), of `false` (section 3a), nor of a rule declared before this was asked, whose target counts as today (reader).
- **Where:** the place cited for the limit, no other. The act takes none: it copies that passage into its row (`limitOf` of src/named.ts over the detail held), so that what judges a fact by its passages works as it is. It goes through `acted` with that passage as `cites` and no `limit`, so a paper in use no more is refused and the reader isn't asked again (reader).
- **`reason`:** what they compared, in their words, by `memberReason`; nothing filled in.
- **The figure isn't asked.** It stands beside the act: "The limit entered is 90%." Another figure is a correction. What is confirmed is the limit alone, never what is measured nor the period; no words may say "the target was confirmed" (reader).

Refusals: `arguments_malformed`, `text_malformed`, `not_a_member`, `norm_unknown`, `CitationRefused`, and one of its own (reader):

| Code | When | Words (draft) |
|---|---|---|
| `limit_not_open` | no target; none that the call is told; its limit found, not found or never asked; a reading stands | There is no limit here that waits for a member to confirm it. |

One code for all of these on purpose: a code of its own for "confirmed already" or "no target that you can see" would tell whoever isn't shown the target that there is one. `norm_unknown` comes first. One reading stands at a time, as one force does (`kz2nzc`); of two sent at once the second is refused, so this is asked again in the transaction, after the wait of `acted` (reader).

## 5. Where it is kept
Table `limit_read` of `norms`, exported, append-only: `id, norm, cites, by, at, reason`; fact kind `limit_read` in `FactKind`, `TABLE_OF`, `namedBy`; withdrawal by `WITHDRAWAL`. `limitReadsOf` gives them, withdrawn ones too, as `knownThroughOf` does: else a duty would turn back to "undetermined" and nobody could read who took the word back, or why (reader). Also: `NORMS_READINGS`, `HOLDERS` (expunged), and `factsAt` (find).

**Who is told of one (reader; a hole in the first draft).** The draft let `factSeen` judge it by its own passage and the rule's text. But a target is hidden whole where *any* of its passages is, and a rule's text may lie in several documents. With the limit in paper A, and what is measured in paper B, limited to a project, somebody outside sees A and the rule, and is told of no target. By `cites` alone they would still be told of the reading: by `normChangesSeen` ("something changed", with followers), by find (`factsAt`), by the fact's id (`registerRowKind`) and by `withdrawFact`, which would even let them take it back.
- So `factSeen` answers a `limit_read` only where **every** passage and event of the target's part is seen by the same `sees`, and the text is (`textKnown`); the part is that of `namesOf` with `inText`. No such part any more (expunged): told to nobody.
- `limitReadsOf` asks the test by which `normDetailSeen` gives `targetInText`, taken out as one function for both. Reason, name and day go with it, since the reason may quote the paper.

## 6. What it changes
One rule, in one function of `analysis` (`targetInText`, src/compute.ts). `isLimitUnfound` (src/unfound.ts) stays as it is: it asks for `false`, which no reading lifts (reader):

| `targetInText` of the norm | Standing reading | Calculation's `targetInText` | Met or missed is said, and counts for the duty | `countsUnfound` by the limit |
|---|---|---|---|---|
| `null` | none | `null` | no | no |
| `null` | one | `"member"` | yes, with the mark | no |
| `false` | can't be | `false` | no | yes |
| `true`, or never asked | can't be | absent | yes | no |

- **Calculation:** nothing is worked out again. `target` was kept as computed and the limit is asked at each read, so the page turns at once. **A trap:** `occurrenceEvidence` tests `!== undefined`; it must test for `false` or `null`, or `"member"` still blocks.
- **Duty:** by the same read. Met: "met". Missed: as without the calculation, so "overdue" once due (`kqg8pf`). So the act makes a *duty* read no worse for a government than with no calculation at all; "met" it can newly say, on a member's word. **The calculation's own page is another matter: it then says "not met" of a government on a member's word, so the mark stands there always** (reader). `obligations` isn't touched.
- **Recorded changes:** the next pass, hourly by its code, records undetermined > met or overdue at its own time; what was recorded stays (`ar2gpe`).
- **Tables frozen earlier:** untouched and not stale. A row that said "undetermined" says what its maker was told then, as its page says already. Freezing again makes a new table.
- **Read as of an earlier day,** the confirmation counts too, as a calculation accepted later does.
- **Withdrawn:** all reads "undetermined" again at once, and the pass records it.
- **Cases and letters:** a case's calculation carries no target's reading, and no letter tells one (calculation-shape.ts, `calculationTold`: looked at). **But both tell how a duty stood:** a letter may give the day on which it was met (`occurrenceTexts`, slice/filing-facts), which then rests on a member's reading, with no mark. It is so today of every figure of which it can't be told; reading 3 says it openly (reader).
- **Held checks:** From the norms' feed: a held check of a case that states this rule is void and made again, and reevaluation looks again at what names the rule, both as for a force; determinations take nothing (`forceMoved`).

## 7. When the paper goes or is limited
- **Limited to a project:** it is the target's own document, so target, reading and calculation are hidden together. `standingFacts` takes the kind in by `TABLE_OF`. Where another of the target's papers is the one limited, section 5 hides it (reader).
- **Expunged, or its file gave way:** the target goes (today's code) and the reading with it: `HOLDERS` bares `cites`, its reason is told to nobody from then on as with every fact, and `stands` hides it from the moment the file gives way. The calculation goes as today. `Norm.removed` tells it once, by the target; no second note, and no line in `GOING`, since the reading bears neither on force nor on whom the rule binds.
- **Withdrawn from use, or a newer copy of it captured:** the reading stands, as the rule's own citations do; no new one is taken of a paper not in use (reader).
- **The rule corrected:** the new entry is asked anew and takes no reading over; the old keeps its own (reader).
- **Read better later by a machine:** nothing is asked again, as for money.

## 8. How it is told (drafts for `edge/words`)
- Calculation, `"member"`, beneath met or missed: **"{member} read the target's limit on the page cited. Civicsmith couldn't tell from the words there whether they give it."** and the link to the target. The name comes from `read_norm` (`askNorm`, standard-page.ts; `limitReads`), looked up only where the field is `"member"`, since analysis' contract has no room; till it is read, or where it can't be, "A member read ..." (`limit-member`, `limit-member-named`). Never met or missed without one of the two (reader, by Arch's answer 1).
- Calculation, `null`, for today's `limit-help`: "Look at the page cited. If it gives this limit, say so on the target's page. If it gives another, enter the rule again there as a correction."
- Calculation, `false`, a key of its own: "Look at the page cited. If the limit or the place cited is wrong, enter the rule again on the target's page as a correction. What was recorded under the old entry has to be recorded anew." Today's text ("No form takes a target's limit yet") is untrue once B is in, and goes (reader).
- Rule's page, new line "Target": what is measured, at least or at most and the figure, the period, the body's own definition or that none is stated, each with its passage. Beneath the figure: nothing where found; "It can't be told from the words cited whether they give this limit."; "This limit wasn't found in the words cited. It is what a member entered."; or **"{member} read it there"** with when, why and "Withdraw"; one withdrawn, with who took it back, when and why (reader). "I read this limit on the page" is offered beneath "can't be told" alone.
- The act: "I read this limit on the page"; after it: "It counts from now on, as what you read there."
- **An AI.** `read_norm`: "`limitReads`: members who say that they read its target's limit at the passage cited; name them, and never say that the text was found to give it; one withdrawn counts no more." (reader) `read_calculation`: "`member`: a member read its limit on the page; say so beside met or missed; `read_norm` names them." (reader) What the other looks say of `targetInText` stays true as it stands. **Room:** "check" is at 74.6 of 75 hundredths, 200 bytes left, "ask" at 73.5, 600 left; the two texts are about 190. Counted again by told.mjs; if over, an older text is cut.

## 9. The form (part B, `ui/subjects`)
New file `src/standard-target.ts`, used by `declared` in standard-forms.ts, so both by entering a rule and by taking up a proposed one; for a policy, a commitment and a standard whose text is held. The confirming form stands there too.
- "Does this rule set a target?" yes or no, nothing chosen; an answer is needed only where the entry replaced has one, so that none is lost in silence.
- What is measured, in the rule's words; at least, at most or between; the figure with its unit; the period in the rule's words; the body's own definition, or "none is stated".
- Three passages, looked for only in the document chosen as the text: one for what is measured and its period, one for the limit, one for the definition. The limit has its own since a wide passage is likelier to hold the same number for something else. **The chosen text must contain them,** else `target_malformed`: the help says so.
- The target of the entry replaced stands beside it to read, never filled in (`jszacq`).
- A policy's detail must have all four fields: `{ family: null, forceSource: null, owner: null, target }`.
- After a correction: a note that adoptions, provisions, duties and calculations of the old entry aren't carried over.
- `ui/find`'s form isn't changed: it never replaces an entry, so it loses no target (reading 4).

## 10. The three lists of BUILDERS.md
1. `handles.grit`, `DATA`: nothing; no new `Branded` type.
2. `bound.test.ts` of `edge/words`: the op in `acts.ts`, the one code in `refusals.ts` (reader). `"member"` stands within `Calculation`, whose codes are worded one by one; if the test asks for it, it is listed in `test/read.ts` (not run, so not sure). "{member} read it there" and `limit-member-named` have a placeholder: `test/say.test.ts` (reader).
3. Owners in `misnamed`: nothing; `ui/subjects` asks `norms` already.

## 11. Canon
| Entry | Change | Who owes after |
|---|---|---|
| `s9p9w3` | In place of B2's "no act confirms it yet ... which the page says": "Where that can't be told of a target's limit, a member may say, with their reason, that they read it on the page cited, whoever entered the rule too. It then counts, and is told with their name as what that member read there, never as what the words were found to give. Where the words were read in full and don't give it, only a correction of the rule helps." (reader) | nobody once A and B are in; for the form of part C `ui/subjects`, by its notice |
| `vnn0g9` | "a reading of a target's limit" in both its lists | nobody |
| `mfmh17` | with B: "For a policy, a commitment or a standard the form takes its target too, and shows that of the entry it replaces." | nobody |
| `kqg8pf` | only if B2's fold says there that no act confirms a limit | nobody |

`re06jy`, `vnbvjn`, `m8xvcm`, `d369t4`, `ar2gpe` stay. nvcdx4787 is closed when A and B are in, ntmz1qedf by B. nkxdyawpv is B2's.

## 12. Cases (few, each new one in a small file of its own)
1. `norms`, limit-read (reader): (a) `null`, confirmed by who declared it, told with who and why, `targetInText` still `null`; a second is refused; withdrawn, told with who and why; confirmed again. (b) `limit_not_open` alike for no target, a hidden one, `true` and `false`. (c) a rule over two papers, the metric's limited: whoever sees only the limit's paper is told of no reading by the read, by `normChangesSeen` nor by find, and `withdrawFact` answers `fact_unknown`; expunged, both go.
2. `analysis`, limit-read: one calculation that met, one that missed, `null`: no word for the duty; confirmed: `"member"`, and `meets` true and false; withdrawn: as before. It is what catches the trap of section 6.
3. `ui/subjects`: one line more in limit-in-text (A); a target-form case (B): what is sent for a policy and for a standard, and that a correction of an entry with a target isn't sent without an answer.

None for `norm-binding` (it hands on what `limitReadsOf` answers) or `obligations`. Before the first run each act is held against its op's refusals in `src`.

**Workers:** A, one writer and one reader; B, one of each, after A's contract; both before the joint's one list. C after the joint (reader).

## 13. Readings that Bob may overturn
1. (Arch: yes.) Whoever entered the rule may confirm its limit themself; the page shows that both are the same member. A figure of money that can't be told counts with no second look at all, and a team of one would have no way.
2. Where the words were read in full and don't give the limit, no member's word overrides that; so it is for money. *Cost: where Civicsmith overlooks a way of writing a number, or a member cited the wrong place, only a correction helps.* (reader)
3. The duty's page doesn't say that its "met" rests on a limit that a member read; the calculation it links to does; nor does a letter or a case that tells of that duty (reader). So it is of figures that can't be told (B2). `obligations`' contract has 35 bytes left.
4. Find's short form takes no target.
5. One reading stands at a time; a second member who agrees can't add theirs.
6. Any member may withdraw another's reading, with a reason, as with every fact beside a rule.

## 14. Questions for Arch
Both are answered (section 0). None new. **For Bob: none.**

## 15. Not sure
- Line numbers and bytes are of 9a89afe3d0. P2 and S may change the same files of `norms` and `analysis`; the base is the joint.
- Whether a calculation's export writes `targetInText` out I didn't read; if so, `"member"` goes along.
- The users in section 0 come from a search of the code for the name beside an import, checked against `canon uses` (main), not from the compiler.
