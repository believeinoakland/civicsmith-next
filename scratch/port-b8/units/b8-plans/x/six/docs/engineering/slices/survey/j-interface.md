# Slice survey J: the interface

Written 23 December 2026, before the contracts of the screens (harvest map §6 item 415). Read: the canon's Experience group (`s5kpxm`) by its tree, and in full its principles, voice, frames, queue, acts, marks, screens and words; of its journeys and wizards, the titles of the steps; the ops of the 38 packages with code that have any, read from the packages themselves (894), and those the other 13 slices' contracts name; the old screens' registry, the old shell and the old design's files. **Not read:** the use cases of `cgr5n6` one by one; the old screens' code, but for the shell's, by file and size alone. Ops are named as packages declare them; those in *italics* are in a contract with no code yet.

**In one paragraph.** The canon names 88 screens. The old interface's list had 91, some being two states of one; it drew 83 in 33,000 lines, as strings, and eight about AI accounts and public registers were designed and never built. Almost every act has its op. What has none is mostly not the record's: a member's own preferences, translations, wizard scripts, releases, and what a dashboard sums up. The screens divide into fourteen packages, beside `ui/shell`, `ui/assets`, `ui/feed`, a package for the member's signing key and one that joins them all.

## 1. The packages

`SURVEY.md` counts a split only for one of five reasons: one scope each (1), free of the store (2), a cycle (3), isolation (4), size (5), the limit being about 5,000 old lines. The old screens are 32,957 lines, so reason 5 rules. The canon's one package `ui/screens` (`nxrq5r`) becomes the fourteen of screens; `ui/signing` and `ui/interface` are new; the other four are its own.

| Package | Screens | Old lines, about | Reason |
| --- | --- | ---: | --- |
| `ui/assets` | none: the look | 192 | in the canon |
| `ui/shell` | the frame, the unknown address | 3,440 | in the canon |
| `ui/feed` | none: runs beside the record | 4,680 (`queue`, `tasks`) | in the canon; 2, since it keeps tables and the rest are in a browser |
| `ui/signing` | none: makes, keeps and uses a member's key in their browser | 260, and the shell's signer | 4: the one place a private key is |
| `ui/entry` | the team's page, how we work, invitation, setup, password, doorbell, the browser tool's page | 1,310 | 5 |
| `ui/published` | published case, its docket, a review copy from outside | 790 | 2: a stranger loads it without the members' interface |
| `ui/home` | home, queue, more, elsewhere, glossary, help | 2,470 | 5 |
| `ui/find` | find, find in this, ask, explore, registers | 2,000, registers new | 5 |
| `ui/intake` | add, held, archive, opening a file, inbox, a source, leads, watched addresses | 3,160 | 5 |
| `ui/document` | document, two documents in tension | 2,500 | 5: with the question, 4,600 |
| `ui/question` | question | 2,100 | 5 |
| `ui/projects` | projects, themes, project, its dashboard, objective | 2,260 | 5 |
| `ui/subjects` | people, person, timeline, money trail, calculation, proceeding, due date, standard | 3,130 | 5 |
| `ui/case` | case, review copy, ceremony, docket, another team's case | 2,610 | 5; the ceremony is reached from nowhere else |
| `ui/action` | action dashboard, start an action, request, start and send, action, hold, hold notice, counsel | 3,330 | 5: 5,330 with the next |
| `ui/matter` | matter, plan, the team's own rules | 2,000 | 5 |
| `ui/settings` | settings, members, account, recovery codes, ties, notes, who the team is, your team, places, security, updates, translations, declared bias | 2,590 | 5 |
| `ui/ai` | AI providers, connect, your AI, AI for a project, test, results, the assistant's panel, when the AI can't go on | 3,270, most of it to be redrawn | 5 |
| `ui/wizards` | the library, the guide, the scripts | 3,840 | in the canon |
| `ui/interface` | none: joins the screens and starts the shell | new | 3: no screen package may import another |

A screen package imports `ui/shell`, `edge/words`, contracts as types, and `ui/signing` where it signs; never another screen package. A link between two is an address, through the kind of thing named.

**In what order.** By what each asks that has code:

1. `ui/signing`, `ui/entry`, and `ui/interface`, which each later one is added to. A team can then be claimed and joined.
2. `ui/intake`, `ui/document`, `ui/settings`, `ui/find` (without registers), and the code of `ui/feed`.
3. `ui/question`, `ui/subjects`, `ui/published`, `ui/ai` (the panel waits for `slice/assistant`).
4. After the code of `slice/projects`: `ui/projects`, `ui/home`. A home can be drawn before it, with fewer readings.
5. After `slice/case-preparation`, `case-signing` and `docket`: `ui/case`.
6. After `slice/action` and what follows it: `ui/action`, `ui/matter`.
7. `ui/wizards`, once the screens its scripts name are there: a script naming a screen that doesn't exist is refused (`3f44sq`). Setup and the welcome, two of the three required, can come after step 2.

Those of one step can be built side by side.

## 2. The screens

Every screen has the shell's states (loading, could not be read, nothing here, can't open this) and they are not repeated. "—" is nothing missing.

### `ui/entry`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Your team's page `cagrsg` (`front`) | signed out, refused, paused, ended; own device or shared | `read_team_page`, `list_cases`, `sign_in` | "Locked" in the middle of a session: the shell does it (section 4, 1) |
| How we work `0yperj` (`tour`) | by how far the reader is in joining | `read_team_page` | — |
| Choose a new password `91cyry` (`reset`) | used, expired, withdrawn | `reset_password` | — |
| Forgot your password `4bdaaa` (`forgot`) | paused | `recover` | — |
| Your invitation `cvq9k8` (`join`) | used, withdrawn; by the join link; daily cap | `check_handle`, `enroll`, `invite_through_join_link` | Reading an invitation before it is used; keeping the language chosen |
| Set up `f02fb3` (`setup`) | twelve parts, each done, needed or optional | `claim`, `set_display_name`, `set_logo`, `claim_domain`, `check_domain`, `choose_profiles`, `seed_offices`, `create_entity`, `record_line`, `set_team_zone`, `set_team_fiscal_year`, `record_hosting_holder`, `keep_from_ai`, `add_team_ai_account`, `add_security_tool`, `invite_member`, `propose_administrator`, `issue_recovery_codes`, `set_join_link`, `create_website_key` | Whether members are told what a court can reach; the team's languages; naming a place Civicsmith doesn't hold |
| Hand material to the team `hd7czd` (`doorbell`) | sent, with a receipt; bound reached; answering a question of consent | `doorbell`, `knock`, `answer_as_source` | — |
| A page from the browser tool (`/give`) | the copy received, refused, another team's | `judge_own_browser_address`, `begin_own_browser_fetch`, `begin_upload`, `put_upload_part`, `finish_upload` | — |

`civicsmith.org` (`gsd2bt`), the installer (`7n78m9`) and the updater (`hmxbe5`) run outside a team's Civicsmith: they are `dist/installer`'s, drawn with `ui/shell`'s setup frame.

### `ui/published`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Published case `bas156` | superseded, withdrawn, withheld by an order, deleted; only findings this strong; print | `read_case`, `read_published_finding`, `read_opened_seals`, `check_fingerprint`, `read_checker_page` | — |
| Its docket `18e6aq` | — | `read_docket`, `read_docket_entry`; *`docketDoor`*, *`sendToDocket`* | — |
| A review copy, from outside `krxpqp` | ended, its last day passed, the edition published | `open_review_copy`, `send_review_reading` | — |

### `ui/home`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Your team's home `8mank3` | a first visit; a new team | the feed; `directory`, `join_project`, `request_to_join`, `withdraw_request`, `answer_request`, `create_project`, `fork_project`, `endorse_administrator`, `agree_owner`, `confirm_expertise`, `determine_authority`; *`actionsAtAGlance`*, *`milestones`* | What changed since the member last looked; each area's readings (documents held, questions open, eight weeks of work): each package would answer its own |
| Your queue `6mjkke` | by class; picked; quieted; could not be asked in part | `ui/feed`'s ops, and each item's own | — once the feed has its code |
| More `y0z1yf`, Where else to go `6efjwz` | no place chosen | `team_profiles` | The places to turn to that a profile lists (`pointers`): the op answers the profiles chosen, not what they hold |
| Glossary `d61xqm`; two help pages `qpzh0r`, `kchttq` | — | words alone; `procedure_guides` | — |

### `ui/find`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Find `crnvxr` (`finder`) | widened; held, with its expiry and what changed; nobody looked | `search`, `browse`, `vocabulary`, `count_matches`, `count_values`, `hold_selection`, `read_selection`, `release_selection`, `my_selections`, `read_frontier`, `flag_second_look`, `clear_second_look`, `second_looks`, `cite_leg` | — |
| Find in this `zdr2jj` | by document, held set, project | `find_in_this`, `ask_standing`, `record_person_fact`, `record_dated_facts`, `declare_norm`, `record_money_fact`, `declare_table`, `cite_leg` | — |
| Ask `m8aegh` (`answers`) | with and without the assistant; a standing question's answer | `ask_standing`, `change_standing`, `stop_standing`, `standing_questions`, `read_standing`; *`startRun`* | — |
| Explore connections `7yvajn` | stopped at the limit; a lead | `explore`, `verify_chain`, `attach_step_source`, `open_question` | — |
| Public registers `6w0wxd` | reading, stopped; measured first | *`registers`*, *`measureRegister`*, *`planImport`*, *`importRegister`*, *`searchRegisters`*, *`citeRow`*, *`matchRow`*, *`setWatched`*, *`connectAlerts`*, *`askForRegisters`* | — |

### `ui/intake`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Add `y550ez` (`capture`) | fetching; a source that asks to sign in; paused; part of it came | `capture_address`, `ask_for_capture`, `capture_requests`, `retry_capture_request`, `take_over_capture_request`, `withdraw_capture_request`, `begin_upload`, `put_upload_part`, `finish_upload`, `abandon_upload`, `open_uploads`, `hand_over_material`, `record_observation`, `begin_source_sign_in`, `mend_source_sign_ins`, `source_logins`, `withdraw_source_login`, `forget_saved_password`, `give_up_team_account`, `watch_document`, `check_now` | — |
| Held captures `sng8c3` | — | `held_captures`, `review_for_release`, `release_documents`, `set_aside_documents`, `restore_documents`, `held_suggestions`, `answer_suggestion` | — |
| Archive `2r9zeb` | refused whole | `archive_entries`, `file_on_its_own`, `release_documents`, `set_aside_documents` | — |
| Opening a file `6ee1tw` | held; second word awaited; unsafe | `file_safety_of`, `verdict_notes`, `safe_view`, `safe_copy_of`, `ask_safe_view`, `ask_safe_copy`, `ask_deeper_check`, `release_hold`, `take_back_release`, `standing_holds` | — |
| Inbox `zs2kg2` | — | `inbox`, `inbox_item`, `waiting_view`, `ask_waiting_view`, `pull_item`, `discard_items`, `return_item`, `expunge_item`, `record_answer`, `gatekeeper`, `set_gatekeeper`, `knocks_turned_away` | — |
| A source `6yvt2d` | consent asked, given, taken back | `source`, `sources_of`, `given_by`, `record_disclosure`, `read_detail`, `detail_reads`, `expunge_detail`, `ask_consent`, `consents`, `record_consent`, `record_withdrawal`, `say_knows_source`, `record_shown_genuine`, `link_source_to_person`, `mark_paid_result` | — |
| Leads `q8r5es` | nobody looked | `list_leads`, `read_lead`, `record_lead`, `record_lead_look`, `share_lead` | — |
| Watched addresses `tk9pk1` | paused, with who paused it | `watches`, `due_slate`, `sweeps`, `sweep_runs`, `named_requests`, `draft_sweep`, `ratify_sweep`, `stop_act`, `pause_fetching`, `resume_fetching`, `fetching_pauses`, `plant_request`, `set_frequency`, `take_over_act`, `follows`, `follow_subject`, `stop_follow`, `read_follow_now` | — |

### `ui/document`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Document `a91wgz` | not in use, and why; limited; retired; unread in part; a register's row; a doorbell document | `held_document`, `parts_of`, `readings_of`, `pages_of`, `document_lines`, `read_text`, `beside_text`, `unread_of`, `pictures_of`, `transcribe_pages`, `transcription_cost`, `read_again`, `reread_cost`, `type_part`, `typings_of`, `attest_text`, `open_reading_proposals`, `accept_reading`, `decline_reading`, `links_of`, `link_verdicts`, `held_at`, `compare_captures`, `newer_copies_of`, `keep_cited`, `adopt_newer_copy`, `mark_citable`, `cite_leg`, `documents_naming`, `resolutions_for`, `testify_resolution`, `report_wrong_resolution`, `asserted_connections`, `assert_connection`, `place_in_theme`, `declare_origin`, `determine_authority`, `corroborate_copy`, `add_capture_account`, `retire_document`, `limit_to_projects`, `open_to_team`, `redact_document`, `approve_redaction`, `expunge_document`, `translate_content`, `marks_on`, `resting_on`, `mark_photo`, `photo_marks`, `request_timestamp`, `request_archive_save` | — |
| Two documents in tension `8x26f7` | lead, in tension, explained, irreconcilable, unseen side | `read_candidate`, `candidate_history`, `flag_candidate`, `say_how_they_differ`, `say_one_is_wrong`, `say_no_difference`, `take_up_candidate`, `dismiss_lead`, `conclude_candidate`, `reopen_candidate`, `ask_to_resolve`, `respond_to_conflict`, `unseen_conflicts`, `open_recommendations`, `explore_respect` | — |

### `ui/question`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Question `vcecev` | surfaced by the machine; concluded; divided; set aside; a hunch it leans on | `read_question`, `versions_of_question`, `read_question_version`, `strength_of`, `what_if`, `cite_leg`, `withdraw_leg`, `restore_leg`, `change_leg`, `narrow_leg`, `group_legs`, `write_version`, `accept_suggested_version`, `hide_version`, `move_version`, `conclude_question`, `reopen_question`, `divide_question`, `reword_question`, `set_question_aside`, `make_team_question`, `clear_hunch`, `hunches_to_clear`, `question_history`, `drawings_of`, `persons_named`, `set_wait`, `answer_wait`, `apply_statement`, `steps`, `plan_step` and the step acts; *`holdHypothesis`*, *`weighSideBySide`*, *`recordReevaluation`*, *`standOn`*; the feed's `ask_for_check` | Reading the team's own writing in the member's language: `translate_content` takes documents and observations alone (`6mxbdz`) |

### `ui/projects`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Projects `tg81jp`, Themes `s58h2s` | invited; asked to join | `directory`, `create_project`, `join_project`, `request_to_join`, `withdraw_request`, `themes`, `read_theme`, `declare_theme`, `place_in_theme`, `withdraw_from_theme`, `accept_theme_proposal` | — |
| Project `e7r034` | ownerless; closed; hidden | `participants`, `project_standing`, `project_history`, `invite_to_project`, `remove_participant`, `agree_owner`, `leave_as_owner`, `ask_to_leave`, `rescue_project`, `set_project_sight`, `declare_stake`, `declare_kinds_of_work`, `fork_project`, `set_counsel_matter`; *`readProject`*, *`projectStage`*, *`declareBar`*, *`drawOn`*, *`closeProject`*, *`stateObjective`* | — |
| A project's dashboard `27nnqt` | nothing for the member | *`projectStage`*, *`whereEvidenceStands`*, *`milestones`*, `steps`, `timeline` | How busy it is: eight weeks of work |
| Objective `8kxkt0` | no objective stated | *`stateObjective`*, *`setCondition`*, *`progressOf`*, *`gapsOf`*, *`declareAspiration`*, *`departFromAspiration`*, *`recordDeadEnd`*, *`declareGoal`*, *`linkObjective`* | — |

### `ui/subjects`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| People `3j471j`, Person `27322k` | nobody found; may be the same person | `entities_by_alias`, `create_entity`, `read_entity`, `add_alias`, `withdraw_alias`, `lines_of_entity`, `career_of`, `person_facts_of`, `record_person_fact`, `withdraw_person_fact`, `identity_of`, `claim_identity`, `withdraw_identity_claim`, `same_person_candidates`, `relations_of`, `declare_relation`, `connections_of`, `follow_subject`, `expunge_organisations_item` | A directory: every person held, by office, project or newest. `entities_by_alias` answers a name given |
| Timeline `e9kx2j` | two lanes; a stage overdue | `timeline`, `read_event`, `hold_event`, `add_participant`, `relate_events`, `set_event_status`, `split_event`, `merge_events`, `declare_progression`, `read_progression`, `instances_for`, `place_in_stage`, `discharge_stage`, `dated_facts_for`, `open_time_proposals` | — |
| Money trail `ctghwy` | sources disagree | `money_of`, `read_money_fact`, `record_money_fact`, `create_money_set`, `act_in_money_set`, `read_money_set`, `money_reconcile`, `contract_checks`, `authority_chain`, `follow_flow`, `flow_checks` | — |
| Calculation `x6e7zq` | stale; a check asked | `create_calculation`, `read_calculation`, `declare_table`, `add_workbook`, `bind_workbook_input`, `recompute_workbook`, `record_draw`, `record_visit`, `spot_check`, `record_second_check`, `accept_calculation`, `export_calculation` | — |
| Proceeding `ss9p66` | — | `register_proceeding`, `read_proceeding`, `correct_proceeding`, `record_line`, `declare_obligation`, `link_judgment`, `check_citations`, `still_standing` | — |
| How this date was worked out `43wr4h` | undetermined, with both dates | `propose_deadline`, `facts_due`; *`clocksProposed`*, *`settleClock`*, *`remindMe`*, *`deadlinesFile`* | — |
| Standard `pex8b5` | cited and not seen; looked for and not found | `read_norm`, `norm_versions_of`, `norm_in_force_at`, `declare_norm`, `record_norm_adoption`, `record_norm_imposition`, `record_norm_known_through`, `declare_norm_benchmark`, `norm_proposals`, `accept_norms_proposal`, `relate_law`, `withdraw_norm_fact` | — |

### `ui/case`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Case `1xppq4` | another member is writing | `case_drafts`, `read_case_draft`, `start_case_draft`, `write_case_draft`, `set_case_draft_aside`, `ask_for_drafting`, `take_up_drafting`, `acknowledge_statement`; *`readyEvidence`*, *`checkCase`*, *`leaveOutOfCase`*, *`acknowledgeForCase`* | — |
| Review copy `mxpb5m` | ended | `draw_review_copy`, `read_review_copy`, `grant_review`, `review_grants`, `revoke_review`, `comments_on_case_draft`, `comment_on_case_draft`, `export_review_copy` | — |
| Publication ceremony `cg6zej` | no key; not an owner; a phone; waiting; stopped at its time | *`checkCase`*, *`prepareCase`*, *`readPrepared`*, *`whatToSign`*, *`signCase`*, *`movePublishing`*, *`cancelPublishing`*, *`askToSign`*; `mark_photo`, `withdraw_photo_mark`, `attest_ties`, `register_own_key` | — |
| Docket `bpbtr1` | — | *`filings`*, *`readFiling`*, *`fileToDocket`*, *`prepareEntry`*, *`placeEntry`*, *`withdrawEditions`*, *`enterCourtOrder`*, *`docketOwes`* | — |
| Another team's case `czthvc` | recreated, in part, not; flagged; a newer edition | *`importFromAddress`*, *`importedCase`*, *`importedFindings`*, *`acceptImported`*, *`withdrawAcceptance`*, *`flagImported`*, *`watchDocket`*, *`startRerun`* | — |

### `ui/action` and `ui/matter`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Action dashboard `9egx2d` | our move, their move | *`actionsAtAGlance`*, *`clocks`* | — |
| Start an action `hm51ea`, Request records `ktjrgt` | addressee undetermined | *`actionKinds`*, *`suggestOffices`*, *`beforeStarting`*, *`createAction`*, *`prepareText`*, *`approveText`*, *`recordTextSent`* | — |
| Start and send `xqks2a` | rests on something not established; a template no lawyer reviewed | *`beforeStartingOption`*, *`startOption`*, *`prepareText`*, *`beforeApproving`*, *`approveText`*, *`recordTextSent`*, *`writeTemplate`* | — |
| Action `xh9rrm` | overdue; confidential; under a hold | *`readAction`*, *`moveAction`*, *`recordReceived`*, *`markPressure`*, *`remindMe`*, *`changeWithReason`*, *`askFromAction`*, *`proposeForAction`* | — |
| Litigation hold `7vkb7r`, Hold notice `c0p1qh` | standing, released | *`litigationHolds`*, *`placeHold`*, *`releaseHold`*, *`sayNoHoldNeeded`*, *`recordPressure`*, *`holdNotice`*, *`recordHoldNotice`* | — |
| Brief counsel `n7d7y9` | — | *`assemblePacket`*, *`readPacket`*, *`packets`*, *`exportPacket`* | — |
| Matter `cyhzyr` | proposed stage; declined; paused | *`determine`*, *`readDetermination`*, *`recordConsequence`*, *`reviseConsequence`*, *`stateAddressed`*, *`recordSuccess`*, *`beforeEscalating`*, *`openEscalation`*, *`declineToEscalate`*, *`readEscalation`*, *`attachAction`*, *`changePursuit`*, *`endEscalation`* | — |
| Action plan `mfsxfm` | rests on hypotheses alone; closed | *`readPlan`*, *`openPlan`*, *`changePlan`*, *`writeOption`*, *`decideOptions`*, *`layOutScenario`*, *`judgeCheckpoint`*, *`askForOptions`*, *`optionProposals`*, *`adoptOption`*, *`closePlan`*, *`takeUpItem`* | — |
| Your team's own rules `nm9mhv` | disputed, corrected | `rules_due`, `local_fact`, `act_on_local_fact` | Offering a rule to the shared profile |

### `ui/settings`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| Settings `nsavhn` | member's; administrator's | — | — |
| Members `3k91tn` | a ballot open; a key pending | `roster`, `member_facts`, `invite_member`, `invitations`, `withdraw_invitation`, `issue_reset_link`, `withdraw_reset_link`, `set_capabilities`, `deactivate_member`, `reactivate_member`, `propose_administrator`, `endorse_administrator`, `vote_administrator_removal`, `step_down`, `confirm_expertise`, `withdraw_confirmation`, `key_roster`, `set_key_status`, `create_website_key`, `withdraw_website_key`, `set_join_link`, `join_requests` | — |
| Your account `5eypw9` | no key; key pending | `own_facts`, `change_password`, `sign_out`, `sign_out_everywhere`, `declare_expertise`, `register_own_key`, `revoke_own_key`, `key_standing`, `set_pairing_published`, `recovery_codes_left` | The language, how soon explanations open, light or dark and sounds, kept for the member and not for the device |
| Recovery codes `btggfk` | shown this once | `issue_recovery_codes`, `recovery_codes_left` | — |
| Your ties `656s3h` | — | `declare_tie`, `ties_of`, `disclose_tie`, `withdraw_line` | — |
| Your notes `zrk13m` | — | *`writeNote`*, *`reviseNote`*, *`deleteNote`*, *`noteBecame`*, *`notes`* | — |
| Who your team is `testvy` | — | `team_description`, `set_team_description`, `show_account` | — |
| Your team `2qtvrv` | domain not verified | `identity_settings`, `set_display_name`, `set_logo`, `claim_domain`, `check_domain`, `team_default_bar`, `set_team_default_bar`, `declare_team_stake`, `team_zone`, `set_team_zone`, `record_hosting_holder`, `export_log`, `export_notices` | The team's languages; whether members are told what a court can reach. A copy is taken with `tool/team-copy`, not here |
| Places and offices `8a58kc` | a place not held | `team_profiles`, `choose_profiles`, `structure_at`, `seed_offices`, `create_entity`, `record_line` | Asking for a place Civicsmith doesn't hold; confirming an office a member named |
| Security `pe24m0` | ordinary, raised, high | `security_period`, `security_tools`, `tool_catalog`, `add_security_tool`, `test_security_tool`, `remove_security_tool`, `fetch_signatures`, `scanner_state` | — |
| Updates `x9nkj5` | a release ready; put off; skipped | `instance_report` | The release ready, its notes, putting it off, skipping it with a reason, and the releases installed |
| Translations `r7njab` | gaps; marked as wrong | `words` of `edge/words` | All of it: keeping, adopting, granting, undoing (after the beta, §6 item 82) |
| Declared bias `4710mj` | work made under an earlier lens | `read_lens`, `bias_sets`, `read_bias_set`, `check_bias_set`, `create_bias_set`, `revise_bias_set`, `adopt_bias_set`, `withdraw_bias_adoption`, `ask_for_policy_reading`, `open_statement_proposals`, `accept_statements`, `bias_debts`, `resolve_bias_debt`, `bias_set_history` | — |

### `ui/ai`

| Screen | States of its own | Reads and acts | What no op offers |
| --- | --- | --- | --- |
| AI providers `a77h97` | kept from AI, with who, when and why | `ai_catalog`, `owners_ai`, `ai_attention`, `ai_changes`, `ai_use`, `connect_ai_account`, `add_team_ai_account`, `order_ai_accounts`, `switch_ai_account`, `remove_ai_account`, `set_ai_account_limits`, `require_ai_check`, `write_ai_check`, `answer_ai_check`, `allow_ais`, `keep_from_ai`, `kept_from_ai`, `web_search_settings`, `set_team_web_search` | — |
| Connect an AI `7gsw18` | six steps; free tier's warning | `connect_ai_account`, `begin_ai_sign_in`, `finish_ai_sign_in`, `confirm_ai_key_entered`, `accept_ai_warning`; *`testConnection`*, *`openRunLogin`* | — |
| Your AI `62q7rj` | nothing serves you | `my_ai`, `prefer_ai`, `rank_ai_accounts`, `choose_assistant`, `ai_use`, `require_ai_check`, `switch_ai_suggestions`, `lend_ai_account`, `end_ai_account_loan`, `agree_to_ai_recipient` | — |
| AI for this project `s8y8kv` | read by members, changed by owners | `owners_ai`, `allow_ais`, `order_ai_accounts`, `set_ai_account_limits`, `require_ai_check`, `keep_from_ai` | — |
| Test an AI `jg6v82`, Results `npzxaq` | running, by part; sealed results before sending | `estimate_ai_test`, `save_own_ai`, `start_ai_test`, `ai_tests`, `ai_test_holds`, `stop_ai_test`, `send_ai_test_results`, `ai_results` | — |
| The assistant's panel `jyarfw`, When the AI can't go on `7h7gk4` | what it understood; running; each of twelve moments | *`startRun`*, *`readRun`*, *`runProgress`*, *`stopRun`*, *`judgeAnswer`*, *`finds`*, *`searchWeb`* | Speech put into words |

### `ui/wizards`

The library (`1zf3sf`), the guide in the dock, and the scripts. There are 23 in the old library, with 145 steps, and the canon gives 23 wizards with every step. **No op offers any of it:** a team's own scripts and their versions, how often members finish one, a walk left and come back to. It needs tables beside the record, so part of `ui/wizards` runs there, as `ui/feed` does. How a guide reaches the screen is in `ui/shell`'s contract (`GuideDesk`).

## 3. What no op offers, and whose it is

| What | Recommended |
| --- | --- |
| A member's own settings: language, explanations, light or dark, sounds, how a walk was left | `kernel/authority`: one read and one act, of the member's own. Until then the shell keeps them on the device |
| Whether members are told what a court can reach (`6skcb0`), and that one was told once; the team's languages | `kernel/instance`, beside the team's description |
| The release ready, its notes, put off or skipped | `dist/installer`'s, asked by `app/plane`; an item of `ui/feed` |
| Whether this is a test Civicsmith | `Release` of `app/plane` |
| Eight weeks of work; what changed since a member last looked; the home's readings | Each package answers its own count, under the caller's sight; the home adds nothing up that it wasn't given. *For Bob to have as he ruled it:* the home stays without a reading until its package gives one |
| A directory of people | `substrate/entities`: a page of entities by kind, newest or by name |
| Reading the team's own writing in another language | `slice/content`, or each package whose text it is |
| The places to turn to; a place not held; confirming a named office | `kernel/instance` over `found/jurisdictions`; `substrate/organisations` |
| Reading an invitation before it is used | `kernel/authority`, to somebody with no credential |
| Writing help (`7rprh4`) | `slice/assistant`, whose contract cites it: checked when `ui/ai` is built |
| Speech | nobody's yet |

## 4. What the screens met that is wrong or unclear

1. **Locking.** `cagrsg` has a member's own device lock after 30 minutes and sign out 12 hours after. No op locks. The shell ends the session, takes the page away and brings it back with the password: what the member sees is what was ruled. A page closed and opened again asks for the password alone, since the device keeps for whom it is locked; what was typed and not sent is lost.
2. **"Reasoned" acts that take no reason.** Of 265 acts declared `reasoned`, up to 131 have no argument for one, by a search of their contracts' text: `create_project`, `create_entity`, `add_participant`, `set_team_zone`. Their mark tells the member "You are asked why", and nobody asks. `bw2r6f` treats an unassigned act as reasoned, so these were probably never assigned. *Recommended:* each owner either takes a reason or declares what the act is, reversible or on a ground; one unit over all the packages.
3. **Capturing an address opens the full dialog,** since the act is felt outside (`1952m5`). It is among the commonest acts. Built so.
4. **The type scale** has 13 pixels as the smallest size (`xf3h5z`), and the design used 10 to 12 in six places. Raised to 13.

## 5. Risks

- **Size.** The old screens' tests are 65,000 lines, most of them on strings of HTML; almost none can be carried. Each screen's behavior is proved again, through what it asks and says.
- **Words.** The old screens' 7,885 sentences were never reviewed. Each package writes its own; a verifier should read them all.
- **One download.** The words alone are most of the interface's program. A stranger reading a case should not be sent them all: `edge/words` has the place to divide them.
- **Nobody has seen a screen.** Bob approved drawings. The first screens built should be shown to him before the rest are made like them.
