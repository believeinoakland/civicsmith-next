# Gating the two roles

18 December 2026, revised the same day after Bob's challenge and a study of Process4's permission rules and hooks (`P4-GATES-STUDY.md`). Adopted by Bob, 18 December 2026 (harvest map §6 item 94); the audit below is his addition (item 95).

## The principle

Skills teach; gates decide; and a gate is paid for only by a measured failure or Bob's word. Gates live where every act must pass and no session's judgment can reach them: the canon Worker, for every change to the canon; CI on a protected `main`, run from the base's code, for every change to the code. Process4's durable gates were all of this kind; the gates it placed inside sessions (deny lists, Stop hooks) caused refusals, stalls and doubled costs, and were worked around (`P4-GATES-STUDY.md` §2).

## The measured risks, and what answers each

| Measured risk | Evidence | Gate |
|---|---|---|
| A session recording its own summary or invented wording as Bob's | `../lessons/WEAKNESSES.md`, "The owner's word"; the spec verification's misattributions | Worker: a change carries Bob's authority only if it cites an approval Bob gave himself, signed in, in the viewer |
| A senior session acting without Bob's word, or widening scope on its own | `WEAKNESSES.md`, "Acting ahead of his agreement", "Going off on its own", "Judgment drift" | Worker: `guarded: bob` on the foundation (and wherever else Bob sets it), inherited down the tree; folds there need his approval |
| *(Superseded, harvest map §6 item 134: consistency is kept by process, items 122 and 124; requirement coverage is research.)* Requirements and code drifting apart; code claiming more than it does | The old canon's duplication; "Claiming more than was checked" | CI: citations exist and are current; a package cites only keys it is responsible for; every key it is responsible for is cited and proven by a test; staleness flagged |
| *(Superseded, item 134: by construction, coding standard rules B and C, plus the tier-order check, which is a command run on request (item 419); the folder check is dropped.)* A package reaching into another, or around its contract | Harvest map §1 (76 modules reading others' tables) | CI: imports only through contracts; tier order; no foreign tables; a change touches only its package's folder |
| Duplicates in the canon | The old canon's restatements | Worker: an `add` closely matching existing entries is refused until the change names them and says why it is distinct |
| A session's tool calls refused by Auto mode's classifier | Process4, 3-4 December: tool lines refused as "Undermining Oversight" | One allow rule for the `canon` command, called as a standalone command; the workspace must be trusted in cloud sessions for the rule to apply |

## The audit: informs, never edits (Bob, §6 items 95-96)

An optional construct, run at Bob's direction when lapses in conformance have been identified: not a standing part of every build. A light session that runs in the background during a build and checks that each change conforms to the canon entries its source cites. Its question for each change is narrow: does the code do what the cited entries say, and does it decide anything the canon does not (a requirements question settled in code rather than raised)? It reads only the change and the entries it cites, with their overlays and reasons, through `canon show`. When it finds a lapse it informs: a note to the builder on the change, and, where the lapse is a gap or a question for the canon, a question on the entry for architecture. It never edits code or canon, and it does not block a merge.

To design with the tool: how Bob starts it and on what scope (a package, a wave, a range of changes), how its notes reach a builder that is still working, and how it stays quiet when nothing is wrong.

## What is not gated, and why

- **Separate environments per role:** dropped. Process4 ran every role in one environment and recorded no breach between roles; no measured failure stands behind a builder folding. One environment; each session's role is stated in its starting prompt and recorded with every change it makes. If a builder fold is ever measured, the answer is a second canon token in the same environment.
- **Deny rules in sessions:** none. Process4's deny list made its own tool look like an evasion to the classifier, cost sessions their first acts, and vanished in multi-repository sessions; a rule on the Edit tool is no wall against a shell write. GitHub's branch protection holds `main`.
- **Stop hooks:** none. Process3 measured them holding sessions against Bob's explicit stop and doubling a run's cost.
- **A hook adding a package's entries on first touch:** deferred; the package's `CLAUDE.md` and `canon show` carry the same entries.
- **Optional, a hint and never a gate:** one PostToolUse hook that returns the fast citation checks after an edit, kept only if it saves CI round trips. Whether a repository's hooks run in cloud sessions and in workflow agents is to be confirmed when built.

## For the skills (from Process4)

- State each convention by its purpose, never in terms of a safety check.
- Give a role as an argument or in the prompt, never as a leading variable assignment (it defeats rule matching).
- Put long or quoted text in a file, never on a command line.
