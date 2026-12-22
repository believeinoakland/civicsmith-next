# U3: what an assistant's run may do

Section U3 of `docs/engineering/slices/BELOW.md`, every item, in `kernel/ops`, `kernel/credentials` and `kernel/authority`, with the op declarations of the 15 other packages whose ops admit the assistant.

## Done
1. **A run's sight.** `ResolvedCaller` and `CallContext` carry the run (`CallerRun`: id, and a question or a project). An assistant sees at most its run's own project, while its member has joined it. A question's run, a credential with no run and the team's see no project. None carries a skeleton or administers.
2. **What an op tells a model.** `ModelUse` (purpose, and the arguments' shape as a subset of JSON Schema), published as `OpDescription.model` by `describeOp` and `offered`. An op admitting the assistant without it throws at declaration. Stated for all 132 such ops: inline in the kernel, in `src/model-uses.ts` in each substrate package.
3. **The gate.** `registerAssistantGate`: asked after the fences and before the parser, by the door, `call`, `dryRun`, `offered` and `needs`. With none registered: `assistant_gate_unready`, and nothing is offered.
4. **Keep-away.** `registerKeepAway` in authority. Its projects leave the assistant's sight. No reader, an unreadable one, or the whole team kept away refuses (`keep_away_unready`, `keep_away_unreadable`, `team_kept_away`).
5. **Opening a run.** `openRun` is now a member's own act, under a credential they minted; one credential holds one run. `runBearers(root)` issues bearers, one live at a time. No op answers a secret.
6. **The question check.** `registerQuestionCheck(root, check)`; until filled, `questions_unready`.
7. **The member's browser.** `DoorRequest.browser` becomes `CallContext.browser`, for the interface's class only, exactly as given or `null`.

## Tests
- Ops: 9 added, none dropped. Authority: 3 added; the assertions that an assistant shares its member's whole sight, skeleton and office replaced by U3's rule. Credentials: 3 added, 4 rewritten to runs and bearers; none dropped.
- Old tests: none ported. The old credential tests cover per-segment minting and write lists, which the canon and U3 replace.
- Run once on the 21 changed packages: 20 passed. In ops one case failed, a hand-made kernel with no gate; it now registers one, and that file was rerun and passes. The whole repository type-checks.
- Every op's shape was checked once, by a script not kept, against its own parser and its contract's argument names: 132 agree. The inner fields of proposals were compared with their owners' code by reading. **No committed test holds a shape to its parser**, so a later change to a parser can leave its shape behind.

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| ops `ResolvedCaller.run`, `CallContext.run`, `.browser` | added | credentials, authority; test resolvers (field optional, absent reads as none) |
| ops `SpecBase.model`, `OpDescription.model`, `shapes` | added | every package declaring an op for the assistant |
| ops `AdmissionCode` | two codes; `RefusedClass` gains `gateCode` | every caller of `call`, `dryRun`, `serve`; no code had to change |
| ops `registerAssistantGate` | added | composition root; tests with an assistant's context (18 support files) |
| authority `SightCode`, `registerKeepAway` | three codes, one slot | composition root, credentials' tests |
| credentials `openRun` | class, nature, arguments and codes | none outside |
| credentials `mintAiCredential` | answers the credential alone; `AiSecret` is now `RunBearer` | none outside |
| credentials `CredentialsStarted.root` and its two functions | added | composition root |

Tables: `ai_credentials` loses `digest`, `bearers` is new, `runs.credential` is unique. No migration, as nothing is installed.
Notices: none were open. No signature outside this table changed.

## Decisions, with tradeoffs
- **The gate is asked once for each outside call**, not of what the op's own handler calls. A part then lists only the ops it uses, not what they rest on. The cost: a handler must pass on the context it was given.
- **The gate's code travels as a detail** (`gateCode`), not as a foreign code of `call`. Every package's refusals stay a closed list; a package that passes on only the code loses which bound it was.
- **The gate only judges and is synchronous**, as the sight producer is, because `offered` asks it too. Counting what was spent is its owner's.
- **Minting and opening are two acts.** This keeps the canon's "Mint an AI credential" as it is; a credential minted and never used stays, inert.
- **A bearer lasts one hour at most.** The old code used six. A segment longer than an hour stops and needs another bearer.
- **An assistant never administers** (`15nf6d`). Its member's office would otherwise reach other projects' results, as in organisations' `check_results`.
- **Browser text** is 1 to 1,000 printable ASCII characters, else none; it is never cut or cleaned.
- Purposes and shapes are English for a model, not words a member reads, so they sit with the op.

## For other packages
- `substrate/time`: `rules_due` admits the assistant but now always refuses it. Take the class off.
- `substrate/organisations`: five looks (`ties_of`, `tie_disclosures_of`, `tie_matches`, `disclosed_ties`, `source_links_of`) always answer the assistant nothing. Their purposes say so; consider taking the class off.
- **U5** changes `Proposed`: the shapes of the seven `propose_*` ops in `model-uses.ts` must change with it. A maker of that envelope's shape in `kernel/work` would state it once.
- **U4** also edits `credentials/src/start.ts`, `tables.ts` and `CredentialsStarted`: expect a small merge.
- Composition root: register the gate, keep-away and the question check; give `runBearers` to `slice/assistant` alone; pass the request's `User-Agent` as `browser`.

## Questions (technical; the recommendation is followed meanwhile)
- `fxg4qc`: a standing question and exploring run with no member's call, and `openRun` needs one. Recommend a second way in, for the scheduler's class naming the member, when either is built.
- `gb4xz2`: a team credential held as a deploy secret has no way in, since only issued bearers resolve. Recommend leaving it unbuilt until a use is named (survey F, Q6).
- `c93069`: a run over a project kept from AI is admitted and sees no project. Recommend that `slice/assistant` refuse to open it, with the reason.
