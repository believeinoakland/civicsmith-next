# Places where a screen shows an AI's or anybody's reason or other free words
Read at 7f378a677 (line numbers there). All paths under packages/.

## Ours, now through `explained` (ui/shell contract; src/kit/words.ts)
| Place | Whose words |
|---|---|
| ui/shell/src/kit/aside.ts:17 | why anything was set aside, in every list of `setAside` (used by ui/document, ui/projects, ui/question, ui/settings, and Port's lists) |
| ui/document/src/keeping.ts:572 | reason of a redaction flag (intake/withholding) |
| ui/document/src/settling.ts:128, :531 | reason for each respect recommended (contradiction-acts) |
| ui/document/src/contradiction.ts:252 | reason of a machine's judgment of a contradiction; a member's removed one still says it was removed |
| ui/document/src/tied.ts:264 | note of a theme placement (ties) |
| ui/document/src/looked.ts:87 | why a passage bears on a question (watches) |
| ui/projects/src/aside-kinds.ts:309, 350, 361, 377, 398, 412, 435, 463, 472, 481, 495, 503, 509, 533, 539 | why of a step, held document, respect, theme note, formula remark, inclusion, duty, rule (two), office act, follow, standing watch, register, theory, suggested response |
| ui/projects/src/themes.ts:243, 282, 299 | theme note, open, taken out, set aside |
| ui/projects/src/project-questions.ts:231 | why a machine raised a question |
| ui/question/src/head.ts:97 | the same, on the question's page |
| ui/question/src/accounts.ts:300 | note on a leg of a suggested reading (citing) |
| ui/question/src/hunches.ts:572, 574 | how a hunch was worked out, and what each source adds (understanding) |
| ui/question/src/doing.ts:474, 491 | why of a step (steps) |
| ui/question/src/waiting.ts:289, 316, 353 | why a held document was suggested (review), open and dismissed; how a find was worked out |
| ui/intake/src/held.ts:337 | why a held document was suggested, where Held is opened from a question (review); added by the reader, e08378d76 |
| ui/find/src/find-browse.ts:306 | note of a theme placement, proposed or placed (ties); added by the reader, e08378d76 |
| ui/ai/src/finds.ts:68 | how a find was worked out |
| ui/subjects/src/calculation-proposed.ts:223, calculation.ts:442 | words of a remark on a formula, proposed and taken up (analysis-proposals) |
| ui/subjects/src/due-date.ts:365, due-working.ts:265, power.ts:88 | why something is a dependency (obligations) |
| ui/subjects/src/standard.ts:867, 1027 | reason of a relation between rules; why of a proposed rule (norm-binding) |

## Ours, where an empty text now reads as none, since the note is optional and none is no sentence
ui/question/src/legs.ts (note of a leg), waiting.ts:438 (note of a hunch: the reason's name stands instead), changing.ts:657 and :665 (what can be removed for good: an empty text is not offered).

## Ours, left as they are
- Words that a member must give and that can't be empty: why something was withdrawn, matched, limited, disputed, voted on or kept (`written(…reason)` in ui/document, ui/intake, ui/subjects, ui/home, ui/find, ui/settings, ui/question).
- An optional remark of a member's on their own act: nothing is shown where none was given, as before.
- "Removed for good" on a member's own words: that is said openly.
- Words that are the proposal itself (a hunch, a step's work, a reading's name): the proposal isn't there at all.
- The reason of an inclusion in a money trail as it stands: the member who takes it up gives their own.

## Port's (on claude/ui-action, 1240's joint; nothing changed)
| Place | Words | Owner |
|---|---|---|
| ui/action/src/action-proposed.ts:69 | why a day depends on another | slice/action-dates |
| ui/action/src/action-proposed.ts:102, :105, :107 | why laws, a tier or what is sought are proposed | slice/action-dates and the action's proposals |
| ui/action/src/counsel-theories.ts:159 | why a theory is proposed | slice/counsel-packets |
| ui/action/src/text-sentences.ts:189 | why a sentence was pointed out | slice/filings |
| ui/action/src/due.ts:285 | why something is a dependency | substrate/obligations |
| ui/case/src/case-suggested.ts:168, :269 (main: :191) | why of a flag on a sentence | slice/case-drafts |
| ui/case/src/docket-filed.ts:529 (main: :537) and the `summary` below it (main: :538) | why a response is suggested; its summary may be `null` or "" and must read the same either way | slice/docket-inbox |
| ui/matter/src/making*.ts | the note of a row of a proposed determination: not found shown before it is taken up; to be looked at where a proposal's rows fill the form | slice/determinations |
| ui/published, ui/wizards | none found: what was proposed isn't shown there | |
| ui/case/test/case.test.ts:193 | asserts `screen.shell.aside-no-reason`, which is gone: `screen.shell.no-explanation` (one line, for whoever joins second) | |
