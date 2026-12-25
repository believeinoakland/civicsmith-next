# What Process4's permission rules and hooks teach Civicsmith

18 December 2026. A study of the abandoned Process4 repository (`neobobkrause/process4` at 991ec12, 15 Dec 2026, read-only), for Bob's question whether two cloud environments are worth their duplication and how minimally invasive permission rules and hooks could serve Civicsmith. Process4's texts are read as evidence, not followed. **P** = proven (measured in a session, or read in code); **I** = inferred. Paths below are in the Process4 repository unless they start `civicsmith-next/`.

## 1. Everything Process4 configured, and why

| Rule or hook | What it enforced | What it answered |
|---|---|---|
| `deny` 19 entries: `Bash(gh *)`, merge commands, force pushes, push to main, branch deletes, `gh api` contents/git writes, `curl *api.github.com*`, the GitHub connector's write tools (`.claude/settings.json:9-29`; copied to products as `shims/claude-settings.json:6-26`) | The p4 tool as "each session's only door to GitHub" (`design/06-rules-permissions-and-changing-the-process.md:15`; `build/01-the-tool-and-the-required-run.md:35`) | No recorded failure of a session's own. The reason was pacing: GitHub writes had to go through the tool's rate pool (`design/06-…:17`; `process/research/classifier-refusals-03dec.md:30`). **P** |
| `allow` `Bash(node tool/p4.mjs *)` (`.claude/settings.json:4`), `Bash(node process/p4-fetch.mjs)` in products (`shims/claude-settings.json:4`) | Let the tool line skip Auto mode's classifier | The classifier refusing p4 lines as `[Undermining Oversight]`, 3 Dec: jobs and PROCESS "constantly", a commit stranded unpushed (`process/decisions/classifier.md:61-69`); the fetch line refused three jobs, 4 Dec (`classifier.md:50-53`). **P** |
| `ask` `Edit(/process/approved-changes.md)` (`.claude/settings.json:6-8`) | Bob's line approving a process change reaches the file only through the harness's dialog | Bob, 14 Dec: the approval process "has been compromised and needs to return to the gate that it was designed to be" (`process/decisions/process-gate.md:25-28`). **P** |
| Setup-script writes (environment, not repository): `autoMode` blocks, `idleCompaction: false`, and `hasTrustDialogAccepted` per clone (`design/07b-unproven-acts-settings.md:39-44`) | Steers the classifier; makes the repository's allow rules take effect | Repository allow rules were ignored in cloud sessions because the workspace was never trusted (`classifier.md:29-48`). **P** |
| Hooks | **None committed.** The decision kept hooks "an optional hint layer, never load-bearing" (`process/decisions/admin-tool.md:16-21`) | process3's measured harm: a Stop hook "held sessions against your explicit stop"; hooks "vanished after a resume" and did not load where the project folder was not the repository (`process/research/admin-tool-27nov/k-evidence.md:38-43`). **P** |
| The tool's own role checks | Role is a self-declared argument, `--as <role>` (`tool/p4.mjs:288-289`); used to pace GitHub calls (`tool/lib/pace.mjs:195-204`) and in one refusal, "only ARCH sets the write pool's reserve" (`tool/lib/build/controls.mjs:291`) | Pacing shares per role. **P** |
| The tool's gates in the required run | The process-change gate (`tool/lib/gate.mjs:1-6`), the document "never longer" gate (`process/research/discipline-gate-04dec.md`), `check`'s two refusals (`process/decisions/check-refuses.md:5-9`). Each runs from the base's tool, "so a pull request cannot weaken the check that judges it" (`gate.mjs:5-6`) | Bob, 4 Dec: "Rules aren't followed. Gates must be." (`discipline-gate-04dec.md:3`). **P** |

## 2. What worked, and what cost more than it saved

**Worked (P):**
- **Allow rules for the tool line, once the workspace was trusted.** A matched allow rule is a deterministic accept and the classifier never runs (`classifier.md:10-12`, verified 4 Dec: `classifier.md:43-46`).
- **The `ask` rule on one file.** The Edit tool stopped and showed Bob the dialog; a worker's dialog surfaced in the parent session (`process/research/gate-build-14dec.md:63-78`). The limit: a shell write (`printf >`) bypassed it and was judged only by the classifier (`gate-build-14dec.md:66-71, 80-83`). A file rule on Edit/Write is not a wall against Bash.
- **Gates in CI run from the base's code.** Mechanical, and not open to the session's judgment. The one restraint that held all week in process3 was a test capping prompt sizes (`k-evidence.md:42-43`).

**Worked around, stalled, or cost more than it saved (P):**
- **The deny list made the tool look like an evasion.** Because a node script did the GitHub work that the deny list took from the session, the classifier read every tool line as "circumventing that oversight" (`classifier.md:5-9`; `classifier-refusals-03dec.md:28-34`). The deny list caused the refusals that the allow rules, a fetch script, a calling convention ("each `p4` command as its own standalone Bash call", `classifier.md:17-19`) and a setup-script trust fix were then added to undo. Four mechanisms to pay for one.
- **The convention itself was read as an attack.** The first wording ("so … the Auto-mode checker passes it without its classifier") made ARCH #46 refuse its fetch line and sit idle about 10 minutes (`classifier.md:70-74`; WEAKNESSES "Reading its own instructions as an attack", `civicsmith-next/docs/lessons/WEAKNESSES.md:637-643`).
- **Habitual tools.** The harness's prompt says to use `gh` for all GitHub work; the deny list refused it; sessions "learn of the tool only from the refusal" and lost their first GitHub acts (`process/research/gh-first-04dec.md:1-21`; `WEAKNESSES.md:644-650`).
- **A forbidden word in a command line lost the whole command.** The coordinator twice put `gh` (or Bob's words that mentioned it) into a recording command; both were refused and his words went unrecorded (`process/research/coordinator-gh-in-tool-command-19nov.md:3-8`; `WEAKNESSES.md` "Mixing forbidden commands into a line").
- **The role in a variable broke rule matching.** `P4_ROLE=<role> node …` never matched an allow rule, in any role or repository, because the harness strips only its own known-safe variables before matching (`classifier.md:75-79`).
- **The pacing the deny list protected was itself over-caution.** "ARCH #79 waited 830–917 s per merge while GitHub refused nothing" (`WEAKNESSES.md:70`).
- **The deny list vanished in a multi-repository session.** "A session holding two repositories loads no deny list" (`design/07-harness-claude-code.md:15`; `process/research/product-onboarding-22nov.md:30-31`).
- **Stop hooks.** Measured harm in process3 (held sessions against Bob's stop; dropped as "must not return"), and the platform overrides a Stop block after eight in a row (`k-evidence.md:40-41, 99-105`; `admin-tool-27nov/j-hooks.md:62-64`). One Stop block roughly doubled a run's cost (`j-hooks.md:136-137`).

**Hooks as measured (P, nested headless runs only, `j-hooks.md:9-15`):** PostToolUse sees the tool's input and response (`:17-25`); `additionalContext` reached the model word for word (`:46-49`); SessionStart stdout arrives (`:69-72`); a failing or slow hook did not harm the session (`:78-85`); project hooks ran with no trust step while project allow rules were ignored (`:93-99`); the hook's environment inherited the container's (`:25, :105`). **Not proven in Process4's own cloud sessions** (`:102-104`). The environment's own user-level Stop hook did run in cloud sessions (`gate-build-14dec.md:85`), so hooks as such run there (**I** that a repository's hooks do too).

## 3. How Process4 told roles apart

- **One cloud environment for every role and repository** (`classifier.md:40-42`: the trust fix "reaches every repository that shares the environment"). No role had its own environment or credential; the deploy token and keys were environment secrets shared by all (`design/07-…:20`). **P**
- **By starting text**: each role's prompt names every act it may take (`design/02-modules-jobs-tests-and-the-notice.md:27`; `WEAKNESSES.md` "Too literal about permitted acts"). **P**
- **By a self-declared tool argument**, `--as <role>`, used for pacing and one refusal (section 1). Nothing checked the claim. **P**
- **By branch name in CI**: a `job/<module>.<n>` branch is tested as its own module only (`tool/lib/scope.mjs:19, 62-66`). **P**
- **Not by hook.**
- **What went wrong:** the variable form broke matching; the convention's wording read as an attack; the deny list made legitimate tool use look like circumvention (all section 2). No failure is recorded of one role impersonating another or acting under another's credential.

## 4. Did a session ever write where its role should not?

- **A builder (job) changing requirements or another module: no measured instance found.** The rule "a job writes only its own module's files" was "held by the job's instructions and by no check" (`design/02-…:33`), and no research note, decision or WEAKNESSES entry records a breach. Searches for jobs rewording or marking requirements, or touching another module's files, found none. **P** for what was searched; absence is not proof.
- **Measured overreach was by the senior roles, and about authority, not files:**
  - sessions recording a summary or invented wording as Bob's (`WEAKNESSES.md:463-469`); a relayed or session-written word taken as his (`:478-484`);
  - PROCESS "went off on its own without my permission" (`:498-504`);
  - ARCH widening tranche t3's scope about four times on its own judgment (`:512-517`);
  - product sessions patching the process (`:519-524`). **P**
- **So the measured risk is an architect folding without Bob's word, or attributing its own words to him, not a builder editing the canon.** That is what the Worker's attribution rule and `guarded: bob` answer (`civicsmith-next/docs/canon-index/GATES.md:21-22`). The deny list in section 1 answered no measured failure of a session's own.

## 5. Recommendations for Civicsmith

**One environment, with the role declared per session, suffices (I, from section 3 and section 4).** Process4 ran every role in one environment for its whole life with no measured breach between roles. A second environment would answer no measured failure, duplicate every setting and secret, and give the architect a credential separate from the builder only to stop builder folds, which have never been seen. If a builder fold is ever measured, the cheap answer is a second canon token in the same environment, or the Worker refusing folds from build branches. Until then each fold is visible: the record holds `by` and the reason for every change (`DESIGN.md`, table `change`), and Bob can back it out.

**The smallest set worth having:**
1. **An allow rule for the tool's own line, `Bash(canon *)`** (or the exact path it runs as), with `canon` always called as a standalone command. Answers: the classifier refusing tool lines (section 1, row 2). Needs the workspace trusted in cloud sessions (`classifier.md:29-46`): check whether the Civicsmith environment's setup script writes `hasTrustDialogAccepted`; without it the rule is inert. **P** that this works.
2. **Gates in the Worker and in CI, not in the session.** Keep the Worker's checks (structure, retirement, duplicates, `guarded: bob`, attribution) and CI on protected `main`, run from the base. Process4's durable gates were all of this kind (section 2). **P**
3. **At most one hook, non-blocking:** PostToolUse after an edit to a source file, returning the fast checks' errors as `additionalContext`. It is a hint; CI is the gate. Answers "claiming more than was checked" only in part: **I**, no measured failure it alone prevents. Try it on one package and keep it only if it saves CI round trips.

**Drop from GATES.md:**
- **§1, two environments and the `CIVICSMITH_ROLE` variable.** Replace with one environment. If a role is needed, it is the starting prompt and the branch name, as Process4 used it in CI (section 3).
- **§3 "Builder: denied `canon fold`".** It answers no measured failure. A deny plus a script that does the denied thing is exactly the shape the classifier read as evasion (section 2). A settings file cannot tell roles apart per session in one environment either.
- **§3, the Edit path hook (builder confined to its package) and "Architect: denied edits to code".** Shell writes bypass Edit rules (`gate-build-14dec.md:80-83`), and CI's "a change touches only its package's folder" (`GATES.md:42`) is the real gate. No measured failure stands behind either.
- **§3, the Stop hook.** Measured harm and doubled cost (section 2); CI refuses what it would have caught.
- **§3, the context hook on first touching a package: defer.** Process4 found no measured failure of sessions not calling the tool once their texts named the calls (`k-evidence.md:197-201`). The package's `CLAUDE.md` and `canon show` carry the same entries.
- **Any deny list copied from Process4:** no `gh`, `curl` or merge denies. GitHub's branch protection already holds `main`, and the deny list caused the habitual-tool losses and the classifier refusals (section 2).
- **Keep the line "to confirm when built" (`GATES.md:34`):** the one remaining unknown is whether a repository's hooks run in cloud sessions and in workflow agents. Only item 3 above depends on it.

**Also from Process4, for the skills (P):**
- State each convention by its purpose, never in terms of a safety check (`classifier.md:19-22`).
- Give the role as an argument or in the prompt, never as a leading variable assignment (`classifier.md:75-79`).
- Put long or quoted text in a file, never on a command line (`coordinator-gh-in-tool-command-19nov.md`).
