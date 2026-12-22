# Contract of `slice/ai-accounts`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311, 313; survey F §2.1, §3, §5). Contract only, type-checked; no test was run. "Old" is the read-only repository; "the lane" is its `lane/ai-design` branch, whose drafts are not rulings except where Bob's words are quoted there.

## Choices, with tradeoffs

1. **One account shape** for the team, a project and a member, over any plan. The old code had four, all Anthropic's.
2. **The kind of plan and the way of connecting are apart.** Any plan may be connected by a key, a key entered at the gateway, a sign-in, a reference, or nothing (built-in). So a subscription *key* is an ordinary case (Bob, item 313), and none comes before another.
3. **The owner named at connecting is the member's statement of whose account it is** (`kx71ey`). A subscription the member says is the team's is accepted for the team, whatever the provider's terms say. The lane refused a personal plan above member level; `n9zdvd` and item 313 are later. *Cost:* Civicsmith cannot notice a personal subscription registered as the team's.
4. **A member's own account serves that member alone, API key included** (`NotOpenable`). The lane, on Bob's words of 27 October, let a member lend an API account to a project. His words of 22 December (item 313) are later and say "for that member alone".
5. **Two lists, two names.** The order of owners is fixed (`fhxaxx`). An owner's own `AccountOrder` says with `carriesOn` whether work goes on along it at a limit; off until they say so. Accounts must stand in some order to be shown, so the order alone cannot be the declaration `avjdqm` asks for.
6. **Within the paying owner's list, the first account that serves an AI offered for the work is used.** One whose AIs all fail a check or the part's test is passed over; the payer does not change. Everything else (switched off, stopped, not connected) refuses and moves nowhere.
7. **The choice is made whole again at every step**, so a move along the list cannot carry over a check, a notice or a limit judged for another account. *Cost:* one call into the head per step.
8. **Room is held against the limits before a step.** Steps running together cannot each take the last of a limit; an account passes one by at most what one call overruns. *Cost:* a row per step.
9. **Limits belong to an account, never to an owner** (`59mdhw`). The old "exclusive" limit is dropped: a use's limit narrows and the overall one always counts.
10. **Suggestions are one switch per member**, read by every package that suggests, and separate from whether an account pays for them.
11. **Keep-away is whole** (`1tn9ty`, "altogether"). The old limits by kind of use are dropped.
12. **Money is decimal text with a currency**, never added across currencies. A cost nobody states is counted as such, never as zero.
13. **A list that no longer names an AI or plan it named before is refused.** Civicsmith must mark it lapsed or retired, so nothing vanishes unexplained.
14. **An administrator is told of another owner's stopped account without being told whether it is a member's or a project's**, so a hidden project is not given away. Use lines never name a project.
15. **The test of a team's own AI asks for the key again.** The gateway never gives a key back, and `b0zwn2` lets the application keep none.
16. **The list's format lives here**, and `dist/ai-list` reads its own list with `readAiList`. A foundation of its own is possible; it is not needed while only an edge reads it.
17. **`AiPart` is declared here for now.** `found/ai-gate` and `fleet/agent` are foundations and cannot import it, so when `found/ai-gate`'s contract is written the parts and `PartResult` move there and this file imports them.

The contract is about 1,770 lines, over the range the survey expected. The count is of acts the screens name; splitting accounts from the catalog would put the choice of an account across two packages.

## What a member would meet that the canon does not state

**Refusals**
- A limit in money cannot be set on a plan that reports no money (a flat subscription). A limit in tokens or calls can.
- An account cannot be turned on before it has something to present, or after its provider refused it.
- A hidden project's account cannot be opened to others, and leaves their lists if the project is hidden later.
- A plan Civicsmith marked lapsed or retired takes no new accounts.
- A sign-in lapses if it is not finished in the time the provider gives.
- A key cannot be connected while the copy has no leave to use the gateway's key store. The other ways still work.
- A team's own AI must have a public `https` address, and speak in a way this release knows. One test of it runs at a time.

**Defaults and limits**
- A new account is off, pays for every part but exploring, pays for no standing question, explores nothing, and is open to nobody.
- All seven privacy checks are required until an administrator says otherwise (Bob, 21 October: "All 6 should default to being required"; the seventh, origin, "follow the same rules"). A check nobody has answered counts as not met.
- Every listed AI is allowed until an administrator chooses. Once they have, an AI listed later is not allowed until added.
- A project's reason for keeping away from AI is required, as the team's is. Reasons hold 2,000 characters; an account's name, 80.
- Use is shown for at most 400 days at a time, and changes 200 to a page.
- After a provider falls, it is tried again in a minute; a provider's limit with no stated end is taken to last an hour.
- A joined member who adds a team account to a project with none makes the team pay there before members' own accounts. This follows from `4fw3dv` and `fhxaxx` together.

## Provider facts, read 22 December 2026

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

**What this means for the contract.** Nothing in it changes. A sign-in that ends in a key is stored as a key, prices carry a threshold, and a call charged to credits is reported and stops the account even if `byok_only` should prevent it. `KeyPlace` is one gateway to an account, because of the default-name rule.

## What other packages must offer or change

- **`kernel/credentials`: replace a sealed secret where it may be opened.** `keepSecret` keeps a member's own only in that member's session. A provider's sign-in token is traded for a new one during a run, under the assistant's or the scheduler's class, and the old one may stop working; today the new one would be refused `secret_not_callers` and the connection lost. It needs an exchange that keeps the secret's member and purpose. **Without it no member's subscription by sign-in lasts.**
- **`found/signatures`:** a namespace for the list of AIs and the keys that may sign it (question 1).
- **`kernel/authority`:** `positionReader` (already in `BELOW.md`) fills `JoinedReader`, for work that goes on with no session.
- **`substrate/analysis`:** its own table and op for suggestions (`switchSuggestions`) give way to a slot filled with `suggestionsReader` (survey B13).
- **`slice/assistant`:** holds `accountsForWork`; owns the op that tests a connection, through its seam (`chooseToTest`); names the member a run is for; keeps the wait for a payer, a notice or a provider; calls `end` on every path.
- **`fleet/agent`:** fills `SignIns`; states its adapters and versions; reports each call as `CallMade`, reading the gateway's record for who was charged; logs no credential.
- **`fleet/ai-tester`:** fills `AiTester`. **`dist/ai-list`:** publishes `AiList`, receives test results and counts.
- **The composition root:** fills `KeyStore` with one gateway per account, `byok_only` on and content left out of its logs; binds the two secret purposes; registers `keepAwayReader`.
- **`kernel/notice`**, when it exists, takes the items of `aiAttention`.

## Canon entries that need a fold

- `4fw3dv`, `avjdqm`, `g9d4dd`: a member's own account, by key too, joins no other owner's list (choice 4). `g9d4dd` says only "subscription".
- `7gsw18`: "Accept the terms that bind our use" and "which terms bind civic use" are older than `n9zdvd`, under which terms are optional reading and nothing is accepted. The warning of `jvp2r2` is the only acceptance left.
- `x28xse`: name the seven checks and their default; today only the screen's count of seven is in the canon.
- `bg3m67`: a new account's exploring is No.
- `b0zwn2`: a third way, by reference, is an act of `7gsw18` but not of the rule.

## Questions

**Technical (the coordinator's)**
1. **What key signs the list of AIs?** `t1np75` names three kinds of key, none for this. *Recommend* a fourth, the list key, held by the list's service: a retirement must go out without Bob unlocking the release key, and a stolen list key must not be able to sign a release. It needs a fold of `t1np75`.
2. **May the list's service know which copy fetches?** *Recommend* no: `ListSource` sends nothing of the team, so counts and results arrive with no copy named.

**For Bob (each changes what a member can do or what a team pays)**
3. **How should a member connect a Claude subscription?** Your ruling is that a provider's terms restrict nothing, and the contract keeps to it: no plan is refused for its terms. But Anthropic's page speaks to whoever *builds* the application, not only to the member: it says developers may not store Claude sign-ins, and that it may enforce this without notice. Members' connections could stop working, or their Claude accounts be restricted. *Option A:* Civicsmith keeps the sign-in sealed, as for any provider; simplest, with that risk. *Option B:* the member signs in to Anthropic's own unmodified program, which Civicsmith runs for them and reaches; the page allows a platform to host it, but it needs a container for each such member and Anthropic's commercial agreement. *Recommend B for this provider, and the member told before connecting under either.* Google's terms appear to raise the same point. The contract serves both: B is one more `ConnectWay`.
4. **When a project's account reaches its limit, may a member go on with their own account?** By the canon the work refuses unless the project's owners declared a list, and that list cannot hold a member's own account. So a member with a subscription of their own is stopped. *Recommend* yes, as the member's own act each time, never by itself: it costs the project nothing. The contract refuses until you say.
5. **Who runs and pays for regular re-tests?** `7fj7wj` has a monthly cap you set, which suggests Civicsmith pays, and an administrator's switch, which suggests the team's copy runs them. *Recommend* that Civicsmith re-tests listed AIs at its own cost, and a team's copy only the team's own AIs, under the switch. The contract has the switch and starts no re-test by itself.

**Provisional where Bob has not ruled:** an outside AI program logging in to a team's record (`2rav70`). Nothing here serves one; the assistant's seam is the only caller.
