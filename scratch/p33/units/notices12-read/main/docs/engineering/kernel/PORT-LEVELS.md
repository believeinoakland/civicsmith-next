# The kernel's code, level by level

Harvest map §6 items 200-202, 207, 261. Each level is one workflow: a porter per package writes the code to its contract and ports the old module's behaviour and tests, a blind verifier reads it against its canon entries, contract and standards, and a fixer folds the findings. Every agent runs on Opus at medium effort, each package in its own git worktree. A level starts only when no notice is open at or below the level before and their tests pass. Per-package reports are in `port/`.

## Level 0: `kernel/grammar` (21 December 2026, pull request #53)

- Gate: no open notice on any foundation; all foundation tests passed (32 tasks).
- Ported in RESHAPE mode from the old `record-grammar`: canonical JSON, the one SHA-256 (streamed, resumable), instants, ids, type names and stamps, the team slug, front matter and the section slicer. Machine identity, grades, labels, type lists and state machines stayed out; they belong to other packages.
- Tests: 58 in Node. The kept old tests were first shown passing on the old code.
- Blind verification: 8 findings, 7 fixed, 1 rejected with reasons.
- Contract change: `FrontMatterMap` widened for inline lists already written; notice raised to `kernel/record` (level 3, open until record's code takes it). Decisions: §6 item 263.

## Before level 1: the Workers test runtime (pull request #52)

`tools/workers-test` runs a package's cases inside workerd through Miniflare 5, each in a fresh Durable Object with SQLite storage, reported through `node:test` (§6 item 262).

## Level 1: `kernel/store` (21 December 2026)

- Gate: no open notice at or below level 0; all tests passed.
- REDESIGN from the old `record-core` and `store-place.mjs` (item 237). Bundles, files, history and the write path were left for `kernel/record`.
- Tests: 100 (17 in Node, the rest in workerd). 38 old tests kept, all first shown passing on the old code; 169 dropped as record's or as internals.
- Blind verification: 11 findings, 10 fixed, 1 rejected (the id ledger's single object, kept until the scopes are split).
- Contract changes: doc comments only, sharpening what a statement, a migration and an expunging may do; one sentence on where a lease is kept. Notices raised to every kernel package that declares tables. Decisions: §6 item 264.
- The Workers test runtime now gives each case its object's namespace, so the store's obtaining of its storage object is tested against a real object.

## Level 2: `kernel/ops` (21 December 2026)

- Gate: no open notice at or below level 1; all tests passed. The store's notice on ops needed no change (ops writes no SQL).
- REDESIGN from the old op tables, admission, answer envelope, doors and control plane, which imported up to 88 modules; ops now imports only grammar and store, and authority and credentials plug in through two seams (item 203).
- Tests: 58 (52 in Node, the rest in workerd against a real store). 6 old tests kept, first shown passing on the old code; the rest were whole-product walks, the old central tables or other packages' work.
- Blind verification: 9 findings; 6 fixed in full, 3 in part, with the rest rejected for reasons.
- Contract changes: doc comments only (defects that throw; the door's order). Notices raised to authority, credentials and instance. Decisions: §6 item 265.

## Level 3: `record`, `authority`, `instance`, `dimension`, `work`, `scheduler` (21 December 2026)

- Gate: no open notice at or below level 2; all tests passed. Built in parallel, one worktree each, and merged as one branch so the level's lockfile and suite are tested together.
- Tests: record 86, authority 65, instance 32, dimension 28, work 31 (in Node), scheduler 73. The whole suite passes from a cold cache.
- Old code: record from `promotion` and record-core's bundle parts; authority from `membership`, `member-roster` and `project-roster`; instance from `setup.mjs`; dimension from `connection-grammar`; scheduler from `scheduler`; work built fresh (the old tree had no router).
- Blind verification: every finding was fixed or rejected for a stated reason; each package's report has the list.
- Notices taken: the grammar's and the store's on record, the store's and ops' on authority and instance, the store's on dimension and scheduler. Raised: record's changes to provenance, authority's to credentials.
- Contract changes: record added `RECORD_PACKAGE`, `onProject`, `file_oversize`, `base_unknown`, and `auditPage` takes the projects to read; instance's `recordTeam` and `chooseProfiles` take text that their handlers parse; the rest are doc comments. Decisions: §6 item 266.
- The scheduler extended `tools/workers-test` with Durable Object alarms.

## Level 4: `credentials`, `provenance` (21 December 2026)

- Gate: no open notice at or below level 3; all tests passed.
- `credentials` (RESHAPE from the old `credentials` and `tokens.mjs`, item 237) and `provenance` (RESHAPE from the old `provenance`) were each ported, verified blind and fixed, then merged into branch `claude/kernel-level4`.
- Completion (`workflows/kernel-level4-completion.js`): decisions D1-D11 (§6 items 267, 268) folded into the canon and built, verified blind (7 findings, all fixed) and fixed (item 269). Sign-in, recovery and reset-link attempts are capped per account and per caller (ten refused in any ten minutes pause the next; `sign_in_paused` says neither when nor which count), under Bob's K1881; the twelve-character password minimum; credentials refuses a session, AI credential or reset link issued at or before the member's latest deactivation; a member's own hidden project is one nobody but its creator has ever joined, never rescued, as Bob ruled (item 268), with no separate project kind.
- Tests: credentials 68, provenance as ported, authority 69, ops 61. The whole suite passes from a cold cache (34 tasks).
- Contract changes: credentials adds `SignInPaused`; ops adds `CallerSource` in the call context and `registerSourceKey` (the composition root must register the key before the door serves); authority's `MEMBERS_EXPOSURE` adds `deactivated_at` (used only by credentials); record's `CheckSpec` doc says a check reads its owner's tables through its owner's handle. After the merge (pull request #59): the 16 notices the level took were closed; ops' change was raised as a contract notice to the five packages whose contracts use the call context (dimension, provenance, record, scheduler, work) and closed by #59, since none builds a door context by hand or serves through the door, and all five pass against the changed contract. No notice is open. The composition root must register the source key when it is built.
- Canon: `wg6fqw` refolded to Bob's ruling (`cn2rt4c6c`), the correction recorded on question `q5tv8m8p4`; sign-in rules `6gywwn`, `f1tz9m`, `vb18n4`, `xg0af9`.

**The kernel is complete.**
