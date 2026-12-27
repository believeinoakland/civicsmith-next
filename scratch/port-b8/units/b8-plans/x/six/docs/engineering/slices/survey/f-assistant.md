# Slice survey F: the assistant (`slice/assistant`, `fleet/agent`)

Written 22 December 2026 for the contracts of the next tier (harvest map §6 items 200-202). Read-only on the canon and the old code; no test was run in either repository (Bob, 22 December 2026).

**Sources.** The canon by key; `docs/specs/11` whole (cited "11 r40"); `HARVEST-MAP.md` §2, §4 rows, §6 (items by number); the built contracts of `kernel/ops`, `work`, `credentials`, `scheduler`, `authority` (in part) and their source where a claim rests on it; `FOLLOW-UPS.md`. Old code and requirements by module ("old", file:line, or module R-number). The multi-AI design was fetched as `lane/ai-design` ("lane", file and R-number); it is drafts, not rulings, except where Bob's words are quoted there. Lines marked "(inference)" are mine. Section 9 says what was not read.

## 0. The finding in brief

1. The old assistant sat in the middle of the tree: 16 modules import `ai-accounts`, 17 `ai-runs`, 11 `run-rules`, 10 each `ai-use`, `capture-requests`, `answers`. In the new tree it can sit at the **top of the slices with nothing importing it**, because others ask through `kernel/work` and the machine calls ops through the door by name.
2. That holds only if `kernel/ops` and `kernel/credentials` change first. As built, an AI credential sees every project its member joined, whatever the run is over; an op publishes no description a model could use; and nothing below can apply a run's bounds. These are B1-B4 in §3.2.
3. `kernel/work` serves "a package asks, a member hands over, a proposal comes back". It does not serve several proposals for one request, a proposal from a run nobody's package asked for, or a member route that restarts (B5-B7).
4. `slice/assistant` should be two packages: **accounts** (who pays, what is allowed, what it cost) and **the assistant** (the seam, runs, answers, drafts).
5. About 5,800 old lines leave it for other packages: `run-productions`, `extractrun`, `capture-requests`, and the standing half of `answers`.

## 1. Dependencies

### 1.1 Per package

Proposed names: `slice/ai-accounts` is new (split S1, §2.5); `slice/guides` is new (split S2).

| Package | Same tier | Kernel | Foundations and fleet | Evidence |
|---|---|---|---|---|
| `slice/ai-accounts` | none | grammar, store, ops, authority, credentials, scheduler, instance | `civil-time` (days, months), `calc` (money), `signatures` (the signed list), `fleet/agent` (neutral usage and capability types) | old `ai-accounts` imports only record, membership, words (`index.mjs:25-32`); old `ai-use` adds `civil-time`, `ai-accounts`, and `connections`/`retrieval` only for sight (`ai-use/index.mjs:19-30`); signed list `37103q` |
| `slice/assistant` | `ai-accounts`; `inquiry` (the question as it stood, the project's bar); `bias` (the lens in force); `find` (search, observation log); `intake/capture` (a run waiting on a request); `guides` | grammar, store, ops, authority, credentials, scheduler, work, instance | `fleet/agent`, `civil-time`, `calc` (figures in an answer), `passages` (quotes) | `n2q6py` conditions kept; `mfjdra` lens; `d7c9f2`, `cxrek2` one log; `3n1hvc` expiring request; `gaj5pq` guide loaded by kind; old `answers/sentences.mjs:10` parses figures |
| `slice/guides` | none | grammar, store, ops, work | `recognisers` (document kinds), `jurisdictions` | old `reading-guides/index.mjs:39-46`, `library.mjs:10` |
| `fleet/agent` | not a slice | none beyond what foundations use | none, or `runtime-limits` | `qjapzr` holds no record; `5h706m` |

`slice/assistant` does **not** import `slice/content`, `action`, `publication`, `understanding`, `operations`, `network`, `import`, nor any substrate dimension. The model reaches their ops through the door by name (§1.2). It imports a slice only where its own code needs a typed answer to open, judge or resume a run.

### 1.2 How the assistant calls ops without importing every slice

`kernel/ops` already settles most of it. `fleet/agent` presents an AI credential at the door; `serve` finds the op by name, admits by class and parses (`ops/contract.ts:528-566`). `offered(ops, ctx)` lists what the class may call. So nothing imports the owners. `call` cannot be used for this: it refuses a package not declared as a dependency (`not_a_dependency`), which is right.

Three things are missing:
- **What to tell the model.** `OpDescription` has name, owner, classes, nature, weight, applies, target, dryRun, and no purpose or argument shape. Old code kept hand-written tool schemas beside the worker (`agent-model/src/model.mjs:298-448`, `agent-worker/src/ask.mjs:64-95`), a second copy of every op. See B2.
- **Which ops a part may use.** An op admitting the assistant's class is open to every run. Old code narrowed by closed lists held in three copies and compared by tests (`ASK_OPS`, `AI_GRANT_OPS`, `ASK_SCOPE`: `agent-worker/src/ops.mjs`, `credentials/index.mjs:61-66`, `answers` R1). New: one list per part, data in `slice/assistant`, applied by the gate (B3).
- **Names.** `rzqj80` says every use of another package names an item of its contract. A list of op names as text would escape that. At start, the composition root gives the assistant the real op handles for each part; an absent op is a startup defect (inference).

What the old worker called, by new owner. This is the assistant class's surface to check in the other surveys:

| Owner | Reads (old op names) | Proposals received |
|---|---|---|
| `slice/find` | `search`, `searchfields`, `frontier`, `meaningrows`, `explore` (with `traverse`) | log entries (old `airuntick` entries) |
| `slice/inquiry` | `basisversions`, `strengthbarof`, the question, the project's bar, a person tied to a question | suggested account of support (`suggest`) |
| `slice/content` | `reading` (extracted text, a few pages) | passages worth citing, connections (`4dhsem`) |
| `intake/acquisition` | `versionchain`, one page's picture for transcription only | transcription (`t9nges`), proposed readings (`ex1kd2`) |
| `intake/capture` | the state of its own requests | capture request (`rf0e22`) |
| `slice/action` | `plan`, `plans`, `determination`, `consequencesof`, `availableactions`, `action` | plan options (`optionpropose`), text check, reply reading |
| `slice/publication` | `publishededitions` | case account drafts (`m115rj`), what changed (`pkszen`) |
| `slice/understanding` | contradictions, objective and gaps | interview answers (`1kymdt`), planning proposals, status report drafts |
| `slice/guides` | the guide for a kind | a drafted guide (`cg7pwa`) |
| substrate | `standard`, `standardinforce`, `entity`, `entitybyalias`, `resolutions`, `linesof`, `structureat`, `holderat`, `career`, `dutiesof`, `dutyoccurrences`, `money`, `moneyof`, `committedagainstpaid`, `eventsfor`, `timeline`, `calculation` | seven built receivers: `proposeToAnalysis`, `…Money`, `…Norms`, `…Obligations`, `…Organisations`, `…Time`, `proposeForTheme` |

### 1.3 Cycles the old division would carry, and cuts

| # | Old cycle | Evidence | Cut |
|---|---|---|---|
| K1 | `credentials` ⇄ `ai-accounts` | `credentials/index.mjs:39` imports it; `ai-accounts` seals with the credentials' secret | Credentials offers sealing and run credentials and imports no slice. The assistant asks accounts **before** a run credential is made |
| K2 | `ai-runs` ⇄ `capture-requests` | wait source, `ai-runs/index.mjs:304`, `capture-requests/index.mjs:1874` | The assistant depends on `intake/capture` and reads its own requests' ends at its own wake. Capture names no run beyond the caller |
| K3 | `ai-runs` ⇄ `steps` | `ai-runs/index.mjs:178` run holder; `steps` R1 | `slice/inquiry` records a step's doer from the call context (class and caller); it never asks whether a credential holds a run |
| K4 | `ai-runs` ⇄ `bias` | `ai-runs/index.mjs:164` registers runs as work products | `slice/bias` declares a "work formed under a lens" slot; the assistant fills it |
| K5 | `ai-runs` ⇄ `contradiction` | `ai-runs/index.mjs:166` run gate | Dropped: the gate in `kernel/ops` (B3) judges every assistant call |
| K6 | `ai-runs` ⇄ `retrieval`, `promotion` | `:159-171` hidden runs, surfacing step | Dropped: sight travels in the context; a question surfaced by a run is a proposal to `slice/inquiry` |
| K7 | `action-plans`, `plan-work`, `intent`, `case-account`, `wizard-scripts` → `ai-runs` | `action-plans/index.mjs:72`, `plan-work:46`, `intent:41`, `case-account:51`, `wizard-scripts:37` | Each declares a kind of work and calls `askForWork`; none imports the assistant (`y3drm9`) |
| K8 | `run-productions` → content, inquiry, strength, leg-earning, extraction, citation | its imports, `:20-37` | Dissolved: each receiving op lives with its owner (item 236; `b386fv`) |
| K9 | `answers` → every dimension, through `dep("standards")`, `events`, `lines`, `people`, `duties`, `calculations` | `answers/rules.mjs:33-159` | Dropped: the model calls those ops; the answer check works on the reads log (§2.2) |
| K10 | keep-away read by `credentials`, `answers`, `wizard-scripts`, `question-explorer` | their imports | Slot in `kernel/authority`, filled by `slice/ai-accounts` (B4) |

**Not a cycle, watch it:** `slice/action` needs a procedure guide for an action's kind (old `plan-work` and `reading-guides` `procedureGuidesFor`). If guides stay in the assistant, action imports the assistant. That is one reason for `slice/guides`.

### 1.4 Levels (inference)

`ai-accounts` and `guides` at level 0. `fleet/agent` below all. `slice/assistant` after `intake/capture`, `find`, `bias` and `inquiry`, so among the last of the slices. Only edges come after it. Its contract can be written late; the B changes cannot, since every slice's assistant-facing ops rest on them.

## 2. Per package

### 2.1 `slice/ai-accounts` (proposed; today two of `fzfabr`'s four jobs)

- **Canon.** Implements `yext9z` (Which account pays, 12; Keep-away and privacy checks, 4; Disclosure, estimates and cost, 4) and `h0kx24`'s catalog (`bqzj4k`, 10) and connection rules (`r74qrx`, 7). Provisional: `avjdqm` ordered list, `x28xse` checks, `fystn8` disclosure, `6j100t`, `b0zwn2`, `jvp2r2`, `251ejq`, `zt33tv`, `qwxs1r`. Open: `mnm1vy`.
- **The account order.** For a member's act: the project's if it has one, else the member's own, else the team's (`fhxaxx`). The account chosen is the one used. It moves along its owner's ordered list only when it is at its limit or its provider is down (`avjdqm`, `236385`). A use its owner switched off always refuses and never moves. The member is asked only when the payer changes. A move happens only between steps.
- **Two different lists.** The *order of levels* is fixed by rule. The *ordered list* is each owner's own list of accounts, each with its allowed entries in order (lane `draft-ai-accounts` R41, R46). The contract should give them different names.
- **Ops, authored (interface only).** Connect, replace, remove, switch an account; order a list; opt an account in to another owner's list (`avjdqm`) or to joined projects (`4fw3dv`); set the entries allowed at a level, narrowing only (`qqzcdd`); set a privacy check, locked from above (`x28xse`); set team or project keep-away with a reason (`1z1391`); set a switch per use, suggestions and unattended work included (`jhjpfs`); set exploring to No, Ask every day or Yes (`bg3m67`) and answer the day's ask; set a limit or an alert; accept a free tier's warning (`jvp2r2`); acknowledge a recipient (`fystn8`); clear a payer flag (`21djkr`, administrators).
- **Ops, look.** My AI; the team's accounts; a project's AI; the catalog and why an entry is not offered; who set keep-away, when and why, to every member (`1z1391`); use and cost over time, by member and by name to the payer's owners only (`jghyy1`).
- **Typed reads for the assistant only.** Choose the account and entry for an act; the next one after a stop; judge a use against limits; count usage; estimate; the credential for one call.
- **Consumers.** Fetch the signed list, daily (`qwxs1r`; old after two weeks, `k2bt7h`). Implements `d9hd76` and `5mwm51`.
- **Scope and tables.** Head: SPLIT-DESIGN line 41 already puts AI spend there, and authority's sight producer needs keep-away there. Old tables: 11 in `ai-accounts`, 8 in `ai-use`. New needs: account, account order, entry allowance, check setting, switch, limit, use counter, notice seen, acceptance, keep-away, change history, held list. None is exposed.
- **Old surface really used.** `accountFor`, `accountServing`, `aiKeptAway`, `accountUsesOf`; `useCheck`, `countUsage`, `estimate`.
- **Dropped.** The three separate account shapes (member reference, group key, project account) and their 12 ops become one account with an owner. A project held by a sole member's sign-in ends (K2353 of 8 October, overtaken by Bob's words of 21 October, lane AD27, AD28; 11 r42).

### 2.2 `slice/assistant`

- **Canon.** Implements `7rnmsg`, `bhn84k` (its groups except those moved to S1 and S2), `d9hd76`, `5mwm51`. Open entries: `wndgsn`, `145c0n`, `vdg7nx`, `711200`, `dfk3b4` (§7).
- **The one seam (item 83).** One internal function every model call passes, in this order: keep-away; the member's right to the run; the part switched on and passed by the chosen AI; account and entry; recipient disclosed; limits; the estimate accepted. It answers a **lease**: account, entry, part, the ops allowed, and a cap on turns, tokens and time, with an expiry. `fleet/agent` calls no model without a lease and reports usage under it. A run holds one lease at a time; a new one is taken at a step boundary, which is where the account may change. *Tradeoff:* limits are judged per lease, not per turn, so an account may pass its limit by at most one lease; judging each turn would cost a round trip per turn (inference).
- **Two ways in.** (a) *Asked-for work:* the assistant's route in `kernel/work`; `take` opens a run for the member who handed it over (item 256). (b) *Direct:* ask, draft, check a question or project, work an objective, conduct the interview (item 83: conversation does not pass through `kernel/work`).
- **Ops.** Interface: estimate; start; stop; continue after a change of payer; wait, or wait then switch (`236385`); read a run, its log, lens, bar and bounds (`dgrs2v`); progress; ask; draft. Assistant's class: report a step (log entries, bounds spent, usage), finish. Every op of the assistant's class is `look` or `propose`, as ops enforces.
- **Progress.** The door answers one JSON value, so "as it happens" (`gzmswj`) is a cheap progress read the panel polls, carrying step names and counts, never unchecked text.
- **The answer check.** Kept from old `answers` R3-R4: every quote, figure and absence must be bound to something read in this run; a rule comes only from an op (`ba8n5t`, `mm1ddk`). It needs a log of what the run read, kept for the run only. The answer itself is not stored (K1450, quoted in `answers` R14).
- **Runs.** Kept: context, part, conditions, bounds allowed and consumed, status, the account that paid per segment, partial results. Never the transcript (`7z23py`), so a resumed run rebuilds from its log and findings (`trqgam`). Old ceiling on resumable state: 262,144 bytes (`ai-runs` R45).
- **`kernel/credentials` already holds a run** (id, credential, principal, context, opened, closed). The slice keys its own rows by that `RunId` and repeats none of it.
- **Consumers.** End runs whose lease lapsed; wake runs whose capture requests ended (`3n1hvc`, exactly once, phase after capture's drain; old order in `scheduler/index.mjs:105-112`); resume work paused by an outage; explore, behind its bar. `m7q03v` files recalibration under "The assistant"; its owner is `intake/acquisition` (map 651, `calibration`).
- **Registers.** The assistant's route; the gate (B3); the lens slot (K4). It asks `kernel/work` for nothing.
- **Feed.** Its items are typed reads for the feed's producer: a payer change waiting, a provider down, a finished run, the day's explore ask.
- **Scope and tables.** Head, rows carrying their project, fenced by sight. A project run's log lines and partial results are that project's own thinking (`vkf4bz`), and a package has one scope (`PackageDeclaration.scope`), so this is a compromise (Q8). Old tables: `ai_runs`, `ai_run_bounds`, `ai_run_looks` (log moves to `find`), `inquiry_run_surfacings` (moves to inquiry), test-result tables (move to the gate, §2.4).
- **Instructions.** The old pack (`skilldoctrine.mjs` 2,243 lines, `skillpack.mjs` 670) is rendered from what other modules publish. New: Bob-approved rules quoted by code check (`mhtmea`), one layer per part, versioned; vocabularies come from the ops' own descriptions (B2). It holds no gate (`247219`).

### 2.3 `fleet/agent`

- **Canon.** Implements `7xqse6`, `r74qrx`, `9wk9w4`. Settled: `e5y0g4` reached only through the main program's binding; `qjapzr` writes nothing; `yvjrw0` never publishes; `s185ka` absent, the assistant says so.
- **Offers.** (1) A pure wire contract: the lease, the neutral turn, tool, outcome and usage shapes, the closed lists of bounds, endings and parts. `slice/assistant` and `slice/ai-accounts` import these. (2) The worker's surface: run a segment, answer, draft, transcribe, test a connection, version and readiness. (3) The control tables (old `agent-harness`, pure) and the steps. (4) One adapter per provider type.
- **Direction.** It imports no slice. Op names reach it in the lease, never from its source.
- **Provider credentials.** Passed in the binding call from the main program, for one call, and only where the account needs one. Never answered at the door. The old lane had an op, `aicredential`, for the worker to fetch the secret (`draft-ai-accounts` R65); any holder of an AI credential could try it. Not carried.
- **State.** A segment's transcript and a provider's health may live in its own storage object. Losing them costs a retry, never a result.
- **Answers `77eh8j` for this member:** its *contract* is pure and sits with the foundations; its *worker* holds transient state only. The tier rule needs only the contract to be pure (inference; to join with the other four members' answer).
- **Old lines.** 8,275 of source in the five folders: `agent-harness` 1,875, `agent-model` 1,023, `agent-runner` 1,079, `agent-steps` 1,700, `agent-worker` 2,598.

### 2.4 Work the canon names and no package owns

The canon has no package for these, and `185jqm` says the fleet has five members:
- **The first test gate** (`nyh9e4`, `17dm6j`, `1rzmzs`): item bank, scorer, pass marks, published results. Lane `draft-ai-gate`.
- **Civicsmith's small service** (`37103q`): publishes the signed list, receives sealed results. Lane `draft-ai-issuer` estimates 600-900 lines.
- **The locked test container** for a team's unlisted AI (`jg6v82`, `zt33tv`). Lane `draft-agent-runner`.

A part reaches members only after its AI passes the gate (`nyh9e4`). So the gate's scorer, bank and first measuring run stand **before** any part of the assistant in the beta. The list may ship with the release and be fetched from a fixed address. The container and team results can follow (Q9).

### 2.5 Splits

| # | Seam | Why |
|---|---|---|
| S1 | `slice/ai-accounts` (old `ai-accounts` 2,215 + `ai-use` 1,310 + the catalog, which the lane puts at 1,200-1,600) from `slice/assistant` (`ai-runs` 3,812, most of `run-rules` 2,486, the pack 2,913, `answers` less its standing half 1,380, `question-explorer` 1,159) | Different reasons to change: money and permission, against runs. Accounts reads no slice, so it can be built early. Keep-away must be fillable before any slice serves the assistant. The seam stays in `slice/assistant`, so item 83 holds |
| S2 | `slice/guides` (1,156) | A guide works by hand without AI (`ex610y`), and action reads it. Answers `wfft93` |
| — | `fleet/agent`: no split | One worker, one job |

Bob described one package with four jobs (17 December, §6 item 6). S1 keeps the four jobs and puts two in a package of their own. The coordinator should tell him in a line.

### 2.6 Leaves the assistant

| Old | Lines | To | Reason |
|---|---|---|---|
| `capture-requests` | 2,599 | `intake/capture` | Members, link sweeps and investigations file requests too (its importers); the canon's request is capture's (`rrsk3k`). Its records-request part (`recordsRequestOpen`, table `records_requests`) goes to `slice/action` (inference; join with that survey) |
| `run-productions` + `extractrun.mjs` | 2,239 + 429 | `inquiry` (suggest), `content` and `acquisition` (readings, passages), `understanding` or `inquiry` (bearing notes) | Item 236 |
| `answers/standing.mjs` | 550 | `slice/operations` (or `inquiry`) with a "read what is new" slot the assistant fills | A standing question runs without AI (`1y40v2`, `bk8xbg`); the AI only reads what is new (`s7qamn`) |
| `run-rules` test bar, test set | 184 | the gate | §2.4 |
| `signin-door` | 343 | dropped | Its Claude sign-in relay belongs to the parked container (K3718 (2)) |

## 3. Slots, and changes needed below

### 3.1 FOLLOW-UPS' table

None of the "Who fills what" rows is the assistant's to fill. It offers no hypothesis test, timeline or trigger source. It fills three slots proposed here: the gate (B3), keep-away (B4, by accounts), the lens (K4).

### 3.2 Changes to packages below

| # | Package | Change | Why, and what I checked |
|---|---|---|---|
| **B1** | `kernel/credentials`, `ops`, `authority` | **A run's credential carries its run's context, and sight is narrowed to it.** One credential per run. `ResolvedCaller` gains the context; the producer answers no project for a question's run, and only that project for a project's run | `4d7cme`: "a run over a question consults no project". Today `sight.ts` gives the assistant `memberSight(...)`, every joined project, and the resolver never looks at the run (`resolver.ts`, `aiCredential`). A run over a shared question could read a confidential project |
| **B2** | `kernel/ops` | An op that admits the assistant's class states a purpose and an argument shape as data, returned by `describeOp` and `offered` | No field exists. Without it every slice's tools are written twice |
| **B3** | `kernel/ops` | One registered **assistant gate**, asked at admission for every assistant-class call, before the parser: is the run live and its member's, is this op in its part, is a bound spent. Codes foreign, as the resolver's are. Absent gate: refuse the class | `7rnmsg`, `weerrh`, `h4q6j7`. Below the slices nothing can judge a run. The credential's `scope` text is stored and never enforced (spec 11, "not placed"). Replaces K3, K5 and `runGate` |
| **B4** | `kernel/authority` | A slot for keep-away: the projects kept from AI, removed from an assistant's sight; and whether the team is kept away, refusing the class | `hjk254`, `c93069`, `1z1391`. No package mentions keep-away. Subtracting the project from sight is exactly `c93069`: its own material goes, what it shares stays |
| **B5** | `kernel/work` | Several proposals per request, each with its own id; `Acceptance` names the proposal | Built receivers key by request and **replace**: `ON CONFLICT (request) DO UPDATE` in money, time, analysis, organisations, obligations. The assistant proposes several passages or lines at once (`4dhsem`, `m3dd1t`); the last would erase the others. Norms already mints its own id |
| **B6** | `kernel/work` | `Proposed.request` may be absent for a run a member started directly | A run from the panel has no request; the seven built receivers refuse it (`parseWorkRequestId`). With B5, the proposal's id is what is accepted |
| **B7** | `kernel/work` | Give the member's route its hand-over at registration, not with each request | The route keeps requests durably but a function cannot be. After a restart it holds none until a new request arrives (`work/src/kernel.ts`, `#handOverTo`'s comment admits "through the hand-over given with any request") |
| **B8** | `kernel/work` | A shared mark for text that began as a machine draft: draft id and whether edited | `711200`: "the record keeps that a text began as a machine draft and whether it was edited". `Uptake` covers held proposals only; a draft placed in a field has no carrier |
| **B9** | `kernel/credentials` | A way for `slice/assistant` to open a run **for a member, in that member's call**, and to issue short-lived bearers for that same run credential, one per segment | `openRun` admits only the assistant's class, but a run starts at a member's act (`fxg4qc`). The secret is answered once and held as a digest, so a resumed run has nothing to present. Old code minted a new credential per segment (`credentials` R63), against `fxhvg0`. Bearers of one credential keep both rules |
| **B10** | `kernel/credentials` | The slot for judging a question's id, filled by `slice/inquiry` | Its contract says "until the package that owns questions registers a check", and offers no register function |
| **B11** | `kernel/credentials` | Seal a secret for an owner, and unseal it for one call | It keeps only digests. Three owners need reversible secrets: a provider sign-in token, outside services' keys, and file safety tools' (`KEYED_SERVICES`, `security:<tool>`, old `credentials/index.mjs:70-72`) |
| **B12** | `kernel/credentials` or `authority` | Confirm the caller's password, for other packages | `7gsw18`: "Connecting an account always asks for the member's password again". `MemberSecrets.confirm` exists, given to authority only |
| **B13** | `substrate/analysis` | Its suggestions switch (`vq7txc`, built with its own table) reads the account's `suggestions` switch | Two homes for "suggestions on for my account". Slot, filled by `ai-accounts` |

B5 and B6 change six or seven merged substrate packages' tables. They are cheap now and dear once slices copy the pattern.

### 3.3 What other surveys' packages owe

- `intake/capture`: the request op for the assistant's class, holding "verbatim in a search result or page the system fetched during the run" (item 170). So the fetch for planning research (`sepgak`) must be capture's own op, which remembers what each run was shown. A page fetched by a provider's own web tool is not "fetched by the system" and cannot support a request.
- `intake/acquisition`: one page's picture to a transcription request, and to nothing else (`g4r999` bars a file's bytes).
- `slice/content`: the text read's page limit for the assistant's class (`g4r999`).
- `slice/inquiry`: whether a member tied a person to the question (`h4q6j7`).
- **The member's route has no named owner.** The canon says "the interface registers" it (`y3drm9`), but it must keep requests, which needs a table. An edge has none by design so far. For the coordinator.

## 4. Protections

| Rule | Enforced where | How it could leak |
|---|---|---|
| No op that accepts, attests or captures (`kh3511`) | `kernel/ops`, built | A receiving op declared `propose` whose handler writes record state. Ops cannot see it; each owner's tests must |
| A run sees its own context only (`4d7cme`, `86wenk`) | B1 | Today: open. Highest severity here |
| A project's skeleton | authority | An assistant's sight carries its member's skeleton list; a run over a question should carry none |
| Keep-away (`hjk254`, `50n2r8`) | team: the gate refuses the class. Project: sight (B4) | A captured document the project was first to fetch is team-wide and stays readable. That is `c93069`, not a leak, but the screen must say so |
| A confidential project's text to a provider | the seam, before the lease | Checks and disclosure are judged on the chosen account, so they must be judged again after every move along the list |
| Privacy checks a project requires (`x28xse`) | accounts | They bind work "directly in" the project; the act must carry its project |
| Members' declared ties, source-to-person links, hidden projects' rows (`gg6zb4`) | each owner, by class | `organisations` does it (`src/ties.ts:194`, answers nothing to the assistant). Counts must exclude them too (old `answers` R2) |
| A hidden project's run | the assistant's reads | Run lists, progress, usage by member "by name" (`jghyy1`): a payer's owner must see cost without a hidden project's name or question |
| Others see that a run is running, not its reasoning (`jyarfw`, `dgrs2v`) | the assistant | The log of a project run, read by a teammate |
| Provider credentials | B11; binding only (§2.3) | Logs, refusals, test bundles. Old suites scanned for a planted secret; keep that |
| Record text as instructions to the model | `fleet/agent` | Record text enters only as a tool's result (old `agent-worker` R61-R62, with hostile fixtures). The gate is the real fence |
| Addresses carrying the record's contents out (item 170) | `intake/capture` | An address "found" by the model. Capture must match its own memory of what the run was shown |
| The minted secret | credentials | `mintAiCredential` answers the secret to the member's session. Used outside Civicsmith's worker, it calls ops with no payer, gate or metering (Q5) |

## 5. What the platform forces

- **CPU binds a segment, not memory.** Measured 25 September 2026 (old `docs/development/INTERFACES.md:1196-1213`, `M-168`): re-sending the transcript each turn costs about 7-10 ms per MB; 120 turns cost about 0.3 s against a 30 s default. The note itself says a turn count is the wrong unit. The lease should cap **bytes re-sent**, with turns as a second bound.
- **Waiting on a model is nearly free** (25 requests held 2 s each: 4.29 ms billed), and at least 160 outside requests in one invocation were accepted. That is a floor, not the ceiling.
- **A segment outlives a request.** The old worker answered at once and ran on in a storage object (`agent-worker` R91). A run lapsed 10 minutes after its last sign of life (`ai-runs` R83). Keep both.
- **Every write holds the storage object's other requests** (`9pdsr5`), and this one is the head. Report a step once, with its entries batched, never per turn or per token.
- **Nothing survives in memory** (`p5p0rd`): the lease, the wait for a payer and the wait-then-switch are rows with an expiry.

### Must be checked in the providers' own documentation

I have not guessed at any of these. The lane's figures were read on 17-21 October 2026 and it marks many OPEN.

| Provider side | To check |
|---|---|
| Cloudflare AI Gateway | How a stored key is written by API and its permission; whether the application can never read it back; whether one gateway may hold several accounts' keys; how a request says it was paid by the team's key or by Cloudflare's credits (`21djkr`), and how soon; what it logs of a team's content, for how long, and whether that can be switched off |
| Cloudflare Workers AI | Models, prices and free allowance; what usage and which model version the binding reports; image input; whether content trains models |
| Each listed provider | Tool calls and structured output, together and apart; image limits; streaming; error and limit codes with reset times; repeat-safe requests; exact version names and retirement notices; prompt caching rules and prices; retention, training, human review and place of processing, each quoted with page and date (the seven checks) |
| Each subscription plan | Whether its terms allow use through another application at all, and the sign-in flow offered (`6j100t`). Bob's reading that many do "though with restrictions" (lane AD22) must be confirmed plan by plan |
| An aggregator, if listed | Whether the serving host can be pinned and is named in the answer |
| Any provider web search | What it returns verbatim, against item 170 |

## 6. Mode and tests

| Old | Map | Proposed | Reason |
|---|---|---|---|
| `ai-accounts` | DEFER | **REDESIGN** | One account shape for every owner and provider; keep its order, switches, keep-away, history |
| `ai-use` | DEFER | **RESHAPE** | Counting, limits and estimates stand; money by what the plan reports |
| `ai-runs` | DEFER | **RESHAPE** | Bounds, one ending, lapse and wake stand; most of its cross-module registrations go (K2-K6) |
| `run-rules` | DEFER ("lifts") | **RESHAPE, split** | Bounds and endings to `fleet/agent`'s contract; refusals to the slice; test bar to the gate |
| `run-productions`, `extractrun` | DEFER | **REDESIGN, dissolved** | §2.6 |
| `capture-requests` | DEFER, assistant | **RESHAPE**, `intake/capture`, that package's wave | §2.6. The held-address rule is replaced by item 170 |
| `reading-guides` | DEFER | **RESHAPE** | A second member's approval is gone (item 73): `guideReview`'s verdicts become recorded readings |
| `skills` | DEFER | **REDESIGN** | Rules approved by Bob, tools from ops |
| `question-explorer` | DEFER | **DEFER, after the beta's first parts** | Behind two bars (`gws219`) |
| `answers` | DEFER | **RESHAPE**; standing half moves | The answer check is the valuable part |
| `signin-door`, `agent-runner` | DEFER | **DROP** | Claude Code container, parked by K3718. Its locked-container pattern informs the later test container |
| `agent-harness` | DEFER ("lifts") | **LIFT** | Pure (its R8) |
| `agent-model` | DEFER | **REDESIGN** | The neutral shape; its API-key path becomes the first adapter |
| `agent-steps` | DEFER | **RESHAPE** | Op names from the lease |
| `agent-worker` | DEFER | **RESHAPE** | One account shape, no sign-in, no remote route |

**In the beta** (`gws219`, 27 October): asking; drafting; reading unclear pages; checks and plans; the intake interview; the case's account; what a charge or rule means. **Behind bars:** investigating (at most 20% false alarms), exploring (after investigating), extracting (only when a member asks). The control tables carry all; the gate refuses a part not switched on for that AI.

**Tests worth carrying, in outline.** Accounts: the order of levels with each absent; a switched-off use never moved past; keep-away before any account; a locked check; unreadable settings refuse. Use: null is never zero; a day at the zone's edge; counts per payer. Runs: every bound ends a run with its name; a step reported twice counts once; a lapse; wake exactly once; another member cannot stop it. Answers: a quote not read, a figure with no source, an absence with no level. Harness: the whole table walk, purely. Worker: hostile documents; a planted secret found nowhere; refusals unreworded. Of `agent-worker`'s 13.7K test lines, most are wire copies and controls against other modules' sources, which shared types replace.

## 7. Questions

### Technical (the coordinator decides)

- **Q1. Split S1?** `fzfabr` names one package with four jobs. Recommend yes, with a line to Bob.
- **Q2. Where do guides live (`wfft93`)?** Recommend `slice/guides`. Alternative: `slice/content`, whose contract is meant to stay small (`2kkwjm`).
- **Q3. One provider catalog or two (`mnm1vy`)?** Bob: "if appropriate" (17 December), so the test of fit was left to the design. An AI entry carries versions, prices, six part verdicts, seven check answers, a lifecycle and adapter data, and is a signed list only Bob adds to. A file safety tool is chosen by the team from a catalog the canon puts in the file scanner's worker (`sppjdb`), with a data-handling statement and one adapter. What they share is a stated data declaration, who may enable it, and a sealed key. Recommend **two catalogs**, sharing only the sealed key (B11). It answers his condition: one contract would bend both.
- **Q4. Where is a key held?** `b0zwn2` (Bob, 21 October) says a key goes straight to Cloudflare's store and is never kept by the application. The journey step `1yvbjm` (older ruling K1503, 5 October) says Civicsmith keeps the member's account sealed. The later governs for keys. Recommend: gateway for every key, B11's seal only for a sign-in token, and the step reworded.
- **Q5. A minted AI credential used from outside.** `2rav70` lets a member mint one, and its secret is shown. `7rnmsg` (Bob, item 83, 17 December) says every AI call passes the one seam, which an outside tool would not. The old use I found was the panel minting its own run credential (K2976), later moved inside the system (K3027, `credentials` R63). Recommend: never show the secret; B9 replaces it. Letting members connect an outside AI tool would be a new direction, and nothing in the record asks for it.
- **Q6. The team's own AI credential (`gb4xz2`, `fpr392`).** With B9 every run acts for a member. Recommend keeping the "team" principal in the contract and building no use for it until one is named.
- **Q7. Which drafts count as a justification (`dfk3b4`)?** The record nearly sorts them: `581nzs`, `5sn82d`, `7rprh4`. Recommend the test be the **field**, not the kind of draft: an op marks an argument as a member's reason, and the assistant refuses to draft into it. Everything else is a labeled draft.
- **Q8. Scope of runs.** Recommend the head, fenced by project, with the question's words kept as an id and version, never copied. Revisit if the scopes become separate objects.
- **Q9. Owners for the gate, the service and the container (§2.4).** Recommend new package entries: a standalone tool for the gate; the stewards' service for the list (map: distribution); the container and teams' own tests after the beta. Tell Bob in a line, since `jg6v82` and `npzxaq` are settled screens.
- **Q10. Is a new version a suggestion the machine may make (`vdg7nx`)?** `bce683`: "A machine may only add a suggested version". Recommend yes, as a proposal to `slice/inquiry`; close `vdg7nx`.
- **Q11. A standing check over a project (`wndgsn`).** `fxg4qc` allows AI without a member's act only for a standing question and exploring. Recommend not building it; a member starts each check.
- **Q12. The surface for starting and reviewing a run (`145c0n`).** The panel (`jyarfw`), Ask (`m8aegh`) and `dgrs2v` now cover it. Recommend closing it in favor of those, with proposals reviewed on their own subject's screen.
- **Q13. First connections built.** `mcrxm7` makes keys sufficient; the journey offers a subscription first. Recommend Cloudflare's built-in AI and keys first, subscriptions when a plan's terms are confirmed (§5). **Overturned by Bob, 22 December 2026 (§6 item 313): subscriptions, keys and the built-in AI all go into the first build together.**
- **Q14. The lease's size, in bytes and money.** Set by measurement on the new worker.

### For Bob

- **Q15. Must a published case say that AI helped make it (`711200`)?** Checked: the canon, §6, `PRINCIPLES.md` §6 ("I found no rule requiring disclosure at publication"), the old rulings and DECISIONS. Civicsmith always records that a text began as a machine draft and whether it was edited. Inside the team, machine work is labeled until a member takes it up (`nzhmby`), and after that it is the member's. No entry says what a reader outside is told. *Option A:* the case carries one plain line naming what the assistant did, such as "The assistant drafted parts of this account; a member wrote and signed the final text." It is candid, and readers may ask. A critic could use it to dismiss sound work. *Option B:* the case says nothing, since the member stands behind every word; the team can say so if asked. If it came out later it could look hidden. **Recommend A.** It belongs to `slice/publication`'s contract and does not hold up the assistant's.

**Not questions, but Bob's acts later:** pass marks after the first measuring run (`nyh9e4`); the monthly cap on re-tests (`7fj7wj`); each AI added to the list (`89h4n5`); approval of the plain-language rules (`mhtmea`) and of the guide library, or naming someone for it (`gaj5pq`).

## 8. Build risks

1. **The kernel changes come first.** B1-B7 touch four kernel packages and up to seven substrate ones. If slices are contracted before them, every assistant-facing op is written twice.
2. **The gate is a project of its own**, and nothing of the assistant reaches a member without it. The map's 16 modules and 30.5K lines hold none of it, nor the catalog or the service.
3. **"The one seam" is easy to state and easy to pass by.** Transcription, a check run by a consumer, the connection test and the gate's own runs must all take a lease.
4. **Moving between accounts** crosses disclosure, checks, limits, consent and a running step. It is the likeliest home of a wrong payer.
5. **Working without the assistant** (`1s6kfb`, `3f1ekm`): each part needs its by-hand way in another package. No single survey owns that list.
6. **Provider facts age.** Terms and prices read in October may be wrong now; the contract must hold them as data with a date.
7. **Neutral shapes are proven by the second adapter, not the first.** Build two before freezing `fleet/agent`'s contract.
8. **Volume of proposals.** Seven built receivers, and about ten more in the slices, must agree on one pattern: held apart, several per request, labeled, taken up, and counted for the cited ratio (`c3k9hv`), which no package yet gathers.

## 9. Not read

Old `ai-runs`, `run-productions`, `capture-requests`, `question-explorer` and `skilldoctrine` source beyond imports, exports, tables and the lines cited; their requirements in part. The old tests, by file name only. Of the lane: `DECISIONS`, `draft-run-record`, `draft-credentials` and `draft-ai-costs` whole; `draft-ai-accounts` nearly whole; `draft-ai-catalogue`, `-ai-gate`, `-ai-use`, `-agent-model`, `-agent-run-path`, `-agent-runner`, `-ai-issuer` and `WAY-THERE` in part; the rest not at all. `kernel/record`, `instance`, `store` and `dimension` contracts in part. The experience branch's screens and journeys only where cited. No provider's documentation. The other groups' reports did not exist when this was written.
