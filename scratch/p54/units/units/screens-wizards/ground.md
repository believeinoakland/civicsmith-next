# ui/wizards: what its scripts name, and what is there (Port #35, 30 December 2026)

Read at origin/claude/ui-action 5f66e0bf1 (which holds main as of eb399c7fd) and the canon. Paper only; no test run. That an act stands on a screen was read by following each screen's imports to the ops it names (`acts.mjs` in the scratchpad), not by drawing it: the builder draws each step once.
"action" = only on claude/ui-action, not on main; every other screen here is on main.

## In short
The canon gives 23 wizards, 145 steps (`3rc1zc`, `yt9jmg`, `txccx0`). Bob approved the first 17 (DEC-148) and had every outlined one written (DEC-130). A side trip counts as one step.

| | Wizards |
|---|---|
| **16 can ship** once claude/ui-action is on main | Set up and claim*, Welcome a new member*, Publication ceremony*, Say who your team is, Invite a member, Connect your own AI account, Your ties, Get a record, Check a claim, Your first question, Follow a proceeding, Follow the money, Build a timeline, Keep asking this, Use another team's case, Take an escalation to its next stage |
| **5 wait for the plan screen** | Comment for the team, Demand a correction, Refer it to an oversight body, Pick up a plan, Start and send |
| **1 waits for the installer** | Update your team's Civicsmith |
| **1 comes after the beta** (item 82) | Translate the interface |

\* required (`6axazg`). Only Get a record, Check a claim (its side trip) and Take an escalation need ui/action; the other 13 could ship on main as it is.

**The walk of everything but the case** needs 14 of the 16: not the Publication ceremony nor Use another team's case, whose screens are there anyway. It also needs the plan screen and its five wizards if it is to cover acting whole: the journey "From suspicion to a closed plan" (`dp99nh`) goes through it. Item 1255 names only ui/action and ui/wizards, so the walk can begin without the plan if the coordinator says so in its list of what isn't there.

## Each wizard
Ids are proposed: short words, never the form `WIZ-…` of a team's (`LibraryWizardId`). "look" = a step with no act: the member reads or searches, and presses Next.

| Id, canon | For | Steps: screen, act | Missing |
|---|---|---|---|
| `set-up` `dbccz9` | a founder's first hour | 1-4 the installer (not a screen of the interface); 5 `setup` claim; 6 set_display_name, set_logo; 7 claim_domain, check_domain; 8 choose_profiles, set_team_languages; 9 confirm_offices; 10 look; 11 choose_assistant or keep_from_ai; 12 the team's key; 13 set_court_notice; 14 record_hosting_holder; 15 invite_member; 16 trip `team-identity` | 1-4: `dist/installer`, not begun. 12: setup only leads to AI providers; the act is connect_ai_account on `connect-ai`. The dock isn't drawn in the setup frame (design.md §3) |
| `welcome` `g5t0bx` | a new member | 1-2 `join` (language, enroll); 3 `home` look; 4 `question` look; 5 trip `connect-ai`; 6 trip `ties`; 7 `home` look (join_project is there) | 1-2: no dock in the setup frame |
| `publish` `2v8vrr` | signing a case | 1-2 `publish` look; 3 `case` acknowledge_statement; 4 `case` look; 5 `publish` mark_photo; 6-8 look; 9 prepare_case (the word on ties is its field); 10 sign_case; 11 set a time | 11: publishing at a set time is after the beta (item 82; owed/ui-case.md). Left out until then |
| `team-identity` `7rzn80` | say who the team is | 1-4 `identity` set_team_description | none (one act, four steps) |
| `invite` `7f1x8h` | a member invited | 1-2 `members` invite_member; 3 look; 4 create_website_key, set_join_link | none |
| `connect-ai` `ycy6d8` | a member's own AI | 1 `your-ai` look; 2 `connect-ai` look; 3 begin_ai_sign_in; 4 finish_ai_sign_in; 5 connect_ai_account; 6 `your-ai` set_ai_account_limits; 7 set_ai_account_uses, switch_ai_suggestions; 8 remove_ai_account | none. `connect-ai` opens only with which plan and whose, so step 2 is reached from `your-ai` |
| `ties` `kg4bz0` | a member's ties | 1 `ties` declare_tie; 2 look; 3 disclose_tie | none |
| `get-record` `w78yt0` | find it or ask for it | 1 `find` look; 2 `add` capture_address; 3-5 `request` create_action; 6 prepare_text; 7 approve_text; 8 record_text_sent; 9 `action` settle_clock or state_clock | 3-9: action. 6: the page itself begins from the team's template, so the script needs no draft |
| `check-claim` `30nr8v` | test a statement | 1 `add` capture_address; 2 `document` mark_citable; 3 `project` open_question; 4 `question` reword_question; 5 trip `get-record`; 6 `calculation` create_calculation; 7 record_draw; 8 `add` record_observation; 9 `question` conclude_question | 5: action |
| `first-question` `rade5p` | first work | 1 `project` look; 2 open_question; 3 `find` look; 4 `document` mark_citable; 5 `question` cite_leg; 6 look | none |
| `proceeding` `qp2ypt` | a court case | 1 `add` capture_address; 2 `proceeding` register_proceeding; 3 record_line; 4 follow_subject; 5 declare_obligation | none |
| `money` `y6wtb4` | a money trail | 1 `add` capture_address; 2 `money` record_money_fact; 3 create_money_set; 4 act_in_money_set; 5 look | none |
| `timeline` `mwd9td` | what happened when | 1 `timeline` hold_event; 2 add_participant; 3 relate_events; 4 a hunch; 5 look | 4: the timeline has no such act; it is hold_hypothesis on `question`. The step goes there |
| `keep-asking` `2149dt` | a standing question | 1 `ask` ask_standing; 2 look; 3 `queue` look; 4 `ask` stop_standing | none |
| `other-case` `nd85qm` | another team's case | 1 `imported-case` open_bringing; 2 look; 3 accept_imported; 4 watch_docket | none |
| `escalation` `vm0yaq` | the next stage | 1 `matter` look; 2 `action` record_received; 3 `matter` answer_stage or decline_to_escalate; 4 change_pursuit; 5 a reminder | 2: action. 5: remind_me stands on `action`, `actions`, `queue`; not on `matter` or `due-date` |
| `start-send` `8jszq4` | start an option | 1 `plan` decide_options; 2 `send` look (before_starting_option); 3 start_option; 4 prepare_text; 5 approve_text; 6 record_text_sent; 7 `action` remind_me | 1: `plan`. The rest: action |
| `comment` `67xe0p` | a public comment | 1 `plan` decide_options; 2 `send` start_option; 3 prepare_text; 4 look; 5 approve_text; 6 record_text_sent | 1: `plan`. 3: I found no choice "For the team" or "As myself" on Start and send; the words of the step leave it out unless the builder finds it |
| `demand` `vdn0qm` | a demand | 1 `plan` decide_options; 2 `send` look; 3 start_option; 4 prepare_text; 5 look; 6 approve_text; 7 record_text_sent; 8 `action` remind_me | 1: `plan` |
| `refer` `dn499a` | an oversight body | 1 `plan` decide_options; 2 `send` start_option; 3 prepare_text; 4 approve_text; 5 record_text_sent; 6 `action` change_with_reason; 7 record_received | 1: `plan` |
| `pick-up-plan` `bvcfx8` | join midway | 1-2 `plan` look; 3 take_up_item; 4 remind_me_of_option or take_up_item's day | 1-4: `plan`, whole |
| `update` `vh36x3` | a new release | 1-2 `updates`; 3 the installer | `updates` says that newer releases aren't told of. The release ready, its notes, putting it off: `dist/installer`, asked by app/plane, then `ui/settings` |
| `translate` `j8x901` | another language | 1-5 `translations` | no op keeps a translation; put off by item 82 |

Six steps name a screen in the canon where the act isn't. Five on dates and reminders (`byqvew`, `3w4b25`, `ep7jxs`, `ek4ezv`, `9jhf9z`) are "part of" How this date was worked out, but settling an action's date and being reminded stand on Action, and an item of a plan on its plan. `hr0fvt` (the hunch) is named under Timeline. The scripts name the screen that has the act; Arch folds the links.

One text is too long: the photo step (`8y34bx`) has 316 characters, and a step's `what` holds 300 (`SCRIPT_LIMITS`), so a copy of the ceremony would be refused. Shorten it.

## The plan screen (`mfsxfm`) and the team's own rules (`nm9mhv`)

**The plan can be built now.** slice/plans and slice/plan-replies are on main with their code, joined in app/plane, with no open notice; their 30 ops cover every act the canon gives the screen (open, change, close; options written, decided, adopted; scenarios; checkpoints; items, reviews, reports, comments; its time line; what profiles set beside legal options). HANDOFF's "wait for Port B's plans" is out of date.
- Where: `ui/matter`, whose contract is 2,829 bytes, in files of its own. Id `plan`; opens the kind `plan`; `/app/action-plan/<plan>`, and `/app/action-plan/<project>` for a project's plans (the texts stand in units/screens-matter/ui-matter/left.md).
- With it: ui/action's names of a plan become links by themselves (three places draw `thing({kind: "plan"})`); `ui/projects` gets "Plan what to do" and the list of plans (owed/ui-projects.md); `edge/words` its sentences; `ui/interface` and `packages/app/plane/src/screens.ts` its id. `screen.plan.other-holds` and `screen.plan.run-cut-short` are written already.
- Nothing changes in slice/plans, which has 317 bytes left before item 528's limit.
- Size: one worker for the plan as read, changed and decided, a second for scenarios, checkpoints, suggestions and keeping it going. Drawn already: `SCR.plan` of the old mock-screens.js.

**The team's own rules can't be built whole.** The canon has a member draft a rule that the profile lacks, from its source; I found no op that does (`act_on_local_fact` confirms, corrects or disputes a fact that a profile already holds, and stands on `due-date`; no contract cites `vg80ra`). It first needs an owner in the slices, by survey the packages of Action. No wizard names it, and no open question stands on it. Leave it out of this unit and out of the first walk, said so.
