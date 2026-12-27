# Does our design fit OpenAI? Gaps in the contracts, facts and canon

22 December 2026. Read-only. Repository files are `origin/main` at e59817d6 unless said otherwise.

**How to read the labels.** [R] read in the repository or canon. [P] read today on a provider's own page. [I] my inference.
**Short names.** `contract.ts` = `packages/slice/ai-accounts/contract.ts`; `facts` = `docs/engineering/slices/contracts/provider-facts.md`; `notes` = `docs/engineering/slices/contracts/ai-accounts.md`; `credentials` = `packages/kernel/credentials/contract.ts`; `survey F` = `docs/engineering/slices/survey/f-assistant.md`.

**Not read.** `openai.com`, `help.openai.com` and `platform.openai.com` are refused by this session's network. So OpenAI's services agreement, consumer terms, privacy policy and sub-processor list were not read. No call was made to any provider.

**Harvest map.** Items 311, 313, 315, 319, 330, 331 and 332 are on main. 333, 334 and 335 are not: they are commits 5c73e8e9, 66d8d58f and 7fc2dc72 on `claude/zen-noether-36b922`, and were read there, with that branch's survey `h-provider-programs.md`. The canon already cites item 333 (`wrnn3d`).

## Ranked gaps

### A. Blocks OpenAI

**A1. Nothing that makes a call exists yet.** [R] Main has no folder for `slice/assistant`, `fleet/agent`, `found/ai-gate`, `fleet/ai-tester` or `dist/ai-list`. `slice/ai-accounts` is a contract with no code (its `CLAUDE.md`). Section 4 lists each.

**A2. With the default settings OpenAI would probably be offered for no work.** All seven privacy checks are required until an administrator unticks one (canon `x28xse`; `notes`:59), and one nobody has answered counts as not met (`contract.ts`:106-109, 1251; `notes`:59). [R] No answer is recorded for OpenAI: `facts`:79-94 has no line on training, human reading, retention, place or passing on. From OpenAI's API pages, one of the six checks about the provider is clearly met (training), one is stated (retention), one is common knowledge (origin), and three can't be answered yet: human reading, place and law, passing on. Section 2 has each. [I] The verdict on human reading needs a ruling on what "by default" means.

**A3. The contract puts a sign-in token in Civicsmith's main program, which three canon entries now forbid** (`mwzw51`, `wrnn3d`, `1yvbjm`). [R]
- `SignInGiven` and `SignIns` return and accept the token: `contract.ts`:354-358, 371-382.
- It is sealed and opened by the package: `contract.ts`:494-501, 856-859, 1862-1869, 1998-2025.
- `kernel/credentials` offers sealing and exchange for exactly this: `credentials`:839-841, 940-949, 979-988, 993-1019.
- There is no way to connect by "the provider's own program" or "the keyholder" in `ConnectWay` (`contract.ts`:131), `ConnectionGiven` (736-740) or `CallCredential` (1866-1869).
This stops a ChatGPT plan. It doesn't stop an API key.

**A4. A ChatGPT plan has no permitted route today.**
- Codex, OpenAI's own program: "App-server authentication has never been permitted for commercial or hosted services" [P, learn.chatgpt.com/docs/app-server; `facts`:85]. Canon question `qbhbw454w` on `wrnn3d` is open with Bob. It names Codex among 12 programs that wait, and recommends leaving out those whose words plainly bar it. [R]
- Sign in with ChatGPT: a "paid or remotely hosted app" must "complete the interest form" [P; `facts`:87]. Only Bob can send it. Whether a team's own copy counts as hosted is OpenAI's to say (`facts`:94, 115).
- Nobody owns the keyholder or a host for a provider's program: the canon has no package for either, and `185jqm` and `sppjdb` list seven fleet members without them. [R]

**A5. No list can be signed or accepted.** `AI_LIST_KEYS` is empty (`packages/found/signatures/src/release.ts`:29). `startAiAccounts` needs a signed `shippedList` (`contract.ts`:523), and without a list "no listed AI is offered" (529). [R]

So the shortest route to OpenAI is an API key held by Cloudflare's gateway: A1, A2 and A5 are what stand in its way.

### B. Must be fixed before release

**B1. An organization account with no stored key (federated credentials) can't be expressed.** [R] There is no such value in `ConnectWay` (`contract.ts`:131), `ConnectionGiven` (736-740), `Connection` (606) or `CallCredential` (1866-1869). `reference` (387, 739) doesn't serve: it opens a secret for the call (393). Canon `6j100t`, `b0zwn2`, `mcrxm7` and screen `7gsw18` don't name the route, and a search of the canon for "federated" finds nothing. What it would need [P, Cloudflare's OpenAI federated credentials page]:
- an OpenAI administrator creates a Workload Identity Provider and maps a service account to one Worker's id;
- the two ids go in a **binding in the Worker's deployed configuration**. [I] So connecting is a deployment, not a press on a screen, and each account needs its own binding. The contract assumes an account is connected at once;
- the calls go to `api.openai.com`, not through the gateway [survey h, tools-and-clouds.md, on the branch]. [I] The gateway's log, its content switch and its "who was charged" don't apply, and `charged` would always be `account`. `facts`:48-50 describes one path for every outside AI.

**B2. The seven checks belong to an AI, but OpenAI's answers depend on the account.** [R] `ListedAi.checks` (`contract.ts`:248) is one answer for a model at a host, reached by several plans (242-245). Only the training warning is by plan (180). For OpenAI:
- by API key, data "is not used to train or improve OpenAI models (unless you explicitly opt in to share data with us)" [P, your-data]. An organization can opt in, and the key doesn't show it;
- zero data retention, modified abuse monitoring and a region are granted or set by organization or project [P]. An organization that has them can't say so;
- a ChatGPT personal plan, a Business workspace and an Enterprise workspace each follow their own rules: with ChatGPT sign-in, usage follows the "ChatGPT workspace permissions … and ChatGPT Enterprise retention and residency settings"; with a key, "your API organization's retention and data-sharing settings" [P, learn.chatgpt.com/docs/auth].
*Fix:* answers by plan, and a place for the account's owner to state what is true of their organization. *Workaround:* list the same model once for each plan, which splits the allowed list, the preference and the results.

**B3. The opening statement (`pc2n6f`) has no place in the contract.** [R] Nothing records that it was sent, any reply, or an objection to show the owner. It is absent from `Chosen` (1737-1754), `CallMade` (1878-1887), `AiAttention` (1459-1512) and `AiChange` (1351-1379). Two points for OpenAI: on the ChatGPT-plan route system-role items are rejected, so it must go in `instructions` or a developer message [P, preview limitations]; and a federated account has no token entered by anyone, so the rule's words need a reading. [I] The first call is probably the connection test (`chooseToTest`, 1980-1987).

**B4. A pasted key still passes through the main program.** [R] `connectAccount` takes the key as an argument (`contract.ts`:737, 772-784) and hands it to `KeyStore.put` (339-343). `b0zwn2` allows that ("passed straight to Cloudflare's store"); `mwzw51` says the software "never has access to it". By recency `mwzw51` governs. The same applies to a reference "read at each call" (`b0zwn2`; `contract.ts`:392-393), and to the key typed for a test (`contract.ts`:1601-1614, 427; `6444ny`: the tester "holds the key for one run only"). *This needs one ruling:* is passing a key through once, keeping nothing, allowed? If not, the default way of connecting OpenAI has to change, for example to entry in Cloudflare's dashboard (`key_at_gateway`).

**B5. "An exact version" is not defined in a way that fits OpenAI's newest models.** [R] `readAiList` refuses "a listed version [that] is a moving name" (`contract.ts`:307-308), from `c14wnp`. [P] Older models have dated names (`gpt-5.5-2026-04-23`, `gpt-5.4-2026-03-05`). From GPT-5.6 on, OpenAI's pages give the undated name as the snapshot itself (`gpt-6.1-terra`, `gpt-6-luna`, `gpt-5.6-sol`); for `gpt-6.3-astra` and `gpt-6.2-sol` the page lists that one id and says nothing of snapshots. [I] A test that looks for a date would refuse every current OpenAI model, and a change behind the same name can't be seen from the name that answers (`answersAs`, 241). *Fix:* have the entry state, as a fact with its page, that the provider calls the name a fixed snapshot; rely on re-tests for drift.

**B6. The first list, the gate and the measuring run have work nobody owns.** See section 4: who runs Civicsmith's own tests against a listed AI, whose OpenAI account pays, who writes and re-reads OpenAI's facts and prices, and who makes and keeps the list key.

**B7. The step's token limit can't be enforced on the ChatGPT-plan route.** [R] "A step makes no call past any of them" (`contract.ts`:1701-1705). [P] That route rejects `max_output_tokens`. `facts`:94 already says so; no contract change followed. The API-key route is fine.

**B8. One member's blocked question can affect the whole organization, and the contract gives the adapter nothing to prevent it.** [P] OpenAI recommends a stable, hashed `safety_identifier` for each end user, so that it can block one person "rather than blocking your entire org". It is recommended, not required. [R] `Chosen` (1737-1754) carries no such value. [I] A team's one key serves every member, and its material (police conduct, violence) may well trip a filter. Whether to send an opaque id for each member is a privacy choice, near `pc2n6f`'s "names no member". On the ChatGPT-plan route the field is rejected [P].

**B9. The sign-in endings don't match OpenAI's.** [R] `SignInEnd` is `code_pasted`, `returned` or `code_shown` (`contract.ts`:137), and three journey steps assume a code shown on the provider's page and pasted back (`wk5zpd`, `723ygz`, `dzdc69`). [P] Sign in with ChatGPT, as offered to open-source applications, returns to `127.0.0.1` on the member's own computer; on a server you "complete OAuth locally" and move the credentials. An approved hosted application would presumably use `returned` [I]. It also needs more than one token kept: an issued client id for each user and workspace, a host id, an ID token and a refresh token that changes at each use [P]. `SignInGiven` holds one string (357).

### C. Minor

- **C1.** An empty balance or a monthly spending limit is reported as error 429 with its own code, and "retrying … won't restore API access" [P, error codes]. The contract would call it a limit with no stated end and try again every hour (`contract.ts`:1891-1893, 2041-2042). The owner is not told to add credit. Add a kind of trouble that waits for the owner.
- **C2.** `CallMade.ended` is answered, refused or failed (1885). OpenAI also returns an incomplete answer, cut at its limit or by a filter. A cut-off proposal must not count as answered. [I]
- **C3.** A price line's "input tokens above which it is the price" (154-161) should say that it then covers the **whole** request. OpenAI's long rate, above 272,000 input tokens, applies to all input and output tokens [P]. The fields themselves fit: cached input, a 30-minute and a 12-hour cache write, and web searches all have a place in `Metered` (152).
- **C4.** A price can also depend on the account or the call: regional processing adds 10% for newer models; Fast, Batch and discounted background windows have their own rates; some rates change on a stated date [P]. The list has one set of prices for each plan (242-245). Pin Standard processing in the adapter's settings; an account in a region will be under-counted by up to 10%.
- **C5.** `shapes.json` (`packages/kernel/ops/contract.ts`:367, 394), an object of any form, can't be used in OpenAI's strict mode, which needs every field named and required [P]. All the other shapes fit: `record` requires every field, takes no other, and `orNull` covers optional ones. An op using `json` has to be sent without strict mode, or changed.
- **C6.** Stale notes: `notes`:93 says no exchange of secrets exists; it does (`credentials`:1003), and `mwzw51` has since overtaken it. `notes`:89 and :100 say one gateway for each key place, corrected by `notes`:68 and `facts`:45. `notes`:77 gives Anthropic's monthly API credits and not OpenAI's (section 1). `survey F`:143 and :232 drop the container for a provider's program, which `wrnn3d` brings back; `survey F`:258's order was overturned by item 313.
- **C7.** The names of section 5.

## 1. Accounts, and whether the contract can express each

| Account | Can the contract express it? | Against the new rulings |
|---|---|---|
| **API key, member, project or team** | Yes. `key` and `key_at_gateway` (`contract.ts`:131, 736-738), any owner (93-102), `pay_per_use` (175). Cloudflare's gateway has an OpenAI endpoint for the Responses API and adds the stored key when no `Authorization` header is sent [P] | `mwzw51`: held by Cloudflare, but the key passes through once (B4). `pc2n6f`: no place (B3). `kx71ey`: met, the owner named is the statement (756-760) |
| **Organization account, federated credentials, no stored key** | **No** (B1) | The best fit to `mwzw51`: the program never has a credential. For a team, or a project with an OpenAI administrator; [I] rarely for a member |
| **ChatGPT Plus or Go, personal** | As a kind, yes: `subscription`, `sign_in` (175, 131). As a route, no: neither the provider's program nor the keyholder exists in the contract (A3) | A4. `g9d4dd` limits it to that member, enforced by `NotOpenable` (986-990) |
| **ChatGPT Pro, personal** | As Plus. **Also a permitted way now:** Pro subscribers can claim $100 to $500 of API credits a month, used through an API organization they own [P, API credits for ChatGPT subscribers]. That is an ordinary `key` account | None beyond a key's. The prices still apply; the member's bill is offset by the credits |
| **ChatGPT Business** | As Plus, with any owner. Sign in with ChatGPT lists Business, and an administrator of the workspace must allow it (`facts`:90). Business also gets API credits: $20 or $100 a seat a month, at most $500 a workspace [P] | A4. The contract has no state for "waiting for the workspace's administrator to allow it"; the nearest is `sign_in_refused_by_provider` (362-365) |
| **ChatGPT Enterprise** | Only as a generic `subscription`. The Sign in with ChatGPT pages name Go, Plus, Pro and Business, not Enterprise [P] | No route found for an application. Codex access tokens exist for Business and Enterprise, for "trusted non-interactive local workflows"; Codex by workload identity is a beta for managed workspaces [P]. Both are Codex, so they wait on `qbhbw454w` |

## 2. The privacy checks, and what must be known about OpenAI

The canon states seven (`x28xse`): "the provider trains on nothing sent; nobody there reads it by default; how long it is kept is stated; where it runs and under whose law is stated; it is passed on to nobody unnamed; the team's keep-away and first-use notice hold with it; and its developer is not a Chinese organization." And: "All seven are required until an administrator unticks one." The contract names them at `contract.ts`:185-196. `zt33tv` adds: "A privacy answer does not keep a model off the list; it decides the work the model may be used for."

Related gates: a warning to accept where a free tier trains on content (`jvp2r2`; 180); telling the member who receives the material (`fystn8`; 1216-1226); the terms as optional reading (`n9zdvd`; 139-149).

| Check | By API key, read today [P] | Still to be known |
|---|---|---|
| `no_training` | Met by default: "data sent to the OpenAI API is not used to train or improve OpenAI models (unless you explicitly opt in…)" | Whether this organization opted in. For ChatGPT personal, Business and Enterprise plans: not read |
| `no_human_reading` | **Unclear.** Abuse-monitoring logs "may contain certain customer content", are made "for all API feature usage" and are kept up to 30 days. Human review is spoken of for stricter arrangements, and images flagged for child abuse are "retained for manual review" whatever the setting. No sentence was found saying nobody reads the default logs | OpenAI's words on who reads the default logs; and a ruling on whether review of flagged content is reading "by default" |
| `retention_stated` | Stated: up to 30 days for abuse logs, longer if the law or safety requires. The Responses API also **keeps the answer 30 days unless `store: false`**; background mode keeps it about 10 minutes even then; cached data at most 24 hours | The adapter must always send `store: false`. The statement belongs with the settings used |
| `place_and_law_stated` | Regions are for eligible organizations, through sales, and exclude "system data". No page read says where an ordinary project runs | Where a default project runs; the governing law (services agreement, not read) |
| `no_onward_passing` | "OpenAI uses sub-processors" and links a list. Hosted tools and web search may send data to others | The list itself (on openai.com). Keep hosted tools, remote servers and web search off, or answer for each |
| `limits_and_notice_hold` | Ours to meet, not OpenAI's | That the keep-away and notice hold on every route. The federated and ChatGPT-plan routes bypass the gateway [I] |
| `developer_origin` | Not on the pages read; OpenAI is a United States company (general knowledge) | A page and date, since every fact needs one (110-119) |

Also: OpenAI's page on under-18s bars processing the personal data of children under 13 without zero data retention [P]. [I] A public document may name a child. Bob or a lawyer should judge whether that reaches this use.

## 3. What the assistant's jobs need, and what assumes another provider's form

| Need (where) | OpenAI | Fits? |
|---|---|---|
| Exact quotes (`4dhsem`, `ba8n5t`, `mm1ddk`; `survey F`:97) | No model guarantees one; the system checks each against what was read | Yes, by design. The gate must measure it |
| Structured proposals (`3c03sk`; `kernel/ops`) | Structured Outputs keeps an answer to a schema, but the application must still handle refusals and incomplete answers [P] | Yes, but for C2 and C5 |
| Long documents (`g4r999`: "extracted text, a few pages at a time") | 922,000 input tokens on the two newest main models; the price step at 272,000 [P] | Yes. [I] Keep a step under 272,000 |
| Reading a picture of a page (`transcribe`, `contract.ts`:75) | Image input is supported. Images are always scanned, and flagged ones kept [P] | Yes; the scan belongs in what the member is told |
| Tool calls (`survey F`:32, 35) | Function calling on the Responses API. On the ChatGPT-plan route tools must be grouped in namespaces, and hosted tools mostly don't work [P] | Yes; the adapter's work |
| Streaming (`gzmswj`: progress as it happens, the answer only after the check) | Supported; required on the ChatGPT-plan route [P] | Yes |
| Long runs that resume (`trqgam`, `7z23py`, `weerrh`) | With `store: false`, the model's reasoning comes back encrypted and must be sent back whole between tool calls to be kept [P] | [I] The worker must hold these opaque items within a segment. After a break a run rebuilds from its log and loses them, and the cache: it costs more, nothing breaks. OpenAI's stored conversations and background mode keep content at OpenAI, so neither should be used |
| Token counts and cost (`jghyy1`, `qg3bg3`) | Every answer reports input, cached and reasoning tokens. Reasoning is billed as output [P]. No cost in money in the answer, as far as I read | Yes: `money: "priced"` (179). A gateway cost is "an estimation" (`facts`:38), so don't report it as the provider's |
| An estimate before an act (`qg3bg3`) | An exact input count is available before a call [P] | Yes. The contract's estimate rests on past use (1837-1851). [I] Reasoning makes output vary widely, so the first range will be wide |
| Limits held before each step (1701-1705) | `max_output_tokens` covers reasoning too | Yes by key; no by ChatGPT plan (B7) |
| Provider's own web search | Paid by the search; what it returns is not "fetched by the system" (`survey F`:173) | Leave off |

**What assumes another provider's form.** [R] Less than expected: `AiPart`, `Metered`, `PriceLine` and `ListedPlan` are neutral, and no code path names a provider. What remains: the code-to-paste sign-in (B9), one token for each sign-in (B9), checks by model and not by account (B2), one gateway path for all (B1), and the old seam, "shaped for Anthropic" (`docs/specs/11-assistant-and-ai-roles.md`:271; `docs/harvest/HARVEST-MAP.md`:706), from which `survey F`:234 takes "the first adapter". With OpenAI first, that port should not set the neutral shape. `survey F`:275 already says to build two adapters before freezing `fleet/agent`'s contract.

## 4. What must exist before OpenAI is offered to anyone

| Needed | Owner in the canon | State |
|---|---|---|
| The list entry: provider, plans, exact models, prices, seven checks, steps to connect | `dist/ai-list` (`fk82ka`) **publishes** it; adding an AI is Bob's decision (`89h4n5`) | No code. **No owner for writing the facts or re-reading them** |
| The list key and signature | `t1np75`: held by the publishing service | Checking is built (`NS_AI_LIST`); **no key exists** (`release.ts`:29), and nobody is named to make it |
| The shipped copy of the list | `startAiAccounts` (`contract.ts`:523) | None |
| The adapter | `fleet/agent` (`5h706m`) | No contract. Waits for `slice/assistant`'s contract (`docs/harvest/HANDOFF.md`:25) |
| The one seam | `slice/assistant` (`fzfabr`) | No contract |
| The gate: items, scoring, results for each part | `found/ai-gate` (`yjrk1d`), pure, "calls no provider itself" | No contract. The item bank isn't written; the survey calls it "a project of its own" (`survey F`:270) |
| **The run of the gate against a listed AI** | **None.** `fleet/ai-tester` (`6444ny`) tests *unlisted* AIs in a team's account; `fk82ka` only publishes; `37103q` says opening and scoring "happen apart from it", without saying where | **No package** |
| Pass marks | Bob, "after the first measuring run" (`nyh9e4`) | Can't be set until the run above exists. **So the order is: adapter, gate, measuring run, marks, entry, signature** [I] |
| The account and money for that run | **None named.** Item 315 and `notes`:113 say Civicsmith pays for re-tests | Needs Bob: an OpenAI organization, a key and a ceiling. `7fj7wj`'s monthly cap is unset too |
| Prices | Data in the list (`251ejq`) | Readable today (section 3). None recorded in `facts` |
| Implementation of `slice/ai-accounts` | `kafe1f` | Contract only |
| The keyholder; a host for a provider's program | `wrnn3d` names both; **no package** | None |
| The rules the AI follows, in plain language | Bob approves (`mhtmea`) | Not written, as far as I found |

## 5. Where Anthropic or Claude is still named as the default, first or example

None calls it the default. These single it out:

- **Canon `69w1v3`**, title and body: "Anthropic is one of them." It is quoted at `contract.ts`:53 and `docs/specs/11-assistant-and-ai-roles.md`:160. Suggested: name no provider, as `ytmrs2` does for the rest of the system.
- **Canon `fzfabr`**, body: "Anthropic is one provider among several." Its source fold is `docs/engineering/slices/folds/p11-assistant.json`:33.
- **`notes`**:74-77 (its first facts, all Anthropic's) and :120 (the worked question on subscriptions is Claude's).
- **`FOR-BOB-level0-sorted.md`**:9-18 and `FOR-BOB-level0.md`:38-40: the subscription question is put as Claude's alone. `wrnn3d` has since settled it.
- **History, needing no change:** `HARVEST-MAP.md`:39, 326, 328, 333, 337, 628, 706, 840; `PRINCIPLES.md`:126.
- **Screens and steps:** none names a provider. A canon search for "Claude" finds only entries about the building tools; "OpenAI", "ChatGPT" and "Codex" find nothing. Three steps still carry the code-to-paste form (B9). `er5np5` and `wk5zpd` speak of "the team's API key" only, which leaves out a federated account.
- **On main nothing says that OpenAI comes first.** Item 335 is on an unmerged branch.

## 6. For Bob or the coordinator

1. Does review of flagged content count as "nobody there reads it by default"? (A2)
2. May a pasted key pass through Civicsmith once, on its way to Cloudflare's store? (B4)
3. Will Bob send OpenAI's interest form, and answer `qbhbw454w`? (A4)
4. Whose OpenAI account pays for the first measuring run, and to what ceiling? (section 4)
5. Should calls carry an opaque id for each member, so that OpenAI can block one person and not the team? (B8)
6. Which package holds the keyholder, the host for a provider's program, and Civicsmith's own test runs? (section 4)

## Provider pages read today

developers.openai.com: `api/docs/guides/your-data`, `data-residency`, `workload-identity-federation`, `background`, `structured-outputs`, `token-counting`, `reasoning`, `error-codes`, `safety-checks`, `safety-checks/under-18-api-guidance`, `chatgpt-api-credits`; `api/docs/pricing`; `api/docs/models` and the pages of gpt-6.3-astra, 6.2-sol, 6.1-terra, 6.1-sol, 6-luna, 5.6-sol, 5.5 and 5.4; `api/reference/workload-identity-federation`; `siwc/token-sharing-open-source` with `preview-limitations`, `models-and-inference`, `profiles-and-sessions` and `self-hosted-vms`. learn.chatgpt.com: `docs/auth`, `docs/app-server`, `docs/sign-in-with-chatgpt`, `docs/enterprise/access-tokens`. developers.cloudflare.com: AI Gateway's OpenAI and stored-key pages; Workers' OpenAI federated credentials page. Several were searched for the points above, not read whole. Re-read each before it goes into the list.
