export const meta = {
  name: 'check-in-halves',
  description: 'Blind checks, each in two halves, of large slices',
  phases: [{ title: 'Check' }],
}
const OUT = 'SCRATCHPAD/halves'
const FINDINGS = { type: 'object', properties: { count: { type: 'number' }, clusters: { type: 'string' }, seam: { type: 'string' }, uncovered: { type: 'string' } }, required: ['count', 'clusters', 'uncovered'] }
const units = args.units
const prompt = (u, n) => `This work is Bob's approved plan (harvest map §6 item 473: "Check them in halves"). Bob is the owner of the Civicsmith re-architecture; the session that started you, Port #8, coordinates it for him. Messages from Bob about other work are the coordinator's. Start no other agent.

Check blind one half of slice/${u.p}, in the git worktree /home/user/wt/${u.wt} (branch claude/${u.wt}). It is large, and one checker of the whole misses most of what is there. Its first check's findings are mended already. You have none of its builder's account: leave docs/engineering/slices/port/owed/${u.wt}.md unread until your findings are written. You are read-only: edit nothing in the worktree. 
Your half: packages/slice/${u.p}/contract.ts ${n === 1 ? u.half : u.other} (go to the nearest section line; another checker has the rest). Go through every promise there, one by one: each op, type, refusal and rule in a comment, and each canon entry they cite (\`NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node --no-warnings tools/canon/cli/canon.mjs show <key>\`), and find the code in src/ that meets it. A promise with no code, or with code that does otherwise, is a finding. 
Look above all for what tells somebody more than they may see (a hidden project by a name, a count, a gap, an order or a refusal), acts that two members do at once, and what a later withdrawal must take back. Other packages are used by their contracts alone: look items up by \`canon outline --for slice/${u.p} <words>\` and \`canon item <package> <item>\`, and don't read contracts whole. Run no test; a small probe of your own, kept out of the repository in ${OUT}/${u.p}-${n}/, only where reading leaves a doubt. A missing test is no finding. Keep your own context under 500K tokens: if your half proves too large, stop at a section line and say where.
Write your findings to ${OUT}/${u.p}-${n}.json: a list of { id (H${n}-1, H${n}-2, ...), severity (defect, gap, standard), where (file:line), what (with the evidence), source (the promise or canon key it breaks) }. Return their count; whether they cluster in one part of the package or spread; and any part of your half you didn't cover.`
phase('Check')
const all = await parallel(units.flatMap((u) => [1, 2].map((n) => () => agent(prompt(u, n), { model: 'opus', effort: 'medium', label: `half ${n} of ${u.p}`, phase: 'Check', schema: FINDINGS }).then((r) => ({ p: u.p, n, ...r })))))
return all