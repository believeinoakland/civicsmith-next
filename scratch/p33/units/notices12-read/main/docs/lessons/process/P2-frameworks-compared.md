# P2. Development processes for Claude Code at Civicsmith's size, compared

18 December 2026. Question: what are the serious options, and how does each fit a 178-module port (about 416K old source lines and 608K old test lines before the beta, in five modes and some eighteen waves; `HARVEST-MAP.md` §3) whose specification already exists (24 specs, the canon, §6)?

Markers: **[P]** proven, read in a primary source (the tool's repo or docs, or the clone at file:line); **[R]** reported by others (third party, marked); **[I]** my inference. Three hosts were blocked by this session's network (kiro.dev, every.to, martinfowler.com); Kiro, Every and Böckeler are therefore known here through search summaries only, and are marked [R].

## The shape of the field

Every option below is one of two kinds. *Session methodologies* govern how one session takes one piece of work from intent to merged code: Superpowers, Spec Kit, OpenSpec, Kiro, Agent OS, compound engineering. *Project substrates* govern how many sessions share state over months: BMAD tries to; Claude Code's native features and Anthropic's long-running-agent pattern provide the pieces. Civicsmith's hard problems (R6, SYNTHESIS: coordination, continuity across containers, documents that grow, the owner's word) sit in the second kind, where the field is thin. [I]

## The options, one by one

**Superpowers** (obra / Prime Radiant; clone v7.1.0, 11 Dec 2026). Governs one session's feature: brainstorm, plan, worktree, subagent-per-task with review, TDD, finish branch (README "The Basic Workflow") [P]. Unit: a plan, of "bite-sized tasks" with exact file paths [P]. Its stated scope stops at a project: brainstorming flags "multi-subsystem requests" and decomposes them "into sub-projects, each with its own spec → plan → implementation cycle" (RELEASE-NOTES 908) [P]; the maintainer's own claim of autonomy is "a couple hours at a time" (README "How it works") [P]. Continuity: a per-plan ledger lets a controller that loses context resume (RELEASE-NOTES 499), but the workspace "is deleted once the final review is clean — git history is the durable record" (392) [P]; nothing spans plans. Gates: design approval, plan handoff, worktree, finish menu; v6.3 says "Every path still stops for your approval before implementation" (357), v7.1 lets small fixes be approved in one message (RELEASE-NOTES 3-12) [P]. Porting: hostile by default ("Deletes code written before tests", README step 5; SYNTHESIS item 1), but CLAUDE.md takes precedence over skills (`using-superpowers/SKILL.md` 65) [P]. Maturity: 30 releases and three major versions between 23 Dec 2025 and 11 Dec 2026 [P]; skills are rewritten from scratch between majors (v7.0.0 brainstorming) [P]. Behaviour changes are eval-tested and the notes give numbers (e.g. 24/24 vs 0/9 deletion runs, v7.1.0) [P], which is rare in this field. Evidence at scale: very wide adoption (a third-party audit calls it "328K-star") [R]; one reported team conversion of deployment shell scripts to Ansible [R]; no published multi-month, multi-hundred-module use found [I]. Critics: token and ceremony overhead is the dominant complaint, one third-party audit estimating 2.8-4.0x tokens on trivial fixes [R]; issue #1940 on cost at large volume was closed as a venue call, citing v6.0 halving review cost [P]. Fair reading: its maintainers measure and fix what users report, and the overhead has fallen release by release; its design target is still one human steering one feature.

**GitHub Spec Kit** (github/spec-kit; 156K stars, version not shown on the page). Governs a feature: constitution once per project, then specify, plan, tasks, implement per feature, "reviewing each result before continuing" [P]. Continuity: files in the repo; the constitution acts as a standing rules file [P/R]. Brownfield: official guide says spec the next bounded change, not the existing system [R, official docs via search]. Critics: Scott Logic measured a 161-line spec, a 285-line plan it called excessive, and about two hours of review for one stage ("reinvented waterfall?") [R]; Böckeler (Thoughtworks) found all examples single-feature, none keeping requirements alive across many tasks [R]; one practitioner found the phases cost more than they save below about two days' work [R].

**OpenSpec** (Fission-AI; 77K stars, 2.x). Governs a change: a folder with proposal, delta specs, design, tasks; archiving merges the deltas into `openspec/specs/`, the living truth [P]. No formal gates ("fluid not rigid") [P]; states "built for brownfield not just greenfield" [P] and calls Spec Kit "heavyweight. Rigid phase gates, lots of Markdown" (self-report) [P]. Of the spec tools, its spec-as-living-truth model is closest to Civicsmith's specs, but the canon already plays that role [I].

**Kiro** (AWS). An IDE/CLI, not a Claude Code plugin; requirements in EARS, design, tasks, approval at each phase except "Quick Spec" [R]. Runs on its own harness; adopting it means leaving Claude Code cloud sessions [I]. Same single-feature finding by Böckeler [R].

**BMAD Method** (bmad-code-org; 57K stars; v7, with a gated migration from v6.12) [P]. The only option that names project-level roles: analyst, PM, architect, slicer, builder agents; a ticket tree as "the spec at each level"; a fast lane and full depth [P]. Brownfield guide exists [P]. Continuity by artefact files (stories / tickets carry the context the developer agent needs) [R]. Cost: many role personas and artefacts; it reproduces an agile team's ceremony for one owner [I]. Its v6-to-v7 restructure of planning artefacts is a warning about building on its file layout [P/I]. No independent evidence of use at scale found [I].

**Compound engineering** (EveryInc plugin; 26.5K stars). Loop brainstorm, plan, work, review, compound; `/ce-compound` writes learnings to `docs/solutions/` that "the next `/ce-plan` reads as grounding"; `/lfg` runs the pipeline unattended and "does not merge unless you grant that" [P]. Its one new idea is a learning store across loops [P]; Every reports a 20/80 split of work+compound vs plan+review [R]. Silent on multi-session coordination and brownfield (page) [P]. Its learning store is exactly the "documents that only grow" pattern unless pruned [I].

**Agent OS** (buildermethods; 5.7K stars). Discovers standards from existing code and injects the relevant ones per task via an index [P]; its v3 notes reportedly moved spec writing into Claude Code's plan mode, saying its own commands are "less necessary" now [R]. A sign of the field: third-party layers shrink as the native harness grows [I].

**Claude Code native + Anthropic practice** (docs read 18 Dec 2026). Pieces: CLAUDE.md (keep short, only what the repo cannot tell), path-scoped rules, project skills, custom subagents with enforced tool limits, hooks (a `Stop` hook that blocks finishing until a check passes), `/goal`, deny rules and auto mode, `/batch` (5-30 units, each its own worktree and PR), `claude -p` loops with `--max-turns`, cloud scheduled tasks, cloud sessions in parallel; agent teams are experimental, one team per session, teammates do not survive resume [P]. The doc's central distinction: CLAUDE.md and skills are non-deterministic; hooks, deny rules, CI and branch protection are enforced; "If you keep adding emphasis to a CLAUDE.md line and Claude still misses it, that's a sign the line belongs in a hook" [P]. It warns that "A reviewer that's asked to find problems will always find something" and that "keep going, loop until done" lines cause over-work [P]. Anthropic's long-running-agent harness adds the multi-session pattern: an initializer, then one feature per session, a JSON feature list agents may only flip to passing, a progress file and git as the hand-off [P]. Change rate: high (the best-practices page has a table of advice now dropped) [P]. Governs whatever you build with it; nothing is given for free [I].

**Porting at scale, outside these tools.** Airbnb's Enzyme-to-RTL migration (about 3.5K files): a per-file pipeline of discrete steps, each validated before the next, retries fed the errors and the latest file, sibling files as context; 75% migrated in four hours [R, primary at airbnb.tech]. The proven shape for bulk porting is a validated pipeline, not a conversational methodology [I].

## Summary table

| Option | Governs | Unit | Continuity across sessions | Owner approvals per unit | Port vs greenfield | Change rate |
|---|---|---|---|---|---|---|
| Superpowers | one session, one feature | plan of tasks | ledger within a plan, deleted at end | 2-4 by default; overridable in CLAUDE.md | greenfield TDD; port needs overrides | very high, majors yearly |
| Spec Kit | feature | spec/plan/tasks | repo files, constitution | one per phase (3-4) | change-scoped brownfield | high |
| OpenSpec | change | change folder | living specs via archive | informal, ~1 | brownfield by design | high (2.x) |
| Kiro | feature | spec | spec files, steering | one per phase, or none (Quick) | both; own IDE | vendor-paced |
| BMAD | project to story | ticket/story | artefact files | per phase and story | brownfield guide | high (v7 restructure) |
| Compound eng. | feature loop | plan | `docs/solutions/` learnings | plan; merge optional | silent | high |
| Native + custom | what you build | what you define | what you build (git, logs, CI) | what you choose | either | high, but backward-compatible features |

## Top contenders against the 13 weakness categories

C counters, W worsens, S silent; one reason each. "Native" means native features plus a short CLAUDE.md, the porting skill, a pass record and CI checks, as SYNTHESIS proposes.

| Category (WEAKNESSES.md) | Superpowers | Spec Kit / OpenSpec | BMAD | Native + custom |
|---|---|---|---|---|
| Over-caution and needless work | W: gates and ceremony by rule (lessened in v7.1) | W / S: Spec Kit's markdown and phase reviews; OpenSpec light | W: role ceremony | C if written so: each step names its failure; doc warns against over-review |
| Testing more than called for | W: TDD, re-verify, whole-suite runs | S | S | C: pass record; CI runs once |
| Measurement and prototyping as free | S | S | S | S |
| Design choices not followed through | C: builder check, playback | C: analyze/clarify, design per change | C: architect role | S unless the skill names the reads |
| Reading less than needed | C partly: exact paths, file:line review | S | C partly: story carries context | C if the porting skill fixes the read order |
| Memory and continuity | W: workspace deleted after review | C: files; OpenSpec's living specs | C: artefact files | C: harness pattern, committed wave log |
| Claiming more than checked | C: verification-before-completion | S | S | C, enforced: Stop hook, CI, branch rules |
| Owner's word and authority | W: "Ruling" for the agent's calls | S | S | C for acts (deny rules, merges); S for words |
| Talking to the owner | C/W: plain playback, but many stops | W: approval per phase | W: many personas address the owner | S: what CLAUDE.md says |
| Permissions and refusals | S | S | S | C: permission rules, auto mode |
| Stopping, finishing, loops | C within a plan (circuit breaker, no stalls); W between plans | W: phase gates | W: phase gates | C: `/goal`, Stop hook, max-turns, scheduled wakes |
| Documents that only grow | W: specs and plans accumulate | W / C: Spec Kit grows; OpenSpec merges deltas | W: artefact tree | S, and C only with a size budget |
| Coordination between sessions | S: one session plus its subagents | S | C partly, within one IDE | partial: cloud sessions, CI contracts; agent teams experimental |

Superpowers counters four categories outright, worsens five, and is silent on four; the native route counters most, but only for what is actually built, and that build is Civicsmith's own cost [I].

## What this means for Civicsmith

1. No framework found governs a multi-month, multi-session port of this size; all the methodologies stop at one feature, and the evidence offered for each is single-feature [P/R]. The project-level process must be Civicsmith's own whatever is chosen [I].
2. The spec-driven tools (Spec Kit, OpenSpec, Kiro) mainly elicit a spec; Civicsmith already has one, so they would duplicate the canon and add approvals. Not recommended [I].
3. BMAD adds an agile team's roles for one owner; its cost is ceremony and an unstable artefact layout. Not recommended [I].
4. Superpowers is the best of the session methodologies for the per-package inner loop (verification, systematic debugging, subagent review with a circuit breaker), and it is overridable in CLAUDE.md [P]. Its costs are the five W's above, each paid down by an override SYNTHESIS already names [I].
5. The outer loop should be native: package = unit; contracts and CI as coordination; Anthropic's harness pattern (a module list flipped only by a passing check, a progress log, git) for continuity; enforced hooks and branch rules where a line must hold [P/I].
6. For LIFT and most RESHAPE modules, a validated per-module pipeline in the Airbnb shape is cheaper than any conversational methodology; reserve brainstorm-and-review for REDESIGN, REBUILD and the kernel [R/I].
7. Pin the Superpowers version: 30 releases in a year means behaviour under Civicsmith's overrides can change underneath it [P/I].
