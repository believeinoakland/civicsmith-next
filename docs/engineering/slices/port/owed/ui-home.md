# `ui-home`: `ui/home`, seven screens

## Met

- `ui/home`: "The screen `more` ... And the queue": the queue leads its place, so Inbox, A source and Due date stand under it.
- `ui/home`: "The queue's row on an item on the security level opens Security at the last 24 hours": Security opens at that period by itself, so its address is enough.
- `ui/projects` had "the way to the rest of a member's queue (`ui/home`)": the queue is at `/app/queue`.

## Owed by others

- `slice/ai-use`: `aiAttention` answers what waits for an account's owners and raises no item, so neither the queue nor its count has it, against `h6zan6` (flaw notice `nw7g5vgd9`). "Let the assistant explore today" and "Add an API key for a project" wait for it.

- `ui/feed`: a To-do whose door is the general "resolve" has no op that ends it (flaw notice on `readFeed`): "Mark it done" isn't drawn. And no item tells a member that they were invited to a project (flaw notice on `FEED_ITEMS`): "Join" is on the home alone.
- `intake/review`: no item tells of captures to vouch for (flaw notice on `releaseDocuments`): the act is in no row of the queue's table.
- `ui/projects`: agreeing to an owner, and voting to remove one, ask no reason on a project's dashboard, and so are refused (flaw notice on `dashboard`).

## Owes

- An unsent request, to drop with a reason or take up again, and "Approve the text": `slice/filings`, whose items tell of both, with `ui/action`.
- The acts of a plan, a phase and a checkpoint: `slice/plans` and `slice/plan-replies`, with `ui/matter`.
- The home, what no read gives (looked for in every package's contract, 27 December 2026; none is added up here): how many questions are open (`slice/question-reading`), how many people are followed (`substrate/entities`), a reading's change in words and eight weeks of work in any area (each package its own), when a project last changed (`slice/projects`), and what members did since the reader last looked, beyond what the feed marks `new` (`ui/feed`).
- The home, "Continue the guided welcome", "Start from…", and what each start of "What happened?" begins as a wizard: `ui/wizards`.
- The home, the dashboards that an area's name would lead to, Action's before all, and "An action" among the places of "What happened?": `ui/action`.
- The home, an update that is ready: `dist/installer` raises none. How much of an account of the team's is used, beyond its limits, and the way to it: `ui/ai`.
- "I know about this key": no op answers it.
- "Help me write this" at a reason or a note: `slice/assistant`.
- Items whose act has no screen yet, and which name what they are about without leading there: `ui/question` (`set_question_aside`, `take_up_for_team`, `conclude_for_project`, `looked_again`, `withdraw_project_conclusion`, `record_reevaluation`, `set_step_day`, `judge_step_outcome`, `hold_hypothesis`, the acts on a hypothesis that is offered); `ui/case` (`check_case`, `read_prepared`, `choose_credit`, `start_case_draft`, the docket's, `file_submission`, `set_claim_aside`, `imported_edition`, `import_from_address`, `keep_acceptance`, `withdraw_acceptance`, `docket_seen`); `ui/action` (`change_action`, `change_with_reason`, `move_action`, `record_received`, `record_no_response`, `ask_from_action`, `place_hold`, `say_no_hold_needed`, `litigation_holds`, `change_pursuit`, `reevaluate_determination`, `supersede_determination`). Whoever builds such a screen adds the act's row to `ELSEWHERE` of `packages/ui/home/src/acts.ts`.
- `ask_for_check` again after nobody took it (`ui/question`, `ui/document`); `give_reading`, `set_follow_end`, `follow_looks`, `compare_followed_versions` and `policy_versions` of `slice/following` and `slice/follow-readings`; `act_history` of `slice/standing-acts`; `place_in_stage`, `discharge_stage`, `decide_question` and `read_instance` of `substrate/calendar`, which Timeline has, where the item's name leads: these are in no row.
