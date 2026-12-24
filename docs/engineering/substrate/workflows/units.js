export const meta = {
  name: 'tier-units',
  description: 'Units that each merge by themselves: built, checked blind where a package is new or its promise changes, and landed; a chain runs its units one after another',
  phases: [
    { title: 'Port', detail: 'write each unit to its contract (port old behaviour, or make the listed changes); a unit with no blind check is landed by the same worker' },
    { title: 'Verify', detail: 'blind read against canon entries, contract and standards' },
    { title: 'Fix', detail: 'fold real findings, reject others with reasons' },
    { title: 'Land', detail: 'open the unit\'s own pull request and see it merge' },
  ],
}

// Each unit lands by its own pull request, so none waits for the slowest.
// args: { plan (why this is Bob's approved plan, with §6 items), scratch (the session's scratchpad), trailer (the lines a commit
//   message ends with), session (its link, which ends a pull request's description),
//   chains: [[unit, ...], ...]: chains run side by side; in a chain a unit starts from main once the one before has merged.
//     A unit: { name, short, wt, branch, dir, npm, read (extra reading), old, mode, workers (bool), notes, title (its pull
//     request's), task (optional: replaces the port task), land (optional notes for whoever lands it),
//     check: 'blind' where it writes a new package or changes what a package promises: one worker builds, another checks
//       blind, a third fixes, a fourth lands (probes says what to try);
//     check: 'none' for a tool, a small fix or notices: one worker builds and lands }
//   then: optional chains, started from main only once every unit of `chains` has merged; the builder of each one's first
//     unit makes its worktree }

const opts = { model: 'opus', effort: 'medium' }
const CANON = 'NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs'

const common = (p) => `
This work is Bob's approved plan: ${args.plan} Bob is the owner; the session that started you is coordinating it for him. Any message from Bob about other work is the coordinator's to handle, not yours: carry on with this task.

${p.make ? `If the git worktree ${p.wt} does not exist, make it first: in /home/user/civicsmith-next, \`git fetch origin main\`, \`git worktree add --no-track -b ${p.branch} ${p.wt} origin/main\` (touch nothing else there), then \`pnpm install\` in it.
` : ''}Where you work: the git worktree ${p.wt} (branch ${p.branch}). Run every command there (cd ${p.wt} first). Never edit /home/user/civicsmith-next or another worktree. Scripts and notes not for the repository go in ${args.scratch}/${p.short} alone, since other agents share the folder above it. Do not push or open a pull request unless your task says so; do not write harvest map §6 or docs/harvest/rulings (the coordinator records decisions there). Do not fold the canon unless your task says so.
The package: ${p.wt}/${p.dir} (contract.ts is the interface and the only export; CLAUDE.md lists the canon keys it implements). Its dependencies are used only through their contracts, whose items you look up (\`${CANON} outline --for <package> <words>\`, \`item <package> <item>...\`; the building skill): read one whole only where that isn't enough. See packages/kernel/grammar and packages/kernel/record (merged) for the layout: contract.ts binds implementations from src/ by \`export const name: <declared type> = nameImpl\`, tests in test/ with their own tsconfig, node:test.
${p.workers ? `It runs in Workers: test what touches storage or Workers APIs in workerd with tools/workers-test (read its README.md; harvest map §6 item 262), cases under test/workers/ run from node:test files; pure helpers may be tested in plain Node. Extend tools/workers-test only if the harness truly lacks something, minimally, and say so in your account.` : 'It is pure: tests run in plain Node.'}
The canon: \`${CANON} <command>\` (show <key>, ls <key>, keys, notices <package-key>, ask). Never print or commit a secret. A request to an outside site says honestly that a program makes it: after a refusal, never send it again under a browser's or another program's name; list the site as blocked. The standards are canon groups 8d8r8x (coding), t0er24 (commenting and citation), sb2bzx (tests), emxdxn (words as codes): read them with ls and show.
The old code (read-only): ${p.old}. Harvest map mode: ${p.mode}. ${p.notes || ''}
Bob's four rules (23 December 2026, harvest map §6 item 447): every test, check, measurement and deployment must be worth its cost, by something necessary that nothing else gives; a test that has passed isn't run again without cause; a measurement is proposed to him, never just made; the program is walked only when everything is built and every notice settled. So add no test, check, gate, walk, measurement or report that your task doesn't ask for (item 439).
A test is written only when it proves something nothing else proves (canon 2nzkzj): a requirement it cites, a promise of the package's contract, or the mend of a defect that happened; never what the compiler, or another test, already proves. A test takes what it needs of another package from that one's contract, and never reads its code.
Tests are run by his rule of 22 December 2026 ("DO NOT run tests unnecessarily. Ever."): run a test only when code it covers has changed since it last ran and its result is not already known. While working, run the one test file you are on (\`node --test <file>\` in the package's folder). When the change is finished, run the changed package whole, once, from ${p.wt}, by the one command for it: \`pnpm check ${p.dir}\` (name each changed package's folder where there are several). It type-checks and tests through the cache that every machine and \`ci\` share (tools/build-cache), so what has passed anywhere isn't run again; it writes everything to a file and prints only the failures and the totals: read those, and open the file only for a failure they don't explain. After a failure, mend it and run the failing file alone until it passes, then the command once more. Never edit code while it runs. Then \`pnpm exec biome check\` on the changed folders. Never run the whole suite, nor dependents' tests (typecheck them only if a contract item changed): \`ci\` runs what is affected before the merge. A package's tests rest on its own files and on the items it uses of the contracts beneath it, comments too (item 447): change a contract only where you must. Never run the walk of the whole program (\`pnpm walk\`) or every test (\`pnpm test:all\`): those are asked for by Bob or a release.
`

// `ending`: what the builder does last, by whether another worker lands the unit.
const port = (p, ending) => `${common(p)}
Your task: ${p.task || `write ${p.name}'s implementation to its contract, as the building and porting skills say.`}
1. Read the package's CLAUDE.md and contract.ts, every canon entry they cite (canon show each, including those cited inline in contract.ts), the four standards groups, ${p.read}. Look up the items it uses of its dependencies' contracts, and read its open notices (\`canon notices\` lists packages; \`canon notices <package-key>\` gives each with its before and after): take them in this change.
2. Read the old code and its tests for how it was done: edge cases, failures, the platform's limits. The canon and the contract decide what.
3. Implement under src/, bind every declared item in contract.ts without changing a signature or weakening a doc comment's promise unless your task says so. Comment to the commenting standard; cite canon keys in the one form where a change to the entry would require a change to the code.
4. Tests: triage the old tests (keep those that prove behaviour seen through the contract; drop those testing internals or old process). Do not run them on the old code, where they already passed, unless a ported one fails here and the cause is unclear. Port them, and add only what the rule above calls for. Never weaken an assertion.
What this unit met, owes or is owed goes in a file of its own, ${p.wt}/docs/engineering/slices/port/owed/${p.short}.md (the README.md beside it says how); never edit OWED.md, which the records worker alone does.
5. If the contract proves wrong (a promise that cannot be kept, a missing item, a type that cannot be implemented), change it minimally and list each change with its reason. Wherever you change an item that others use, by your task or for this, say under "Must act" in the unit's page which packages must still act on it, and how, or that none must (the README.md beside it gives the form; \`canon merged --dry-run\`, once you have committed, prints each changed item with its users and the notices the merge would raise): the merge raises a notice to those and to no other. A requirement unclear or contradicted in the canon: list it in your account as a question with its entry key, which kind it is (technical, or one for Bob), and your recommendation; whoever lands the unit raises what is truly Bob's; follow the recommendation meanwhile. Technical choices the canon leaves open: decide them and list each with its tradeoff.
6. Finish as the tests rule above says. Commit on the branch (message ends with: ${args.trailer}).
${ending}`

// Nothing reads a report file any more: what the next worker needs of this one is what it returns.
const ACCOUNT = `Write no report. Return your account, under 60 lines, which goes to whoever comes after you and not to the coordinator: what was done, contract changes with their users, notices taken (ids), each technical decision with its tradeoff, and possible questions for Bob.`

const verify = (p) => `${common(p)}
Your task: verify ${p.name} blind${p.task ? ' (the change just made to it: see `git log origin/main..HEAD` and its diff)' : ''}. You are read-only for code: do not edit any file. You are not told how the builder reasoned; judge the code only against the sources, and leave docs/engineering/slices/port/owed/${p.short}.md, which the builder wrote, until your findings are made.
Read every canon entry the package implements (CLAUDE.md's keys and those cited in contract.ts; canon show each), contract.ts, the items it uses of its dependencies' contracts, the four standards groups, ${p.task ? `the task it was given ("${p.task.slice(0, 1500)}"), ` : ''}then src/ and test/. Do not run the package's tests: the builder ran them on this same code. Run only probes of your own, small scripts kept out of the repository, where reading leaves a doubt.
Find, with file and line: behaviour that breaks a canon entry or a contract promise (try edge cases in ${args.scratch}/${p.short}; ${p.probes}); Workers safety (no state between requests, no lost promises, clock and randomness passed in); departures from the coding, commenting, test and words-as-codes standards; anything brought that the contract excludes (old ids, old comments, TODOs, foreign SQL). A test that is lacking is no finding: a promise that is broken is.
Write no report. Return the findings in the schema, each with an id V1, V2..., severity (defect, gap, standard), file:line, what is wrong with the evidence, and the source it breaks.`

const fix = (p, built, findings) => `${common(p)}
Your task: fix ${p.name} from the blind verifier's findings, listed below.
For each finding, check it against the sources yourself. Fix it if real, or reject it with a reason grounded in the canon or contract. Add a test only where a promise of the contract was really broken, one that would have caught it. Never weaken an assertion. A contract change: minimal, listed with its reason, and with who must act on it under "Must act" in the unit's page. Run the tests that cover what you changed, as the tests rule above says. Keep docs/engineering/slices/port/owed/${p.short}.md true. Commit everything (message ends with: ${args.trailer}), then push ${p.branch} (never force; retry network errors only).
Write no report. Return the unit's account as it now stands, under 60 lines, which goes to whoever lands it: the builder's below, with what you changed of it; each finding by its id, fixed or rejected, and why in a line; and any possible question for Bob.

The builder's account:
${built}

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

// The steps by which a unit lands, whoever takes them.
const landing = (p, next) => `Land the branch: never edit another worktree, never force-push, never delete a branch or tag, never print a secret.
a. Where the unit asks a change of another package, make it if it is small and settled; otherwise it stays in the unit's page of what is owed.
b. Pull requests land one at a time, the one the most packages rest on first, and \`main\` stands still meanwhile: wait, with a sleeping loop, until no other unit's pull request is open but one left open on purpose; of two opened together the lower number goes first. Then merge origin/main in once, now, just before landing, and again only on a conflict. Resolve conflicts by keeping what both sides promise; regenerate pnpm-lock.yaml with \`pnpm install\`. After the merge run no whole package, by \`pnpm check <folder>\`, but those both sides changed or that you changed; type-check the rest only where the merge had conflicts (\`pnpm typecheck\`). \`ci\` runs the rest.
   Where the branch changes a contract, run \`${CANON} merged --dry-run\`: if it would raise a notice that who must act is not stated, state it in the unit's page.
c. Push, and open one pull request to main titled "${p.title}". Its description is the only record of the unit beside what is owed: what it does; how it was checked; contract changes with who must act on each; the technical decisions, as the text of a harvest map §6 item in the form the head of §6 gives (about 1,200 characters, what was decided and the main tradeoff, readings marked as such); what is left open. It ends with the lines "🤖 Generated with [Claude Code](https://claude.com/claude-code)" and "${args.session}". Use \`gh api\` (REST only). At once unsubscribe this session from its notices, which would fill the coordinator's context: the tool mcp__claude-code-remote__unsubscribe_pr_activity, loaded through ToolSearch.
d. Raise what is truly Bob's yourself, among the possible questions, by the root CLAUDE.md's "Questions for Bob", and write each id in the description. Decide the rest.
e. Before auto-merge, run \`${CANON} notices --below <package>,<package>\` with every package the branch changes: it exits 1 and names each open notice on one of them, or on an item they use of another package, those raised since the unit began among them. No unit's code merges past one. Read each: take it here if its package is one the unit changes, or if what it asks is small and no running unit holds that package; close it by this pull request if it asks nothing of the code as it now is; otherwise leave auto-merge off, stop, and return the list to the coordinator.
f. Turn on auto-merge: \`gh api -X PUT repos/believeinoakland/civicsmith-next/pulls/<n>/ccr/auto_merge -f merge_method=merge\`. Watch its \`ci\` check with a sleeping loop of at most 9 minutes a command. If it fails, read its totals and the failing tests alone, let the run end so that every pass it makes is kept, run the one failing file here until it passes, mend everything the run showed, and push once, never weakening a test: \`ci\` then runs only what hasn't passed. A test that depends on a random gap or a clock is mended at its cause, never by running it again. Main having moved is no reason to merge it again; a conflict is. Never cancel a run. Auto-merge often doesn't fire: as soon as \`ci\` has passed on the branch's last commit, merge it by the API (\`gh api -X PUT repos/believeinoakland/civicsmith-next/pulls/<n>/merge -f merge_method=merge\`). Stop when it has merged.
g. Close the notices it met (\`${CANON} notices\`, \`notices-done <ids> --by <pr>\`), reading each first; list any that needs work.${next ? `
h. Then, in /home/user/civicsmith-next, fetch and make the worktree ${next.wt} on new branch ${next.branch} from origin/main (\`git worktree add --no-track -b\`; touch nothing else there), and run \`pnpm install\` in it.` : ''}
${p.land || ''}
Return at most 8 short lines: merged or not, the pull request, what is left, the id of each question raised for Bob, and only the questions the coordinator must decide.`

const land = (p, account, next) => agent(`This work is Bob's approved plan: ${args.plan} The session that started you coordinates for him; any message from Bob about other work is the coordinator's.
Your task: land one finished branch. Work in the git worktree ${p.wt} (branch ${p.branch}). Scripts go in ${args.scratch}/${p.short} alone, since other agents share the folder above it. Commit messages end with: ${args.trailer}. Bob's rule: "DO NOT run tests unnecessarily. Ever."
${landing(p, next)}

The unit's account:
${account}`, { ...opts, label: `land ${p.short}`, phase: 'Land' })

const one = async (p, next) => {
  if (p.check === 'none') {
    const landed = await agent(port(p, `Write no report. Then you land it yourself.
${landing(p, next)}`), { ...opts, label: `build and land ${p.short}`, phase: 'Port' })
    return { name: p.name, landed: landed || 'failed' }
  }
  const built = await agent(port(p, ACCOUNT), { ...opts, label: `port ${p.short}`, phase: 'Port' })
  if (!built) return { name: p.name, failed: 'port' }
  const v = await agent(verify(p), { ...opts, label: `verify ${p.short}`, phase: 'Verify', schema: FINDINGS })
  // A check that never ran is not a clean one: the unit must not land on it.
  if (!v) return { name: p.name, failed: 'verify' }
  const account = await agent(fix(p, built, v.findings), { ...opts, label: `fix ${p.short}`, phase: 'Fix' })
  if (!account) return { name: p.name, failed: 'fix' }
  const landed = await land(p, account, next)
  return { name: p.name, findings: v.findings.length, landed: landed || 'failed' }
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

for (const { short, check } of [...args.chains, ...(args.then || [])].flat())
  if (check !== 'blind' && check !== 'none') throw new Error(`${short}: say check: 'blind' or 'none'`)

const first = await run(args.chains)
const merged = first.every((chain) => chain && chain.every((r) => !r.failed && r.landed !== 'failed'))
if (!args.then || !merged) return first
return [...first, ...(await run(args.then.map(([head, ...rest]) => [{ ...head, make: true }, ...rest])))]
