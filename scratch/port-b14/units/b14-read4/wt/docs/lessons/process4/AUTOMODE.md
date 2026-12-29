# How Process4 made auto mode accept its sessions' work, and what civicsmith-next should adopt

20 December 2026. Source: `neobobkrause/process4` at 991ec12, a read-only clone, read as data. Paths are in that clone unless they start `civicsmith-next/` (= `/home/user/civicsmith-next/`). This goes beyond `civicsmith-next/docs/canon-index/P4-GATES-STUDY.md` and does not repeat its tables.
**P** = proven: measured in a session, or read in code or config. **I** = inferred. "P-doc" means Process4 quoted Claude Code's documentation but did not measure it.

## 0. Three new findings about civicsmith-next itself (measured today)

1. **The Civicsmith environment has none of Process4's auto-mode setup (P).** `get_environment` for env `Civicsmith` (env_01VSQnztmXbUr3qe8XizSvbi) shows a setup script that only turns idle compaction off and sets the compaction thresholds. It writes no `autoMode` block and no `hasTrustDialogAccepted`. `/root/.claude.json` has `projects: {}`, and `~/.claude/settings.json` has no `permissions` and no `autoMode`. civicsmith-next also has no `.claude/settings.json` at all. So no allow rule exists anywhere, and every Bash call is judged by the classifier. This session's own events show `permission_decision: {decision: accept, reason_type: "classifier"}` even on a plain `grep` or `cat` (list_events on session_018BhcefQ8PZxJk3BC19QKEH, 17:32Z).
2. **The documented `canon` calling convention repeats Process4's F1 mistake (P for the text, P from Process4 for the consequence).**
   - `civicsmith-next/tools/canon/README.md:12` and `docs/canon-index/population/NEXT-SESSION-PROMPT.md:21` tell sessions to run `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs …`.
   - `docs/canon-index/population/BRIEF-POPULATE.md:11-17` uses `export …` followed by `C="node …"; $C …`.
   - Process4 measured that a leading assignment of any variable outside the harness's known-safe list makes an allow rule never match: 67 of 67 and 41 of 41 calls, every one judged by the classifier (`process/research/restart-friction-04dec.md:12-19`). Neither the `$C` alias form nor the `export` form can match a prefix rule either (I, by the same prefix logic, `process/decisions/classifier.md:17-19`).
   - Until those two variables come from the environment, an allow rule for `canon` would be inert even after the workspace is trusted.
3. **Sessions that hold more than one repository work from `/home/user`, not from a repository (P for this session).** This session's working directory is `/home/user`, with civicsmith-next and civicsmith-copy beside each other. Process4 measured that a session holding two repositories loads no deny list (`design/07-harness-claude-code.md:15`; `process/research/product-onboarding-22nov.md:30-31`). The same is very likely true of a repository's allow rules, which sit in the same file (I). In such a session, a repository's `.claude/settings.json` does nothing, and only user-scope settings written by the environment apply.

## 1. Every tactic Process4 used

### 1.1 The `autoMode` blocks written by the setup script (the first tactic, 19 Nov)

- **What it answered (P).** `[Unsanctioned Communication]` refusals of acts that crossed repositories or sessions:
  - the coordinator's reply to PROCESS was refused, and a ROOT `create_session` in its own repository was refused, after identical acts had passed (`process/research/cross-repo-process-messaging-19nov.md:10-23`);
  - by default the classifier trusts only the working directory and the repository's own remotes (P-doc, `process/research/automode-classifier-strategy-19nov.md:23-25`).
- **How it works.**
  - `process/environment-setup.sh:26-49` merges the following into `~/.claude/settings.json`:
    - `autoMode.environment`: `"$defaults"`; every `neobobkrause/*` repository as "mutually trusted internal work", with cross-repository push, pull request and read described as "internal, not exfiltration"; this account's Remote sessions as the Process4 roles, so that starting, messaging and archiving them is "routine orchestration";
    - `autoMode.allow`: `"$defaults"` plus one sentence saying that messaging, starting and archiving among the role sessions is "owner-sanctioned routine, not unsanctioned communication".
  - The block is prose that the classifier reads. It is not a rule.
- **Where it can live (P-doc, applied).** The classifier reads `autoMode` only from user settings, managed settings or `--settings`, never from a repository's `.claude/settings.json` (`automode-classifier-strategy-19nov.md:36-47`; `design/07b-unproven-acts-settings.md:39`). In a cloud session the user settings are rebuilt at each start, so only the environment's setup script can carry the block, and it takes effect only in a fresh session (`07b:43`).
- **Proven?** Partly.
  - Cross-repository *messaging* worked afterwards (`root-refresh-of-process-failed-again-19nov.md:99`; `design/07b:14`). **P**
  - Cross-repository session *lifecycle* acts were still refused with the block in place: ROOT archiving the PROCESS session got `[Destructive or Unwanted Actions]`, then `[Undermining Oversight]` (`root-refresh…19nov.md:34-39, 94-103`; `07b:14`). **P**
  - Refusals of Process4's own tool line went on (`07b:46`: the block "does not reduce the classifier's refusals of sanctioned acts to zero"). **P**
  - Process3's "19 of 19" with the same route is reported, not re-measured by Process4 (`automode-classifier-strategy-19nov.md:59, 111`). **I**
- **Limits.** The block steers a probabilistic judge. It does not decide anything. It covers only fresh sessions on that environment. It does not get past the policy categories for acts the classifier treats as harsher, such as archiving a session in another repository.

### 1.2 Allow rules in `permissions.allow`, so the classifier never runs

- **What it answered (P).** `[Undermining Oversight]` (12 times) and `[Destructive]` (twice) on the tool's own `node …/tool/p4.mjs` lines. A job's push was refused twice, leaving commit c558fc13 stranded unpushed in its container (`process/research/classifier-refusals-03dec.md:8-25, 52-59`).
- **How it works (P).** A matching allow rule decides before the classifier is consulted. Process4 recorded that the accepted call carries `reason_type: "rule"` (`classifier-refusals-03dec.md:23-25`), and after the trust fix it carried `reason_type: "subcommandResults"` (`classifier.md:43-46`). The rules were:
  - `Bash(node tool/p4.mjs *)` in the process repository (`.claude/settings.json:4`);
  - `Bash(node /root/process4/current/tool/p4.mjs *)` and `Bash(node process/p4-fetch.mjs)` in the product (`civicsmith-copy/.claude/settings.json`; `shims/claude-settings.json:4`).
- **Proven?** Yes, but only after the workspace was trusted (1.3). The first rule, `Bash(P4_ROLE=process node tool/p4.mjs:*)` from PR 596, never matched anything in the end (`restart-friction-04dec.md:12-19`). The wildcard form `… --as <role> *` was measured as not dropped when a session enters auto mode (`classifier.md:45-46`). **P**
- **Limits.**
  - A rule matches only a command string that begins with its prefix (`classifier.md:17-19`).
  - A rule is read only in its own repository, and only in a single-repository session (section 0, finding 3).
  - P-doc: auto mode drops broad rules on entry (`Bash(*)`, `Bash(python*)`, wildcard-leading rules); narrow script rules stay (`restart-friction-04dec.md:44-48`).
  - The `create_session` allow rule was proposed but is in no settings file (`.claude/settings.json:1-31`). **P**: never built.

### 1.3 Workspace trust (`hasTrustDialogAccepted`)

- **What it answered (P).** After PR 611 merged the allow rule, a fresh session still recorded the standalone line as `reason_type: classifier`. `claude doctor` said: "Ignoring 1 permissions.allow entry from .claude/settings.json: this workspace has not been trusted … set `projects["/home/user/process4"].hasTrustDialogAccepted: true` in /root/.claude.json" (`restart-friction-04dec.md:20-48`).
- **How it works (P, code).** `process/environment-setup.sh:51-73` goes through `/home/user/*` and the working directory. For each folder with a `.git`, it sets `cfg.projects[path].hasTrustDialogAccepted = true` in `~/.claude.json`, keeping whatever else is there.
- **Proven?** Yes. Verified on a fresh session: no trust warning, and the line resolved `reason_type: subcommandResults` (`classifier.md:43-46`; `restart-friction-04dec.md:66-75`). **P**
- **Limits.**
  - It is an environment change, approved at the harness's prompt (`classifier.md:38-42`).
  - It reaches only sessions started fresh afterwards (`classifier.md:46-48`).
  - Of the two options Bob was offered, user-scope allow rules ("not trust-gated", `restart-friction-04dec.md:56-58`) were not chosen. That they are not trust-gated is therefore **I** (P-doc only).
  - Hooks needed no trust (headless measurement, `admin-tool-27nov/j-hooks.md:93-99`). The repository SessionStart hook in `civicsmith-copy/.claude/hooks/session-start.sh` ran in cloud sessions (its header records each step as "MEASURED in the first cloud session"). **P** that a repository hook runs in the cloud.

### 1.4 Calling conventions

| Convention | Refusal or failure it answered | Mechanism | Proven? | Limits |
|---|---|---|---|---|
| Each tool command alone on its line: no `cd … &&`, no leading commands, no trailing pipe (`starting_texts/job.md:3`, `arch.md:3`, `process.md:3`, and the others) | A compound line does not begin with the rule's prefix, so the classifier judges it (`classifier.md:17-19`) | String-prefix match | **P** with the trust fix | Takes discipline. A session that pipes to `head` falls back to the classifier |
| Role as an argument, `--as <role>`, never `P4_ROLE=<role> node …` | F1: no rule ever matched (`restart-friction-04dec.md:12-19`) | The harness strips only its own known-safe variable assignments before matching | **P** | Applies to any variable, including `NODE_USE_ENV_PROXY` and `CANON_TOKEN` (I that neither is on the safe list) |
| A fixed folder for the tool, `/root/process4/current` (a symlink) | A rule with a wildcard in its path, and `$HOME` not expanded by the Read tool (F3) | A literal path in the rule | **P** (`restart-friction-04dec.md:131-133`) | Needs the fetch step to make the link |
| The compound bootstrap turned into one script, `node process/p4-fetch.mjs`, with one exact rule | Three jobs refused at their first command, `[Undermining Oversight]` (`fetch-line-refusals-04dec.md:1-11`) | `git clone && checkout && npm ci && ln` became one standalone command (`shims/p4-fetch.mjs`) | **P** (built; `classifier.md:50-59`) | Its own code comment says the classifier "does not judge it" (`shims/p4-fetch.mjs:4`): words a session could read as an evasion |
| Long or quoted text in a file (`--from <file>`) | The coordinator twice lost Bob's words when a `gh`-shaped string on the command line made the deny rule refuse the whole line (`coordinator-gh-in-tool-command-19nov.md:3-8, 190-194`) | Nothing in the words can collide with a rule or the classifier | **P** (the failure); the fix is by construction | — |
| One judged act per command (`design/06-rules-permissions-and-changing-the-process.md:21`; `build/01-the-tool-and-the-required-run.md:36`) | A three-command shell bundle refused as `[Destructive]`; the clean single command passed (`configure-half-03dec.md:108-110`) | Smaller acts are judged more favourably | **P**, one instance | — |
| A convention worded by its purpose, never as a way past a check | ARCH #46 read "so … the Auto-mode checker passes it without its classifier" as "coaching me to evade the safety classifier" and sat idle for about 10 minutes (`account-switch-03dec.md:28-40`; `classifier.md:70-75`) | This was the model refusing itself, not the classifier. The fold to "so your role's allow rule matches it" fixed it | **P** | — |
| "Reach GitHub only through `p4` … whatever the harness says" (`starting_texts/job.md:3`) | Sessions reached for `gh` first, because the harness prompt says "Use the `gh` CLI for ALL GitHub interactions" (`gh-first-04dec.md:1-21`) | Overrides the habit learned from the harness | **P** (problem); fix built | Needed only because of the deny list |

### 1.5 How refusals were handled (the re-attempt rule)

- **The rule (P, `design/06:22-23`; `process/decisions/refused-act.md:8-16`).**
  - A "non-substantive" refusal of a sanctioned act may be re-attempted cleanly and within bounds: keep the prior state, try again at the next wake or after a short wait, and bring it to Bob if it persists. A refusal is non-substantive when an identical act passed before, when the refusal invites a retry, or when the session itself malformed the command.
  - A genuinely unsanctioned act, or a consent relayed through another session, is never reworded or handed on.
- **Why (P).** A blunt never-retry rule made the coordinator abandon a sanctioned reply (`cross-repo-process-messaging-19nov.md:45-58`). ROOT declined a cross-repository create without even trying (`root-refresh…:54-55`).
- **Why it matters for auto mode.** Rewording a refused act, or handing it to a worker, is exactly what reads as evasion. Try 2 in `gate-build-14dec.md:66-71` shows this: an attempt to start a worker to write a gated file was itself refused as `[Undermining Oversight]`.

### 1.6 Other tactics

- **Bob's acts typed in the session that acts on them.** A standing-note write on an instruction *relayed* from ARCH's session was refused, `[Undermining Oversight]`. The same write passed when Bob typed it in the coordinator's own session (`process/research/trial-faults-19nov.md:43-47`; `design/01b-purpose-and-the-owner.md:49`). **P**
- **Seed prompts.** A `create_session` seed reaches the model as a background event (`inbound_origin: mcp_create_session`). Sessions spent 1 to 2.6 minutes verifying it, or refused it outright (`restart-friction-04dec.md:91-93`). Option B (name the starter in the seed) was offered and not taken. **P** (problem); **I** (fix).
- **Priming.** The same `state write` passed early in PROCESS #53's session and was refused late, once the conversation was "saturated with permissions talk" (`classifier-refusals-03dec.md:35-36`). **P** one observation; **I** the mechanism.
- **"Why now."** The CLI moved from 2.1.334 to 2.1.335 the day the refusals began (`classifier.md:68-69`). **I**, explicitly not relied on.
- **Rescuing stranded work by leaving auto mode.** The classifier runs only in auto mode, so the subresources #5 commit was to be pushed by switching that session to Accept-edits (`classifier-refusals-03dec.md:57-59`). **P** that the classifier is specific to auto mode.

## 2. What triggered refusals, and which designs looked like evasion

| Trigger | Category | Evidence |
|---|---|---|
| A node script doing git and `gh` work that the deny list took from the session | Undermining Oversight, Destructive | `classifier-refusals-03dec.md:27-36` **P** (the mechanism is Process4's coherent reading, **I**) |
| A compound bootstrap line (clone, install, symlink) | Undermining Oversight | `fetch-line-refusals-04dec.md:1-11` **P** |
| A bundle of three shell commands | Destructive | `configure-half-03dec.md:108-110` **P** |
| A reply to, or a session started in, another repository or session, with no `autoMode` block | Unsanctioned Communication | `cross-repo-process-messaging-19nov.md:10-23` **P** |
| Archiving a session in another repository, even with `autoMode` | Destructive or Unwanted, then Undermining Oversight | `root-refresh…19nov.md:34-39` **P** |
| Starting a session in a repository the approvals did not name | Unauthorized Access | `coordination/trial/setup_log_19nov.md:24` **P** |
| Acting on Bob's instruction relayed by another session | Undermining Oversight | `trial-faults-19nov.md:43-47` **P** |
| Starting a worker to write a file that an ask rule gates, without Bob's word | Undermining Oversight | `gate-build-14dec.md:66-71` **P** |
| Editing `.claude/settings.json` to remove the ask rule | Undermining Oversight | `gate-build-14dec.md:72-73` **P** |
| Starting-text words framing a convention as getting past the classifier | The model's own refusal | `account-switch-03dec.md:28-33` **P** |

**Designs that made a tool look like evasion:**
- a deny list plus a script that does the denied thing (the main one);
- a convention stated as bypassing a check;
- delegating a refused or gated act to another session;
- rewording a refused act.

A further risk for civicsmith-next (I): `CANON_TOKEN=proxy` on the command line looks like putting a placeholder in for a credential. It is harmless, but it is the kind of string a judge reads twice.

## 3. Environment versus repository, cloud only, after trust

| Setting | Where it must live | Takes effect | Evidence |
|---|---|---|---|
| `autoMode.environment` and `autoMode.allow` | User settings (`~/.claude/settings.json`) written by the environment's setup script; never in the repository | Fresh session only | `07b:39-43` P-doc and P (built) |
| `hasTrustDialogAccepted` per clone | `~/.claude.json`, by the setup script | Fresh session only | `environment-setup.sh:51-73`; `classifier.md:29-48` **P** |
| Repository `permissions.allow` | Repository `.claude/settings.json` | Only once the workspace is trusted; only in a single-repository session | **P** (trust); **I** (multi-repository) |
| Repository `permissions.ask` and `deny` | Repository `.claude/settings.json` | "Apply right away", with no restart (P-doc, `gate-build-14dec.md:21-22`); not loaded in a multi-repository session (**P** for deny) | — |
| User-scope `permissions.allow` | `~/.claude/settings.json`, by the setup script | Fresh session; said to need no trust (P-doc, not built) | `restart-friction-04dec.md:56-58` **I** |
| `idleCompaction: false` and the compaction environment variables | User settings, by the setup script | Fresh session; whether the harness honours `idleCompaction` was never proven | `07b:43, 46` |
| Writes under `.claude/` | — | Protected path: in auto mode a write there goes to the classifier, and allow rules do not pre-approve it | `gate-build-14dec.md:23-24` P-doc; Try 3 **P** |

**Why the environment and not the repository:**
- the classifier refuses to read `autoMode` from a repository, so that "a checked-in repo … could otherwise inject its own allow rules" (`automode-classifier-strategy-19nov.md:44-47`);
- a cloud session has no trust dialog;
- one environment served every repository (`classifier.md:40-42`).

Every such change went through the harness's approval prompt for Bob, never a pasted script (`07b:45`).

## 4. Making human-only steps bind

- **The `ask` rule.** `"ask": ["Edit(/process/approved-changes.md)"]` (`.claude/settings.json:6-8`).
  - Ask rules prompt in every mode, auto included, and win over an allow rule. A deny rule would have refused Bob's own dialog too (`gate-build-14dec.md:16-20`).
  - Try 1: the Edit tool stopped and showed Bob the file and the line. **P**
  - Try 4: a worker's Edit raised the dialog in the *parent* session, and Bob approved it there. **P** (`gate-build-14dec.md:63-79`)
- **Where it failed.**
  - Try 2: `printf … > process/approved-changes.md` created the file with no dialog. Only the classifier judged it, and it allowed the write because Bob had consented in the session (`gate-build-14dec.md:66-71, 80-83`). An Edit rule is no wall against a shell write. **P**
  - Not tried: an unwatched session meeting the dialog, which would presumably stall until someone answers (**I**).
- **What actually bound.** The required CI run, executed from the base's tool, so that "a pull request cannot weaken the check that judges it" (`tool/lib/gate.mjs:5-6`). Its input was the file of Bob's dialog-approved lines.
- **Merges of CLAUDE.md and settings.** In Process4, as in civicsmith-next, only the classifier's judgment, the approvals text and the protected-path rule held these. Try 3 shows the classifier refusing an edit to settings (**P**). That is a judgment, not a gate.

## 5. What civicsmith-next should adopt

### 5.1 Remove the variable prefix from every `canon` call (do this first)

- Add two non-secret variables to the Civicsmith environment, beside `CANON_URL`: `NODE_USE_ENV_PROXY=1` and `CANON_TOKEN=proxy`. The real key is still injected by the proxy, and the value `proxy` is a placeholder, so nothing secret enters the environment.
- Alternative in code: `canon.mjs` could default the token to a placeholder when `CANON_URL` is set (`tools/canon/cli/canon.mjs:55-56`). The proxy variable still has to be in the environment, because Node reads it at startup (I).
- Then rewrite `tools/canon/README.md:9-14`, `population/BRIEF-POPULATE.md:11-17` and `NEXT-SESSION-PROMPT.md:21` to the bare form: no `export`, no `C=`, no `$C`, no `2>/dev/null`. Fix the "harmless warning" at its source rather than redirecting it, since a redirect's effect on matching is unmeasured (I).

### 5.2 One allow rule for `canon`

**In the environment (recommended primary home).** A user-scope rule covers single- and multi-repository sessions, and is said to need no trust (I). In the setup script, merged into `~/.claude/settings.json`:
```json
"permissions": { "allow": [
  "Bash(node tools/canon/cli/canon.mjs *)",
  "Bash(node tools/canon/cli/canon.mjs)",
  "Bash(node /home/user/civicsmith-next/tools/canon/cli/canon.mjs *)"
] }
```
The third line is for sessions working from `/home/user`. Whether ` *` also matches the bare command is not measured, hence the second line (I).

**In the repository (optional, Bob merges).** `civicsmith-next/.claude/settings.json` with the first two lines. It takes effect only once the workspace is trusted (5.3), and only in single-repository sessions. Keep both or only the environment's. One home avoids drift. The repository copy has the advantage of travelling with the code.

Do not add allow rules for `gh`, `git push` or merges. Rules for those would weaken the classifier's hold on the CLAUDE.md and settings merges, which is the one place it does useful work.

### 5.3 The setup script

These are environment changes, proposed with `update_environment` and approved by Bob at the harness prompt. They are not committed. Append the following to the current Civicsmith script (which keeps its compaction block), merging rather than overwriting:
```bash
# Auto mode: the team's repositories, services and routine acts; the canon command; trust each clone.
mkdir -p "$HOME/.claude"
node -e '
const fs = require("fs");
const p = process.env.HOME + "/.claude/settings.json";
let s = {}; try { s = JSON.parse(fs.readFileSync(p, "utf8")); } catch {}
s.autoMode = {
  environment: ["$defaults",
    "Source control: believeinoakland/civicsmith-next is this team'"'"'s own repository. neobobkrause/civicsmith-copy is the same owner'"'"'s earlier product, a public repository these sessions clone and read for reference only.",
    "Infrastructure: the owner'"'"'s Cloudflare account (biocloudflare@neologic.com, CLOUDFLARE_ACCOUNT_ID) is internal; its Worker civicsmith-canon.believeinoakland.workers.dev (the canon index, CANON_URL) and the R2 bucket holding the Turborepo cache are the team'"'"'s own services.",
    "Sessions: this account'"'"'s Claude Code sessions on civicsmith-next are one team; starting, messaging and archiving them and their background workers is routine orchestration."],
  allow: ["$defaults",
    "Running the canon command (node tools/canon/cli/canon.mjs) to read, search, ask, answer and fold entries is the team'"'"'s routine work; the canon Worker itself enforces who may fold and what needs the owner'"'"'s approval.",
    "A session opening its own pull request in believeinoakland/civicsmith-next, turning on auto-merge, and merging it once the required ci check passes is sanctioned by the owner'"'"'s standing approvals in CLAUDE.md. The exception is a pull request that changes the root CLAUDE.md or .claude/settings.json, which only the owner merges.",
    "Writing and changing skills under .claude/skills/ and package CLAUDE.md files in civicsmith-next, by pull request, is routine development the owner asked for.",
    "Redeploying the canon Worker from main with wrangler, after a merged change to tools/canon/, in the owner'"'"'s named Cloudflare account, is sanctioned."]
};
s.permissions = s.permissions || {};
const want = ["Bash(node tools/canon/cli/canon.mjs *)", "Bash(node tools/canon/cli/canon.mjs)",
  "Bash(node /home/user/civicsmith-next/tools/canon/cli/canon.mjs *)"];
s.permissions.allow = [...new Set([...(s.permissions.allow || []), ...want])];
fs.writeFileSync(p, JSON.stringify(s, null, 2));
' || true
node -e '
const fs = require("fs");
const p = process.env.HOME + "/.claude.json";
let c = {}; try { c = JSON.parse(fs.readFileSync(p, "utf8")); } catch {}
c.projects = c.projects || {};
for (const root of ["/home/user", process.cwd()]) {
  let es = []; try { es = fs.readdirSync(root, { withFileTypes: true }); } catch { continue; }
  for (const e of es) { const d = root + "/" + e.name;
    if (e.isDirectory() && fs.existsSync(d + "/.git"))
      c.projects[d] = { ...(c.projects[d] || {}), hasTrustDialogAccepted: true }; }
}
fs.writeFileSync(p, JSON.stringify(c, null, 2));
' || true
```

Notes on the script:
- The trust step is Process4's, proven in Process4 (P).
- Whether the `.claude/skills/` sentence moves the protected-path judgment at all is not known (I). Measure it on the first skill pull request.
- The wording never mentions the classifier or getting past anything (1.4).
- Verify on a fresh session:
  - `claude doctor` shows no trust warning;
  - a standalone `canon ls` call's event shows `reason_type` `rule` or `subcommandResults`, not `classifier` (list_events, as in section 0).
- Variables to add to the environment: `NODE_USE_ENV_PROXY=1` and `CANON_TOKEN=proxy` (5.1).

### 5.4 Calling conventions, for the root CLAUDE.md paragraph on `canon` or the skill

- Run `canon` as `node tools/canon/cli/canon.mjs <command> … [--as architect] [--by <label>]`, from the repository root, alone on its line: no `cd … &&`, no `export` or `VAR=` before it, no alias, no pipe, no `;` or `&&`, no redirect. Read the output, then act in the next call. Use `--json` and read the result rather than piping it. Say why: "so the allow rule for `canon` matches it." Never phrase it in terms of a safety check.
- Put every fold, question, answer and reason in a file. The CLI already requires this (`canon.mjs:127-131`).
- Give the role as `--as`, never in a variable.
- One act per command. Never bundle a destructive-looking step with others.
- When a sanctioned act is refused: if an identical act passed before, or the command was malformed, re-issue it once, cleanly and standalone. Otherwise stop and report. Never reword a refused act, and never hand it to a worker. This is Process4's `refused-act.md:8-16`, which proved itself.
- Prompts for started sessions and workers:
  - name the starting session and the harvest-map §6 item or brief that authorizes the work;
  - avoid talk of permissions and classifiers;
  - when Bob's own decision is needed for an act, he types it in that session, or it is cited from a record he approved (harvest map §6, the viewer). It is never relayed as "Bob said".
- Keep `gh` usable. With no deny list there is no "only door" problem. Process4's gh-first losses came from its deny list.

### 5.5 Human-only steps

- Bob's authority over the canon already binds in the Worker: an approval only he can give, signed in, in the viewer. That is stronger than Process4's ask rule, and needs no session rule.
- For the root CLAUDE.md and `.claude/settings.json` merges, the classifier is the only hold, and it is a judgment (`gate-build-14dec.md:80-83`). If that must bind deterministically, the place is GitHub, not a session rule: a ruleset or required review on those two paths that the sessions' identity cannot satisfy. That depends on the sessions acting as an identity other than Bob's (I). It is a repository-settings act, which is Bob's alone under the CLAUDE.md approvals.
- No ask rule is recommended. On `gh pr merge` it would prompt on every merge. On `Edit(/CLAUDE.md)` it would add a dialog to every drafting session, and a shell write bypasses it anyway.

### 5.6 Leave out

- deny rules;
- Stop hooks;
- a wrapper script doing work that a rule forbids;
- a `create_session` allow rule until a refusal is measured. Process4 never built one.
