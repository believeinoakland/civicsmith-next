# What the first writer left (temporary: delete when the unit is done)

For whoever goes on from commit `d88815f6`. Drawn from the writer's transcript. RUN = the unmodified program was run in the lab against a stand-in for its provider, with no network. READ = from published source or documents alone. "Through the host" = by the package's real `container/host.mts` with `test/door.ts`. The unit's rule stands: never read pull request 279, its reports (`s-ai-accounts3-*.md`), `rulings/387.md`, this branch's first commit's diff, or earlier or other forms of the package.

## Where it stands

- In code: `openKey` from client to host, `way-not-offered`, `takesKey`, `address-pasted`, `signInEnds: null`; rows, reach and adapters of the nine programs; `keyName` for amp, cursor, devin, tabnine; Dockerfile, `link-npm.mts` and `main.mts` for a newer Node and Junie's Java. `contract.ts` was not changed.
- Seven of the nine ran through the host: droid, kimi-code, opencode, poe-code, deepseek-harness and junie from their releases; step-code from its source. mimo-code and oz never ran.
- Blocked here, each asked once: static-openapi.stepfun.com, platform.stepfun.com, mimo.xiaomi.com, app.warp.dev, static.devin.ai, cli.devin.ai; downloads.cursor.com gave 403 and models.opencode.ai was refused. So Cursor's, Devin's and Tabnine's programs were not got either.

## Not done

1. **Tests**: none written, none run (no suite at all). `test/` is as it was before the commit. Nothing tests keys, `way-not-offered`, `address-pasted`, `renews`, `endOf`, `byShell`, `plain`, `isAside`, or the new rows, in `host.test.ts`, `client.test.ts`, `workers/hold.cases.ts`, `whole.test.ts`.
2. **Stand-ins**: `test/programs/stand-in.mjs` has none of the new commands (`dsh`, `kimi`, `opencode`, `poe-code`, `poe-agent`, `droid`, `junie`, `step`, `mimo`, `oz`). What they must print is below.
3. **`CLAUDE.md`** untouched: a key's place and way (table "Where a sign-in is"), Junie's Java store, the second Node, `renews`.
4. **The owed page** (`owed: provider-programs` in the unit) is not written; there is no such file in `docs/engineering/slices/port/owed/`.
5. **Types**: the last `tsc -b container test` printed no error, but then `opencode.mts`, `acp.mts`, `step-code.mts`, `link-npm.mts`, `main.mts` were edited, and neither types nor Biome were run again. `test/workers` was never type-checked. `pnpm check` was never run.
6. **The keyholder's `test/release.test.ts`** was not run (no property in `src/` may be named `exec`).
7. **No image was built**: the Dockerfile's `newer` stage, the Node copied beside `dsh` and `kimi`, and `keytool` at start are untried. In the lab the certificate was put into Junie's Java store by hand with the same `keytool` arguments (another alias).
8. **Lockfiles**: `npm ci --ignore-scripts` worked with each of `container/locks/{amp,deepseek-harness,droid,kimi-code,opencode,poe-code}`, unchanged. There is none for mimo-code, step-code, oz, junie (`supplied`).
9. The probes of the unit (a key in a log, an error, an environment read by the host...) were not tried on purpose.

## The lab, to make it again

A scratch folder, not committed. `npm ci` of each lock into its own folder; Junie's zip from GitHub, its address and sha256 from `update-info.jsonl` of JetBrains/junie (4327.12, linux-amd64); Node 24.24.0 from nodejs.org; shallow clones of stepfun-ai/Step-Code, XiaomiMiMo/MiMo-Code, warpdotdev/warp; the documents fetched with a neutral agent name. `bin/` had one command per program: a link to the native file for droid, opencode, amp; a two-line `sh` for the others, with Node 24 for `dsh` and `kimi`. Its scripts:

- `in.sh ROUTES LOG CMD`: `env -i`, then `unshare -n -m` as root; loopback up; own `resolv.conf` and `hosts` bound over `/etc`'s; starts `world.mjs`; sets `NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`, `CURL_CA_BUNDLE` to the system's list plus the lab's own authority; runs CMD.
- `world.mjs`: DNS on 53 answering 127.0.0.1 for every name; TLS on 443 with a certificate made for each name by `openssl`; logs each request (host, path, credential, body, unpacked from gzip, zstd or br); hands it to a module of routes; 404 for what no route answers.
- `common.mjs`: OpenAI chat, OpenAI responses and Anthropic messages, streamed, always "Hello there"; words in the prompt ask for an ending: LONG (cut at a length), LIMIT (429 "You have reached your usage limit"), SIGNEDOUT (401), NOMODEL (404), TOOLS (calls `bash`); a device sign-in that waits or is denied while a file `flags/wait` or `flags/denied` is there. One small module of routes for each program.
- `acp.mjs` (speaks ACP, prints all lines), `pty.py` and `poelogin.py` (a program at a terminal), `sum.py` (from the log: host, path, model, the tools offered).
- `host.mjs PROGRAM sign|key|address PROMPTS`: the real `createHost` with the real program and `standInDoor`: health, open, finish, asks, sign-out.

The lab let every host be reached: the paths in `src/reach.ts` were written from its log, and never enforced on a program.

## Each program

### DeepSeek Harness, `dsh`, npm `@deepseek-ai/dsh` 0.3.0-rc.4, RUN through the host
- Needs Node ^24.22.3 or >=26.13.1. Only its web server signs in: `dsh web --no-open --port=N` prints `dsh web: http://127.0.0.1:N/?token=...`; a GET there sets a cookie (303); then POST `/api/account/<method>` with `{type:"client-request",rpcId,method:"account/<method>",payload:{args}}`; answers `{"type":"server-response","rpcId":"1","result":{"ok":true,"value":{"status":"signed-out","attempt":{"id":"..","phase":"waiting-browser","authorizeUrl":"https://platform.deepseek.com/dsh/authorize?id=1","expiresAt":..},"links":{..}}}}`. Phases: initializing, waiting-browser, exchanging, committing, succeeded, cancelled, expired, failed. The end is a GET of `/oauth/callback?code=..&state=..` on that server (302): then `status:"credential-stored"`, `phase:"succeeded"`. A bad code: `status:"signed-out"`, `phase:"failed"`, `errorCode:"network"` (run on the program, not through the host).
- In `.dsh/.credentials.yaml`, record `deepseek-account-platform/default:`, beside secrets of its own server. Sign-out calls `/auth-api/v0/users/logout`, answers `status:"signed-out"` and takes the record out.
- Asked by `dsh --profile acp --patch FILE`; the patch sets provider `deepseek-account`, the model, and 13 `tool-*` parts `disabled: true`; TOOLS offered `[]`. Its default there is a model with a key, so `deepseek-flash` is named. It lists models at `api.deepseek.com/models` and asks at `/anthropic/v1/messages`.
- Lines: `agent_message_chunk` once with the whole text; `usage_update` with `used`,`size` only (so `statesUse: false`); result `{"stopReason":"end_turn"}`, cut: `"max_tokens"`. 402: error -32603 `Internal error: turn failed: Insufficient Balance`. 401: **`{"stopReason":"end_turn"}` and no text, and the record is gone from the file** (hence `whyEmpty`); after that `turn failed: Sign in to DeepSeek to use the account provider. ...`. 429: 6 calls, longer than the 14 s first waited and within 100 s, then `turn failed: You have reached your usage limit`.
- An unknown model through the host was still answered: the stand-in answered for it, and the adapter names it in the patch.

### Kimi Code, `kimi`, npm `@moonshot-ai/kimi-code` 2.10.2, RUN through the host
- `kimi login` prints `Opening browser for Kimi device login: URL`, `If the browser did not open, paste the URL above and enter code: ABCD-1234`, `Code expires in 1800s.`, `Waiting for authorization to complete…`, `Logged in to managed:kimi-code.` (exit 0); denied: `Login cancelled: Authorization denied: denied` (exit 1).
- Kept: `.kimi-code/credentials/kimi-code.json`, `config.toml` (names the plan's models), `device_id`. Its region is `mainland-cn` (kimi.com); `--region global` (kimi.ai) exists and is not let out or offered.
- `--agent-file` with `tools: []`: TOOLS `[]`, and the file's words are the whole system prompt (the program still puts a reminder of its own mode into the message); an empty body is refused (`Missing prompt body`), so a sentence stands there. `--prompt=--yolo` is taken as text.
- Lines: `{"role":"meta","type":"system.version","version":"2.10.2"}`, `{"role":"assistant","content":"Hello there"}`, `{"role":"meta","type":"session.resume_hint","session_id":"..","command":"kimi -r ..","content":".."}`; no use stated. A cut answer looks the same (`whole: null`). A tool tried: `{"role":"assistant","tool_calls":[{"type":"function","id":"t1","function":{"name":"bash","arguments":".."}}]}` then `{"role":"tool","tool_call_id":"t1","content":"Tool \"bash\" not found"}`, over and over.
- Failures on stderr, exit 1: `error: failed to run prompt: rate_limit_exceeded: You have reached your usage limit`; `... model_not_found: model not found`; 401: `... Prompt turn ended with reason: failed`, and nothing more. With the refresh refused too, it writes empty tokens (`"refresh_token": ""`) into the credentials, which the adapter looks for: `signed-out`. With a refresh that still works it is told as `program-failed`. Without `KIMI_LOOP_MAX_ATTEMPTS_PER_STEP=2` a 429 went on past 100 s.
- Its ACP put its own words on failures into the answer, so it is not used to ask, only for `logout` (`{"result":{}}`; the credentials file is gone).

### OpenCode, `opencode`, npm `@opencode/cli` 2.6.7, RUN through the host
- `opencode auth login opencode --method device` prints `●  Enter code: ABCD-1234`, `●  https://opencode.ai/device?user_code=ABCD-1234`, `◇  Waiting for authorization...`, `◆  Connected to OpenCode`; denied: `■  Device authorization failed: access_denied`, `└  Failed`, exit 1.
- The sign-in is in `opencode.db` with the conversations: so `auth export opencode` (a JSON list with `id: "cred_.."`, `value.access`, `value.refresh`, `value.expires`) and `auth import FILE`, kept as `credentials.json`. Export refreshes an expired one. `cmp` was added so an unchanged file is not kept again.
- `service.json` `{"disabled":true}`: without it each command left a server running, and `opencode acp` takes no `--standalone`. `OPENCODE_DISABLE_FREE_MODELS=1`: signed out, it otherwise answered by a free model. The `title` agent is off since it sent the prompt to another model. `permissions` deny `*`: TOOLS `[]`; a tool tried all the same showed `tool_call` and `tool_call_update` with `status:"failed"`.
- Logout needs the credential's id where there is no terminal; it calls `/console/auth/oauth/revoke`.
- ACP lines: chunks "Hello", " there"; `{"stopReason":"end_turn","usage":{"inputTokens":9,"outputTokens":5,"totalTokens":16,"cachedReadTokens":2},"_meta":{}}` (cached apart). Cut: it asks three times, the text each time again, then error -32603 `Internal error: Response still truncated after two output token limit continuations`. 429: -32003 `You have reached your usage limit`. 401 or dead refresh: -32000 `Authentication required: provider authentication required`. Model: -32602 `Invalid params: model not found: opencode/nope`.

### Poe Code, `poe-code` and `poe-agent`, npm 20.0.8, RUN through the host
- `poe-code login` prints `Authorize at https://poe.com/oauth/authorize?...&redirect_uri=http%3A%2F%2F127.0.0.1%3A<port>%2Fcallback&state=..`, `Waiting for authorization. You can also paste the redirect URL here:`; the pasted address and Enter: `◆  Authenticated`, `◆  Logged in.`, exit 0. With a bad code it called `/token` and then had not ended in 100 s.
- It seals its key under host name and user name, so `poe-code auth api-key --reveal` writes it to `.program-key` and it is given as `POE_API_KEY` from then on. `poe-code logout` calls nobody: `signOut: null`.
- `config.json` with only the two `openai-*` plugins: TOOLS `[]`. `OUTPUT_FORMAT=json poe-agent --stdin --model M`: `{"event":"agent_message","text":"Hello there"}`, `{"event":"usage","inputTokens":11,"outputTokens":5,"cachedTokens":2,"costUsd":0}` (cached within), `{"level":"info","message":"Hello there"}`, `{"level":"info","message":"Resume: poe-agent --resume-thread-id .."}`. Errors: `{"event":"error","message":"M\nError: M\n    at .."}` then `{"level":"error","message":"Error: M"}`, `{"level":"message","message":"Problems? .."}`, exit 1, where M is `Model response exceeded the maximum token limit.` (after the text), `429 You have reached your usage limit`, `401 Unauthorized`, `404 model not found`. A tool tried: `{"event":"tool_start","kind":"exec","title":"bash"}`, `{"event":"tool_complete","kind":"exec"}`. TOOLS through the host was asked on a responses model, for which the stand-in called no tool: `tool-tried` was not seen there.

### Droid, `droid`, npm 1.39.0, RUN through the host by sign-in and by key
- At a terminal: `Please login with your Factory account to continue.`, `> Login`; Enter: `If the link does not open automatically, please visit https://auth.factory.ai/device?user_code=ABCD-1234 and enter code ABCD-1234 to complete authentication.`, `Waiting for authentication to complete...`; done: the two files are written and it asks `Trust this folder?`, staying up; denied: `Authentication failed:`, `Authorization failed or expired`, `> Press Enter to try again`.
- Kept: `.factory/auth.v2.file` and `.factory/auth.v2.key`. Key: `FACTORY_API_KEY`. Logout by `droid acp`, `logout` -> `{"result":{}}`; the first file goes, the key file stays, and no call of a sign-out to the provider was seen.
- By default 6 tools were offered, `ToolSearch` among them. `--only-tools` takes neither nothing nor `none`, and not together with `--remove-tools`; so all that its `init` line lists are named in `--remove-tools`: TOOLS `[]`. **The list is this version's**: make it again at each one.
- Lines: `{"type":"system","subtype":"init","tools":[..]}`, `{"type":"message","role":"user",..}`, `{"type":"message","role":"assistant","id":"..","text":"Hello there",..}`, `{"type":"completion","finalText":"Hello there",..,"usage":{"input_tokens":9,"output_tokens":5,"cache_read_input_tokens":2,"cache_creation_input_tokens":0,..}}`. Cut: it asked on without end, over 1300 assistant lines; so a second one is taken for a cut answer. Errors, twice (`source` `agent_loop`, then `cli`), exit 1: `{"type":"error","message":"Authentication failed. FACTORY_API_KEY is set but appears to be invalid. ..","error_code":"auth_error"}`; `"Requested model was not found on the API provider"`; `"429 {..\"You have reached your usage limit\"}"` after 5 calls and 85 s. Plain text: `Invalid model: nope`.
- `api.factory.ai` also got `/api/connectors/tools/list` and `/api/sessions/batch`, and telemetry.factory.ai was called: not let out. The EU and `prem` hosts are from its documents.

### Junie, `junie`, 26.12.2 (4327.12), GitHub release zip, RUN through the host by key
- `JUNIE_API_KEY`; no sign-in by us (`signInEnds: null`, `keeps: []`), `signOut: null`. Java takes the home from the user list, so `JAVA_TOOL_OPTIONS=-Duser.home=`; it trusts only its own store.
- Asked by ACP (`--acp=true --agent-mode=chat --allowed-tools=none`): the model is offered `answer` and `submit` alone. Its `--output-format=json-stream` failed in this lab ("Failed to pass user review after 6 attempts"), since the stand-in gave text there and no call of `answer`.
- Lines: chunk with `_meta.junie.phase:"final_answer"`, result `{"stopReason":"end_turn","usage":{"inputTokens":45,"outputTokens":25,"totalTokens":80,"cachedReadTokens":10,"cachedWriteTokens":0}}` (cached apart). A failure is a chunk with `phase:"commentary"`, then `stopReason:"cancelled"`: `Junie: The model response exceeded its output token limit. Try again.` (no text of the answer comes); `` Junie: The model `x` does not exist ``. 401 or no key: error -32000 `Authentication is required before this operation can be performed.` Unknown model: -32603 `Invalid model: nope\nAvailable models:..` on `session/new`. 429: a commentary chunk `The model provider is not available right now: it is overloaded or keeps rejecting requests. Retrying for 30s so far; maximum total wait is around 5m.`; its end, and its own words for a spent plan, were not seen.
- Host `ingrazzio-cloud-prod.labs.jb.gg`; resources.jetbrains.com was called for statistics and is not let out.

### Step Code, `step`, 0.1.0, run FROM SOURCE (commit of 22 December 2026) through the host; `known` says `read`
- Its build failed at `generate-models`; run by `tsx` instead. So the released program was never seen, which is why `known` is `read`.
- `step login --no-browser` at a terminal: `Select a login method:`; `1` picks its plan; page `https://platform.stepfun.com/cli-login-remote?flow_id=..`. Refused: back to the choices (`sign-in-refused`, seen). Kept `.stepcode/auth.json`, and `.stepcode/step-login.json` by the source (the lab's run wrote only the first). Hosts: `/api/stdhttp/v1/cli-login/`, `api.stepfun.com/step_plan/v1/`; it also asked `api.stepfun.com/v1/models/..` and `dl.stepfun.com/steppage-mcp/p/install.sh`, not let out.
- ACP with `--no-tools` and others: TOOLS `[]`; no use; a cut answer ended as `end_turn`, though its source has a mapping of `length` to `max_tokens`: hence `statesEnd: false` (`whole: null`, seen after the change). It also sent the model a request of its own ("You are a context summarization assistant"), twice. 429: it tried past 180 s (`time-limit`). An unknown model was answered by the stand-in. 401: `signed-out`.

### MiMo Code, `mimo`, source of 23 December 2026 and npm `@mimo-ai/cli` 0.1.18, READ ONLY
- The npm package is a launcher that fetches the program from Xiaomi's host at first run: not to be had here.
- `mimo auth login --provider xiaomi`: `Browser didn't open? Use the url below to sign in:\n<platform.xiaomimimo.com/authorize?pk=..>`; a code is pasted, three tries: `Decryption failed, please retry (2 attempts left)`, `Decryption failed, max retries reached`; `Login successful`, `Done`. The code holds the key, sealed to the program. It waits 5 minutes (`signInMs`). It ends well in every case, so the file is looked for: `.local/share/mimocode/auth.json`, under `xiaomi` or `xiaomi-token-plan-{cn,ams,sgp}`.
- ACP: `stopReason` is always `end_turn` (`statesEnd: false`); use with `cachedReadTokens` apart. Logout is a choice from a list at a terminal: `signOut: null`. Its config is strict: `share` was taken out for that.

### Oz, `oz`, source of warpdotdev/warp, READ ONLY
- `oz login`: `To log in, open this URL in your browser:\n<url>` or `To log in, visit <url> and enter this code: <code>`; `Logged in successfully`. Without a keyring, a file `<service>-User` in `.local/state/warp-terminal/`. Key: `WARP_API_KEY`.
- `oz agent run --output-format=ndjson --prompt=..`: `{"type":"agent","text":".."}`, `tool_call`, `tool_result`, `tool_canceled`, `tool_error`, `{"type":"system","event_type":"run_started",..}`. No switch for its tools was found: `container-only`. No end or use is stated but its exit.

### The four keys
- **Amp** `AMP_API_KEY`: 0.0.1797955246 RUN: the key was sent as a bearer to `ampcode.com/api/internal?getUserInfo`; the stand-in had no answer to that, so no answer by key was seen (`program-failed`).
- **Cursor** `CURSOR_API_KEY`: READ, in its documents. **Tabnine** `TABNINE_TOKEN`: READ, a personal access token, first over a sign-in. **Devin** `WINDSURF_API_KEY`: READ, in `devin-cmds.md` ("The ACP server reads credentials from `WINDSURF_API_KEY` if set"); that a personal access token may be the key is from the page on those tokens, which names no variable.

## Decisions, with reasons

- A key lies in `.program-key`, written by `curl` into a `sh` of the program's user; `sh` reads it into the environment and becomes the program: it passes neither our code nor a list of arguments. `process.mts` finds a program's processes by `grep`, since an environment may now hold a key.
- `forget` or sign-out of a key does not run the program: a key is withdrawn at its provider's.
- `plain` puts U+200B before a prompt that begins with `/`: OpenCode and Junie took `/init` and `/help` for commands, a line's end before it did not help, U+200B did (seen on both).
- `endOf` tells "over the output token limit" as a cut answer and not a failure. `reasonOf` learned `sign in to` and `not configured`.
- `words`: Kimi's guideline on "personal interactive use only" and two sentences of OpenCode's terms, read 24 December 2026. The terms of the others were fetched and searched by words such as "automated"; their rows have none.

## Doubts to look at

- The row says deepseek-harness `0.3.0` while the lock has `0.3.0-rc.4`: the host's health reads the version as `0.3.0`.
- Kimi's `program-failed` on a 401 whose refresh still works; Step's and Junie's waits at a 429; Poe's sign-in that does not end on a bad code.
- The denied or failed sign-in went through the host for step-code alone; the others' were seen on the program only.
- Two commands of the writer were refused by the permission check: a removal by a path in a variable, and one that held a link over `/dev/null`. It went on with new folders, and without that link.
