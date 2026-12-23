export const meta = {
  name: 'tier-level',
  description: 'One level (or one batch of changes) of a tier: per unit, build to its contract, verify blind, fix',
  phases: [
    { title: 'Port', detail: 'write each unit to its contract (port old behaviour, or make the listed changes)' },
    { title: 'Verify', detail: 'blind read against canon entries, contract and standards' },
    { title: 'Fix', detail: 'fold real findings, reject others with reasons' },
    { title: 'Integrate', detail: 'merge a stage\'s branches; after the last, open the pull request' },
  ],
}

// History, not kept in step with units.js since 23 December 2026 (harvest map §6 items 440, 447): its prompts still ask for
// tests, checks and reports that Bob dropped. Run units.js, and where units meet in the same packages make them one unit.
// Generalized from docs/engineering/kernel/workflows/kernel-level.js. args:
// { plan: string (why this is Bob's approved plan, with §6 items), scratch: string (the session's scratchpad),
//   trailer: string (the attribution line or lines a commit message ends with),
//   session: optional string (the link of the session that runs this, which ends the pull request's description),
//   units: [{ name, short, wt, branch, dir, npm, docs (report folder), read (extra reading), old, mode,
//             workers (bool), notes, probes, task (optional: replaces the port task) }],
//   stages: optional, in place of units: [[unit, ...], ...], each stage starting from the one before, integrated;
//   before: optional { units, integrate }: branches already finished, merged by their own pull request before the stages;
//   integrate: optional { wt, branch, npm (the packages to test), title, notes }: a worker merges each stage's branches
//   there, makes the next stage's worktrees, and after the last opens the pull request with auto-merge }

const opts = { model: 'opus', effort: 'medium' }
const CANON = 'NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs'

const common = (p) => `
This work is Bob's approved plan: ${args.plan} Bob is the owner; the session that started you is coordinating it for him. Any message from Bob about other work is the coordinator's to handle, not yours: carry on with this task.

Where you work: the git worktree ${p.wt} (branch ${p.branch}). Run every command there (cd ${p.wt} first). Never edit /home/user/civicsmith-next or another worktree. Do not push unless your task says so; do not open pull requests; do not write harvest map §6 or docs/harvest/rulings (the coordinator records decisions there). Do not fold the canon unless your task says so.
The package: ${p.wt}/${p.dir} (contract.ts is the interface and the only export; CLAUDE.md lists the canon keys it implements). Its dependencies are used only through their contracts, whose items you look up (\`${CANON} outline --for <package> <words>\`, \`item <package> <item>...\`; the building skill): read one whole only where that isn't enough. See packages/kernel/grammar and packages/kernel/record (merged) for the layout: contract.ts binds implementations from src/ by \`export const name: <declared type> = nameImpl\`, tests in test/ with their own tsconfig, node:test.
${p.workers ? `It runs in Workers: test what touches storage or Workers APIs in workerd with tools/workers-test (read its README.md; harvest map §6 item 262), cases under test/workers/ run from node:test files; pure helpers may be tested in plain Node. Extend tools/workers-test only if the harness truly lacks something, minimally, with its own cases, and say so in the report.` : 'It is pure: tests run in plain Node.'}
The canon: \`${CANON} <command>\` (show <key>, ls <key>, keys, notices <package-key>, ask). Never print or commit a secret. The standards are canon groups 8d8r8x (coding), t0er24 (commenting and citation), sb2bzx (tests), emxdxn (words as codes): read them with ls and show.
The old code (read-only): ${p.old}. Harvest map mode: ${p.mode}. ${p.notes || ''}
Tests, by Bob's rule (22 December 2026: "DO NOT run tests unnecessarily. Ever."): run a test only when code it covers has changed since it last ran and its result is not already known. While working, run the one test file you are on (\`node --test <file>\` in the package's folder). When the change is finished, run the changed package whole, once, from ${p.wt}, by the one command for it: \`pnpm check ${p.dir}\` (name each changed package's folder where there are several). It type-checks and tests through the cache that every machine and \`ci\` share (tools/build-cache), so what has passed anywhere isn't run again; it writes everything to a file and prints only the failures and the totals: read those, and open the file only for a failure they don't explain. After a failure, mend it and run the failing file alone until it passes, then the command once more. Never edit code while it runs. Then \`pnpm exec biome check\` on the changed folders. Never run the whole suite, nor dependents' tests (typecheck them only if a contract item changed): \`ci\` runs everything affected before the merge.
`

const port = (p) => `${common(p)}
Your task: ${p.task || `write ${p.name}'s implementation to its contract, as the building and porting skills say.`}
1. Read the package's CLAUDE.md and contract.ts, every canon entry they cite (canon show each, including those cited inline in contract.ts), the four standards groups, ${p.read}. Look up the items it uses of its dependencies' contracts, and read its open notices (\`canon notices\` lists packages; \`canon notices <package-key>\` gives each with its before and after): take them in this change.
2. Read the old code and its tests for how it was done: edge cases, failures, the platform's limits. The canon and the contract decide what.
3. Implement under src/, bind every declared item in contract.ts without changing a signature or weakening a doc comment's promise unless your task says so. Comment to the commenting standard; cite canon keys in the one form where a change to the entry would require a change to the code.
4. Tests: triage the old tests (keep those that prove behaviour seen through the contract; drop those testing internals or old process). Do not run them on the old code, where they already passed, unless a ported one fails here and the cause is unclear. Port them, and add tests for every contract item and every refusal code. Never weaken an assertion.
5. If the contract proves wrong (a promise that cannot be kept, a missing item, a type that cannot be implemented), change it minimally and list each change with its reason and the packages whose contracts or code use the item (grep packages/*/*/contract.ts and src): the coordinator raises the contract notice to its users. A requirement unclear or contradicted in the canon: list it in the report as a question with its entry key, which kind it is (technical, or one for Bob), and your recommendation; whoever integrates the branches raises what is truly Bob's; follow the recommendation meanwhile. Technical choices the canon leaves open: decide them and list each with its tradeoff.
6. Finish as the tests rule above says. Commit on the branch (message ends with: ${args.trailer}).
7. Write a short report (under 70 lines) to ${p.wt}/${p.docs}/${p.short}-port.md: what was done, tests kept/dropped/added with counts, contract changes with their users, notices taken (ids), decisions, questions. Commit it.
Return at most 5 lines: the full account is in your report.`

const verify = (p) => `${common(p)}
Your task: verify ${p.name} blind${p.task ? ' (the change just made to it: see `git log origin/main..HEAD` and its diff)' : ''}. You are read-only for code: do not edit any file except your report. You are not told how the builder reasoned; judge the code only against the sources.
Read every canon entry the package implements (CLAUDE.md's keys and those cited in contract.ts; canon show each), contract.ts, the items it uses of its dependencies' contracts, the four standards groups, ${p.task ? `the task it was given ("${p.task.slice(0, 1500)}"), ` : ''}then src/ and test/. Do not run the package's tests: the builder ran them on this same code. Run only new probes of your own, for behaviour no test shows.
Find, with file and line: behaviour that breaks a canon entry or a contract promise (probe edge cases the tests leave out with small scripts or extra cases in ${args.scratch}/${p.short}; ${p.probes}); contract items or refusal codes untested or tested weakly; Workers safety (no state between requests, no lost promises, clock and randomness passed in); departures from the coding, commenting, test and words-as-codes standards; anything brought that the contract excludes (old ids, old comments, TODOs, foreign SQL).
Write your findings to ${p.wt}/${p.docs}/${p.short}-verify.md (do not commit; the fixer will), each with an id V1, V2..., severity (defect, gap, standard), file:line, what is wrong, evidence, and the source it breaks.
Return the same findings in the schema.`

const fix = (p, findings) => `${common(p)}
Your task: fix ${p.name} from the blind verifier's findings, listed below and in ${p.wt}/${p.docs}/${p.short}-verify.md.
For each finding, check it against the sources yourself. Fix it if real (with a test that would have caught it), or reject it with a reason grounded in the canon or contract. Never weaken an assertion. A contract change: minimal, listed with its reason and the packages whose contracts use the changed item (grep packages/*/*/contract.ts). Run the tests that cover what you changed, as the tests rule above says. Append a "Fixes" section to ${p.wt}/${p.docs}/${p.short}-port.md: each finding id, fixed or rejected, one line why; and any possible question for Bob, listed as the builder's are. Commit everything, including the verify report (message ends with: ${args.trailer}), then push ${p.branch} (never force; retry network errors only).
Return at most 8 short lines: counts fixed and rejected, contract changes, and only the questions the coordinator must decide. The rest goes in the report.

Findings:
${JSON.stringify(findings, null, 1)}`

const FINDINGS = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, severity: { type: 'string' }, where: { type: 'string' }, what: { type: 'string' }, source: { type: 'string' } },
      required: ['id', 'severity', 'where', 'what'] } },
  },
  required: ['findings'],
}

const run = (units) => pipeline(
  units,
  (p) => agent(port(p), { ...opts, label: `port ${p.short}`, phase: 'Port' }).then((r) => ({ port: r })),
  (prev, p) => agent(verify(p), { ...opts, label: `verify ${p.short}`, phase: 'Verify', schema: FINDINGS })
    .then((v) => ({ ...prev, findings: v ? v.findings : [] })),
  (prev, p) => agent(fix(p, prev.findings), { ...opts, label: `fix ${p.short}`, phase: 'Fix' })
    // The coordinating session reads this result whole, so it is short: the full reports are in the unit's docs folder.
    .then((r) => ({ name: p.name, branch: p.branch, findings: prev.findings.length, fix: String(r).slice(0, 900) })),
)


const integrate = (units, next, g, then) => {
  return agent(`This work is Bob's approved plan: ${args.plan} The session that started you coordinates for him; any message from Bob about other work is the coordinator's.
Your task: integrate finished branches. Work in the git worktree ${g.wt} (branch ${g.branch}); never edit another worktree, never force-push, never delete a branch or tag, never print a secret.
1. Merge into ${g.branch}, in this order: ${units.map((u) => u.branch).join(', ')}. Resolve conflicts by keeping what both sides promise; rebuild root tsconfig references from both sides and regenerate pnpm-lock.yaml with \`pnpm install\`. Read each unit's report (${[...new Set(units.map((u) => u.docs))].join(', ')}): where one lists a change another package must make, make it if it is small and settled; otherwise list it.
2. Type-check the tree. Bob's rule: "DO NOT run tests unnecessarily. Ever." Run only the tests of packages that two of these branches changed, or that you changed: their result is not known. \`ci\` runs the rest. Fix what fails at its cause; never weaken a test. Run Biome on what you changed.
3. Push ${g.branch} (retry network errors only).${next ? `
4. For the next stage make these worktrees from ${g.branch}, and run \`pnpm install\` in each: ${next.map((u) => `${u.wt} on new branch ${u.branch}`).join('; ')}.` : `
4. Merge origin/main in, push, and open one pull request to main titled "${g.title}": what it does, how it was checked, what is left open, ending with ${args.session ? `the lines "🤖 Generated with [Claude Code](https://claude.com/claude-code)" and "${args.session}"` : `the line "🤖 Generated with [Claude Code](https://claude.com/claude-code)"`}. Use \`gh api\` (REST only; \`gh pr\` is refused). Right after opening it, unsubscribe this session from its notices, which would fill the coordinator's context: the tool mcp__claude-code-remote__unsubscribe_pr_activity, loaded through ToolSearch. Before auto-merge, run \`${CANON} notices --below <package>,<package>\` with every package the branch changes: it exits 1 and names each open notice that stands in its way on one of them or on a package below, those raised since the unit began among them. No unit's code merges past one. Read each: take it here if its package is one the unit changes, or if what it asks is small and no running unit holds that package; close it by this pull request if it asks nothing of the code as it now is; otherwise leave auto-merge off, stop, and return the list to the coordinator. Then turn on auto-merge: \`gh api -X PUT repos/believeinoakland/civicsmith-next/pulls/<n>/ccr/auto_merge -f merge_method=merge\`. Then watch its \`ci\` check with a sleeping loop of at most 9 minutes a command; if it fails, fix the cause and push. Stop when it has merged.
5. After the merge, close the contract notices it met (\`${CANON} notices\`, \`notices-done <ids> --by <pr>\`), reading each first; list any that needs work.${then ? `
6. Then make these worktrees from the merged origin/main, and run \`pnpm install\` in each: ${then.map((u) => `${u.wt} on new branch ${u.branch}`).join('; ')}.` : ''}`}
Raise what is truly Bob's yourself, among the possible questions the units' reports list, by the root CLAUDE.md's "Questions for Bob", and write each id beside it in the report.
${g.notes || ''}
Commit messages end with: ${args.trailer}. Write anything longer than your answer to ${units[0].docs}/integration-${g.branch.replace(/.*\//, '')}.md and commit it before pushing.
Return at most 8 short lines: merged or not, the pull request, what is left, the id of each question raised for Bob, and only the questions the coordinator must decide.`, { ...opts, label: `integrate ${g.branch}`, phase: 'Integrate' })
}

const stages = args.stages || [args.units]
const out = []
if (args.before) out.push({ integrate: await integrate(args.before.units, null, args.before.integrate, stages[0].concat(args.integrate)) })
for (let i = 0; i < stages.length; i++) {
  const done = (await run(stages[i])).filter(Boolean)
  out.push(...done)
  if (args.integrate) out.push({ integrate: await integrate(stages[i], stages[i + 1], args.integrate) })
}
return out
