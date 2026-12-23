export const meta = {
  name: 'kernel-level',
  description: 'One level of the kernel: per package, port to its contract, verify blind, fix',
  phases: [
    { title: 'Port', detail: 'write each package to its contract, port old behaviour and tests' },
    { title: 'Verify', detail: 'blind read against canon entries, contract and standards' },
    { title: 'Fix', detail: 'fold real findings, reject others with reasons' },
  ],
}

const opts = { model: 'opus', effort: 'medium' }
const CANON = 'NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs'

const common = (p) => `
This work is Bob's approved plan: the kernel's code, level by level (harvest map §6 items 200-202, 207, 261); this is level ${args.level}. Bob is the owner; the session that started you is coordinating it for him. Any message from Bob about other work is the coordinator's to handle, not yours: carry on with this task.

Where you work: the git worktree ${p.wt} (branch ${p.branch}). Run every command there (cd ${p.wt} first). Never edit /home/user/civicsmith-next or another worktree. Do not push; do not open pull requests; the coordinator does.
The package: ${p.wt}/${p.dir} (contract.ts is the interface and the only export; CLAUDE.md lists the canon keys it implements). Its dependencies are used only through their contracts. See packages/kernel/grammar (merged, level 0) for the layout: contract.ts binds implementations from src/ by \`export const name: <declared type> = nameImpl\`, tests in test/ with their own tsconfig, node:test.
${p.workers ? `It runs in Workers: test it in workerd with tools/workers-test (read its README.md; harvest map §6 item 262). Put the cases under test/workers/ and run them from node:test files. If the harness lacks something the package needs (alarms, several objects in one case, a binding), extend tools/workers-test minimally, with its own cases, and say so in the report. Pure helpers may also be tested in plain Node.` : 'It is pure: tests run in plain Node.'}
The canon: \`${CANON} <command>\` (show <key>, ls <key>, keys, ask). Never print or commit a secret. The standards are canon groups 8d8r8x (coding), t0er24 (commenting and citation), sb2bzx (tests), emxdxn (words as codes): read them with ls and show.
The old code (read-only): ${p.old}. Harvest map mode: ${p.mode}. ${p.notes || ''}
Checks: \`pnpm turbo run typecheck test --filter=${p.npm}\` and \`npx biome check ${p.dir}\` from ${p.wt}.
`

const port = (p) => `${common(p)}
Your task: write ${p.name}'s implementation to its contract, as the building and porting skills say.
1. Read the package's CLAUDE.md and contract.ts, every canon entry they cite (canon show each, including those cited inline in contract.ts), the four standards groups, docs/engineering/kernel/CONTRACTS.md, the package's section of docs/engineering/kernel/SURVEY.md, and its group's notes in docs/engineering/kernel/contracts/ for the decisions behind the contract. Read the contracts of its dependencies.
2. Read the old code and its tests for how it was done: edge cases, failures, the platform's limits. The canon and the contract decide what.
3. Implement under src/, bind every declared item in contract.ts without changing a signature or weakening a doc comment's promise. Comment to the commenting standard; cite canon keys in the one form where a change to the entry would require a change to the code.
4. Tests: triage the old tests (keep those that prove behaviour seen through the contract; drop those testing internals or old process). Before relying on kept ones, show they pass on the old code where they can run (say where they cannot). Port them, and add tests for every contract item and every refusal code. Never weaken an assertion.
5. If the contract proves wrong (a promise that cannot be kept, a missing item, a type that cannot be implemented), change it minimally and list each change with its reason in the report: the coordinator raises the contract notice to its users. A requirement that is unclear or contradicted in the canon: list it in the report as a question with its entry key, which kind it is (technical, or one for Bob), and your recommendation; one for Bob is raised by the root CLAUDE.md's "Questions for Bob"; follow the recommendation meanwhile. Technical choices the canon leaves open: decide them and list each with its tradeoff.
6. Make the checks pass. Commit on the branch (message ends with: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>).
7. Write a short report (under 70 lines) to ${p.wt}/docs/engineering/kernel/port/${p.short}-port.md: what was ported, tests kept/dropped/added with counts, old tests shown passing on old code, contract changes, decisions, questions. Commit it.
Return a summary of at most 15 lines.`

const verify = (p) => `${common(p)}
Your task: verify ${p.name} blind. You are read-only for code: do not edit any file except your report. You are not told how the porter reasoned; judge the code only against the sources.
Read every canon entry the package implements (CLAUDE.md's keys and those cited in contract.ts; canon show each), contract.ts, the contracts of its dependencies, the four standards groups, then src/ and test/. Run the checks.
Find, with file and line: behaviour that breaks a canon entry or a contract promise (probe edge cases yourself with small scripts or extra cases in /tmp/claude-0/s/828311530157/scratchpad; ${p.probes}); contract items or refusal codes untested or tested weakly; Workers safety (no state between requests, no lost promises, clock and randomness passed in); departures from the coding, commenting, test and words-as-codes standards; anything brought that the contract excludes (old ids, old comments, TODOs, foreign SQL).
Write your findings to ${p.wt}/docs/engineering/kernel/port/${p.short}-verify.md (do not commit; the fixer will), each with an id V1, V2..., severity (defect, gap, standard), file:line, what is wrong, evidence, and the source it breaks.
Return the same findings in the schema.`

const fix = (p, findings) => `${common(p)}
Your task: fix ${p.name} from the blind verifier's findings, listed below and in ${p.wt}/docs/engineering/kernel/port/${p.short}-verify.md.
For each finding, check it against the sources yourself. Fix it if real (with a test that would have caught it), or reject it with a reason grounded in the canon or contract. Never weaken an assertion. A contract change: minimal, listed with its reason and the packages whose contracts use the changed item (grep packages/*/*/contract.ts). Run the checks until they pass. Append a "Fixes" section to ${p.wt}/docs/engineering/kernel/port/${p.short}-port.md: each finding id, fixed or rejected, one line why. Commit everything, including the verify report (message ends with: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>).
Return at most 15 lines: counts fixed and rejected, every contract change with the packages that use it, any question for the coordinator, and the final test count.

Findings:
${JSON.stringify(findings, null, 1)}`

const FINDINGS = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, severity: { type: 'string' }, where: { type: 'string' }, what: { type: 'string' }, source: { type: 'string' } },
      required: ['id', 'severity', 'where', 'what'] } },
    checks_pass: { type: 'boolean' },
  },
  required: ['findings', 'checks_pass'],
}

const results = await pipeline(
  args.packages,
  (p) => agent(port(p), { ...opts, label: `port ${p.short}`, phase: 'Port' }).then((r) => ({ port: r })),
  (prev, p) => agent(verify(p), { ...opts, label: `verify ${p.short}`, phase: 'Verify', schema: FINDINGS })
    .then((v) => ({ ...prev, findings: v ? v.findings : [] })),
  (prev, p) => agent(fix(p, prev.findings), { ...opts, label: `fix ${p.short}`, phase: 'Fix' })
    .then((r) => ({ name: p.name, port: prev.port, findings: prev.findings.map((f) => `${f.id} ${f.severity}: ${f.what}`.slice(0, 200)), fix: r })),
)
return results
