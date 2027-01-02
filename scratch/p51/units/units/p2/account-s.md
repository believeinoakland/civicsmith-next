# P2, unit S: what was built, by the table first
Worktree /home/user/br-p2-s, claude/br-p2-s, from 94ca01a353. **No test was run.**

## Drawn before the code: what is said, to whom, by what
| What the reader's answer holds | Said | Not said |
|---|---|---|
| Matter, `act.withdrawn` is `true` | head: that the event was withdrawn, and the way to its page; at the outcome, the day, whom it binds, the passages that show the act and an ending: "Not told here, since the event was withdrawn"; at the escalation: that it can't be opened, declined or ended since then | "withheld"; whether some other paper still holds the event, or something else is hidden too. Both read alike: it goes by `withdrawn` of this call alone |
| the same, with `act.event` `null` | as before, "withheld": the call isn't told which event | |
| `act.withdrawn` absent, something withheld | as before, "withheld" | that anything was withdrawn |
| a question in which this reader may agree to a paper (`handed.said` there, `mayAgree`), the rule told | it stands open, and its title says that another member's look is wanted; of a rule whose finding fell, the same beside the layer that folds | to who may not agree: nothing. Who should agree, or that it counts once agreed for sure |
| the same, of a rule that is withheld | every question folds alike (rule 4) | which question waits |
| not known for `handing_unsaid`, each paper named by it has no word and nobody is barred from giving one | "because nobody has said yet who gave it, and when" | that somebody said something wrong |
| the same, any of them with a word whose day can't be, or `closed`, or no paper told | the code's own words | |
| linking a cure refused `not_a_cure` | the way to the timeline of the act's own office; of an undoing, with the document named | that the office didn't undo it: the evidence on the record decides |
| a removal refused `hold_in_place` | the holds that this reader sees on the projects that the paper is limited to, each by who placed it and when, leading to it | that there is another hold, or a project they may not see; that these are all |
| no such hold read for this reader | nothing more than the page's constant way to all holds | that there is none |

## Built
Commits de906fb911 (ui/matter, and the words of both pages) and 4d07bc1a39 (ui/document), pushed. Both read by nobody but their writer.

| Point | Where |
|---|---|
| A-3 | ui/matter question.ts `waitsIn`, `questionShown`; handed.ts `mayAgreeTo`; beside the folded layer of a rule whose finding fell, rule.ts |
| A-4 | answer-shown.ts `whyWord`: at the question, at the paper itself ("It gives no answer, …") and in the list of what is missing. It goes by `reads.gave`, which names the paper |
| B-9 | standing.ts `untoldOf`, `eventWithdrawn`; rule.ts, ending.ts, pursued.ts `cantPursue`, matter.ts |
| 2-2 | cures.ts `wantedThere` (`CureMade.isNoCure`, set by the refusal) |
| 3-9, edges | ui/document keeping.ts `edgeFields` |
| 4-4 | keeping.ts `holdsOnIt`; `Memory.isHeldBack`, `Reads.holdsOn`; `litigation_holds` is new to the package: package.json, tsconfig.json, pnpm-lock.yaml (by hand, then `pnpm install --frozen-lockfile` passed), and the owners in document.test.ts |
| A-5 | `screen.document.cited-by-says` |

## Where the design is held against today's code
- **2-2 stood in part already:** the way to the timeline is in the form while "undone" is chosen (said-so.test.ts holds it). Added: the same beneath the refusal, also for a later act, whose refusal asks to say which act came first, which the timeline does too.
- **The count from the top left corner** stood already (`screen.document.area-says`). The size was not there.
- **The advice of `hold_in_place`** on this act was mended already (remedies.ts): limiting is advised only where it isn't limited to one project.
- **`handing_unsaid`:** the code's own words also stay where an office is said to have given the paper already (only the day is wanted), and where nobody may say it (`closed`); "nobody has said yet who gave it" would be untrue there, or ask for what can't be done. `codes/found-rule-questions.ts` needed no change.
- **An act's row in an escalation's history** that has something withheld goes on saying that: the answer doesn't tell whether the withdrawal is its cause.
- Where the act's event itself is `null`, "withheld" stands, as `act.withdrawn` may stand beside it.

## Checked
`tsc -b` of ui/matter, ui/document and edge/words with their tests: no error. biome: clean. `package-keys --check`: in line. Node's reader takes all files. A citation with an older title in handed.test.ts mended.
**New cases, traced by hand, not run:** ui/matter waits-outside, withdrawn-head, way-to-timeline; ui/document way-to-hold. They draw a screen from given readings; no act is sent, so there is no op whose refusals they could meet. `holdsOn` asks `litigation_holds` with `on: { project }`, `released`, `after`, `limit`, the four fields of its contract, as ui/ai src/keeper.ts:371 does.
**Older cases searched** for every key and function changed: none counts one of these sentences or holds `endedShown`, `whyCodes` or `outcomeOf` by itself. matter.test.ts:578 and :1163, event-withdrawn, said-so, act-gone, handed, edition-says, photo-uncoverable, photo-docket: each read against the change, and each holds.
**No contract changed; nothing under "Must act".**
