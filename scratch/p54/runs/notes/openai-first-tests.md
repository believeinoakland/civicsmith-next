# OpenAI first tests: what is possible today (27 December 2026, read-only)

Code read at /home/user/six-assistant, 2081986d0. `packages/fleet`, `slice/ai-use`, `slice/ai-accounts`,
`slice/ai-catalog` and `found/ai-gate` are identical there and on origin/main 6a3a5824f (git diff empty).
`slice/assistant`'s code is on the branch only. No test was run, no AI called, nothing deployed or changed.
"Read" = from code or a page, not tried.

## Recommendation
An OpenAI **API key**, in a project of its own with a hard limit and prepaid credit, stored in **Cloudflare AI Gateway**
(Provider Keys, which puts it in Secrets Store). Tests run in this container and reach OpenAI through that gateway with a
run-only gateway token, kept as a network secret of this environment. Nothing is deployed; no session sees either value.
A ChatGPT subscription is not the first test: no value to paste for a personal plan, no price, no output bound.
If Bob has ChatGPT Pro or Business he can claim monthly API credits and spend those (OpenAI help 20001626).

## 1. Credentials
- API key: browser form -> keyholder -> gateway's provider_configs / Secrets Store; keyholder keeps nothing
  (keyholder/contract.ts `beginKey`; src/key-store.ts:4,21,47). Can equally be typed in Cloudflare's dashboard
  (contract: "stays open to a team"; ai-accounts/src/connect.ts:99 `key_at_gateway`). Door `openai`: key-doors.ts:59-61.
- ChatGPT plan, two routes:
  a. Codex CLI 0.179.0 in a container of the keyholder, `codex login --device-auth`, code shown, `.codex/auth.json` kept
     (provider-programs/src/programs.ts:29-55; container/programs/codex.mts:51-64). `takesKey: false`.
     Files are sealed in a Durable Object (keyholder/src/program-sign-in.ts:94) under SEALING_KEY, a Worker secret.
     Only by a sign-in someone completes; tokens refresh and the file is rewritten. A Worker secret cannot be rewritten so.
  b. Sign in with ChatGPT through the keyholder: row exists (keyholder/src/providers.ts:23-66), but OpenAI's terms
     (effective 4 Nov 2026) want stored tokens local and under the user's control, not remote or managed. Stays off: item 361(c).
- One exception to "no stored value": Codex access tokens, for Business and Enterprise workspaces only, 1 day upward,
  `CODEX_ACCESS_TOKEN` (learn.chatgpt.com/docs/enterprise/access-tokens). Our adapter does not take one.
- Rulings: 313 all ways in first build; 332 token is a secret software never sees; 335 OpenAI first; 361 Codex scripted mode
  offered with OpenAI's words shown; 454/457 one trial installation, after everything is built; 459 + canon j8vryq real AI only
  after the full installation, and no key or sign-in of Bob's through a session, and no AI told the 23 draft rules
  (qev7wr4yc, still open).
  => Bob's message of tonight moves 459/j8vryq earlier. It needs recording as a ruling in his words, and j8vryq reworded.
- OpenAI's pages: device login must be enabled in ChatGPT security settings; "API keys are still the recommended default for
  automation"; auth.json automation is for trusted private runners, "Do not use this workflow for public or open-source
  repositories" (civicsmith-next is public); "App-server authentication has never been permitted for commercial or hosted
  services" (we use `codex exec`, not app-server; whether OpenAI means it wider is the doubt in PROVIDERS.md:51).

## 2. What runs where
| Part | Here | Needs Cloudflare |
|---|---|---|
| ai-use, ai-accounts, ai-catalog | yes, workerd by miniflare, stand-ins | no |
| ai-gate | yes, plain Node | no |
| fleet/agent | yes, workerd; `sender`/`Stretch` take the AI binding as an argument (src/worker/send.ts:37-76) | the real `env.AI` binding |
| ai-tester | its test in Node with stand-ins | its container; also waits for qev7wr4yc, since it tells the AI the rules |
| keyholder | yes, workerd, stand-ins | public address, secrets, Secrets Store |
| provider-programs (Codex) | host tests in Node with a stand-in program | containers, image push |

- Docker: client and dockerd are installed, daemon not running (not started by me).
- registry.cloudflare.com is now in the environment's allowed hosts; a HEAD to /v2/ answers 401, so it is reachable.
- The account has 11 container applications and 31 Workers, so containers are available on its plan (inferred; the
  subscriptions endpoint answers 403 to our token). Gateways: only `default`: authenticated, logs ON, Cloudflare credits
  allowed (`wholesale: true`), no provider key, no policy. Secrets Store: 403 to our token.
- Blocked from here now: api.openai.com, auth.openai.com, chatgpt.com, gateway.ai.cloudflare.com (one HEAD each).
- No harness exists that makes a run against a real account: every package's CLAUDE.md says no test calls a provider.

Smallest harness (about 300-400 lines, tests only, no product code):
1. an `AiBinding` over HTTPS: POST https://gateway.ai.cloudflare.com/v1/{account}/{gateway}/openai/responses with the agent's
   own headers, on the Node side (workerd ignores the proxy; NODE_USE_ENV_PROXY is set);
2. a money guard before it: a ledger file, worst-case cost of each call held first, hard ceiling, one model allowed;
3. a small world joining real ai-use + ai-accounts to real `Stretch`, a desk of a few lines, invented text, harmless words.

## 3. Safeguards in code
| Limit | Where | When |
|---|---|---|
| Per run: minutes, calls, tokens, bytes sent | fleet/agent/src/bounds.ts:52-66; slice/assistant/src/desk.ts:147, 284-297 | before each call |
| Per run: passes, looks, pages, web, captures, proposals | same bounds; desk | before each use |
| Per call: longest answer | desk.ts:328 (max 16,000), once.ts:71; sent as `max_output_tokens` responses.ts:109 | before; provider enforces during |
| Per call: 10 minutes | bounds.ts:19; send.ts overFor/within | during |
| Per account, per day or month, everyone or each member; money, tokens or calls; stop or alert | ai-accounts/contract.ts:958-975; ai-use/src/choose.ts:130-195, limits.ts | before each STEP; counted after each call |
| Room held so parallel steps share it | ai-use/src/choose.ts:422-463 | before |
| Unstated cost keeps its room counted | ai-use/src/limits.ts usedOf | after |
| Stop by the member | assistant `stopRun`; agent `drop` stretch.ts:165-190 | during; an answer on its way is dropped but may still be charged |
| Charged to Cloudflare's credits -> account stopped | send.ts `cf-aig-no-wholesale`; ai-use count | before, and after |
| Provider's own limit / no credit | adapters/refusals.ts: credit_balance_exhausted -> no_credit; project_/api_key_spend_limit_exceeded -> limit | after |
| ai-tester ceiling: worst case held before every call | ai-tester/container/money.ts Purse.hold | before |

**Found (by reading, not run): a money limit does not bind inside a step.** `choose` answers how much money is left as
`room.money` (choose.ts:140-194) but leaves tokens and calls uncut, and ai-use's contract says a step makes no call past any
of the three. slice/assistant keeps only tokens and calls (desk.ts:172; once.ts:71) and never reads `room.money`; `credential`
does not judge limits again. So with one cent left, a step may still use its whole token room: an ordinary question's 400,000
tokens (bounds.ts:52), up to $4 at gpt-6.2-sol's $10 output price. Limits in tokens and in calls do cut the step.
Mend: in ai-use, cut tokens to what the money left buys at the dearest price; or have the desk weigh each call. Do this first.
Also: tokens sent are estimated at 3 bytes a token (calls.ts:23), so dense text can pass a token bound by a little.

Subscription vs key: a plan has no price per call, so a money limit is refused as not measurable; tokens and calls work, since
Codex states its use (`statesUse: true`). Codex takes no answer bound, so an answer can run past the room and is only counted
after; the caps are 15 min per answer and 5 min silence (programs.ts programLimits). The plan's own limit reads as `plan-limit`.

Outside limits for a key: OpenAI hard limits at organization, project and key ("Enforce a hard limit", off by default; "not
instantaneous"); prepaid credit, $5 least, auto-reload on by default and to be turned off, may go slightly negative. Cloudflare
gateway Policies: dollar cap per hour/day/week/month, up to 15 min to publish, and lets calls through if it can't read spend.

No AI needed: every row above, by a stand-in that overspends, hangs, states no use, or answers 429. Much is already tested on
main (ai-use limits/budgets/calls cases, agent stretch/sending cases, ai-tester spending test): not to be rerun.
Real AI needed: that `max_output_tokens` holds, that usage is stated and matches OpenAI's bill, the real error bodies, what a
dropped call is charged, that the stored key is found by its alias.

## 4. How the credential reaches the session
| Way | Works? | Verdict |
|---|---|---|
| Key in AI Gateway; run-only gateway token as network secret for gateway.ai.cloudflare.com, header `cf-aig-authorization`, prefix Bearer | yes, by the documents | recommended: key on Cloudflare as Bob said, product's own store, nothing deployed |
| Key as network secret for api.openai.com | yes | simpler, but not on Cloudflare and skips the product's route |
| Key as a Worker secret | needs a Worker deployed and its own door guarded; Bob's word for deploying | not the product's route |
| ChatGPT sign-in as network secret | no: the sign-in is a file that refreshes, not one header | no |
Limit: a network secret serves every session of the environment "Civicsmith" (personal to Bob). All could spend, to the ceilings.
Not proved by this way: the Worker's own `AI` binding finding the key by alias (item 427(a) marks it unknown). A small Worker
settles that later; deploying it is not covered by CLAUDE.md's approvals or item 454, so it needs Bob's word.

## Sources
OpenAI: developers.openai.com/api/docs/guides/spend-limits, /guides/error-codes, /api/docs/pricing; help.openai.com 9186755,
8264644, 20001626; learn.chatgpt.com/docs/auth, /docs/auth/ci-cd-auth, /docs/app-server, /docs/enterprise/access-tokens;
openai.com/policies/sign-in-with-chatgpt-terms. Cloudflare: developers.cloudflare.com/ai-gateway/ configuration/bring-your-own-keys,
configuration/authentication, features/policies, usage/providers/openai. Pages were read through a summarising fetch, so button
names are as it reported them.
