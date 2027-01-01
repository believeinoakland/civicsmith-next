# claude/br-add-file: account

Notice n577nt45d. Weights read from each op's own `src` declaration. "Before": allowed as a step by the old rule; "now": by the mended one.
None of these ops asks for a password, none is neverUndone or effectOutside.

| Where (packages/ui/) | Op | Real weight | Before | Now |
|---|---|---|---|---|
| intake/src/bring.ts:200 (first) | begin_upload | authored, reversible | no | yes |
| intake/src/bring.ts:171 (first, two acts: add, go on) | put_upload_part | authored, reversible | no | yes |
| entry/src/give.ts:297, 320 (first) | begin_upload, put_upload_part | authored, reversible | no | yes |
| case/src/imported-bringing.ts:227, 237 (first) | add_file, put_piece | authored, reversible | no | yes |
| entry/src/offices.ts:347, settings/src/offices.ts:416 (first) | create_entity | authored, no rung: observation | yes | yes |
| subjects/src/calculation-spot.ts:122 (first) | freeze_set | authored, no rung: observation | yes | yes |
| entry/src/setup.ts:170 (first) | claim | authored, no rung: who_may_act, password not asked again | yes | yes |
| entry/src/join.ts:228 (first) | enroll | the same | yes | yes |
| entry/src/join.ts:235 (next) | set_own_settings | authored, no rung: own_settings | yes | yes |
| ai/src/stopped.ts:353 (first) | agree_to_ai_recipient | authored, no rung: own_settings | yes | yes |
| find/src/find-in.ts:257 (first) | read_selection | authored, no rung: own_settings | yes | yes |
| action choosing.ts:254, parts.ts:250; ai asking.ts:508; case parts.ts:259; matter parts.ts:212; projects parts.ts:237; question acting.ts:44; settings notes.ts:62 (next); home acting.ts:134 (next, once) | told_of_court | authored, no rung: own_settings | yes | yes |
| case ceremony-seen.ts:222 (first) | project_stances, milestones, reports, accounts | look | yes | yes |
| case imported-seen.ts:266, 271 (first) | imported_findings, imported_gaps | look | yes | yes |
| document newer.ts:87; home acts-asked.ts:368; projects dashboard-steps.ts:188 (first) | read_content | look | yes | yes |
| home acts-asked.ts:164 (first) | held_document | look | yes | yes |
| find registers-watch.ts:302 (first) | register_number_subject | look | yes | yes |
| settings bias-writing.ts:174 (first) | check_bias_set | look | yes | yes |
| subjects calculation-measure.ts:167 (first) | compose_measure | look | yes | yes |
| subjects due-date.ts:737, 765; due-limits.ts:345; due-met.ts:178 (first) | read_obligation | look | yes | yes |
| subjects due-met.ts:191 (first) | occurrences_of | look | yes | yes |
| wizards revising.ts:173 (first) | read_wizard_script | look | yes | yes |
| told by a page, no press (`tell`): ai keeper.ts:221, 314 | attend_run; answer_taken | no rung: observation; machinery | yes | yes (rule unchanged) |

## What was chosen
- What a step may be, not what the ops weigh: the uploads are rightly "reversible" (21ce86: the system offers an act that takes the result back; abandon_upload, stop_bringing do). t6q5xx has a reversible act done "inline, in one step", as one with no rung is, so a step of it weighs no more than the press.
- `mayBeStep` (ui/shell src/weight.ts) takes no rung or reversible; still refuses reasoned and above, neverUndone, effectOutside, any password.
- `mayGoUnsaid`: the old rule, kept for steps after an act (`next`, `once`) and for what a page tells by itself (`tell`), since nothing is said of those.
- What is told: a step done and then the act not is said beside the button (new word `screen.shell.act-partly`), and the screen reads anew. Not for steps on the ground own_settings: read_selection only renews a lease, so "part was done" would mislead there.
- The reading anew also stops a double: ui/case finds the file it began in the bringing it last read, so a second press after a broken one would have added the file twice.
- A press that breaks: 3y9hax gives a press four ways to end, and silence is none, so the canon asks for it and it was small. It says the words that stand for a failure already (`screen.shell.failed`), and the error is still thrown on. `#sendEach` also stayed "working" for ever where it threw: mended by the same.

## Tests
- Weights put right: begin_upload, put_upload_part, finish_upload (standing.test.ts, shell.test.ts) reversible; create_entity (session.test.ts) observation.
- New: packages/ui/shell/test/steps.test.ts, two cases; a page `following` in test/page/more.ts.
- NOT RUN: ui/shell names CHECK_HOST, so its tests are left to ci. Walked through against the code only. Types of ui/shell and edge/words pass (edge/words before the last change, which didn't touch it).
