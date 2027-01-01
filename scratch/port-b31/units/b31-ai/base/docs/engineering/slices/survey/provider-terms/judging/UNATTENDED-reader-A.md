# Reader A: may work run with nobody present?

Judged from PACKET-UNATTENDED.md alone. (n) is the quotation's number.

## U74
Answer: not clear (sign-in and personal access token alike)
Decisive words: "store it in your CI secret store" (10) and "Personal Access Tokens (PATs) for non-interactive authentication for APIs, scripts and integrations" (8), against "For automated workflows, use a Service Account rather than a regular user account" (3) and "Any programmatic integration where a human is not directly interacting with [Provider]" (6).
Why: The provider documents the personal token for CI, and also directs such work to another kind of account. The limiting words are "use", "intended for" and a fair-use limit, not a prohibition, but they concern this very point.
Best argument for the other answer: allowed. Any user may make a token, and with it "the agent behaves the same as a signed-in user, with no browser interaction" in "scripts, pipelines, and CI jobs" (10). The limit of 1 billion tokens tolerates CI use below it and targets "large-scale automation" (4).

## U35
Answer: personal key: not clear. Service account key: not clear.
Decisive words: "any processes that run or are activated while you are not logged into the Services" (8, contract), against "Best for Your own scripts and harnesses" (1), "Use one for automation" (3), and "read every result when the batch ends" with "the same personal API keys and service account keys" (7).
Why: The contract clause, read literally, covers unattended processes on every hosted account. The documentation offers automation, most plainly for service accounts. The words point both ways, and the kind of document matters: the limit is contract, the offer documentation.
Best argument for the other answer: allowed, strongest for the service account. It is a "non-human member" made for "automation" and "CI" (1, 3), so the clause, which sits among spam and processes that "otherwise interfere with the proper working of the Services", cannot sensibly be aimed at it.

## U22
Answer: allowed
Decisive words: "bring your own API key [...] from an interactive terminal, CI pipelines" (4); "CI pipelines, shell automation [...] and batch evaluations" (5); "Pay-as-you-go is recommended for production use" (7).
Why: The provider offers CI and production use with this kind of key, and nothing quoted limits it by presence.
Best argument for the other answer: not clear. (4) and (5) describe one program, "production" does not say nobody is present, and "bring your own API key" may mean another company's key.

## U77
Answer: personal key: allowed. Provider's own program by sign-in: allowed. Another application the person signs in to: not clear.
Decisive words: "run in automated environments like CI/CD pipelines without requiring user interaction" (1); "on a recurring schedule [...] for personal accounts" (2); "programmatic access to the Services" (9). For the other application: "an external app that acts for a user's [Provider] account" (11).
Why: Autonomous and scheduled running is offered for the program and for personal accounts, and the contract provides programmatic API access. For another application, (11) covers token renewal and "headless apps", but does not say the user may be away; background inference is mentioned only for organizations (12).
Best argument for the other answer: first two ways, not clear: the contract bars any "automatic device, process or software that [...] otherwise accesses the Services to monitor, extract, copy or collect information" (6), and service accounts are the ones "built for machine workloads" (5). Third way, allowed: "Refresh before the access token expires" and "CLIs and headless apps" (11) presuppose long-running access without the person.

## U38
Answer: allowed
Decisive words: "a headless mode intended for automation, such as CI pipelines and scripts" (1); "Schedule recurring prompts on a fixed cadence" (6); "fire-and-forget execution with no user interaction required" (5).
Why: The provider offers this in its own program for all accounts. The plan's ban (2) is on "API calls" in "obvious non-coding scenarios", not on using the program with nobody present. Non-coding automated scripts are ruled out. The contract (4) limits only autonomous "high-risk actions without appropriate human oversight".
Best argument for the other answer: not clear. The plan's own rule names "automated scripts" as prohibited (2), while the program's pages speak for all accounts and never name the plan.

## U72
Answer: provider's own program: allowed. Other programs: not clear.
Decisive words: "Use it with a [Provider] account / [a plan of the provider] [...] from an interactive terminal, CI pipelines" (2); "24-hour background work" (4). For other programs: "designed for individual, interactive developer use" (6).
Why: (2) names a plan together with CI pipelines, and (6) says only what the plan is designed for and what is recommended. For other programs, (10) permits the programs but says nothing of presence, and (6) leans the other way without forbidding.
Best argument for the other answer: own program, not clear: "interactive developer use" (6) is the only sentence about this plan's manner of use, and production is sent to pay-as-you-go (8's rules may make this binding). Other programs, allowed: "Any AI tool that supports the protocol" (10), with no prohibition anywhere.

## U80
Answer: not clear
Decisive words: "any processes that run or are activated while you are not logged into the [Provider] Solution, or that otherwise interfere with the proper working of the [Provider] Solution" (7).
Why: This is a contractual ban that may well reach unattended work. But it has more than one ordinary meaning: "logged into" does not fit plainly with calls by key, and "run [...] on the [Provider] Solution" beside spam and "otherwise interfere" may mean harmful processes hosted there. (4) also contemplates "automations, agents".
Best argument for the other answer: ruled out unambiguously. "Any processes that run or are activated while you are not logged into" the service literally describes a scheduled job, it is a prohibition in the contract for all users, and no quotation offers unattended use for a trial key.

## U30
Answer: not clear
Decisive words: "Scheduled tasks let [Program] re-run a prompt automatically [...] while you're away" (5), against "using bots to access the Service" (3) and "outputting content through automated or programmatic means" (6), both contract for this account.
Why: The program's pages, for all accounts, offer unattended runs. The contract's list of prohibited acts can be read to catch them. (4) sends only environments "where you cannot complete the browser sign-in flow" to a key.
Best argument for the other answer: allowed. "for all accounts", the provider's own program runs "unattended" (2, 8) and "while you're away" (5); a provider's own feature is not a "bot", and the contract never mentions scheduled work.

## U93
Answer: provider's web product: allowed. Provider's coding program: not clear.
Decisive words: web: "A scheduled task runs unattended [...] The number of scheduled tasks you can create at the same time depends on your plan" (2). Coding program: "You need a [Provider] API key only for [...] automation" (3) and "CI runs, programmatic mode [...] still use [key variable]" (4), against "Use /loop to schedule a recurring prompt" (8).
Why: Unattended tasks are sold with the plans in the web product. In the coding program, automation is pointed to a key, though a loop may run in an open, idle signed-in session; nothing forbids it.
Best argument for the other answer: web, not clear: (6) bars extracting content by "any method [...] other than as permitted", though (2) is such permission. Coding program, allowed: sign-in works in "headless sessions" (1), programmatic mode is "built for scripting, CI jobs" (7), and /loop is offered without a key (8).

## U60
Answer: not clear
Decisive words: "must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios" (6; also 5), against "For CI, containers, or scripts, configure [Plan] with environment variables" (3).
Why: The plan's rules forbid it in plain terms, but the same provider gives instructions for this very plan in CI and scripts, so the third condition for "ruled out" fails.
Best argument for the other answer: ruled out unambiguously. "interactive use only" and "must not" (5, 6) are clear, carry "subscription suspension or API Key banning", and prevail over a set-up page which only explains configuration. "Scheduled tasks" (4) are for all accounts, not this plan.

## U23
Answer: not clear
Decisive words: "any processes that run or are activated while you are not logged into the Services" (1, contract), against "Best for Your own scripts and harnesses" (5) and "Batches use the same personal API keys" (3).
Why: Contract and documentation point both ways, as in U35. Automation is directed to service accounts (7), and these "are not covered by [Plan] Teams" (13).
Best argument for the other answer: ruled out unambiguously. The contract bars processes run while the user is not logged in, automation belongs to service accounts, and the team plan excludes them; the batch page "does not say which plans cover it". (For allowed: the program is "designed for scripts, CI jobs" (10) and personal keys are for "your own scripts".)

## U95
Answer: allowed
Decisive words: "select a valid [Plan] connection. The client supports individual and team [Plans]. [...] Idle-time runs are unattended" (4); "Scheduled tasks let [Program] Agent run instructions at specified times" (5); "Autonomously run complex workflows end to end" (6).
Why: Unattended runs are offered for this plan by name. The contract's ban (2) concerns use outside the supported tools. High-risk operations (file deletion or modification, external messages, unknown code and the like) need "careful manual review and confirmation" (1), so those cannot properly go through with nobody there to confirm.
Best argument for the other answer: not clear. The contract says "you should maintain appropriate oversight and intervene manually" "During [Program]'s operation" (3), and counts even "file [...] modification" and "connecting to public networks" as needing manual confirmation (1), which leaves little for unattended work.

## U32
Answer: not clear
Decisive words: "Don't use [Plan] for non-interactive automation" and "interactive use only" (7, 8), against "Scheduled tasks / widget tasks: 6 each, 10 each [...]" by membership tier (5), "recurring cron-triggered task" (1) and "well suited for shell scripts, Git hooks, and CI pipelines" (2).
Why: The rules for this subscription forbid non-interactive automation, while the provider includes scheduled tasks in the membership and offers unattended modes in its own program. The gap in unread agreements matters here.
Best argument for the other answer: ruled out unambiguously. The guideline is written for this plan and says "Don't", naming "scripted batch execution"; the program's pages only describe features and do not name the plan. (For allowed: scheduled tasks are counted out to members (5), and the guideline's examples are bulk pipelines.)

## U54
Answer: allowed
Decisive words: "Scheduled tasks are available on [paid personal plans] [...] unattended, repeatable" (10); "For CI pipelines, scripts [...] This token authenticates with your [Provider] subscription" (3); "or where we otherwise explicitly permit it" (9).
Why: The contract bars automated access except where explicitly permitted, and the documentation explicitly offers scheduled, unattended work and script use on this subscription. Automated access outside what the provider offers stays barred. The answer rests on treating documentation as explicit permission.
Best argument for the other answer: not clear. The contract forbids access "through automated or non-human means, whether through a bot, script, or otherwise" (9), the plan is for "ordinary, individual usage" (2), the recommended scripted mode "doesn't use your [Plan] login" (6), and documentation may not be the "we" who "explicitly permit". Also (10) describes tasks on hosted infrastructure, not plainly the coding program on one's own machine.

## U88
Answer: allowed
Decisive words: "Schedule recurring tasks to run in the background" (3); "Scheduled tasks | [Personal plan 1] · Available" (4); "[Program] exec, and scriptable workflows | [Personal plan 1] · Available" (5); "scheduled jobs" (8).
Why: Scheduled and scripted work is listed as available on personal plans. API keys are only "recommended" or "the right default" (1, 9). The contract clause (2) is about extracting data or output, not about presence.
Best argument for the other answer: not clear. The contract bars the user to "programmatically extract data or Output" (2), "access tokens for trusted automation" are "Not available" on personal plans (6), and account sign-in in pipelines is "for enterprise and other trusted private automation" (1).

## U31
Answer: personal key: not clear. Service account key: not clear.
Decisive words: "any processes that run or are activated while you are not logged into the Services" (5, contract), against "Best for Your own scripts and harnesses" (1), "Use one for automation" (3), and "the subscriber's personal API key or a service account key" on this plan (10).
Why: Same conflict and same reading as U35: a contract clause for every hosted account against documentation offering automation.
Best argument for the other answer: allowed, strongest for the service account: the plan expressly accepts its key (10), and that key exists for "automation" and "CI" (1, 3, 12), so the contract clause must be aimed at spam and interference.

## U40
Answer: allowed
Decisive words: "either via HTTP requests (webhooks) or on a recurring schedule [...] for personal accounts" (5); "run in automated environments like CI/CD pipelines without requiring user interaction" (1); "to enable programmatic access to the Services" (6).
Why: Scheduled and unattended running is offered, including for personal accounts, and the contract itself provides programmatic access. (7) concerns scraping and collecting information.
Best argument for the other answer: not clear. Service accounts, for organizations only, are "built for machine workloads" and "background inference" (3), and the contract bars an "automatic device, process or software" that accesses the Services to "extract, copy or collect information" (7).

## Closing notes
Providers I think I recognized (not sought out; judged on the words all the same): U54 looks like Anthropic, which made me, so that answer deserves an independent check. U88 looks like OpenAI, U93 like Mistral, U80 like Cohere, U30 and U60 like Alibaba's Qwen, U32 like Moonshot, U77 and U40 like Kilo. These are guesses.

Things that seemed to favour an answer: the bar for "ruled out unambiguously" is high (three conditions, defeated by any offer from the same provider), while "allowed" needs only an offer; "not clear" takes every conflict. The quotations often pair general program pages with plan-specific rules, and the packet does not say which prevails.
