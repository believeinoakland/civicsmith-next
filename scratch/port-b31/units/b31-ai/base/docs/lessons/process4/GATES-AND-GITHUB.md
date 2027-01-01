# How Process4 made rules bind, and what civicsmith-next should carry

20 December 2026. Source: the read-only clone of `neobobkrause/process4` at 991ec12 (paths below are in it unless they start `civicsmith-next/`), read as data. Builds on `civicsmith-next/docs/canon-index/P4-GATES-STUDY.md`, which covers permission rules and hooks; this report covers CI, the tool and GitHub's settings. **P** = proven: read in code or config, or measured and recorded. **I** = inferred, including statements about GitHub's behaviour that come from general knowledge and not from Process4's files. Three facts about civicsmith-next were read live on 20 December through `gh api`, and are marked **P (live)**.

---

## 1. The gates Process4 ran: where each ran, and what failure it answered

### 1a. In CI (GitHub's required run)

| Gate | Where its code came from | What it refused | The failure behind it |
|---|---|---|---|
| **Records-check** (`p4 self-test verdict`) in `tool-tests`, the process repository's required run | **The head's tool**: `node tool/p4.mjs self-test verdict` (`.github/workflows/tool-tests.yml:113`) | A ready PR without a SHA-bound record comment showing that every suite the change needs passed at the head (`tool/lib/selftest.mjs:188-213`) | Tests run twice: in the session, then on GitHub. Bob: "there's no reason for tests to be rerun on github" (`process/decisions/records-check.md:17-21`, 4 Dec). **P** |
| **Product verdict** (`p4 run verdict`) in `module-tests`, each product's required run | **The base's process version**: the run reads `process.json` at the base commit and clones the tool at the commit it names (`shims/module-tests.yml:40-67`; `build/01-the-tool-and-the-required-run.md:66`) | A ready PR without a `pass` or `none` verdict comment for the present head (`shims/module-tests.yml:103-110`) | The same. Also a 45-minute run limit that cancelled tests that had passed (`process/decisions/job-tests.md:57-66`). **P** |
| **Governing-document and discipline gate** (`p4 doc check --strict --base`) | **The base's tool**, from a worktree of `HEAD^1`. Where the base has no `docgate.mjs`, the head's tool runs once as a bootstrap (`tool-tests.yml:81-91`) | A governed text that grew, restated another text (any run of 8 words), had two homes for one subject, or a stale map (`process/research/discipline-gate-04dec.md:21-37`) | Start reads growing: PROCESS's went from 43,430 to 69,391 bytes in a week, and changes removed 9% of the bytes they added. Bob: "Rules aren't followed. Gates must be." (`process/decisions/discipline-gate.md:111-123`). **P** |
| **Sizes gate** (`p4 sizes --strict`) | **The head's tool** in the process repository (`tool-tests.yml:96`); the base's in products (`shims/module-tests.yml:102`) | A text over its maximum, or a role's start read over its budget | The same growth (C3 and N1). **P** |
| **Process-change gate** (`p4 gate verdict`) | **The base's tool** (`tool-tests.yml:136-141`). Bob's approvals file is fetched **from main at run time**, not from the run's merge commit (`tool-tests.yml:127-131`) | A PR touching `tool/`, `service/`, `shims/`, `.github/workflows/`, `design/`, `build/` or `starting_texts/`, unless `process/approved-changes.md` on main holds Bob's fixed-form line naming the exact head commit, plus an audit record when his line asks for one (`tool/lib/gate.mjs:13-19, 56-76`) | Bob, 14 Dec: the approval process "has been compromised and needs to return to the gate that it was designed to be" (`process/decisions/process-gate.md:25-28`). In force from 15 Dec, PRs 869 and 870 (`process-gate.md:7`). **P** |

The required run also had to report on **every** PR, "so that none is left waiting for a run that never reports" (`tool-tests.yml:1-3`). It passed a draft at once (`tool-tests.yml:22-25`). **P**

### 1b. In the tool, during the session

None of these were walls. A session could bypass any of them by not calling `p4` (`process/decisions/admin-tool.md:16-21`: the tool is "held by text"). **P**

- **`merge`.** It merged by REST with a merge commit, guarded by the head SHA (`build/01-the-tool-and-the-required-run.md:13`). It refused merges:
  - while Bob's stop stood (A5);
  - while a notice for the module waited;
  - while a job of a provider was still open.

  It waited a minute between merges (`build/01b-the-commands.md:18`; `build/01-…:34`). It left the required check to GitHub: "whether the required run passed is GitHub's rule, which the tool does not repeat" (`01b:18`). **P**
- **`test`.** It merged the base in before testing, so tests ran on what would merge (`process/decisions/job-tests.md:14-19`). A failure put the PR back to draft "so a check that passed at that head earlier cannot merge it" (`job-tests.md:23-24`). **P**
- **`ready`.** It marked a PR ready only on a recorded pass or `none` at the head (`job-tests.md:51-52`). **P**
- **`state write`.** It refused a handover over 8,000 bytes (`discipline-gate.md:103-104`). **P**
- **`check`.** Two refusals ran as part of a module's tests (`process/decisions/check-refuses.md:5-9`). **P**

### 1c. In GitHub's settings

Section 2 covers these.

### 1d. In Claude Code and in text

- An `ask` rule on `process/approved-changes.md` (prior study, §1).
- The CLAUDE.md approvals limited what a session could do to a workflow: never rename a required job, never widen its permissions, never add `pull_request_target` (`CLAUDE.md:7`). Those limits were judged only by the auto-mode classifier.
- One test pinned part of this for the product shim: no `pull_request_target`, no `: write` permission (`tool/test/build-verdict.test.mjs:66`). **P**

---

## 2. How Process4 configured GitHub

| Setting | Value | Source |
|---|---|---|
| Ruleset on **all branches** | Restrict deletions; block force pushes; enforcement Active; bypass list empty | `process/lanes/civicsmith/settings-checklist.md:48-50`. **P** |
| Ruleset on **`main` and `p4-tranche`** (products) | Require a PR with **0 approvals**; merge commit only; require status check `module-tests` from the GitHub Actions source; bypass list empty | `build/04-the-trial.md:137`; `settings-checklist.md:59-63`. **P** |
| Ruleset on process4's `main` | Required check `tool-tests`, 0 approvals | `coordination/trial/setup_log_19nov.md:6, 9`. **P** |
| "Require branches to be up to date" | **Off** | `setup_log_19nov.md:11`. **P** |
| Merge methods | Merge commits only; squash and rebase off | `settings-checklist.md:21-22`. **P** |
| **Auto-merge** | **Off.** The tool merged, after its own holds (stop, notices, provider order) | `settings-checklist.md:23`; `01b:18`. **P** for "off"; **I** for the reason, which no file states |
| Auto-delete head branches | Off | `settings-checklist.md:24`. **P** |
| Actions token | Read-only; "Allow GitHub Actions to create and approve pull requests" off | `settings-checklist.md:29-30`. **P** |
| Merge queue | **Never used.** "Merge queue" in Process4 means the tool's own view of the order in which ready jobs merge (`process/decisions/admin-tool.md:5-7`) | **P** |
| CODEOWNERS | None. CLAUDE.md and `.claude/settings.json` were "his alone to merge" by text and auto mode, not by GitHub | `process/lanes/gate/design.md:123-130`. **P** |

**Who could merge.** Sessions could merge, as the second account `believeinoakland`, without review once the required check passed. Bob's account was another (`process/lanes/gate/design.md:150`; `setup_log_19nov.md:10`). **P**

**Cost in speed of the GitHub settings themselves: none was recorded.** Twenty trial merges, 18 of them under the ruleset, met "no refusal by the permission checker or by GitHub" (`setup_log_19nov.md:19`). **P**

The costs came from the tool's own pacing and from how the required run was designed:
- "ARCH #79 waited 830–917 s per merge while GitHub refused nothing" (`civicsmith-next/docs/lessons/WEAKNESSES.md:70`). **P**
- "ARCH #15 held nine ready jobs for about 40 minutes" because of merge-order waits (`WEAKNESSES.md:77`). **P**

**What broke or was worked around:**
1. **A required check name that no run reports blocks every merge.**
   - The check was first typed as "tool-checks"; the run reports "tool-tests" (`setup_log_19nov.md:9`).
   - A product's old ruleset still required Process3's `gate`, which nothing produced. That blocked the merge into main until Bob changed it (`process/lanes/civicsmith/research/starting-a-product.md:24, 69`).
   - The check was made required only after it had reported once. Requiring it before its first run was "not tried" (`starting-a-product.md:24`). **P**
2. **A PR opened before main had the workflow got no run.** With "up to date" off there is no Update branch button, so the fix was to close and reopen the PR (`setup_log_19nov.md:11`). **P**
3. **Draft-pass races.** Because a draft passed at once, three things went wrong. **P**
   - A run that saw the PR as a draft passed it after it was marked ready, with no test run. PR 205 merged while its real run was still going (`process/research/draft-run-passes-ready-pr-23nov.md:6-20`).
   - `concurrency` with `cancel-in-progress` and the `edited` trigger meant that any edit to a title or body cancelled an hour-long run (`draft-run-passes:44-60`).
   - A cancelled run left a failed line on the head commit (`setup_log_19nov.md:16`).

   The fix was to read the live draft flag and head through the API (`shims/module-tests.yml:73-86`; `job-tests.md:7-10`). The trigger list, `edited` included, stayed as it was, pinned by a test (`tool/test/build-verdict.test.mjs:65`).
4. **A stale merge ref.** The run's `HEAD^1` is the base inside GitHub's `refs/pull/N/merge`. GitHub did not refresh that ref for a PR that was a draft when main moved, even 20 minutes later. So the gate read main from before Bob's line, and refused (`process/research/gate-stale-base-15dec.md:4-11`). The fix was to fetch the approvals file from the base branch at run time (`tool-tests.yml:127-131`). **P**
5. **The run started before the record existed.** `self-test` then asks GitHub to re-run the head's check (`selftest.mjs:168-180`). This is extra machinery that a records-based design needs. **P**

---

## 3. How "a pull request cannot weaken the check that judges it" was achieved

Two ways. **P**

1. **In the process repository, a worktree of the base.** The required run checks out GitHub's merge ref, runs `git worktree add --detach "$RUNNER_TEMP/base" HEAD^1`, and runs `node "$RUNNER_TEMP/base/tool/p4.mjs" …` against the head's files. Where the base's tool lacks the gate, the head's runs once and the run says so (`tool-tests.yml:83-91, 133-141`; `gate.mjs:5-6`).
2. **In products, a version pinned on the base.** The run reads `process.json` **from the base commit** (`git show "$base:process.json"`), clones the process repository at the commit it names, and runs that tool (`shims/module-tests.yml:40-67`). So a PR "cannot move the version that judges it" (`build/01-…:66`). A change to the shim reaches a product by a second PR, merged after the first, "as the required run judges each by its base's tool" (`build/02d-the-process-config.md:31`).

**Limits, as Process4 itself recorded them:**
- **The workflow YAML always runs from the PR's head.** "The workflow file itself runs from the pull request's head; a change to it is held by his approvals … not by the check" (`process/lanes/gate/design.md:129-130`). A PR could delete the base-tool step. Only CLAUDE.md text, the classifier, and (for a workflow file) the process-change gate stood against that. **P**
- **Not applied consistently.** The records-check and the sizes gate ran the **head's** tool in the process repository (`tool-tests.yml:96, 113`). So a PR could change `suitesFor` and need no suite. **P**
- **The records themselves were not authenticated.** "The self-test record check accepts any comment carrying its mark and does not read who wrote it" (`gate/design.md:148-149`). Process4 accepted this, because the tool "guards against mistakes, not attackers" (`design/06c-the-tool.md:18`). **P**
- **No measured case was found of a session weakening a check to get green.** A search of `process/` and `design/` found such wording only as instructions in audit briefs ("do not weaken or delete a test to get green", `process/research/store-build-audit-15dec/fix-round-4-common.md:47`). Process4 accepted, with no countermeasure, that "a job's tests judge its own work" (`design/10-open-and-unproven.md:100`). **P** for what was searched.

---

## 4. How Process4 kept tests from rerunning

**Mechanism (P).**
- Tests ran **once, in the session**: `p4 test` for products, `p4 self-test` for the process.
- The session wrote a SHA-bound PR comment with each suite's result (`<!-- process4-self-test-record -->` or `<!-- process4-verdict -->`).
- The required run **installed nothing and ran no test**. It read the comment with `pull-requests: read` and passed only where the record named the present head and every needed suite passed (`records-check.md:1-14`; `selftest.mjs:1-15, 188-213`; `shims/module-tests.yml:1-13`).
- Which suites a change needs is defined once (`suitesFor`) and read by both sides "from the same diff, so the session and the gate cannot disagree" (`selftest.mjs:11-12`).

**Carrying a pass across commits (P).** A new commit needs a new record. But `self-test` reruns a suite only where a file in that suite's `when` pattern changed since the commit at which it last passed; otherwise it "checks that pass and carries it" (`selftest.mjs:98-106`). In Bob's words: "Only a pass is carried" (`records-check.md:11, 39-41`). Products carried a record across a change that touched only the uses file or the process version (`job-tests.md:84-87`, "Decision: A").

This is input hashing with one coarse regex per suite. Turborepo does the same thing per package and per task, with hashes it computes itself (**I**).

**What it cost (P):**
- the comment-reading permission, which needed a CLAUDE.md change that Bob merged (PR 576, `records-check.md:20-22`);
- the re-run request (`selftest.mjs:168-180`);
- draft toggling so the run would re-read the record (`job-tests.md:51-52`);
- the races in §2;
- head-versus-merge staleness: tests ran on the head, so the session had to merge the base in first (`process/research/test-on-stale-branch-25nov.md:6-19`; fixed as option B, `job-tests.md:14-19`).

---

## 5. Which gates earned their cost

| Gate | Verdict | Evidence |
|---|---|---|
| All-branch rule: no deletion, no force push | **Worth it.** Costs nothing, and it bound once: it "stopped the 'delete p4-tranche' route" | `starting-a-product.md:18`. **P** |
| PR required, 0 approvals, one required check | **Worth it**, once the check's name was right and the check had reported | §2; `setup_log_19nov.md:19`. **P** |
| Records-check, so no rerun on GitHub | **Worth it in purpose.** Bob ruled for it twice. **Costly in machinery**: comments, races, re-run requests, draft toggles, an unauthenticated record | §2-§4. **P** |
| Discipline gate (never longer, one home) | **Mixed.** It held growth: "every other file … was folded and shrank or stood still". But new sections were allowed as "new areas" and leaked about 14.9 KB. When a version move pushed civicsmith's start reads over budget, "every ready pull request into its tranche fails the same way" | `process/research/start-read-growth-16dec.md:13-16, 21-29`. **P** |
| Process-change gate (Bob's line, base's tool) | **Unproven.** It ran about one day before the repository was abandoned. In that day it needed a stale-ref fix, and one change took three dialogs and seven audit rounds. The audit rounds were the audit's cost, not the gate's | `process/research/finishing-a-change-15dec.md:8-11`; `gate-stale-base-15dec.md`. **P** |
| Tool's merge-order and notice holds | **Cost more than they saved.** They held nine ready jobs about 40 minutes and control-plane six hours. The store version had a latent bug in the unsafe direction: it read empty uses, so it would have merged before providers | `WEAKNESSES.md:77`; `process/research/merge-gate-uses-source-01dec.md:9-31`. **P** |
| Tool's merge pacing | **Cost more.** 830–917 s per merge while GitHub refused nothing | `WEAKNESSES.md:70`. **P** |
| A5 stop gate in `merge` | **Over-broad at first.** It refused the PR that recorded Bob's stop; it was narrowed to jobs | `process/research/stop-gate-over-broad-02dec.md:8-15`. **P** |
| `check`'s refusals | **Over-broad at first.** On real code it "refused nearly every module" and was narrowed to what a comment states | `check-refuses.md:31`. **P** |
| Deny lists and Stop hooks | Cost more (the prior study, §2) | **P** |

**Pattern (I).** What earned its cost was set on GitHub, mechanical, and asked nothing of the session's judgment: rulesets, and one required check that always reports. What cost more were waits and holds that a session's tool imposed, and any gate whose input could go stale: a draft flag taken from the event, a merge ref, the version a budget was measured against.

---

## 6. For civicsmith-next

**Its state, read live on 20 December through `gh api` (P (live)):**
- The owner is a **User** account, `believeinoakland`, which is also the account sessions act as.
- The repository is **private**, so rulesets and branch protection answer "Upgrade to GitHub Pro or make this repository public".
- `allow_auto_merge: false`; merge, squash and rebase are all allowed; `delete_branch_on_merge: false`.
- PRs are opened by `believeinoakland`. PR 22, the CLAUDE.md change, was merged by `neobobkrause`, which is Bob.

So sessions and Bob are different identities, which makes a code-owner rule usable (see A). The only workflow today, `canon-tool.yml`, has a `paths:` filter, so it cannot be the required check.

### A. Rulesets (exact; to be applied by Bob, or with a token he grants, once the repository is public)

CLAUDE.md forbids sessions from changing rulesets, and the session proxy refused `/collaborators`.

**Ruleset 1, "main"**, target branch, `~DEFAULT_BRANCH`, enforcement **active**, **bypass list empty**:
```json
{"name":"main","target":"branch","enforcement":"active","bypass_actors":[],
 "conditions":{"ref_name":{"include":["~DEFAULT_BRANCH"],"exclude":[]}},
 "rules":[
  {"type":"deletion"},
  {"type":"non_fast_forward"},
  {"type":"pull_request","parameters":{"required_approving_review_count":0,
    "require_code_owner_review":true,"dismiss_stale_reviews_on_push":true,
    "require_last_push_approval":false,"required_review_thread_resolution":false,
    "allowed_merge_methods":["merge"]}},
  {"type":"required_status_checks","parameters":{"strict_required_status_checks_policy":false,
    "do_not_enforce_on_create":false,
    "required_status_checks":[{"context":"ci","integration_id":15368}]}}]}
```
- 0 approvals and a merge commit only, as Process4 had (**P**, §2). `integration_id` 15368 is the GitHub Actions app (**I**).
- **"Up to date" stays off (`strict:false`).** Process4 ran with it off and recorded no case of main broken by two PRs that each passed (searched, §2). With auto-merge, a strict policy would leave every other open PR "behind" after each merge, needing an update and a new run, with no measured failure to justify it (**I**).
- **Code-owner review** binds Bob's final merge of the root CLAUDE.md and `.claude/settings.json` on GitHub itself, at no cost to any other PR. Add `.github/CODEOWNERS`:
  ```
  /CLAUDE.md @neobobkrause
  /.claude/settings.json @neobobkrause
  /.github/CODEOWNERS @neobobkrause
  ```
  - A session may then turn on auto-merge for such a PR. The PR waits for Bob's approval, and that approval becomes his final act. A push after his approval dismisses it.
  - This works only because sessions act as `believeinoakland` and Bob as `neobobkrause`: an author cannot approve their own PR.
  - **I**: whether rulesets apply code-owner review with 0 required approvals is not certain. Verify with one test PR that touches CLAUDE.md.
  - Process4 held these files by text and the classifier alone, and never measured that hold (`gate/design.md:123, 156`). This rule replaces that unmeasured hold with a mechanical one.

**Ruleset 2, "branches"**: target branch, `~ALL`, rules `deletion` and `non_fast_forward`, bypass empty.
- It makes CLAUDE.md's "never force-push … or delete a branch" bind, as Process4's all-branch rule did (**P** that it bound once, §5).
- Cost: GitHub's own auto-delete of head branches would be refused (**I**), so keep auto-delete off. If Bob prefers tidy branches, drop this ruleset; Ruleset 1 still protects main.

**Ruleset 3, "tags"**: target tag, `~ALL`, rules `deletion`, `update` and `non_fast_forward`, bypass empty. It makes "never delete a tag" bind, at no cost.

**Repository settings:**
- Allow merge commits **on**; squash **off**; rebase **off**.
- **Allow auto-merge on** (it is off today).
- Automatically delete head branches **off**.
- Actions workflow permissions **read-only**; "Allow GitHub Actions to create and approve pull requests" **off**.

**Merge queue: no.**
1. It needs an organization-owned repository, and this one is user-owned (**I**).
2. It runs the required check again on a temporary merge of main and the queued PRs, triggered by `merge_group`. With the Turborepo cache, tasks whose inputs are unchanged would hit the cache, but every merge would still pay a runner start, an install and a cache restore, serially (**I**).
3. Its one benefit is catching semantic conflicts between PRs that merge close together. Process4 never recorded one (§2).

**Turning off the old check.** `canon-tool.yml` must never be required: a path-filtered required check never reports on other PRs (Process4's lesson, `tool-tests.yml:1-3`). Fold its test into the Turborepo tasks, or leave it unrequired.

**Order.** Land `ci.yml`, let `ci` report once on a PR, then add Ruleset 1. Type the name `ci` exactly (lessons in §2, item 1).

### B. One required, always-running `ci` workflow

```yaml
name: ci
on:
  pull_request:
    types: [opened, synchronize, reopened]   # no edited, no ready_for_review, no draft skip
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-${{ github.event.pull_request.number || github.sha }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
jobs:
  ci:                                      # the required check's name; no paths filter, no job-level if
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      TURBO_API: ${{ vars.TURBO_API }}     # the R2-backed cache endpoint (§6 item 123)
      TURBO_TEAM: civicsmith
      TURBO_TOKEN: ${{ secrets.TURBO_TOKEN }}
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0, persist-credentials: false }
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .node-version, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - name: checkers, from the base's code
        if: github.event_name == 'pull_request'
        run: |
          git worktree add --detach "$RUNNER_TEMP/base" HEAD^1
          c="$RUNNER_TEMP/base/tools/checks/run.mjs"
          [ -f "$c" ] || { echo "base has no checkers: the head's run once" >> "$GITHUB_STEP_SUMMARY"; c=tools/checks/run.mjs; }
          [ -f "$c" ] && node "$c" --root "$GITHUB_WORKSPACE" || true
      - run: pnpm turbo run typecheck lint test --affected
```
Notes on the trigger and the draft handling:
- Process4 passed drafts at once, and that caused PRs to pass without tests and to merge while their real run was still going (§2, item 3).
- So **test drafts like any PR**. The Turborepo cache makes that cheap.
- Drop `ready_for_review`, which only re-tests the same SHA (**I**).
- Drop `edited`, which cancelled hour-long runs (**P**, §2).
- The `[ -f "$c" ] && … || true` line is only a placeholder until `tools/checks/` exists. Once it does, remove `|| true` so that a checker's failure fails the job.

**On push to main**, the same job runs. When main had not moved under the PR, every task hits the cache, so the cost is about a runner start (**I**). When main had moved, it runs exactly the combinations of code that were never tested, which is not a rerun. It catches the semantic conflict that "up to date: off" allows, without holding any PR. It is also where item 184's publishing of a merged change's citations would go.

**Its cost is bounded and every part is disclosed:**
- no extra job;
- no extra required check;
- nothing that blocks;
- nothing that runs again on a red main except the failing task.

Process4 had no such run. **I**: this is a recommendation, not a carried practice.

### C. Should `ci` run from the base's code?

**No for tests, type checks and lint.**
- They must judge the head's code, and Turborepo's hash of the head's inputs is what makes "no test that has passed runs again" true (`civicsmith-next/docs/engineering/CODING-STANDARD-PROPOSAL.md:141-149`).
- Their configuration (`turbo.json`, `biome.json`, `tsconfig`) is the head's, as is the workflow YAML itself (`gate/design.md:129`).

**Yes, but only for the small custom checkers.** That is the tier-order check (`CODING-STANDARD-PROPOSAL.md:199`) and any canon or citation structure check, kept as dependency-free scripts under one folder.
- Run them from a worktree of `HEAD^1`, with Process4's bootstrap fallback (`tool-tests.yml:81-91`).
- Cost: seconds, plus one rule: a change to a checker takes effect from the next PR, as Process4's shim did (`build/02d:31`).
- It stops the cheapest form of "edit the check until it passes". No such case was measured in Process4 (§3, **P** for the search). The weakening is a known habit of the model (**I**). Treat this as a light hold that is honest about its limit, not a wall.

**No base-code gate on CLAUDE.md and settings.** CODEOWNERS (A) does that on GitHub.

### D. Turborepo as the pass record (replacing Process4's comments)

- **Sessions and CI share one remote cache**, and CI computes every hash itself from the checkout. This is stronger than Process4's model, where the session claimed the SHA and the comment's author was never checked (`gate/design.md:148`) (**I**).
- **Only passes are stored**, because Turborepo does not cache a failed task (**I**). That matches Bob's "only a pass is carried" (`records-check.md:41`).
- **What enters the hash:**
  - use `envMode: strict`;
  - put `.node-version`, `pnpm-lock.yaml`, `tsconfig.base.json`, `biome.json` and `turbo.json` among the global inputs;
  - check that the Node and workerd versions are in the hash. Process4 recorded the Node version in its record for the same reason (`process/research/records-check-gate-02dec.md:33, 54-57`). **I** that Turborepo does not include the runtime version unless told.
- **Network and secrets.** The cache's host must be reachable from cloud sessions and from Actions. `TURBO_TOKEN` is the only secret in CI. In a public repository, same-repository PRs receive it and fork PRs do not, which is acceptable under item 192 (**I**).
- **Item 188** (comment-only edits rerun tests) stands until chaining is checked when Turborepo is set up.

### E. The token Bob would grant, if he wants a session to apply A

A fine-grained token with:
- resource owner `believeinoakland`;
- repository `civicsmith-next` only;
- **Administration: Read and write** (rulesets and repository settings, including Allow auto-merge);
- **Contents: Read** and Metadata: Read (mandatory).

CODEOWNERS and `ci.yml` arrive by ordinary PRs. A PR that changes `ci.yml` needs a credential that may push workflow files ("Workflows: write" for a token), per Process4's research (`process/lanes/civicsmith/research/github-token-permissions.md:64, 110-119`). The current CLAUDE.md forbids sessions from changing "repository settings, branch protection, rulesets or permissions", so Bob's instruction would need to cover this one act. **I**
