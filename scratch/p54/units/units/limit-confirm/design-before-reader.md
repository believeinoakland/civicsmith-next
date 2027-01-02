# A member confirms a target's limit, and the form that enters a rule takes a target (nvcdx4787, ntmz1qedf)

## 0. The contract part, for the joint of P2, B2, S and 1426
| Package | Contract item | How it changes | Used by (code; * must act) |
|---|---|---|---|
| `substrate/norms` | `LimitRead` | **new** type: `{ id: FactId; norm: NormId; cites: CitedPassage; inText: true \| null; by: Actor; at: Instant; reason: string }` | `norm-binding`*, `analysis`*, `ui/subjects` (part B) |
| | `confirmLimit` | **new** op `confirm_norm_limit`: `Op<{ norm: string; cites: unknown; reason: string }, LimitRead, ..., "authored">` | `ui/subjects` (part B); its words in `edge/words`* |
| | `TargetMissing`, `LimitSettled`, `LimitPlaceRefused`, `LimitNotThere` | **new** refusals: `target_missing`, `limit_settled`, `limit_place_refused`, `limit_not_there` | `edge/words`* |
| | `limitReadOf` | **new** read, beside `knownThroughOf`: `(norms, ctx, norm) => Outcome<LimitRead \| null, NormUnknown>` | `norm-binding`*, `analysis`* |
| | `NormChanged` | `is: "portion" \| "force" \| "known_through"` gains `\| "limit_read"` | named by `slice/determinations` alone, which answers nothing for it and compiles as it is |
| `substrate/norm-binding` | `NormRead` | gains `limitRead?: LimitRead`, optional, as `knownThrough` stands there | `ui/subjects` (part B), `slice/determinations`, `slice/norm-answers`: these two do nothing |
| `substrate/analysis` | `Calculation`, `Trial` | `targetInText?: false \| null` gains `\| "member"`, with one sentence | the field is read by `ui/subjects`* alone (src/calculation.ts). `Calculation` is named in `slice/case-checks`, `determinations`, `filing-facts` too: nothing to do. `CalculationForCase` leaves the field out |

**Not changed, by choice: `Norm`.** Putting the reading on it was the first thought; 15 packages name `Norm` in code or tests, and `substrate/obligations` wouldn't compile without a word more. Beside it, as the days in force stand, `norm-forms`, `obligations`, `policies`, `standards`, `law`, `judgments` aren't opened, and `registerLimitReader`, `withdrawFact` and `app/plane` stay as they are.

**Bytes (bound 100,000):** `norms` 83,607 > about 86,500; `norm-binding` 89,451 > about 89,700; **`analysis` 99,915 > 99,978, 22 left**, counted with just this text: after "whatever `target` says." add " `member`: a member read the limit there.", and the literal twice. Anything that B2's or S's last mends add to analysis' contract breaks that: then this sentence goes first.

**What must go into the joint with it, so that nothing runs twice:** the whole of part A, not the types alone. A contract names its code in `src`, and a later op would change `norms`' contract once more. Part A is: the code of `norms`, `norm-binding` and `analysis`; in `edge/words` the op's words and the four refusals (its own test asks for them); in `ui/subjects` the few lines of `againstTarget` with their sentence, since today's would show `"member"` as "not found". **Part B, the forms, touches `ui/subjects` and `edge/words` alone;** if it comes later, those two suites run once more, and until then only the op itself, no page, confirms a limit.

Before part A is written, Arch's word is needed on question 1 (it changes a refusal, no type).

---
On paper, 2 January 2027. Read in /home/user/br-b2-joint at 9a89afe3d0 and in the canon. Nothing run but told.mjs, which counts what an AI is told; nothing changed or raised. None of it is Bob's word. Arch's is the ruling in nvcdx4787: a limit that can't be told reads "undetermined" until a member has compared the passage with its page and confirmed it.

## 1. In short
1. **One new op:** a member says "I read this rule's limit here", with the place and their reason. It is a fact beside the norm, built like `recordKnownThrough` and taken back by the `withdrawFact` that exists.
2. **It counts** for calculations and duties from then on, told as "a member read it there", never as what the rule's words were found to say.
3. **The form that enters a rule takes a target** and shows that of the entry it replaces; the rule's page shows its target, which it does not today.
4. **A gap that neither notice names:** no form lets a member hold a calculation to a target, or tie one to a duty. Until one does, 1 to 3 move nothing that the pages alone can reach (question 2).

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

## 4. The act
- **Who:** any member in their own session, as for `record_norm_known_through` (`authoredOp`, rung "reasoned"). Whoever entered the rule may too (reading 1). Never an AI.
- **`cites`:** where they read it: the place cited for the limit, or another **in the same document and within the rule's held text**. The same document, so that whoever sees the target sees the reading: no two members are then told differently of one duty. Within the text, as every passage of a target is already (`textPassage`, `passageIn`).
- **`reason`:** what they compared, in their words, by `memberReason`; nothing filled in.
- **The figure isn't asked.** It stands beside the act: "The limit entered is 90%." Another figure is a correction.
- **The words at `cites` are asked once more** by the same reader, through `limit` of `acted` (src/cited.ts), as at a declaration. `true`: kept, told as what the words there give. `null`: kept as the member's reading. `false`: refused.
- A norm with a target that was declared before the reader was asked (`targetInText` absent) may be confirmed too.

Refusals: `arguments_malformed`, `text_malformed`, `not_a_member`, `norm_unknown`, `text_not_held`, `passage_unknown`, `CitationRefused`, and:

| Code | When | Words (draft) |
|---|---|---|
| `target_missing` | no target, or none that the call is shown | This rule has no target that you can see. |
| `limit_settled` | `targetInText` is `true`, or a reading stands | This limit is confirmed already. To change who read it, or where, withdraw that reading first. |
| `limit_place_refused` | another document, or outside the rule's text | Choose a place within this rule's own text, in the document that its limit is cited from. For another copy, enter the rule again as a correction. |
| `limit_not_there` | the reader answers `false` | These words could be read in full, and this limit isn't among them. Choose where it stands, or, if the figure is wrong, enter the rule again as a correction. |

Builder: where `targetInText` is `true` the words of `limit_settled` name a reading to withdraw that isn't there; the page doesn't offer the act then, and the reader of the unit may split the sentence. One reading stands at a time, as one force does (`kz2nzc`).

## 5. Where it is kept
Table `limit_read` of `norms`, exported, append-only: `id, norm, cites, in_text, by, at, reason`; fact kind `limit_read` in `FactKind`, `TABLE_OF`, `namedBy`; withdrawal by `WITHDRAWAL`. `limitReadOf` gives the standing one, and only where the target is given (the test by which `normDetailSeen` gives `targetInText`, a text kept inside the team too); else `null`. `factSeen` takes the kind as one of the norm's text. Also: `NORMS_READINGS`, `factsAt` (find), `HOLDERS` (expunged).

## 6. What it changes
One rule, in one function of `analysis` (`targetInText`, src/compute.ts); `isLimitUnfound` (src/unfound.ts) asks that, and no longer the norm:

| Standing reading | Calculation's `targetInText` | Met or missed is said, and counts for the duty | `countsUnfound` by the limit |
|---|---|---|---|
| none | as today | as today | as today |
| `inText: null` | `"member"` | yes, with the mark | no |
| `inText: true` | absent | yes | no |

- **Calculation:** nothing is worked out again. `target` was kept as computed and the limit is asked at each read, so the page turns at once. **A trap:** `occurrenceEvidence` tests `!== undefined`; it must test for `false` or `null`, or `"member"` still blocks.
- **Duty:** by the same read. Met: "met". Missed: as without the calculation, so "overdue" once due (`kqg8pf`). **So the act accuses nobody of what the duty wouldn't say with no calculation at all; it only takes a doubt away.** `obligations` isn't touched.
- **Recorded changes:** the next pass, hourly by its code, records undetermined > met or overdue at its own time; what was recorded stays (`ar2gpe`).
- **Tables frozen earlier:** untouched and not stale. A row that said "undetermined" says what its maker was told then, as its page says already. Freezing again makes a new table.
- **Read as of an earlier day,** the confirmation counts too, as a calculation accepted later does.
- **Withdrawn:** all reads "undetermined" again at once, and the pass records it.
- **Cases and letters:** nothing; a case's calculation carries no target's reading and no letter tells one (read-judge-2). From the norms' feed: a held check of a case that states this rule is void and made again, and reevaluation looks again at what names the rule, both as for a force; determinations take nothing (`forceMoved`).

## 7. When the paper goes or is limited
- **Limited to a project:** it is the target's own document, so target, reading and calculation are hidden together. `standingFacts` takes the kind in by `TABLE_OF`.
- **Expunged, or its file gave way:** the target goes (today's code) and the reading with it: `HOLDERS` bares `cites`, and `stands` hides it from the moment the file gives way. The calculation goes as today. `Norm.removed` tells it once, by the target; no second note, and no line in `GOING`, since the reading bears neither on force nor on whom the rule binds.
- **Read better later by a machine:** nothing is asked again, as for money.

## 8. How it is told (drafts for `edge/words`)
- Calculation, `"member"`, beneath met or missed: **"A member read the target's limit on the page cited. Civicsmith couldn't tell from the words there whether they give it."** and the link to the target. No name: the rule's page has it, and analysis' contract has no room.
- Calculation, `null`, for today's `limit-help`: "Look at the page cited. If it gives this limit, say so on the target's page. If it gives another, enter the rule again there as a correction." (With part B; till then today's text stays.)
- Calculation, `false`: "Look at the page cited. If the limit stands elsewhere in the rule, say where on the target's page. If it is wrong, enter the rule again there as a correction. What was recorded under the old entry has to be recorded anew."
- Rule's page, new line "Target": what is measured, at least or at most and the figure, the period, the body's own definition or that none is stated, each with its passage. Beneath the figure: nothing where found; "It can't be told from the words cited whether they give this limit."; "This limit wasn't found in the words cited. It is what a member entered."; or **"{member} read it there"** with when, why, the place where it is another, and "Withdraw"; of a reading whose own words give it, "The words at this place give it."
- The act: "I read this limit on the page"; after it: "It counts from now on, as what you read there."
- **An AI.** `read_norm`: "`limitRead`: a member read it there; say so, never that the text does, unless its `inText` is true." `read_calculation`: "`member`: a member read its limit on the page; say so beside met or missed." What the other looks say of `targetInText` stays true as it stands. **Room:** "check" is at 74.6 of 75 hundredths, 200 bytes left, "ask" at 73.5, 600 left; the two texts are about 190. Counted again by told.mjs; if over, an older text is cut.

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
2. `bound.test.ts` of `edge/words`: the op in `acts.ts`, the four codes in `refusals.ts`. `"member"` stands within `Calculation`, whose codes are worded one by one; if the test asks for it, it is listed in `test/read.ts` (not run, so not sure). "{member} read it there" has a placeholder: `test/say.test.ts`.
3. Owners in `misnamed`: nothing; `ui/subjects` asks `norms` already.

## 11. Canon
| Entry | Change | Who owes after |
|---|---|---|
| `s9p9w3` | In place of B2's "no act confirms it yet ... which the page says": "Where that can't be told, or the limit stands elsewhere in the rule, a member may say that they read it there, with the place and their reason. It then counts, and is told as what that member read, unless the words at that place give it. A place whose words were read in full and don't have it is refused." It is an exception to "Nothing is refused for it", and says so | nobody once B is in; before that `ui/subjects` (the forms). With question 2 open, `ui/subjects` too |
| `vnn0g9` | "a reading of a target's limit" in both its lists | nobody |
| `mfmh17` | with B: "For a policy, a commitment or a standard the form takes its target too, and shows that of the entry it replaces." | nobody |
| `kqg8pf` | only if B2's fold says there that no act confirms a limit | nobody |

`re06jy`, `vnbvjn`, `m8xvcm`, `d369t4`, `ar2gpe` stay. nvcdx4787 is closed when A and B are in, ntmz1qedf by B. nkxdyawpv is B2's.

## 12. Cases (few, each new one in a small file of its own)
1. `norms`, limit-read: (a) `null`, confirmed by Bo, told with who and why, `targetInText` still `null`; withdrawn; confirmed again. (b) `false` at the place cited is refused; another place that the reader finds gives `inText: true`. (c) the refusals: another document, outside the text, no target, one standing already, no session. (d) who doesn't see the document is told neither; expunged, both go.
2. `analysis`, limit-read: one calculation that met, one that missed, `null`: no word for the duty; confirmed: `"member"`, and `meets` true and false; withdrawn: as before. It is what catches the trap of section 6.
3. `ui/subjects`: one line more in limit-in-text (A); a target-form case (B): what is sent for a policy and for a standard, and that a correction of an entry with a target isn't sent without an answer.

None for `norm-binding` (it hands on what `limitReadOf` answers) or `obligations`. Before the first run each act is held against its op's refusals in `src`.

**Workers:** A, one writer and one reader; B, one of each, after A's contract; C, if question 2 is yes, one of each in `ui/subjects`.

## 13. Readings that Bob may overturn
1. Whoever entered the rule may confirm its limit themself; the page shows that both are the same member. A figure of money that can't be told counts with no second look at all, and a team of one would have no way.
2. Where the words were read in full and don't give the limit, no member's word overrides that at that place; so it is for money. *Cost: where Civicsmith overlooks a way of writing a number, only another place or a correction helps.*
3. The duty's page doesn't say that its "met" rests on a limit that a member read; the calculation it links to does. So it is of figures that can't be told (B2). `obligations`' contract has 35 bytes left.
4. Find's short form takes no target.
5. One reading stands at a time; a second member who agrees can't add theirs.
6. Any member may withdraw another's reading, with a reason, as with every fact beside a rule.

## 14. Questions for Arch
1. **May whoever entered the rule confirm its limit?** Recommended: yes. Against it: `j7dqx8` refuses a typist's own attestation; but that lifts a document's grade for all that cites it, and this lets one figure count that is told as a member's. A "no" adds one refusal to section 0.
2. **Does a form that holds a calculation to a target come with this unit (part C)?** I found none: `threshold` and `evidenceOf` are sent only where a calculation that has them is worked out again (calculation-forms.ts), a measure of `like-cases` and a proposed recipe have neither. So on the pages no target is met or missed and no duty is measured, and A and B alone show a member nothing new but the rule's target. Recommended: yes, after B; it changes no contract. If not, the flaw in raise-no-calculation.md is raised.

**For Bob: none.** Nothing here needs what only he knows.

## 15. Not sure
- Line numbers and bytes are of 9a89afe3d0. P2 and S may change the same files of `norms` and `analysis`; the base is the joint.
- Whether a calculation's export writes `targetInText` out I didn't read; if so, `"member"` goes along.
- The users in section 0 come from a search of the code for the name beside an import, checked against `canon uses` (main), not from the compiler.
