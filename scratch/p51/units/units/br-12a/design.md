# Unit 12a as it is built (30 December 2026)

Over design-12.md: items 1227, 1228, 1232 to 1237, 1239, 1244, and `slice/citing` as merged with 1285. A is built (claude/br-12a); B rests on unit 11's 11a. R3 to R6 stay 12b's.

## 1. The form of the case (B)

`rulesLeftOut` becomes `leftOut?`, absent where nothing is said:

| Part | Holds | Says |
|---|---|---|
| `rules` | as today | as today |
| `evidence` | the finding's key; the thing: a listed document's fingerprint and place, a rule, or a published finding | "Against finding 2: <title>. Somebody on the team once connected it to this question as evidence against the finding. It isn't in this case." |
| `suggestions` | the finding's key; `by`: `ai` or `member`; what it was: `claim` or `null`, and its things with what cuts against; `reason` or `null` | "An AI suggested this against finding 2, and the team set it aside: ... The reason given: ..." Never as evidence, nor who set it aside |
| `events` | empty until 12b | |
| `others` | one flag for rules, evidence and events | "Something that points the other way was left out of this case." |
| `othersAside` | one flag | "Something suggested against a claim of this case was set aside." |

- **Evidence** is `evidenceOn` (built): the live basis, every version, what was withdrawn, hunches cleared as "holds without it"; those that cut against, on each finding whose claim the case states, that no leg of the pinned version is on (the same or an overlapping passage). Versions rejected or still considered count too, which the first design left out: `slice/citing` takes a thing in any version of the claim as decided on, so it would else be neither asked about nor named. Beside it `takenUp` of `suggestionsAgainst`: each `supports` leg not `connected`, `cut` or not.
- **Suggestions** are those of `suggestionsAgainst` with `against && aside !== null && !cut`. Another answer (1244) is told by its claim, `null`: "it makes no claim".
- `CaseFault` names an act, a norm and a portion themselves (the second report on `nd82hyj02`).

## 2. Whose sight decides what

| What | Whose | How |
|---|---|---|
| what the case says, its mark, the refusal of a contradicted conclusion | the project's: what is limited to nobody, or to this project | one function in `slice/case-checks` makes the caller's context with `projects: [this project]` (as `app/plane/src/assisting.ts` narrows one), so it comes out alike whoever asks. What rests on more is left out, not even counted |
| what an owner is told and decides on: open suggestions, other answers, how many are set aside | that owner's | `suggestedAgainst`, called by `ui/case` itself. No want, fault or notice carries it, since other owners and members read those |
| whether an owner may agree or sign | that owner's | `undecidedAgainst`, by their own call, or by their sight while away (built) |
| what everybody else learns | | `asked`, never why, nor that the owner had agreed before |

Where all is open to the project but `cannotCarry`, a withheld source, a private list, or a check of names, homes, hours or accusing words finds something, only the flag is set.

## 3. When it holds up the signing (built)

`agreeToCase` refuses `suggestion_undecided`, to that owner alone. An agreement given before reads `asked` while something waits, and stands again once an owner decided. `ownersAwaited` adds whoever prepared the case, who agrees by signing. It is asked before each part of a file, and in the turn that signs or publishes, by looks taken just before (`ownersLooked`). A signing under way stops with `owners_not_agreed`, by an act at once, by the consumer within the hour. The claims are those of the case's own findings; with B, by `claimsOf` from the pins, those beneath too (see left.md 3).

## 4. What voids a prepared case (B)

`left_out_changed`: the pins keep, of each finding, the `mark` of `suggestionsAgainst` in the project's sight, and a digest over the evidence against it (ids and instants, under the project's secret). It moves as something open to the project is suggested against the claim, connected, withdrawn, set aside, said to speak against, or expunged. Another answer that comes, or is said not to be against, moves nothing: the agreement waits (section 3). *Cost:* setting one aside after preparing means preparing again, so the page asks for the decisions before.

## 5. Checks and codes (B)

| Code | Where | What |
|---|---|---|
| `conclusion_contradicted` | record check | a standing conflict (`conflictsToDisclose`) between a conclusion, or what it rests on, and something left out |
| `left_out_misstated` | record check | the case says otherwise than the record what was left out or set aside |
| `left_out_inconsistent` | document check, checker too | `leftOut` is there and empty; a finding that isn't in the case; what is said to be left out is one of its legs |
| `evidence_left_out` | notice to owners | the finding, the thing, for or against, how it left, whether it is named |

## 6. The pages (B)

- `ui/case`: before preparing, and again where `awaits` names the signer or `agreeToCase` is refused: each open suggestion with "Connect" and "Set aside"; each other answer with "Does this speak against the claim?", No in one click; how many are set aside, with the way to them; "or more". Read again after each act. "For Port" 7 to 10.
- `ui/published`: after the author's statement, apart, marked as Civicsmith's: evidence, then suggestions, then the flags.

Order: case-document, case-judging, case-check-forms, case-checks, review-copies, tool/case-checker, edge/words, ui/case, ui/published.

# As built since (second worker)
- The type is `LeftOutOfCase`; `LeftOut` is slice/case-drafts' name for the statement. `events` is left out: 12b adds it with its use, which costs nothing until a first case is signed.
- `claim` of a suggestion is `null` where it is the finding's own, and then nothing is said of it.
- `others` covers evidence too, so `determination_unsupported` no longer refuses it where no rule points either way.
