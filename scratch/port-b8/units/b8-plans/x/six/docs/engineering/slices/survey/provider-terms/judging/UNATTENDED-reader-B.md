# Reader B — accounts judged from last to first (Qn = quotation number)

Code: U40
Answer: allowed
Decisive words: "enable programmatic access to the Services" (Q6, contract); "either via HTTP requests (webhooks) or on a recurring schedule ... for personal accounts" (Q5)
Why: The contract offers an API for programs, and documentation offers scheduled runs to personal accounts.
Best argument for the other answer: not clear — "Service Accounts are built for machine workloads" (Q3) and those are for organizations; the contract bars any "automatic device, process or software that ... accesses the Services to ... extract" (Q7) and any use not "expressly permitted" (Q8). But Q7 is about harvesting information, and Q6 is an express permission.

Code: U31 (personal key)
Answer: not clear
Decisive words: "any processes that run or are activated while you are not logged into the Services" (Q5, contract) against "Best for Your own scripts and harnesses" (Q1) and "read every result when the batch ends ... Batches use the same personal API keys" (Q9)
Why: The contract's words can plainly cover unattended work, while documentation offers scripts and batches with this key. What "logged into" means for a key is not said, and Q9 doesn't say which plans it covers.
Best argument for the other answer: allowed — a batch is made for "when you don't need the answers right away", personal keys are named for it, and the contract item is about spam and processes that "otherwise interfere with the proper working of the Services". (For ruled out: the contract binds, documentation does not; but criterion 3 fails.)

Code: U31 (service account key)
Answer: allowed
Decisive words: "a non-human member of the workspace with its own API keys ... Use one for automation" (Q3); "the subscriber's personal API key or a service account key" (Q10)
Why: The provider makes this key specifically for automation and says the plan covers it. That particular offer is plainer than the general contract item, whose "logged into" does not fit a non-human member.
Best argument for the other answer: not clear — the contract, which binds "every hosted account", bars "any processes that run or are activated while you are not logged into the Services" (Q5), and documentation cannot waive it.

Code: U23
Answer: not clear
Decisive words: "any processes that run or are activated while you are not logged into the Services" (Q1, contract) against "Best for Your own scripts and harnesses" (Q5) and "Batches use the same personal API keys" (Q3)
Why: Same conflict as U31's personal key. Here the key made for automation is excluded: "Service accounts are not covered by [Plan] Teams" (Q13).
Best argument for the other answer: allowed — personal keys are offered for scripts and for batches read later, and the program is "designed for scripts, CI jobs" (Q10).

Code: U32
Answer: not clear
Decisive words: "Don't use [Plan] for non-interactive automation" (Q8, guideline) against "Scheduled tasks / widget tasks: 6 each, 10 each ..." (Q5, tiers of the membership that includes this subscription) and "Every weekday at 9 AM, summarize recent CI failures for me" (Q4)
Why: The guideline forbids non-interactive use, but the provider sells scheduled tasks in the same membership and documents recurring tasks in its program, so criterion 3 fails. The words weigh most against scripted batch execution and data annotation pipelines, and against runs through other companies' programs.
Best argument for the other answer: ruled out unambiguously — "interactive use only" is said twice about this very subscription; Q1-Q4, Q6 and Q10 describe the program whichever account is used, and Q5 may concern another product in the membership.

Code: U54
Answer: allowed
Decisive words: "Scheduled tasks are available on [paid personal plans] ... unattended, repeatable" (Q10); "For CI pipelines, scripts ... requires a [paid personal plans] ..." (Q3)
Why: The contract bars automated access except "where we otherwise explicitly permit it" (Q9), and these passages are explicit permission for this subscription.
Best argument for the other answer: not clear — the contract bars access "through a bot, script, or otherwise" (Q9), the plan is for "ordinary, individual usage" (Q2), and the mode recommended for scripts "doesn't use your [Plan] login" (Q6).

Code: U88
Answer: allowed
Decisive words: "Scheduled tasks | [Personal plan 1] · Available | [Personal plan 2] · Available" (Q4); "Schedule recurring tasks to run in the background" (Q3); "[Program] exec, and scriptable workflows ... Available" (Q5)
Why: The price table offers scheduled and scripted work on the personal plans by name. API keys are only "recommended" for pipelines.
Best argument for the other answer: not clear — the contract bars "Automatically or programmatically extract data or Output" (Q2), tokens for trusted automation are "Not available" on personal plans (Q6), and pipeline sign-in is for "enterprise and other trusted private automation" (Q1).

Code: U95
Answer: allowed
Decisive words: "Sign in to [Program] and select a valid [Plan] connection ... Idle-time runs are unattended" (Q4); "run instructions at specified times" (Q5)
Why: Unattended and scheduled runs are offered in the provider's program with this plan. The contract's limits are about use outside such tools and about high-risk operations.
Best argument for the other answer: not clear — the program's contract says "you should maintain appropriate oversight and intervene manually" (Q3) and must carry out "careful manual review and confirmation" of high-risk operations, including "connecting to public networks" (Q1), which is hard with nobody present.

Code: U60
Answer: not clear
Decisive words: "must not be used for automation scripts ... or any non-interactive batch call scenarios" (Q6, also Q5) against "For CI, containers, or scripts, configure [Plan] with environment variables" (Q3)
Why: The plan's rules forbid it, but a section on this same plan tells the user how to set it up for CI and scripts. Criterion 3 fails.
Best argument for the other answer: ruled out unambiguously — "for interactive use only" is repeated in Q5, Q6 and Q7 with a threat of suspension; Q3 is only a set-up instruction and grants nothing.

Code: U93
Answer: allowed
Decisive words: "Scheduled tasks let you run a prompt automatically at a future date or on a recurring schedule ... A scheduled task runs unattended ... depends on your plan" (Q2)
Why: The provider's web product, sold with these plans, offers exactly this. The coding program also offers a recurring prompt (Q8). The gap is the coding program's programmatic mode by sign-in, where the words point to a key; that part alone would be not clear.
Best argument for the other answer: not clear — for the coding program, "You need a [Provider] API key only for ... automation" (Q3), programmatic runs "still use [key variable]" (Q4), and a loop "runs only while the session is open" (Q8).

Code: U30
Answer: not clear
Decisive words: "using bots to access the Service" (Q3) and "outputting content through automated or programmatic means" (Q6), both contract, against "re-run a prompt automatically on an interval ... while you're away" (Q5) and "The job runs unattended" (Q8)
Why: Contract prohibitions for this account can cover automated runs. The offers are for all accounts and don't name this one; the sign-in page sends unattended containers to a key (Q4).
Best argument for the other answer: allowed — the program's documentation covers "all accounts" and offers scheduled, unattended work; the contract items target bots and data extraction; Q4 concerns only places where sign-in can't be completed.

Code: U80
Answer: not clear
Decisive words: "any processes that run or are activated while you are not logged into the [Provider] Solution, or that otherwise interfere with the proper working" (Q7, contract)
Why: The words can forbid it, but they have more than one ordinary meaning: what "logged into" means for a key is unsaid, and "otherwise interfere" may limit the item to disruptive processes. Q4 also treats "automations, agents" as ordinary uses under the policy, without offering them to this account.
Best argument for the other answer: ruled out unambiguously — the contract binds, says "any processes", covers all users, and no quotation offers scheduled or background work.

Code: U72
Answer: allowed
Decisive words: "[Plan] subscription benefits, such as additional cloud projects, scheduled tasks" (Q5); "Use it with a [Provider] account / [a plan of the provider] ... from an interactive terminal, CI pipelines" (Q2)
Why: Scheduled tasks are named as a benefit of this plan, and nothing forbids unattended work. "Designed for ... interactive developer use" (Q6) describes and recommends; it does not forbid.
Best argument for the other answer: not clear — the plan is "designed for individual, interactive developer use" (Q6), "production workloads" go to another key (Q11), Q5 concerns the provider's own program and not the key in other programs, and "a plan of the provider" may be a different plan.

Code: U38
Answer: allowed (for coding work inside the program; API calls for "obvious non-coding scenarios such as automated scripts and custom application backends" are prohibited)
Decisive words: "[Program] run is a headless mode intended for automation, such as CI pipelines and scripts" (Q1); "Schedule recurring prompts on a fixed cadence" (Q6); "no user interaction required" (Q5)
Why: The program's documentation, for all accounts, offers it. The plan's prohibition is aimed at API calls outside programming tools, and this account is used through such a tool.
Best argument for the other answer: not clear — the plan's own rules name "automated scripts" among prohibited uses (Q2), while the offers are general to the program and don't name the plan.

Code: U77 (personal key)
Answer: allowed
Decisive words: "enable programmatic access to the Services" (Q9, contract); "Personal access tokens ... are the recommended credential for personal ... access" (Q10)
Why: The contract offers access by programs, with this key recommended, and no words require presence.
Best argument for the other answer: not clear — "background inference" is assigned to organizations' service accounts (Q5), and the contract bars an "automatic device, process or software" that extracts information (Q6).

Code: U77 (provider's own program by sign-in)
Answer: allowed
Decisive words: "run in automated environments like CI/CD pipelines without requiring user interaction" (Q1); "on a recurring schedule ... for personal accounts" (Q2)
Why: Unattended and scheduled runs are offered, the latter to personal accounts by name.
Best argument for the other answer: not clear — Q1 does not say which sign-in it covers, and the contract bars use "except as expressly permitted" (Q7).

Code: U77 (another application by sign-in)
Answer: not clear
Decisive words: "an external app that acts for a user's [Provider] account ... headless apps, use the device code flow" (Q11) against "If your app runs org-wide background inference" (Q12)
Why: Apps may act for the user, but nothing says whether they may do so with nobody present. The only background work mentioned is for organizations.
Best argument for the other answer: allowed — the contract offers "programmatic access" (Q9), and Q11 supports headless apps that refresh their own tokens, which serves work without the user there.

Code: U22
Answer: allowed
Decisive words: "for production workloads, use a regular pay-as-you-go API Key" (Q2); "bring your own API key ... from an interactive terminal, CI pipelines" (Q4)
Why: The key is directed to production and pipeline use, and nothing limits it to a person being present.
Best argument for the other answer: not clear — production is not the same as unattended, Q4-Q6 are about one program and "24-hour background work" does not name this account, and the contract is silent.

Code: U35 (personal key)
Answer: not clear
Decisive words: "any processes that run or are activated while you are not logged into the Services" (Q8, contract) against "Best for Your own scripts and harnesses" (Q1) and "Batches use the same personal API keys" (Q7)
Why: Same conflict and same reading as U31 and U23.
Best argument for the other answer: allowed — batches are for when "you don't need the answers right away", personal keys are named for them, and the contract item is aimed at spam and interference.

Code: U35 (service account key)
Answer: allowed
Decisive words: "a non-human member of the workspace with its own API keys ... Use one for automation" (Q3); "Best for ... CI" (Q1)
Why: As in U31: this key is offered specifically for automation, and "logged into" does not fit it.
Best argument for the other answer: not clear — the contract item (Q8) covers every hosted account, and documentation cannot waive it.

Code: U74
Answer: not clear
Decisive words: "For automated workflows, use a Service Account rather than a regular user account" (Q3) and "enforce the use of Service Accounts for CI/CD purposes" (Q5) against "Personal Access Tokens (PATs) for non-interactive authentication for APIs, scripts" (Q8) and "Run [Program] non-interactively in scripts, pipelines, and CI jobs. ... Create a [Provider] Personal Access Token" (Q10)
Why: Some pages steer automation away from this account and others explain how to do it with this account's token. The unread licence agreement matters.
Best argument for the other answer: allowed — Q10 gives this account's token for unattended runs, Q12 covers automation after sign-in, and the 1 billion token limit (Q4) tolerates small automation and blocks only excess. (For ruled out: Q3-Q6 reserve automation for service accounts; but criterion 3 fails.)

## Recognition and slant
I did not try to identify providers. U54 and U88 resemble widely known coding subscriptions, and U54 may be from the maker of the model writing this; I judged both on the words alone.
Nothing in the packet clearly favoured one answer. The collector's notes that "no sentence about unattended use" was found (U22, U72, U30, U93) lean slightly towards allowing.
