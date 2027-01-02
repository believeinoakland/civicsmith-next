V1 defect packages/ui/ai/src/testing.ts:328 (from all(), 621): stopTest is drawn with no key. Two running/stopping tests whose AIs are gone are both drawn on /app/test-ai with identical acts outside any row; ui/shell acts.ts:229 throws "two acts of stop_ai_test stand alike": the page can't be drawn. TestRunning is per AI, so two may run. Neither says which AI. Breaks jg6v82, ActOptions.key.
V2 defect src/providers.ts:79-94: "The providers of all these accounts are answering" (tick) is said while an account that is on is refused by its provider, stopped, or awaits its key; only health is looked at. Probed for all three. Breaks a77h97.
V3 defect src/accounts.ts:314-329, 427-441, own.ts:372ff: ticks/starts under constant field names. Shell's field takes held/starts once at first draw, so when another owner changes uses or openedTo, the boxes still show the old state as the record's, and saving one box writes the other's change back; same for the fields of an own AI. allowedPart keys the name; these don't.
V4 defect src/connect.ts:285-292 + giving.ts:148: on connecting again by a sign-in, `told: recipientsOf(plan)` is recorded though the part that says who receives is closed. fystn8; connectAccount "by what the caller was just shown".
V5 defect src/giving.ts:60, words screen.connect-ai.way-built-in: for a team's own AI without a key, whose way is built_in, says "It is part of the account your team's Civicsmith runs in". False. ConnectWay built_in, saveOwnAi.
V6 defect src/own.ts:70-80, 411-433: with no list held, no form of asking is offered and saving is refused for it, while screen.ai.list-none-says says that an AI the team brings can be connected. k2bt7h, jg6v82.
V7 defect src/checks.ts:183,228: while the catalog is waiting or refused, a team's own check that is required is not shown, without a word (providers.ts:205, project.ts:181, yours.ts:558). Same: recipients() yours.ts:499 (an untold recipient), warningDue accounts.ts:178. 
V8 defect src/yours.ts:156-169: "The assistant is not connected" said while a joined project is still waiting or was refused; settings.ts does it right. 78xxc3.
V9 gap src/yours.ts:163: with a project chosen that no account serves, says "No account serves your work outside a project. Choose a project above".
V10 defect src/back.ts:274: "The key was sent. The test goes on by itself." with a tick from any /?test=x&given=true. Screen.takesBrought, KeyReturned, CLAUDE.md rule 11.
V11 gap src/connect.ts:301-321, accounts.ts:110: an account connected again by key while the old serves (held + keyDue): nothing on the lists, and the part is "done" and closed.
V12 defect src/yours.ts:444: an engine at no_credit or set_up_refused can't be chosen by a member. EngineStanding.
V13 gap src/accounts.ts:569-573: a project's owner can't take a lent account off its list. lendAccount.
V14 defect src/yours.ts:112-126 + attention.ts:277: lines in `paying` replace the whole account, so warning_changed on a project's account has no act while that project is shown.
V15 gap src/connect.ts:209: a member's place among accounts names one opened to them by its id.
V16 gap src/limits.ts:136: "Used so far" is, for each-member limits, the most of one member, unsaid; and $0 with unstated calls, unsaid in the table.
V17 gap src/checks.ts:88-95, 231-233: typed words lost when another's answer is recorded or a check is removed; and the words of the check written before come back.
V18 gap src/project.ts:128: team's keep-away unread reads as none.
V19 gap edge/words acts.ts:334: "The assistant can use it from now on" on the button that connects an account off.
V20 gap src/back.ts:227-250: a key begun by another administrator or owner is finished by whoever opens the address; contract.ts:60 says refused.
V21 gap src/providers.ts:107: of-no-account items of the reader's own or projects (left_list, account_removed, plan_ending...) stand on the team's page too.
V22 standard src/own.ts:103: toLocaleString("en").
V23 standard edge/words screens.ts: sentences written twice (add-says/connect-says, free-agree-says/free-stops, keep-/kept-project-says, place-help/in-order).
V24 gap src/giving.ts:329 (dashboard-provider): for a team's own AI names the host as provider to choose at the gateway, not the gateway's name.
A1 gap src/connect.ts:136, listed.ts:385: a plan whose provider's words leave a doubt is offered without them (wrnn3d); owed page: doubtfulWords can't be asked by a screen.
A2 defect app/plane PATHS form-action 'none': no key, token, code or test key can be sent from any handOver form; Connect an AI and a test with a key can't be finished as it stands.
A3 gap src/project.ts:80-105: to a member who is no administrator every team account is offered to add, opened or not, under "that your team has opened to projects"; the op then refuses.
