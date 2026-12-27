# `ui-home`: `ui/home`, seven screens

## Met

- `ui/home`: "The screen `more` ... And the queue": the queue leads its place, so Inbox, A source and Due date stand under it.
- `ui/home`: "The queue's row on an item on the security level opens Security at the last 24 hours": Security opens at that period by itself, so its address is enough.
- The screens, "In the help: that a finger held on a button or a link explains it, and that lifting it then presses nothing": it stands at the head of the glossary, which Settings and the welcome lead to.
- `ui/shell`, or each screen that draws a non-public act, the court notice: above the acts of the queue and the home that take a member's words.
- The screens still to be built, "The parts of the design that one screen alone draws": More's list is `placeRows` of `ui/shell`.
- `ui/projects` had "the way to the rest of a member's queue (`ui/home`)": the queue is at `/app/queue`.

## Owed by others

- `slice/ai-use`: `aiAttention` answers what waits for an account's owners and raises no item, so neither the queue nor its count has it, against `h6zan6` (flaw notice `nw7g5vgd9`). "Let the assistant explore today" and "Add an API key for a project" wait for it.

- `ui/feed`: a To-do whose door is the general "resolve" has no op that ends it (flaw notice on `readFeed`): "Mark it done" isn't drawn. And no item tells a member that they were invited to a project (flaw notice on `FEED_ITEMS`): "Join" is on the home alone.
- `intake/review`: no item tells of captures to vouch for (flaw notice on `releaseDocuments`): the act is in no row of the queue's table.
- `ui/projects`: agreeing to an owner, and voting to remove one, ask no reason on a project's dashboard, and so are refused (flaw notice on `dashboard`).
- `kernel/instance`: what a profile's `records_help` states (the page where a city takes requests, what a copy may cost, how an office has to help, each cited) no op answers (flaw notice `nd7x99v6j`, on `deadlineRules`). The help on a records request says that it can't tell them; once an op does, `src/help-records-requests.ts` of `ui/home` draws them in place of its section "What this page can't tell you".
- `slice/action-keeping`: `LawForOffice`, which `action_kinds` answers, gives a records law's name and citation and not what they rest on (flaw notice `nb711pwe9`). The help on a records request says of each law that when it was last read isn't told; once it is, `lawsOf` of `src/help-records-requests.ts` shows it by `howCurrent`.
- `slice/operations`: neither `read_watch` nor `watches` says whether another plan or project relies on a watch, as `follows` does of a follow, so a paused one is offered for stopping all the same, against `mwn6jz` (flaw notice `n24xd5k4h`).

## Owes

- An unsent request, to drop with a reason or take up again, and "Approve the text": `slice/filings`, whose items tell of both, with `ui/action`.
- The acts of a plan, a phase and a checkpoint: `slice/plans` and `slice/plan-replies`, with `ui/matter`.
- The home, what no read gives (looked for in every package's contract, 27 December 2026; none is added up here): how many questions are open (`slice/question-reading`), how many people are followed (`substrate/entities`), a reading's change in words and eight weeks of work in any area (each package its own), when a project last changed (`slice/projects`), and what members did since the reader last looked, beyond what the feed marks `new` (`ui/feed`).
- The home, "Continue the guided welcome", "Start from…", and what each start of "What happened?" begins as a wizard: `ui/wizards`.
- The home, the dashboards that an area's name would lead to, Action's before all, and "An action" among the places of "What happened?": `ui/action`. "Plan a step" leads there to Find, since a step is planned on its question's page: `ui/wizards` begins one itself.
- The home, an update that is ready: `dist/installer` raises none. How much of an account of the team's is used is shown against its limits alone; AI providers, which it leads to, has the rest.
- "I know about this key": no op answers it.
- "Help me write this" at a reason or a note: `slice/assistant`.
- Items whose act has no screen yet, and which name what they are about without leading there: `ui/case` (`check_case`, `read_prepared`, `choose_credit`, `start_case_draft`, the docket's, `file_submission`, `set_claim_aside`, `imported_edition`, `import_from_address`, `keep_acceptance`, `withdraw_acceptance`, `docket_seen`); `ui/action` (`change_action`, `change_with_reason`, `move_action`, `record_received`, `record_no_response`, `ask_from_action`, `place_hold`, `say_no_hold_needed`, `litigation_holds`, `change_pursuit`, `reevaluate_determination`, `supersede_determination`). Whoever builds such a screen adds the act's row to `ELSEWHERE` of `packages/ui/home/src/acts.ts`.
- `ask_for_check` again after nobody took it, on anything but a question (`ui/document`); `set_step_day` of `slice/steps`, which no screen offers; the acts on a hypothesis that is offered, whose item leads to its question by name; `give_reading`, `set_follow_end`, `follow_looks`, `compare_followed_versions` and `policy_versions` of `slice/following` and `slice/follow-readings`; `act_history` of `slice/standing-acts`; `place_in_stage`, `discharge_stage`, `decide_question` and `read_instance` of `substrate/calendar`, which Timeline has, where the item's name leads: these are in no row.
- The help on a records request shows no guide of the team's own beside the places', which `procedure_guides` answers too: no screen keeps guides (`slice/guides`).

## Must act

- `ui/shell` `door`, `DoorShown`, `placeRows` -> none: the items are new.
- `ui/shell` `ActOptions` -> none: `once` is a new choice, which may be left out, and nothing else of it changed. An act taken for each of several can keep by it that the member was told of a court.
