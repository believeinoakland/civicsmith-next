# Contract of `slice/ai-accounts`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311, 313; survey F §2.1, §3, §5). Contract only, type-checked; no test was run. "Old" is the read-only repository; "the lane" is its `lane/ai-design` branch, whose drafts are not rulings except where Bob's words are quoted there.

**Changed the same day by harvest map §6 items 332 to 335 and 344** (`../port/ai-routes-port.md`, which holds over this page): how an account connects and what it presents (choices 2 and 21, and everything here about a sign-in's token), whether work goes on past a limit (choices 5 and 6), a member's own ranking, and the key typed for a test (choice 15).

## Choices, with tradeoffs

1. **One account shape** for the team, a project and a member, over any plan. The old code had four, all Anthropic's.
2. **The kind of plan and the way of connecting are apart.** Any plan may be connected by a key, a key entered at the gateway, a sign-in, a reference, or nothing (built-in). So a subscription *key* is an ordinary case (Bob, item 313), and none comes before another.
3. **The owner named at connecting is the member's statement of whose account it is** (`kx71ey`). A subscription the member says is the team's is accepted for the team, whatever the provider's terms say. The lane refused a personal plan above member level; `n9zdvd` and item 313 are later. *Cost:* Civicsmith cannot notice a personal subscription registered as the team's.
4. **A member's own account serves that member alone, API key included** (`NotOpenable`). The lane, on Bob's words of 27 October, let a member lend an API account to a project. His words of 22 December (item 313) are later and say "for that member alone". **Changed by item 355:** a member may lend an API account of their own to a project they have joined, with their own limit (`lendAccount`, `../port/ai-join-port.md`); a personal subscription still serves its holder alone.
5. **Two lists, two names.** The order of owners is fixed (`fhxaxx`). An owner's own `AccountOrder` says with `carriesOn` whether work goes on along it at a limit; off until they say so. Accounts must stand in some order to be shown, so the order alone cannot be the declaration `avjdqm` asks for.
6. **Only the first account on the paying owner's list is used.** At a limit, or serving no AI offered for the work, it is passed only where the owner declared with `carriesOn` that work goes on; the next is judged just as the first was. An account that is off, stopped, not connected, or has the use switched off refuses wherever it stands, and moves nowhere. An owner with an account that was ever turned on pays, though it is off now: `fhxaxx` says "if it has one", not "if one is on". One connected and never turned on does not count, or connecting an account would stop everyone's work until it was turned on. *Cost:* a project that wants its members to pay again removes its accounts; switching them off stops its AI work.
7. **The choice is made whole again at every step**, so a move along the list cannot carry over a check, a notice or a limit judged for another account. The act's id says who paid so far, and any other owner's paying, whatever the cause, is asked first. *Cost:* one call into the head per step.
8. **Room is held against the limits before a step**, in tokens, calls and money. Steps running together cannot each take the last of a limit; an account passes one by at most what the last call of each step under way overran. A call that states no cost keeps its room counted against a limit in money until a cost is reported, so such a limit still binds. *Cost:* a row per step, kept after it ends so a late call finds its account; and on a plan with neither prices nor past use, steps under a limit in money go one at a time.
9. **Limits belong to an account, never to an owner** (`59mdhw`). The old "exclusive" limit is dropped: a use's limit narrows and the overall one always counts.
10. **Suggestions are one switch per member**, read by every package that suggests, and separate from whether an account pays for them.
11. **Keep-away is whole** (`1tn9ty`, "altogether"). The old limits by kind of use are dropped.
12. **Money is decimal text with a currency**, never added across currencies. A cost nobody states is counted as such, never as zero, in an estimate as in a total.
13. **A list that no longer names an AI or plan it named before is refused.** Civicsmith must mark it lapsed or retired, so nothing vanishes unexplained. What a later list adds is passed over by an older release, and a plan or AI it cannot read is named as unread, so retirements still arrive.
14. **An administrator is told of another owner's stopped account without being told whether it is a member's or a project's**, so a hidden project is not given away. Use lines never name a project.
15. **The test of a team's own AI asks for the key again.** The gateway never gives a key back, and `b0zwn2` lets the application keep none.
16. **The list's format lives here**, and `dist/ai-list` reads its own list with `readAiList`. A foundation of its own is possible; it is not needed while only an edge reads it.
17. **`AiPart` is declared here for now.** `found/ai-gate` and `fleet/agent` are foundations and cannot import it, so when `found/ai-gate`'s contract is written the parts and `PartResult` move there and this file imports them.

18. **A member is told of a recipient once, not once for each account.** `fystn8` says "under that account" but makes the undisclosed provider or host the reason to wait, and that is what is asked for. Connecting counts only for the recipients shown then. For a run of the team, or exploring for a project or the team, one of the paying account's owners must have been told.
19. **Days are placed when they are asked for**, from each call's instant and the team's governing zone (`found/jurisdictions`), so counting a call needs no zone and a corrected zone corrects the days.
20. **The shipped list is not judged at the start.** Verifying a signature takes a promise, and a bad list must not take keep-away and everything else down with it.
21. **Each connecting has a key place of its own**, so a key entered again at the gateway can be told from the old one, and the old one goes only once the new one is there.

22. **The founder's choice is one of the four ways `er5np5` names** (`chooseAssistant`), in an administrator's session, as the time zone's is: at setup the founder is the only administrator, and a team whose founder left is not stuck. The built-in AI's account is the team's, so it is given only where the team's account is to serve members. A founder who chose members' own accounts alone left the team's out, and a member who connects none then works without the assistant, "a real choice" (`wk5zpd`). `6j100t`'s default is for a team that has not chosen otherwise. *Cost:* in a team of members' own accounts nobody has an AI until they connect one; an administrator may connect the built-in AI. A founder who changes their mind connects or removes an account.

The contract is about 2,065 lines, over the range the survey expected. The count is of acts the screens name; splitting accounts from the catalog would put the choice of an account across two packages.

## What a member would meet that the canon does not state

**Refusals**
- A limit in money cannot be set on a plan that reports no money (a flat subscription), or in a currency other than its prices'. A limit in tokens or calls can. If a later list takes a plan's prices away, a money limit that stops then refuses the account's work until its owner sets the limits again; they are told.
- While steps under way hold all a limit leaves, another step waits rather than moving to another account.
- A project whose account is switched off has no AI work done in it by other accounts, until the account is on again or removed.
- A change of who pays, even in the middle of an act, waits for the member to agree.
- A member's own account, by API key too, cannot be opened to a project or to anyone else.
- An AI the team does not allow cannot be chosen as the one that serves a member's work.
- Removing a team's own AI removes every account on its plan, members' and projects' too. Their owners are told.
- Where exploring is asked every day on the team's account, a question in a hidden project is never put, since administrators may not see it. One yes pays for one exploring of that one question.
- A member told that an opened account left their list is told neither which account, nor why, nor when.
- An account cannot be turned on before it has something to present, or after its provider refused it.
- A hidden project's account cannot be opened to others, and leaves their lists if the project is hidden later. When the project is made discoverable again, it is opened and added anew.
- A plan Civicsmith marked lapsed or retired takes no new accounts.
- A sign-in lapses if it is not finished in the time the provider gives.
- A key cannot be connected while the copy has no leave to use the gateway's key store. The other ways still work.
- A team's own AI must have a public `https` address, and speak in a way this release knows. One test of it runs at a time.

**Defaults and limits**
- A team whose founder chose at setup that the team's account serves members, alone or beside their own, is given an account on Cloudflare's built-in AI, already on, so a team that connects nothing has an AI (`6j100t`). A founder who chose members' own accounts alone, or no assistant, is given none (`er5np5`, `wk5zpd`), and none is given before the choice is made. The choice is made once. Neither refuses nothing later: an administrator may connect the built-in AI, and members their own accounts; keeping material from AI is a setting of its own. It stands behind any outside account until an administrator orders the list, may be switched off, limited or removed, and uses the team's own hosting account, past its free daily amount at a cost. No limit is set on it until an administrator sets one.
- A day is UTC's while neither the team nor its profiles state a zone.
- A team's own AI may be tested while the team keeps its material away from AI: the test sends none of it.
- When one account's provider says it no longer serves a model, no account on the same plan offers it until a newer list comes.
- A new account is off, pays for every part but exploring, pays for no standing question, explores nothing, and is open to nobody.
- All seven privacy checks are required until an administrator says otherwise (Bob, 21 October: "All 6 should default to being required"; the seventh, origin, "follow the same rules"). A check nobody has answered counts as not met.
- Every listed AI is allowed until an administrator chooses. Once they have, an AI listed later is not allowed until added.
- A project's reason for keeping away from AI is required, as the team's is. Reasons hold 2,000 characters; an account's name, 80.
- Use is shown for at most 400 days at a time, and changes 200 to a page.
- After a provider falls, it is tried again in a minute; a provider's limit with no stated end is taken to last an hour.
- A joined member who adds a team account to a project with none makes the team pay there before members' own accounts. This follows from `4fw3dv` and `fhxaxx` together.

## Provider facts, read 22 December 2026

*Later the same day the pages marked "search only" were read where the network allowed. `provider-facts.md` has their words, and holds over this table and over "`KeyPlace` is one gateway to a connecting" below: a key place is a named key in one gateway. Only the Gemini CLI's terms could not be read.*

The first four rows were read on the provider's own page. The rest are search results' summaries of the providers' pages, because this session's network does not reach those hosts: **read each page before it goes into the list.**

| Fact | Source | Standing |
|---|---|---|
| Anthropic: "does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users", and "developers may not collect, store, or intermediate Claude.ai credentials or session tokens" | code.claude.com/docs/en/legal-and-compliance | read |
| The same page does not stop a person signing in to the unmodified Claude Code program with their own subscription, "including where a platform hosts Claude Code" | same | read |
| Anthropic's API: no free tier; prices differ for short and long cache writes, for prompts over a length on one model, and per web search | platform.claude.com/docs/en/about-claude/pricing | read |
| Anthropic: Max, Ultra and Team plans include monthly API credits, claimed for use with the API | same | read |
| Cloudflare's gateway stores keys in its Secrets Store. A key sent with the request pays first, then the stored key, then Cloudflare credits | developers.cloudflare.com/ai-gateway (keys; unified billing) | search only |
| Through a Worker's binding only the key under the default name is used; another name is passed over and credits pay. A gateway setting (`byok_only`) refuses instead of using credits | same | search only |
| The gateway can leave out a request's content and keep its counts. Requests paid by credits always log their billing | …/observability/logging | search only |
| Built-in AI: 10,000 neurons a day free, then $0.011 per 1,000 on the paid plan; customer content is not used for training | developers.cloudflare.com/workers-ai (pricing, data usage) | search only |
| OpenAI: Codex signs in with a ChatGPT plan or a key; its app server offers a sign-in by code | developers.openai.com/codex/auth | search only |
| Google: unpaid Gemini API use may be read by people and used to improve products; paid use is not. Using Gemini CLI's sign-in from other software breaks its terms | ai.google.dev/gemini-api/terms; github.com/google-gemini/gemini-cli | search only |
| GitHub's Copilot SDK takes each user's own GitHub sign-in and bills their plan | docs.github.com/en/copilot/how-tos/copilot-sdk | search only |
| OpenRouter's sign-in gives the member a key of their own; hosts can be pinned and those that keep data excluded | openrouter.ai/docs/guides/overview/auth/oauth | search only |

**Not confirmed.** Whether OpenAI lets a hosted or paid application use a member's ChatGPT plan: second-hand reports say open-source applications may ask for it and hosted ones go through a form. What the gateway's log says of who was charged, and how soon. How long the gateway keeps logs. What storing a key by API needs of the copy's credential. Whether the gateway's store can hold a key for a provider it does not know, as a team's own AI or a subscription key may need. Which providers sell a subscription by key, and those plans' terms. xAI, Mistral and the other likely providers, not looked at.

**What this means for the contract.** Nothing in it changes. A sign-in that ends in a key is stored as a key, prices carry a threshold, and a call charged to credits is reported and stops the account even if `byok_only` should prevent it. `KeyPlace` is one gateway to a connecting of an account, because of the default-name rule. Because the log's timing is not known, a call may be reported again once the log says who was charged, and the account stops then.

## What other packages must offer or change

- **`kernel/credentials`: replace a sealed secret where it may be opened.** `keepSecret` keeps a member's own only in that member's session. A provider's sign-in token is traded for a new one during a run, under the assistant's or the scheduler's class, and the old one may stop working; today the new one would be refused `secret_not_callers` and the connection lost. It needs an exchange that keeps the secret's member and purpose. **Without it no member's subscription by sign-in lasts.**
- **`found/signatures`:** a namespace for the list of AIs and the keys that may sign it (question 1).
- **`kernel/authority`:** `positionReader` (already in `BELOW.md`) fills `JoinedReader`, for work that goes on with no session. **New:** a reader of whether a project is hidden and when it was last set hidden, whoever is calling, fills `HiddenReader`. Its history holds both; no contract item gives them without a member's session. Without it a hidden project's account could stay on others' lists.
- **`substrate/analysis`:** its own table and op for suggestions (`switchSuggestions`) give way to a slot filled with `suggestionsReader` (survey B13).
- **`slice/assistant`:** holds `accountsForWork`; owns the op that tests a connection, through its seam (`chooseToTest`); names the member a run is for; keeps the wait for a payer, a notice or a provider; calls `end` on every path.
- **`fleet/agent`:** fills `SignIns`; states its adapters and versions; reports each call as `CallMade`, and again when the gateway's record tells who was charged or what it cost, if it did not at first; holds a step to its room in tokens, calls and money; logs no credential.
- **`fleet/ai-tester`:** fills `AiTester`. **`dist/ai-list`:** publishes `AiList`, receives test results and counts.
- **The composition root:** gives the public keys the list is accepted by (question 1); fills `KeyStore` with one gateway per key place, `byok_only` on and content left out of its logs; binds the two secret purposes; registers `keepAwayReader`.
- **`kernel/notice`**, when it exists, takes the items of `aiAttention`.

## Canon entries that need a fold

- `4fw3dv`, `avjdqm`, `g9d4dd`: a member's own account, by key too, joins no other owner's list (choice 4). `g9d4dd` says only "subscription".
- `7gsw18`: "Accept the terms that bind our use" and "which terms bind civic use" are older than `n9zdvd`, under which terms are optional reading and nothing is accepted. The warning of `jvp2r2` is the only acceptance left.
- `x28xse`: name the seven checks and their default; today only the screen's count of seven is in the canon.
- `bg3m67`: a new account's exploring is No.
- `b0zwn2`: a third way, by reference, is an act of `7gsw18` but not of the rule.

## Questions

*Settled on 22 December 2026 (harvest map §6 item 315; `FOR-BOB-level0-sorted.md`): 1 and 2 as recommended (`t1np75`: the list key), and 5: Civicsmith re-tests the listed AIs at its own cost. `7gsw18`, `x28xse`, `bg3m67` and `b0zwn2` are folded. Questions 3 and 4, lending an API account (choice 4) and the built-in AI's first limit are Bob's: the contract stays as it is until he answers, and `4fw3dv`, `avjdqm` and `g9d4dd` wait with them.*

**Technical (the coordinator's)**
1. **What key signs the list of AIs?** `t1np75` names three kinds of key, none for this. *Recommend* a fourth, the list key, held by the list's service: a retirement must go out without Bob unlocking the release key, and a stolen list key must not be able to sign a release. It needs a fold of `t1np75`.
2. **May the list's service know which copy fetches?** *Recommend* no: `ListSource` sends nothing of the team, so counts and results arrive with no copy named.

**For Bob (each changes what a member can do or what a team pays)**
3. **How should a member connect a Claude subscription?** Your ruling is that a provider's terms restrict nothing, and the contract keeps to it: no plan is refused for its terms. But Anthropic's page speaks to whoever *builds* the application, not only to the member: it says developers may not store Claude sign-ins, and that it may enforce this without notice. Members' connections could stop working, or their Claude accounts be restricted. *Option A:* Civicsmith keeps the sign-in sealed, as for any provider; simplest, with that risk. *Option B:* the member signs in to Anthropic's own unmodified program, which Civicsmith runs for them and reaches; the page allows a platform to host it, but it needs a container for each such member and Anthropic's commercial agreement. The same page says who B can serve: "Customers may not pay for, resell, or intermediate Claude usage on their end users' behalf", and each end user signs in with their own key or subscription, billed to them. So B serves a member's own subscription alone, never a subscription connected for a project or the team, which your ruling also asks for; those would be by option A, or by an API key. *Recommend B for a member's own subscription with this provider, and the member told before connecting under either.* Google's terms appear to raise the same point. The contract serves both: B is one more `ConnectWay`.
4. **When a project's account reaches its limit, may a member go on with their own account?** By the canon the work refuses unless the project's owners declared a list, and that list cannot hold a member's own account. So a member with a subscription of their own is stopped. *Recommend* yes, as the member's own act each time, never by itself: it costs the project nothing. The contract refuses until you say.
5. **Who runs and pays for regular re-tests?** `7fj7wj` has a monthly cap you set, which suggests Civicsmith pays, and an administrator's switch, which suggests the team's copy runs them. *Recommend* that Civicsmith re-tests listed AIs at its own cost, and a team's copy only the team's own AIs, under the switch. The contract has the switch and starts no re-test by itself.

**Provisional where Bob has not ruled:** an outside AI program logging in to a team's record (`2rav70`). Nothing here serves one; the assistant's seam is the only caller.
