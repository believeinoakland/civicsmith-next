export const meta = {
  name: 'tier-units',
  description: 'Units that each merge by themselves: build, verify blind, fix, land; a chain runs its units one after another',
  phases: [
    { title: 'Port', detail: 'write each unit to its contract (port old behaviour, or make the listed changes)' },
    { title: 'Verify', detail: 'blind read against canon entries, contract and standards' },
    { title: 'Fix', detail: 'fold real findings, reject others with reasons' },
    { title: 'Land', detail: 'open the unit\'s own pull request and see it merge' },
  ],
}

// From level.js, for units that share no package: each lands by its own pull request, so none waits for the slowest.
// args: { plan, scratch, trailer, session (as in level.js),
//   chains: [[unit, ...], ...]: chains run side by side; in a chain a unit starts from main once the one before has merged;
//     a unit is as in level.js, with title (its pull request's) and land (optional notes for whoever lands it)
//   then: optional chains, started from main only once every unit of `chains` has merged; the builder of each one's first
//     unit makes its worktree }

const opts = { model: 'opus', effort: 'medium' }
const CANON = 'NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs'

const common = (p) => `
This work is Bob's approved plan: ${args.plan} Bob is the owner; the session that started you is coordinating it for him. Any message from Bob about other work is the coordinator's to handle, not yours: carry on with this task.

${p.make ? `If the git worktree ${p.wt} does not exist, make it first: in /home/user/civicsmith-next, \`git fetch origin main\`, \`git worktree add --no-track -b ${p.branch} ${p.wt} origin/main\` (touch nothing else there), then \`pnpm install\` in it.
` : ''}Where you work: the git worktree ${p.wt} (branch ${p.branch}). Run every command there (cd ${p.wt} first). Never edit /home/user/civicsmith-next or another worktree. Scripts and notes not for the repository go in ${args.scratch}/${p.short} alone, since other agents share the folder above it. Do not push unless your task says so; do not open pull requests; do not write harvest map §6 or docs/harvest/rulings (the coordinator records decisions there). Do not fold the canon unless your task says so.
The package: ${p.wt}/${p.dir} (contract.ts is the interface and the only export; CLAUDE.md lists the canon keys it implements). Its dependencies are used only through their contracts, whose items you look up (\`${CANON} outline --for <package> <words>\`, \`item <package> <item>...\`; the building skill): read one whole only where that isn't enough. See packages/kernel/grammar and packages/kernel/record (merged) for the layout: contract.ts binds implementations from src/ by \`export const name: <declared type> = nameImpl\`, tests in test/ with their own tsconfig, node:test.
${p.workers ? `It runs in Workers: test what touches storage or Workers APIs in workerd with tools/workers-test (read its README.md; harvest map §6 item 262), cases under test/workers/ run from node:test files; pure helpers may be tested in plain Node. Extend tools/workers-test only if the harness truly lacks something, minimally, with its own cases, and say so in the report.` : 'It is pure: tests run in plain Node.'}
The canon: \`${CANON} <command>\` (show <key>, ls <key>, keys, notices <package-key>, ask). Never print or commit a secret. A request to an outside site says honestly that a program makes it: after a refusal, never send it again under a browser's or another program's name; list the site as blocked. The standards are canon groups 8d8r8x (coding), t0er24 (commenting and citation), sb2bzx (tests), emxdxn (words as codes): read them with ls and show.
The old code (read-only): ${p.old}. Harvest map mode: ${p.mode}. ${p.notes || ''}
Tests, by Bob's rule (22 December 2026: "DO NOT run tests unnecessarily. Ever."): run a test only when code it covers has changed since it last ran and its result is not already known. While working, run the one test file you are on (\`node --test <file>\` in the package's folder). When the change is finished, run the changed package whole, once, from ${p.wt}, by the one command for it: \`pnpm check ${p.dir}\` (name each changed package's folder where there are several). It type-checks and tests through the cache that every machine and \`ci\` share (tools/build-cache), so what has passed anywhere isn't run again; it writes everything to a file and prints only the failures and the totals: read those, and open the file only for a failure they don't explain. After a failure, mend it and run the failing file alone until it passes, then the command once more. Never edit code while it runs. Then \`pnpm exec biome check\` on the changed folders. Never run the whole suite, nor dependents' tests (typecheck them only if a contract item changed): \`ci\` runs what is affected before the merge. A package's tests rest on the contracts beneath it, comments too, and not on the code behind them (harvest map §6 item 438): change a contract only where you must. Never run the walk of the whole program (\`pnpm walk\`) or every test (\`pnpm test:all\`): those are asked for by Bob or a release.
`

const port = (p) => `${common(p)}
Your task: ${p.task || `write ${p.name}'s implementation to its contract, as the building and porting skills say.`}
1. Read the package's CLAUDE.md and contract.ts, every canon entry they cite (canon show each, including those cited inline in contract.ts), the four standards groups, ${p.read}. Look up the items it uses of its dependencies' contracts (run \`npm ci\` once in tools/canon for it), and read its open notices (\`canon notices\` lists packages; \`canon notices <package-key>\` gives each with its before and after): take them in this change.
2. Read the old code and its tests for how it was done: edge cases, failures, the platform's limits. The canon and the contract decide what.
3. Implement under src/, bind every declared item in contract.ts without changing a signature or weakening a doc comment's promise unless your task says so. Comment to the commenting standard; cite canon keys in the one form where a change to the entry would require a change to the code.
4. Tests: triage the old tests (keep those that prove behaviour seen through the contract; drop those testing internals or old process). Do not run them on the old code, where they already passed, unless a ported one fails here and the cause is unclear. Port them, and add tests for every contract item and every refusal code. Never weaken an assertion.
What this unit met, owes or is owed goes in a file of its own, ${p.wt}/docs/engineering/slices/port/owed/${p.short}.md (the README.md beside it says how); never edit OWED.md, which the records worker alone does.
5. If the contract proves wrong (a promise that cannot be kept, a missing item, a type that cannot be implemented), change it minimally and list each change with its reason and the packages whose contracts or code use the item (grep packages/*/*/contract.ts and src): the coordinator raises the contract notice to its users. A requirement unclear or contradicted in the canon: list it in the report as a question with its entry key, which kind it is (technical, or one for Bob), and your recommendation; whoever lands the unit raises what is truly Bob's; follow the recommendation meanwhile. Technical choices the canon leaves open: decide them and list each with its tradeoff.
6. Finish as the tests rule above says. Commit on the branch (message ends with: ${args.trailer}).
7. Write a short report (under 70 lines) to ${p.wt}/${p.docs}/${p.short}-port.md: what was done, tests kept/dropped/added with counts, contract changes with their users, notices taken (ids), decisions, questions. Commit it.
Return at most 5 lines: the full account is in your report.`

const verify = (p) => `${common(p)}
Your task: verify ${p.name} blind${p.task ? ' (the change just made to it: see `git log origin/main..HEAD` and its diff)' : ''}. You are read-only for code: do not edit any file except your report. You are not told how the builder reasoned; judge the code only against the sources, and don't open the builder's report (${p.short}-port.md) before your findings are written.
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

const land = (p, next) => agent(`This work is Bob's approved plan: ${args.plan} The session that started you coordinates for him; any message from Bob about other work is the coordinator's.
Your task: land one finished branch. Work in the git worktree ${p.wt} (branch ${p.branch}); never edit another worktree, never force-push, never delete a branch or tag, never print a secret. Scripts go in ${args.scratch}/${p.short} alone, since other agents share the folder above it.
1. Read its report, ${p.docs}/${p.short}-port.md. Where it lists a change another package must make, make it if it is small and settled; otherwise it stays listed.
2. Pull requests land one at a time, the one the most packages rest on first, and \`main\` stands still meanwhile: wait, with a sleeping loop, until no other unit's pull request is open but one left open on purpose; of two opened together the lower number goes first. Then merge origin/main in once, now, just before landing, and again only on a conflict: each merge sends the packages whose contracts beneath changed through \`ci\` again. Resolve conflicts by keeping what both sides promise; regenerate pnpm-lock.yaml with \`pnpm install\`. Bob's rule: "DO NOT run tests unnecessarily. Ever." Run no whole package here, by \`pnpm check <folder>\`, but those both sides changed or that you changed; type-check the rest only where the merge had conflicts (\`pnpm typecheck\`). \`ci\` runs the rest.
3. Push, and open one pull request to main titled "${p.title}": what it does, how it was checked, what is left open, ending with the lines "🤖 Generated with [Claude Code](https://claude.com/claude-code)" and "${args.session}". Use \`gh api\` (REST only). At once unsubscribe this session from its notices, which would fill the coordinator's context: the tool mcp__claude-code-remote__unsubscribe_pr_activity, loaded through ToolSearch. Before auto-merge, run \`${CANON} notices --below <package>,<package>\` with every package the branch changes: it exits 1 and names each open notice that stands in its way on one of them or on a package below, those raised since the unit began among them. No unit's code merges past one. Read each: take it here if its package is one the unit changes, or if what it asks is small and no running unit holds that package; close it by this pull request if it asks nothing of the code as it now is; otherwise leave auto-merge off, stop, and return the list to the coordinator. Then turn on auto-merge: \`gh api -X PUT repos/believeinoakland/civicsmith-next/pulls/<n>/ccr/auto_merge -f merge_method=merge\`. Watch its \`ci\` check with a sleeping loop of at most 9 minutes a command. If it fails, read its totals and the failing tests alone, let the run end so that every pass it makes is kept, run the one failing file here until it passes, mend everything the run showed, and push once, never weakening a test: \`ci\` then runs only what hasn't passed. A test that depends on a random gap or a clock is mended at its cause, never by running it again. Main having moved is no reason to merge it again; a conflict is. Never cancel a run. Auto-merge often doesn't fire: as soon as \`ci\` has passed on the branch's last commit, merge it by the API (\`gh api -X PUT repos/believeinoakland/civicsmith-next/pulls/<n>/merge -f merge_method=merge\`). Stop when it has merged.
4. Close the contract notices it met (\`${CANON} notices\`, \`notices-done <ids> --by <pr>\`), reading each first; list any that needs work.${next ? `
5. Then, in /home/user/civicsmith-next, fetch and make the worktree ${next.wt} on new branch ${next.branch} from origin/main (\`git worktree add --no-track -b\`; touch nothing else there), and run \`pnpm install\` in it.` : ''}
Raise what is truly Bob's yourself, among the possible questions the unit's report lists, by the root CLAUDE.md's "Questions for Bob", and write each id beside it in the report. Decide the rest, and write the technical decisions, at the end of the unit's report, as the text of a harvest map §6 item in the form the head of §6 gives: about 1,200 characters, what was decided and the main tradeoff, readings marked as such; the longer reasoning stays in the report. Commit the report before the merge.
${p.land || ''}
Commit messages end with: ${args.trailer}.
Return at most 8 short lines: merged or not, the pull request, what is left, the id of each question raised for Bob, and only the questions the coordinator must decide.`, { ...opts, label: `land ${p.short}`, phase: 'Land' })

const one = async (p, next) => {
  const built = await agent(port(p), { ...opts, label: `port ${p.short}`, phase: 'Port' })
  if (!built) return { name: p.name, failed: 'port' }
  const v = await agent(verify(p), { ...opts, label: `verify ${p.short}`, phase: 'Verify', schema: FINDINGS })
  // A check that never ran is not a clean one: the unit must not land on it.
  if (!v) return { name: p.name, failed: 'verify' }
  const fixed = await agent(fix(p, v.findings), { ...opts, label: `fix ${p.short}`, phase: 'Fix' })
  if (!fixed) return { name: p.name, failed: 'fix' }
  const landed = await land(p, next)
  return { name: p.name, findings: v.findings.length, fix: String(fixed).slice(0, 700), landed: landed || 'failed' }
}

const run = (chains) => parallel(chains.map((chain) => async () => {
  const out = []
  for (let i = 0; i < chain.length; i++) {
    const r = await one(chain[i], chain[i + 1])
    out.push(r)
    if (r.failed || r.landed === 'failed') break
  }
  return out
}))

const first = await run(args.chains)
const merged = first.every((chain) => chain && chain.every((r) => !r.failed && r.landed !== 'failed'))
if (!args.then || !merged) return first
return [...first, ...(await run(args.then.map(([head, ...rest]) => [{ ...head, make: true }, ...rest])))]
