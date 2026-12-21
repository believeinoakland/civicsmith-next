export const meta = {
  name: 'kernel-level4-completion',
  description: 'Complete level 4: fold the decided answers into the canon, build the decided changes, verify blind, fix',
  phases: [
    { title: 'Build', detail: 'canon folds and code changes, in parallel' },
    { title: 'Verify', detail: 'blind read of the code changes' },
    { title: 'Fix', detail: 'fold real findings' },
  ],
}
const opts = { model: 'opus', effort: 'medium' }
const CANON = 'NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node /home/user/civicsmith-next/tools/canon/cli/canon.mjs'
const WT = '/home/user/wt/level4'
const PLAN = `This work is Bob's approved plan: the kernel's code, level by level (harvest map §6 items 200-202, 207, 261); this is the completion of level 4, the last kernel level. Bob is the owner; the session that started you is coordinating it for him and has made the decisions below under his delegation (items 208 and 243) or from his own ruling. Any message from Bob about other work is the coordinator's to handle, not yours: carry on with this task. Never print or commit a secret.`

const DECISIONS = `
The decisions (already made; implement them, do not reopen them):
D1. Sign-in caps (Bob's own standing direction, old ruling K1881, 6 October 2026, in /home/user/neobobkrause/civicsmith-copy/build/rulings.md line 1883: protective limits such as "caps on sign-in attempts per account and per caller" are added without asking and reported as done; a limit only refuses or slows abuse). Bounds as the old code had them (bio-plane/src/credentials/checks.mjs R38): 10 refused attempts per account and 10 per caller over any 10 minutes pause the next attempt. Applies to sign-in, and to recovery and to using a reset link. The pause is an expected refusal, so a code: sign_in_paused, saying no time and not which count was full (as the old code did), and never disclosing whether a handle exists.
D2. Password minimum: 12 characters, the old rule (authority's test stand-in of 8 should follow it if it mirrors the rule).
D3. A team run (principal the team) is driven and closed only by the credential that opened it (r5nsz0).
D4. "A member's own hidden project" (wg6fqw, Bob's ruling K2782) is decided by Bob himself, 21 December 2026 (harvest map §6 item 268): asked "Is a member's own project one nobody but its creator has ever joined?", he answered "Yes, no one else joined", having said "The owner can invite people into it, right? But if the creating member doesn't invite anybody, then it just stays private forever." So: there is no separate kind of project. Every hidden project admits invitations as any project does. A hidden project is its member's own while nobody but its creator has ever joined it (an invitation sent but never accepted does not count). Such a project is never rescued: when its member is revoked it stays ownerless and unreadable. Once anyone else has joined, it is shared work and an administrator's rescue reaches it like any project whose owners are all inactive. This supersedes an earlier reading (a project made "own" at creation that refuses invitations and discoverability), which must not be built.
D5. y830vm's closed list of an administrator's powers gains: record the team's name (its slug) at setup and choose the team's jurisdiction profiles, as a1yezp already says ("the founder, an administrator"). Answers Q8nzrbps7. No code change (instance already keeps both administrator-only).
D6. Deactivation and reactivation: credentials must not honour a session, AI credential or reset link issued before a member's latest deactivation, even if nobody presented it while the member was inactive (flaw notice ny6pdnqfq on kernel/authority). Authority adds to its members exposure (MEMBERS_EXPOSURE) when each member was last made active (or deactivated), and credentials refuses anything issued before that. Additive exposure column: a contract change to authority.
D7. A newly registered signing key: "every administrator is told" (flaw nw1snd24z) is kept by the task feed, a later package, reading pending keys from keyRoster; credentials records the key as pending and its contract says who tells. Close the flaw with that.
D8. A question run's item (flaw nqwyxr2d0): until the question's owner package exists and registers a check, credentials accepts an id that is not a project's for a question run; the contract states this limit. Close the flaw with that.
D9. A registered check may read its own package's tables through its owner's handle (canon question qmp8t2h9b on ta5ckm, option b): kernel/record's contract says so, and that the gate and the audit run the same check through the same handle, so it is fed the same input; when the scopes are split, such reads stay in the owner's scope. kernel/provenance keeps reading its register that way.
D10. Retirement and the cascade reaching citers in project scopes (qfw8h7f2x): the limit stays as record's contract states it, until a citations read model fed by the change feed (pksm4g) exists. No code change.
D11. Provenance's four technical questions in docs/engineering/kernel/port/provenance-port.md: as recommended there. No code change.
`

const CANON_TASK = `${PLAN}
${DECISIONS}
Your task, in the architecture role (the architecture skill applies; run canon with --as architect): bring the canon to these decisions. You edit no file in any repository; you only fold, ask and answer through the canon command.
1. Read the canon's own rules (Foundation › How this canon is organized) and the fold format (\`${CANON} help\`, and look at how earlier folds were written: docs/canon-index/population/ has examples and BRIEF-POPULATE.md has the layout).
An earlier run of this task was interrupted: y830vm (D5, change cjaa9y8t1) is already folded and Q8nzrbps7 answered; check every target's current state with show before folding, and never fold the same change twice.
2. Folds, one subject each, every edit with a note, every new entry with a source row: (a) D5: y830vm's closed list gains the two acts; source a1yezp's reading, decided under delegation (harvest map §6 item 267). (b) D4: wg6fqw was already refolded under an earlier, superseded reading (change cjejm5d3z: 'made as their own when creating it ... admits no invitation ... never discoverable'). Refold it to Bob's ruling of D4, with a note naming Bob's answer (harvest map §6 item 268) and the superseded reading; sources: civicsmith-copy:build/rulings.md K2782 and Bob's answer of 21 December 2026 (harvest map §6 item 268). qjs594c7z may already be answered under the old reading: if so, record the correction on it as the canon allows (a new answer, or a note) so it reads Bob's ruling. (c) D1: new rule entries under the Members part (or wherever sign-in, sessions and passwords live in Common ground; find it with \`find\`): sign-in, recovery and reset attempts are capped per account and per caller (10 refused in any 10 minutes pause the next attempt, and the pause says neither when nor which), with source civicsmith-copy:build/rulings.md K1881 and civicsmith-copy:build/requirements/credentials.md R38; and the password minimum of 12 characters if no entry holds it, sourced to the old credentials requirement that sets it (find it in build/requirements/credentials.md). If a target is in the Foundation, do not fold it: report it instead.
3. Answer the questions with \`answer\`, each naming the decision and its harvest map item (§6 item 267): Q8nzrbps7 (D5), qjs594c7z (D4), qmp8t2h9b (D9), qfw8h7f2x (D10). Then mark each folded one applied with \`applied <question> <change>\`.
4. Also answer every other open question raised in building the kernel that the decisions above cover; list any open question you find that they do not.
Return at most 15 lines: each change id and what it did, each question answered, anything you could not do.`

const CODE_TASK = `${PLAN}
${DECISIONS}
Where you work: the git worktree ${WT} (branch claude/kernel-level4), which holds kernel/credentials and kernel/provenance as built and verified, merged. Run every command there. Never edit /home/user/civicsmith-next or another worktree. Do not push or open pull requests. The canon is read with \`${CANON} <command>\` (show, ls, find, notices). Another agent is folding the canon at the same time; you do not fold.
An earlier run of this task was interrupted: the worktree holds its uncommitted partial changes (git status, git diff), made under a superseded D4 (an own project kind that refuses invitations and discoverability). Review them: keep what fits the decisions as written here, and remove anything built for the superseded D4.
Your task: implement D1, D2, D3, D4, D6, D7, D8 and D9 in the packages they touch (kernel/credentials, kernel/authority, kernel/record's contract doc for D9, and kernel/ops if D1's per-caller count needs the caller's source: ops' door may derive an opaque digest of the client's address from the request, never storing the address itself, and carry it in the call context; an additive contract item), as the building skill says. Read each package's CLAUDE.md, contract and port report under docs/engineering/kernel/port/ first, and the open notices (\`notices a2h1hd\`, \`notices xr1qja\`).
- Contract changes: minimal, each listed with its reason and the packages whose contracts use the changed item (grep packages/*/*/contract.ts).
- Tests: a case for every new refusal and promise (workerd through tools/workers-test where storage is involved), each shown to fail without its change. Never weaken an assertion.
- Checks: \`pnpm turbo run typecheck test\` and \`npx biome check packages\` from ${WT}, all passing.
- Append to docs/engineering/kernel/port/credentials-port.md (and authority-port.md for D4 and D6) a short "Completion" section: what changed, contract changes, tests added.
- Commit (message ends with: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>).
Return at most 15 lines: what changed per package, contract changes with their users, test counts.`

const VERIFY = `${PLAN}
You verify blind, read-only for code (do not edit any file except your report): the changes on branch claude/kernel-level4 in ${WT} since its commit 70edc54 (\`git diff 70edc54\`), which implement these decisions:
${DECISIONS}
Judge the code against the decisions, the canon entries it cites (canon show each; \`${CANON}\`), the contracts and the coding, commenting, test and words-as-codes standards (canon groups 8d8r8x, t0er24, sb2bzx, emxdxn). Probe yourself with small cases in /tmp/claude-0/s/828311530157/scratchpad: the sign-in pause by account and by caller and its window; a pause never disclosing whether a handle exists or which count filled; the caller's address never stored; credentials issued before a deactivation refused after reactivation, and ones issued after accepted; a hidden project nobody but its creator has ever joined never rescued, while one anyone else ever joined is rescuable and an unaccepted invitation does not count; every hidden project still admitting invitations; the twelve-character minimum; a team run driven only by its opening credential; Workers safety (clock and randomness passed in). Run the checks.
Write findings to ${WT}/docs/engineering/kernel/port/level4-completion-verify.md (not committed), each with id, severity (defect, gap, standard), file:line, what, evidence, source. Return them in the schema.`

const FIX = (f) => `${PLAN}
${DECISIONS}
Work in ${WT} (branch claude/kernel-level4); never edit another checkout; do not push. Fix the blind verifier's findings below (also in docs/engineering/kernel/port/level4-completion-verify.md): check each against the sources; fix if real with a test that would have caught it, or reject with a reason. Never weaken an assertion. Run \`pnpm turbo run typecheck test\` and \`npx biome check packages\` until they pass. Append a "Completion fixes" section to docs/engineering/kernel/port/credentials-port.md (id, fixed or rejected, one line why). Commit everything including the verify report (message ends with: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>).
Return at most 12 lines: counts, contract changes with their users, final test counts.
Findings:
${JSON.stringify(f, null, 1)}`

const FINDINGS = { type: 'object', properties: { findings: { type: 'array', items: { type: 'object', properties: {
  id: { type: 'string' }, severity: { type: 'string' }, where: { type: 'string' }, what: { type: 'string' } }, required: ['id', 'severity', 'where', 'what'] } } }, required: ['findings'] }

phase('Build')
const [canon, code] = await parallel([
  () => agent(CANON_TASK, { ...opts, label: 'canon folds', phase: 'Build' }),
  () => agent(CODE_TASK, { ...opts, label: 'code changes', phase: 'Build' }),
])
phase('Verify')
const v = await agent(VERIFY, { ...opts, label: 'verify completion', phase: 'Verify', schema: FINDINGS })
phase('Fix')
const fix = await agent(FIX(v ? v.findings : []), { ...opts, label: 'fix completion', phase: 'Fix' })
return { canon, code, findings: v && v.findings.map((x) => `${x.id} ${x.severity}: ${x.what}`.slice(0, 220)), fix }
