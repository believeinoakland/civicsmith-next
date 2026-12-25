export const meta = {
  name: "norms",
  description: "Wave 4: the contracts of substrate/norms and substrate/norm-binding, on paper",
  phases: [
    { title: 'Port', detail: 'write each unit to its contract (port old behaviour, or make the listed changes); a unit with no blind check is landed by the same worker' },
    { title: 'Verify', detail: 'blind read against canon entries, contract and standards' },
    { title: 'Fix', detail: 'fold real findings, reject others with reasons' },
    { title: 'Land', detail: 'open the unit\'s own pull request with auto-merge on, or mend one that failed' },
  ],
}

// Each unit lands by its own pull request, so none waits for the slowest. How a package is built: BUILDERS.md. Which
// packages are split first: README.md, "The route".
// args: { run (mk.py stamps it), plan (why this is Bob's approved plan, with §6 items), scratch (the session's scratchpad), trailer (the lines a commit
//   message ends with), session (its link, which ends a pull request's description),
//   open (true where pull requests stay open: no auto-merge is asked for, and mended ones are pushed by hand),
//   chains: [[unit, ...], ...]: chains run side by side; in a chain a unit starts from the branch of the one before, as soon
//     as that is ready to land, and its builder makes its worktree.
//     A unit: { name, short, wt, branch, dir, npm, read (extra reading: the section, not the file), owed (the words that find
//     its rows of what is owed, for grep -E; its package's name if left out), old, mode, workers (bool), notes, title (its pull
//     request's), task (optional: replaces the port task), land (optional notes for whoever lands it),
//     check: 'blind' where it writes a new package or changes what a package promises: one worker builds, another checks
//       blind, a third fixes, a fourth lands (probes says what to try);
//     check: 'halves' for the same where the package is large (README.md, "A large package"), with
//       halves: [text, text]: which sections of contract.ts each of two blind checkers takes, named by their section lines;
//     parts: [text, text] for a large package not yet written: the sections of contract.ts each writer takes, one after
//       another on the one branch;
//     anew: true where the package has been built before and its contract stands (BUILDERS.md, rule 9);
//     check: 'none' for a tool, a small fix or notices: one worker builds and lands;
//     from: how a unit goes on that ended waiting (README.md, "Waiting"): 'build' (with part, its number, where the writing is divided), 'check', 'land',
//       or 'mend' with pr, its number } }

const A = {"plan": "wave 4 of the splits of the packages over 100 KB (harvest map \u00a76 items 525, 528, 529, 530 and 532; docs/engineering/slices/splits/ORDER.md): the families of intake/capture, substrate/organisations and substrate/norms, each contract first, on paper, and then the pieces. Those of capture are written anew from their contracts; the code of the other two families is moved.", "scratch": "/tmp/claude-0/s/952222146101/scratchpad/wave4", "trailer": "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> and, on the next line, Claude-Session: https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn (and name no model anywhere else)", "session": "https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn", "chains": [[{"name": "the contracts of the split of substrate/norms, on paper", "short": "w4-norms-contracts", "wt": "/home/user/w4-norms-contracts", "branch": "claude/w4-norms-contracts", "dir": "packages/substrate/norms", "npm": "", "owed": "substrate/(norms|norm-binding)", "read": "docs/engineering/slices/splits/norms.md whole; docs/engineering/slices/splits/ORDER.md, \"How a split goes\", the row of wave 4 with what follows the table on it, and the row of 396 under \"Still a proposal: the other six\"; docs/engineering/slices/splits/README.md, \"Names\"; packages/substrate/norm-binding (contract.ts and CLAUDE.md, which pass items on today); `registerInForceResolver` of packages/substrate/calendar/contract.ts (`canon item`); docs/engineering/slices/port/owed/w3-time-contracts.md and w3-calendar-users.md, their lines on substrate/norms, and, on main or on the branch claude/p14-subjects-3, p14-subjects-3.md, likewise; docs/engineering/slices/port/OWED.md, the rows that name substrate/norms; docs/engineering/slices/port/faults-now.md, row 36; docs/engineering/slices/contracts/understanding.md, the line of \"Smaller\" on what was superseded, revised or withdrawn; docs/engineering/slices/contracts/following-build.md, \"To be settled before code\", on a policy that ended; docs/harvest/rulings/532.md, 551.md and 552.md; the canon entries xcrk91, kp42a9, np67qm and fxd85v; the open notices of substrate/norms", "old": "none is needed: everything stands on main or, for what 396 changed in substrate/norms, on the branch claude/p10-analysis", "mode": "documents alone", "workers": false, "notes": "What holds for every unit of this wave: (1) What is on main: every pull request up to 532 but the held ones, so all of wave 2, and of wave 3 all but the code of intake/member-sign-ins, of slice/ai-use and what stays in intake/fetch. What runs now: Port #15 still lands two units: claude/p14-subjects-3 (pull request 533: ui/subjects, ui/shell, edge/words, and small mends in substrate/norms and substrate/money) and claude/w3-member-sign-ins (intake/fetch, intake/member-sign-ins, app/plane, edge/words, tools/world and the test worlds of some 17 packages, slice/restore's among them): leave both branches alone. Port #16, which runs this unit, has beside it: the contracts of norms on paper, the use of AI accounts (slice/ai-accounts, slice/ai-use), intake/captured-files, the first piece of organisations, and the day that an order states (found/civil-time, substrate/calendar, substrate/obligations): change none of those that isn't yours. The contracts on main are the ones to go by. Where the code of a package hasn't landed, its paper in docs/engineering/slices/splits/contracts/ says what it will promise, and you write to the paper. Until both claude/p14-subjects-3 and claude/w3-member-sign-ins are on main, no unit that changes app/plane, edge/words, tools/world or ui/subjects lands, though it may be written. This unit changes none of these and lands freely. (2) No fault is written down and left (BUILDERS.md, rules 6 and 7): a flaw you can mend at once in what this unit changes, you mend; any other gets a flaw notice at once, on the exact item. The flaws that already have a notice (docs/engineering/slices/port/faults-now.md has each one's state) and the nine of item 532 stay with their own jobs; of these, rows 28, 29 and 30 are this wave's in the family of capture alone, and row 36 in that of norms alone. A paper mends such a flaw in the words; its notice is closed by the pull request that brings the code, not by this one. (3) Add no test, check or report that Bob hasn't asked for. (4) A change to a contract raises a notice for every user of each changed item: change an item only where the drawing or this task asks it, keep the words of the others as they are, gather what must change in this one merge, and say under \"Must act\" exactly who must still act, or `none`. (5) A step that the permission check refuses is left alone and told of: not done in smaller steps, with another tool or by a script. (6) Push only your own branch, never force. (7) Other units run beside this one, on other packages: change no package that this task doesn't name, and run one suite of tests (`pnpm check`) at a time. (8) Of pull request 400 (branch claude/p10-capture) only packages/intake/capture/contract.ts may be opened, by path, and by the unit of capture alone: never its code, its tests, its description or another file of it (item 530). Of pull request 396 (branch claude/p10-analysis) only packages/substrate/norms, by path, and by the unit of norms alone. This unit changes documents alone, docs/engineering/slices/splits/contracts/ and its own page of what is owed: nothing under packages/, so there is nothing to check, test or bind. No notice holds these documents back. Open on substrate/norms are three flaws: `nq7rqpe67` (BindingBasis), which the task has you mend on paper, and `nfnfy1061` (recordKnownThrough) and `nr1596svw` (acceptNormsProposal), which pull request 533 mends on main and closes: the papers carry its words. The pages docs/engineering/slices/port/owed/w3-time-contracts.md, w3-fetch-contracts.md and w3-ai-contracts.md show what such a page holds. Make slow commands finish sooner: run independent checks side by side in one call where this doesn't overload the machine (four processors, up to eight workers), and never skip a check you would otherwise make.", "check": "blind", "task": "write on paper the contracts of the 2 packages into which substrate/norms is split: docs/engineering/slices/splits/contracts/substrate-norms.ts, docs/engineering/slices/splits/contracts/substrate-norm-binding.ts. PAPER ALONE: no package's contract, code, test or manifest changes, and nothing under packages/. main must be whole at every merge, and a contract must not promise what no code does; so these stand as documents until each piece's code lands with its own. Source: the contract as the held branch has it, with what main has changed since that branch left it. Make it in your scratch folder: `git show origin/claude/p10-analysis:packages/substrate/norms/contract.ts > held.ts`, `git show d4c3c545d294ebb70c55adabb5ad188f80fa8a76:packages/substrate/norms/contract.ts > left.ts`, `git show origin/main:packages/substrate/norms/contract.ts > main.ts`, `git merge-file -p held.ts left.ts main.ts > source.ts` (it merged without a conflict on 25 December, with main's as pull request 533 leaves it: 101,471 bytes, 162 items, all of them in the drawing), whole. Main's is still changed by pull request 533 (branch claude/p14-subjects-3): `NormRead` gets `knownThrough`, and the comments of `NormRead`, `readNorm` and `acceptNormsProposal` say more. If it isn't on main when you start, take `git show origin/claude/p14-subjects-3:packages/substrate/norms/contract.ts > main.ts` in place of main's, so that the papers carry those words; and look once more, before you finish, at what main then has; and docs/engineering/slices/splits/norms.md, whose full assignment (\"The full assignment\") says which item goes where. (Checker: read the two of them and the papers whole, whatever else is said of src/ and test/.)\n(a) Each paper is the contract as the piece will have it when the whole family has landed: its own head, its section lines (// ---- name ----), its type imports, every item assigned to it with its comment and canon lines word for word, a function as `export declare const`, and what it passes on, as `export { ... } from`. Move the text by a script kept in your scratch folder, by the drawing's list, and let the script show that every exported item of the source stands in exactly one paper (or is passed on, or is one the drawing divides), with its text unchanged but where you list a change with its reason. Never write an item again by hand. A comment that names an item, table or act now in another package names that package. The handle, the package and the start of each new piece have names of their own; the handle keeps the name by which the piece passes it on today (`export type { ... as ... }` in its contract.ts), so that its users keep their words. No name may be one that another contract, paper or drawing uses for something else (docs/engineering/slices/splits/README.md, \"Names\").\n(b) Write the new promises that the drawing names. Read the source where a cut passes, on origin/main and, for the in-force and the binding read, on the branch of 396 (packages/substrate/norms alone), so that each new promise can be kept by the code as it is cut. Write only what the other piece needs, and never a way round a rule (a hold that reaches another's tables, a read without sight that isn't marked as internal).\n(c) Take in what follows, each point designed against the whole contract before it is written (BUILDERS.md, rules 11 to 13): one holder for each fact, a table for what goes through several states. The points say what is asked and where it stands, not how it is answered: where one leaves a choice, it is yours to make and to give a reason for. What the canon doesn't settle and members would see is raised as a question for Bob by whoever lands the unit, and built meanwhile as you recommend; what the canon contradicts is left out, and said.\n- ORDER.md, \"Contract first\": `takeUpInNorms`, with the caller's own function run in the same transaction, and the slot beside norms (`registerBesideNorms`) come first and exactly: what each refuses, what is asked again after a wait, and what is undone if the mark is refused. Then the drawing's six other promises (\"What crosses\").\n- From 396, which this family carries over: `versionInForce` and `VersionInForce` in norms, and `restsOn` in `BindingBasis`, in norm-binding. The last mends row 36 (notice `nq7rqpe67`, one of the nine of item 532): see that `binds`, `bindsAt` and `whomItBinds` all promise it, and that a norm withheld from the caller isn't named in it.\n- What pull request 523 has already done on main, and the papers keep: `startNorms` no longer registers the read of what was in force, the composition root registers `inForceResolver` with substrate/calendar, and `PassageStanding` names kernel/passages for `NewerDocument` (its notices `npxntfkp0` and `nxtzhs39f` are closed). Look for the like of the last in the other comments, since what is held, seen and citable of a passage has moved to kernel/passages.\n- What pull request 533 adds (`nfnfy1061`, `nr1596svw`): the days a rule was recorded as known in force, in `NormRead`, and what `declaration` carries in `acceptNormsProposal`. Both go up to norm-binding with `readNorm` and the proposals, while `KnownThrough` and its table are norms': name the promise of norms by which binding reads them, each day left out whose source the caller may not see.\n- OWED.md, \"Substrate\": types for what this family's acts take as `unknown` (a date, a period, an issuer, a held state), as types alone, so that no act takes or refuses anything else than today; and a short name for a rule by its id, norms' part (`namesOfObligations` of substrate/obligations is the like).\n- OWED.md, \"Slices\", and understanding.md: a feed of what was recorded, superseded, revised or withdrawn, so that slice/contradiction and slice/understanding needn't read all again each day. Item 551 has what substrate/money decided for the same. Say what it tells of a restricted norm, and which piece tells of an adoption, an imposition or a benchmark. following-build.md asks how a watch learns that a policy ended: say whether this answers it.\n- `j69h1r` as item 556 has it (its notice on this package is closed): each piece says by its own readings which tables travel and how. Look only at whether anything here is a source's.\n- \"What changes inside\", in the drawing: the kind of id for binding's own facts, the order at one passage told by the instant, and what rests on a limited document told by each for its own, are written as promises where a user meets them.\n- How users get the new handles, decided here, and said for each package with the line that changes: `Norms` and `NormBindings` keep their names. The drawing says who moves which import (\"Who uses it, and what each will use\"): substrate/obligations, standards and analysis, and slice/determinations, a contract alone, take the second handle in their start; see whether `portionsOf` spares slice/following it, as the drawing has it. The drawing is older than the imports: ui/subjects, with pull request 533, uses both packages too, so list the users again from main and that branch. By ORDER.md two jobs bring the users into step: say for each package the line that changes. `NormsStart.work` may stay, unread, until the last tests' world drops it: decide, and list the worlds that must change on the day (obligations, standards, analysis, judgments, law, policies) apart from those that may wait, and tools/world. 396's change to the tests of substrate/standards comes with this family. In app/plane: the start, `NORMS_WORK_KIND`, the reader of commitments, the second reader of what rests on a document, the readings; in edge/words the codes, divided.\n(d) Binding uses norms, never the other way; norms asks it by the one slot, which binding's start fills, and until it is filled \"none\" is true. Taking up a proposed norm, force or relation stays one commit. An answer on what was in force, or on whom a norm binds, is worked out at each read and kept nowhere. Whether something was superseded or withdrawn has one holder.\n(e) Say in the head of each paper nothing of the split's history. A package's canon entries are checked against each other and the later rulings only where something in hand points to a contradiction (a notice, the drawing or a design, a ruling or fold that changed one of its entries since the contract was last brought into line), and then only the entries concerned: here those that (c) names, and no others. The later entry governs (item 541).\n(f) Measure each: `wc -c` of the paper formatted as biome formats a contract (`pnpm exec biome format --stdin-file-path=packages/x/contract.ts < paper`), plus what binding the code will add, counted from today's contract (the import of each `...Impl` and its ` = ...Impl`). Under 75,000 a piece has one checker. No paper may pass 100,000, and one over 90,000 is cut again in this unit, before it lands: measure before you take in the points of (c), and again after. substrate/norms is estimated at 84,438 before the points of (c), so two checkers read it and little can be added. If it passes 90,000, the drawing names what goes next: what a layer registers, some 16 KB, below it. First leave out what (c) lets you leave out, and what the comments say twice; no promise goes for its size. Where that isn't enough, cut where each fact keeps one holder and the fewest users move, write the further paper too, and give the reasons in your account; under \"Owed by others\" say what it changes in docs/engineering/slices/splits/ORDER.md, README.md and norms.md, for the coordinator, as w3-fetch-contracts.md did. Only if no clean cut is found: finish the rest, commit, and return \"WAITS: \" with the sizes and the cuts you looked at.\n(g) Type-check the papers together: put them, uncommitted, in the place of the contracts in a scratch copy of the packages they need, with the papers of wave 3 whose code hasn't landed (never in this worktree's packages/), and run tsc there on them alone. Leave none of it in the repository.\n(h) The unit's page, docs/engineering/slices/port/owed/w4-norms-contracts.md, in the form of w3-time-contracts.md and w3-fetch-contracts.md: the sizes, formatted and bound; \"Met\", the rows of docs/engineering/slices/port/OWED.md and what the designs asked, each by its package and first words, as promised on paper; \"Owed by others\", package by package, whoever must change with the pieces or after them; \"Owes\", for the builders, by piece; \"For the canon\", the words for the fold of this family's entries, which the architecture role folds once this has merged and before a piece lands: `xcrk91` (that the core owns every norm table and answers \"binds\"), `vq90gy` (its last sentence goes), `kp42a9` (that one package owns the shared storage), `q74d9r`, where the substrate's levels name each package, `djmt8c` and `k7jj2s` where they name what the core answers or takes, and the keys `0yyrwd`, `p3t6zb` and `5zrp9d`, divided. The keys that the pieces share today are divided by script, from which items cite an entry under each key. \"Must act\": none, since the papers are documents.\nOf the numbered steps below, 1, 5 and 6 hold, with no package to check or test; of 2, only the source where a cut passes; 3 and 4 don't apply, since nothing is implemented. Your account gives each paper's size as measured, each new or changed item with its users and reason, and what the units that move the code must know, by piece: above all which package takes a new handle in its start, and which tests' worlds must then start a new piece. Put this last also in the unit's page, under \"Owes\".", "title": "The contracts of substrate/norms and substrate/norm-binding, on paper", "probes": "this unit writes documents and no code, so set aside what is said of src/, test/ and the tests' and workers' standards. Compare the papers with the whole of the source (the task says how it is made) and the drawing, with a script of your own: every exported item in exactly one paper or passed on, no text lost, weakened or changed without its reason, every canon line still beside its item, no import upward or in a circle; each figure of size measured again. Then by reading: a promise that rests on a rule of the old head that its new head lacks; a comment that names an item, table or act now in another package as its own; a new promise that the code can't keep, that nobody needs, or that opens a second way to write, a table to another package or a sight that should be applied; a fact held in two packages; an act that no longer lands in one transaction. Try above all: a proposal taken up twice, set aside while it is being taken up, or whose mark is refused after the norm is written; a restricted norm, or one resting on a document the caller may not see, told by a basis, a short name, the feed, the slot's answer or a count; incorporations in a circle, for `restsOn`; an adoption withdrawn by the act of the wrong piece; who came first at a passage, in the same millisecond; the search by days, and what rests on a limited document, each missing binding's facts or having them twice; a program or a test's world that starts norms alone.", "land": "What holds this unit back (step b): only an open pull request that changes code in a package this unit changes too, or in app/plane or edge/words where this unit does. Documents alone hold nobody, and 396, 400, 401, 403, 405, 406, 407 and 410 are open on purpose. These are documents alone, which conflict with nothing: don't wait your turn for another pull request (step b), and skip step e, since no code changes. If a paper passes 90,000 bytes by the account, wait to land, with the sizes. Your last lines give each paper's size as measured.", "make": true, "base": "origin/main"}]], "run": "8d6a2063"}
const opts = { model: 'opus', effort: 'medium' }
const REPO = 'repos/believeinoakland/civicsmith-next'
const CANON = 'NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs'

// A worker that waits holds its whole context, and pays for it again each time the cache lapses; a shell waits for nothing.
const WAIT = (p) => `Never sleep or poll for ci, a merge, a notice or another unit for more than a few minutes. Do all that doesn't need it, commit, push ${p.branch}, write what is left, and what the next worker must know, in ${A.scratch}/${p.short}/left.md, and end by returning "WAITS: " with what for. A fresh worker goes on from there.`

// Units that ended because a worker of theirs was compacted, or couldn't be checked, by short name: nothing more runs on them.
const stopped = {}

// Every worker runs through here. A script has no shell, so a short step then reads the worker's transcript with
// tools/checks/src/compacted.ts, which finds it by the mark that heads its prompt: `run` makes that this run's alone.
// `then` gives the prompt of a second step that lets its work out (a push, auto-merge), started only once the first has said OK.
const work = async (p, prompt, o, then = () => '') => {
  if (stopped[p.short]) return null
  const mark = `${A.run} ${o.label}`
  const said = await agent(`Worker mark: ${mark}\n${prompt}`, { ...opts, ...o })
  const read = await agent(`Run this one command, whatever it prints do nothing else, and return its whole output word for word:
cd ${p.wt} && node tools/checks/src/compacted.ts "${mark}"`, { ...opts, effort: 'low', label: `compacted? ${o.label}`, phase: o.phase })
  const [, state, whose] = /(OK|COMPACTED|NOT FOUND) \d+K (.*)/.exec(read) || []
  if (state === 'OK' && whose.startsWith(mark)) {
    const next = said && then(said)
    return next ? `${said}\nLetting it out: ${(await agent(next, { ...opts, effort: 'low', label: `let out ${o.label}`, phase: o.phase })) || 'the step failed'}` : said
  }
  if (state === 'COMPACTED') stopped[p.short] = { failed: 'COMPACTED', worker: o.label, next: `Nothing landed. Never merge ${p.branch} or go on from it; close its pull request if it has one. The package is split again and the smaller ones are built from main, on new branches, without this code (README.md, "The route").` }
  else stopped[p.short] ??= { failed: 'UNCHECKED', worker: o.label, next: `Its transcript wasn't read, so nothing went on. Run it yourself: node tools/checks/src/compacted.ts "${mark}". Only after OK put what the worker said in left.md and go on with \`from\`; otherwise treat it as compacted.`, said }
  return null
}

// BUILDERS.md, rule 7, as writers and fixers are told it.
const FAULT = `A tradeoff that lets a promise of the contract fail is a fault (BUILDERS.md, rule 7): mend it, or, if the promise can't be kept, raise it as a question. Never write it down and leave it, and list no fault as a tradeoff.`

// Where a checker finds the builder's account, once its own findings are written.
const accountFile = (p) => `${A.scratch}/${p.short}/${p.from === 'check' ? 'left' : 'account'}.md`

const owed = (p) => p.owed || `${p.dir.replace('packages/', '').replace(/^slice\//, '')}${p.dir.startsWith('packages/ui/') ? '|The screens' : ''}`

const common = (p) => `
This work is Bob's approved plan: ${A.plan} Bob is the owner; the session that started you is coordinating it for him. Any message from Bob about other work is the coordinator's to handle, not yours: carry on with this task.

${p.make ? `If the git worktree ${p.wt} does not exist, make it first: in /home/user/civicsmith-next, \`git worktree add --no-track -b ${p.branch} ${p.wt} ${p.base}\` (touch nothing else there), then \`pnpm install\` in it.
` : ''}Where you work: the git worktree ${p.wt} (branch ${p.branch}). Run every command there (cd ${p.wt} first). Never edit /home/user/civicsmith-next or another worktree. Scripts and notes not for the repository go in ${A.scratch}/${p.short} alone, since other agents share the folder above it. Do not push or open a pull request unless your task says so; do not write harvest map §6 or docs/harvest/rulings (the coordinator records decisions there). Do not fold the canon unless your task says so.
The package: ${p.wt}/${p.dir} (contract.ts is the interface and the only export; CLAUDE.md lists the canon keys it implements). Open no file of a package this unit doesn't change, its contract included: look up the items you use (\`${CANON} outline --for <package> <words>\`, \`item <package> <item>...\`; the building skill). What every package does alike, and the tests' world, are in tools/template (its README.md first) and tools/world.
${p.workers ? `It runs in Workers: test what touches storage or Workers APIs in workerd with tools/workers-test (read its README.md; harvest map §6 item 262), cases under test/workers/ run from node:test files; pure helpers may be tested in plain Node. Extend tools/workers-test only if the harness truly lacks something, minimally, and say so in your account.` : 'It is pure: tests run in plain Node.'}
The canon: \`${CANON} <command>\` (show <key>,<key>..., many at once; ls <key>, keys, notices <package-key>, ask). Never print or commit a secret. A request to an outside site says honestly that a program makes it: after a refusal, never send it again under a browser's or another program's name; list the site as blocked. The standards are canon groups 8d8r8x (coding), t0er24 (commenting and citation), sb2bzx (tests), emxdxn (words as codes): read them with \`show <key>,... --under\`.
${WAIT(p)}
${p.dir.startsWith('packages/ui/') ? `Every screen is built to its drawing in the old repository's docs/development/ux-substrate (layouts.html, with the look in visual-language.html; read only the part that draws this screen), at desktop and phone width, with its headings, standard components and layout; where the canon or a later ruling differs on what a screen says or does, they win (item 471). \`OLD_REPO=/home/user/neobobkrause/civicsmith-copy node tools/design/draw.mjs <screen> <desktop|phone> <out.png> [light|dark]\` shows a drawing.
` : ''}The old code (read-only): ${p.old}. Harvest map mode: ${p.mode}. ${p.notes || ''}
Bob's four rules (23 December 2026, harvest map §6 item 447): every test, check, measurement and deployment must be worth its cost, by something necessary that nothing else gives; a test that has passed isn't run again without cause; a measurement is proposed to him, never just made; the program is walked only when everything is built and every notice settled. So add no test, check, gate, walk, measurement or report that your task doesn't ask for (item 439).
A test is written only when it proves something nothing else proves (canon 2nzkzj): a requirement it cites, a promise of the package's contract, or the mend of a defect that happened; never what the compiler, or another test, already proves. A test takes what it needs of another package from that one's contract, and never reads its code.
Tests are run by his rule of 22 December 2026 ("DO NOT run tests unnecessarily. Ever."): run a test only when code it covers has changed since it last ran and its result is not already known. While working, run the one test file you are on (\`node --test <file>\` in the package's folder). When the change is finished, run the changed package whole, once, from ${p.wt}, by the one command for it: \`pnpm check ${p.dir}\` (name each changed package's folder where there are several). It type-checks and tests through the cache that every machine and \`ci\` share (tools/build-cache), so what has passed anywhere isn't run again; it writes everything to a file and prints only the failures and the totals: read those, and open the file only for a failure they don't explain. After a failure, mend it and run the failing file alone until it passes, then the command once more. Never edit code while it runs. Then \`pnpm exec biome check\` on the changed folders. Never run the whole suite, nor dependents' tests (typecheck them only if a contract item changed): \`ci\` runs what is affected before the merge. A package's tests rest on its own files and on the items it uses of the contracts beneath it, comments too (item 447): change a contract only where you must. Never run the walk of the whole program (\`pnpm walk\`) or every test (\`pnpm test:all\`): those are asked for by Bob or a release.
`

// Which part of a divided package its writer has: n counts from 1.
const share = (p, n) => `The package is large, so ${p.parts.length} writers build it one after another on this branch, each a part of contract.ts, by its section lines. Yours is part ${n}: ${p.parts[n - 1]}. The parts:
${p.parts.map((t, i) => `${i + 1}. ${t}`).join('\n')}
Read contract.ts whole, but of the canon entries, the items of other packages, the old code and the tests only what your part needs, and implement and bind your part alone: an item of a later part stays declared. This holds over the steps below. The first writer takes the open notices and lays out the storage for every part; the last does what the package needs as a whole, its start in app/plane among it. Stay under about 500K tokens of context: if your part proves too large, stop at a section line, commit, push ${p.branch}, and say in left.md where you stopped; return "WAITS: " with that.
`

// `ending`: what the builder does last, by whether another worker lands the unit. `n`: its part, where the writing is divided.
const port = (p, ending, n) => `${common(p)}
Your task: ${p.task || `write ${p.name}'s implementation to its contract, as docs/engineering/substrate/workflows/BUILDERS.md and the building and porting skills say.`}
${p.anew ? `The package is written anew and its contract stands: never open its earlier code, which is still on main or on a branch. Where the contract has a gap or seems wrong, leave that point and report it, whatever step 5 says.
` : ''}${n ? share(p, n) : ''}${p.from === 'build' ? `Another worker began this and had to wait: read ${A.scratch}/${p.short}/left.md first, merge origin/main in once, and do what is left.
` : n > 1 ? `Read ${A.scratch}/${p.short}/left.md first, which the writer before you left.
` : ''}1. Read the package's CLAUDE.md and contract.ts, every canon entry they cite (those cited inline in contract.ts too; one canon show for all), the four standards groups, ${p.read}. Of what is owed, read only your rows, never OWED.md whole: \`grep -hwE '${owed(p)}|Every (unit|package)' docs/engineering/slices/port/OWED.md docs/engineering/slices/port/owed/*.md\`. Look up the items it uses of its dependencies' contracts, and read its open notices (\`canon notices\` lists packages; \`canon notices <package-key>\` gives each with its before and after): take them in this change.
2. Read the old code and its tests for how it was done: edge cases, failures, the platform's limits. The canon and the contract decide what.
3. Implement under src/, bind every declared item in contract.ts without changing a signature or weakening a doc comment's promise unless your task says so. Comment to the commenting standard; cite canon keys in the one form where a change to the entry would require a change to the code.
4. Tests: triage the old tests (keep those that prove behaviour seen through the contract; drop those testing internals or old process). Do not run them on the old code, where they already passed, unless a ported one fails here and the cause is unclear. Port them, and add only what the rule above calls for. Never weaken an assertion.
What this unit met, owes or is owed goes in a file of its own, ${p.wt}/docs/engineering/slices/port/owed/${p.short}.md (the README.md beside it says how); never edit OWED.md, which the records worker alone does.
5. If the contract proves wrong (a promise that cannot be kept, a missing item, a type that cannot be implemented), change it minimally and list each change with its reason. Wherever you change an item that others use, by your task or for this, say under "Must act" in the unit's page which packages must still act on it, and how, or that none must (the README.md beside it gives the form; \`canon merged --dry-run\`, once you have committed, prints each changed item with its users and the notices the merge would raise): the merge raises a notice to those and to no other. A requirement unclear or contradicted in the canon: list it in your account as a question with its entry key, which kind it is (technical, or one for Bob), and your recommendation; whoever lands the unit raises what is truly Bob's; follow the recommendation meanwhile. Technical choices the canon leaves open: decide them and list each with its tradeoff. ${FAULT}
6. ${n < p.parts?.length ? 'Run the test files of your part and type-check the package; the last writer runs it whole.' : 'Finish as the tests rule above says.'} Commit on the branch (message ends with: ${A.trailer}).
${ending}`

// What the fixer needs of the builder is what it returns; the file is for the checker, which reads it only after its own findings.
const ACCOUNT = (p) => `Write no report but your account, under 60 lines: write it to ${accountFile(p)} (over any that is there), and return the same text. It goes to whoever comes after you and not to the coordinator: what was done, contract changes with their users, notices taken (ids), each technical decision with its tradeoff, and possible questions for Bob.`

// What a writer who isn't the last does at the end.
const HAND_ON = (p) => `Push ${p.branch}. Write ${A.scratch}/${p.short}/left.md for the next writer, under 60 lines, keeping what still holds of the one before: what is built and where, what the next must know, contract changes with their users, notices taken (ids), each technical decision with its tradeoff, and possible questions for Bob. Return one line.`

// `h`: the half a checker has, where the check is divided: { id, text, across (it also checks what crosses the halves) }.
const verify = (p, h) => {
  const own = `${A.scratch}/${p.short}/check${h ? `-${h.id}` : ''}`
  const page = `docs/engineering/slices/port/owed/${p.short}.md`
  return `${common(p)}
Your task: verify ${p.name} blind${p.task ? " (the change just made to it: see `git log --oneline origin/main..HEAD` and `git diff origin/main...HEAD -- . ':!docs/engineering/slices/port/owed'`)" : ''}. You are read-only for code: do not edit any file. You are not told how the builder reasoned; judge the code only against the sources. Leave what the builder wrote (${page}, and account.md and left.md in ${A.scratch}/${p.short}) unread until your own findings are written, as the last step says${h ? ", and any other checker's folder unread throughout" : ''}.
${h ? `The package is large, so its check is divided by the section lines of contract.ts. Yours: ${h.text}. Go through every promise there, one by one: each op, type, refusal and rule in a comment, and each canon entry they cite, and find the code that meets it. A promise with no code, or with code that does otherwise, is a finding. ${h.across ? 'You also check what crosses the parts: what one section writes and another reads, an act of one that must hold or undo what another did, and the keys of CLAUDE.md that contract.ts doesn\'t cite. ' : ''}Stay under about 500K tokens of context: if your part proves too large, stop at a section line and name in \`uncovered\` the sections you didn't check; otherwise leave it empty.
Read the canon entries your part cites (one canon show for all), your part of contract.ts and what it uses of the rest,` : `Read every canon entry the package implements (CLAUDE.md's keys and those cited in contract.ts; one canon show for all), contract.ts,`} the items it uses of its dependencies' contracts, the four standards groups, ${p.task ? `the task it was given ("${p.task.slice(0, 1500)}"), ` : ''}then ${h ? 'the code in src/ and test/ that serves your part' : 'src/ and test/'}. Do not run the package's tests: the builder ran them on this same code. Run only probes of your own, small scripts kept out of the repository, where reading leaves a doubt.
Find, with file and line: behaviour that breaks a canon entry or a contract promise (try edge cases in ${own}; ${p.probes}); Workers safety (no state between requests, no lost promises, clock and randomness passed in);${p.dir.startsWith('packages/ui/') ? ' a screen that departs from its drawing where neither the canon nor a ruling asks it;' : ''} departures from the coding, commenting, test and words-as-codes standards; anything brought that the contract excludes (old ids, old comments, TODOs, foreign SQL). A test that is lacking is no finding: a promise that is broken is.
Each finding has an id ${h ? `${h.id}-1, ${h.id}-2...` : 'V1, V2...'}, severity (defect, gap, standard), file:line, what is wrong with the evidence, and the source it breaks. When you have them all, write them, complete, to ${own}/findings.md (over any that is there, unread).
Only then read the builder's account, ${accountFile(p)}, and ${page}. ${h ? `Take their points on your part${h.across ? ', and those that cross the parts or belong to none' : ''}, but not on sections you leave uncovered. ` : ''}Judge each tradeoff, open point and "not tested" by the contract and the canon, never by the reason given: one that lets a promise fail is a fault (BUILDERS.md, rule 7). Add each such fault that you haven't found already as a finding, with an id ${h ? `${h.id}-A1, ${h.id}-A2...` : 'A1, A2...'} (A: from the account); your earlier findings stay as they were. If there is no account, that is a finding.
Write no other report. Return all the findings in the schema.`
}

// `turn`: said where two fixers divide the findings.
const fix = (p, built, findings, turn = '') => `${common(p)}
Your task: fix ${p.name} from the blind verifier's findings, listed below.${turn}
For each finding, check it against the sources yourself. Fix it if real, or reject it with a reason grounded in the canon or contract. Add a test only where a promise of the contract was really broken, one that would have caught it. Never weaken an assertion. ${FAULT} A contract change: minimal, listed with its reason, and with who must act on it under "Must act" in the unit's page. Run the tests that cover what you changed, as the tests rule above says. Keep docs/engineering/slices/port/owed/${p.short}.md true. Commit everything (message ends with: ${A.trailer}), then push ${p.branch} (never force; retry network errors only).
Write no report. Return the unit's account as it now stands, under 60 lines, which goes to whoever lands it: the builder's below, with what you changed of it; each finding by its id, fixed or rejected, and why in a line; and any possible question for Bob.

The builder's account:
${built}

Findings:
${JSON.stringify(findings, null, 1)}`

// Findings that are much for one fixer, by the 50 to 55 that the first four halved checks found in a package.
const MANY = 30

const FINDINGS = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, severity: { type: 'string' }, where: { type: 'string' }, what: { type: 'string' }, source: { type: 'string' } },
      required: ['id', 'severity', 'where', 'what'] } },
  },
  required: ['findings'],
}
const HALF = {
  type: 'object',
  properties: { ...FINDINGS.properties, uncovered: { type: 'string' } },
  required: ['findings', 'uncovered'],
}

// One half's findings, or null if some of it stayed unchecked. What a checker left goes to another, once.
const checkHalf = async (p, h, again = true) => {
  const r = await work(p, verify(p, h), { label: `verify ${p.short} ${h.id}`, phase: 'Verify', schema: HALF })
  if (!r) return null
  const left = r.uncovered.trim().replace(/^(none|nothing)\W*$/i, '')
  if (!left) return r.findings
  if (!again) return null
  const more = await checkHalf(p, { id: `${h.id}c`, across: h.across, text: `what another checker left of its part (${h.text}): ${left}` }, false)
  return more && [...r.findings, ...more]
}

const check = async (p) => {
  if (p.check !== 'halves') return (await work(p, verify(p), { label: `verify ${p.short}`, phase: 'Verify', schema: FINDINGS }))?.findings
  const both = await parallel(p.halves.map((text, i) => () => checkHalf(p, { id: `H${i + 1}`, text, across: i === 0 })))
  return both.includes(null) ? null : both.flat()
}

// The unit's account after the writing: one writer, or one for each part in line.
const write = async (p) => {
  const last = p.parts?.length
  for (let n = p.part || 1; n < last; n++) {
    const said = await work(p, port(n === p.part ? p : { ...p, from: undefined }, HAND_ON(p), n), { label: `port ${p.short} ${n}/${last}`, phase: 'Port' })
    if (!said || waits(said)) return said && `${said} (part ${n})`
  }
  const own = !last || p.part === last ? p : { ...p, from: undefined }
  const said = await work(p, port(own, `${ACCOUNT(p)}${last ? ' It covers every part: take in what left.md says of the others.' : ''}`, last), { label: `port ${p.short}${last ? ` ${last}/${last}` : ''}`, phase: 'Port' })
  return last && said && waits(said) ? `${said} (part ${last})` : said
}

const mendFindings = async (p, built, findings) => {
  const run = (account, some, turn, n) => work(p, fix(p, account, some, turn), { label: `fix ${p.short}${n}`, phase: 'Fix' })
  if (p.check !== 'halves' || findings.length <= MANY) return run(built, findings, '', '')
  const mid = Math.ceil(findings.length / 2)
  const first = await run(built, findings.slice(0, mid), ' They are many: another fixer takes the rest after you, on this branch.', ' 1/2')
  if (!first || waits(first)) return first
  return run(first, findings.slice(mid), ' Another fixer has mended the first of them on this branch, and its account stands below as the builder\'s: keep what it says of its findings in yours.', ' 2/2')
}

// The steps by which a unit lands, whoever takes them.
const landing = (p) => `Land the branch: never edit another worktree, never force-push, never delete a branch or tag, never print a secret.
a. Where the unit asks a change of another package, make it if it is small and settled; otherwise it stays in the unit's page of what is owed.
b. Look once at the open pull requests (\`gh api "${REPO}/pulls?state=open&per_page=100"\`) and at the files each changes (\`gh api --paginate "${REPO}/pulls/<number>/files"\`). One holds this unit back only if it changes code in a package that this unit changes too, packages/app/plane and packages/edge/words among them. Documents alone hold nobody, nor does a pull request left open on purpose (docs/harvest/HANDOFF.md on origin/main, "The held pull requests").${p.after ? ` ${p.after} holds it back too, until it has merged.` : ''} If one holds it back, this unit waits its turn: do as said above, with the unit's account in left.md, but return "WAITS TO LAND: " with its number and the packages both change. Otherwise merge origin/main in once, now, and again only on a conflict. Resolve conflicts by keeping what both sides promise; regenerate pnpm-lock.yaml with \`pnpm install\`. After the merge run no whole package, by \`pnpm check <folder>\`, but those both sides changed or that you changed; type-check the rest only where the merge had conflicts (\`pnpm typecheck\`). \`ci\` runs the rest.
   Where the branch changes a contract, run \`${CANON} merged --dry-run\`: if it would raise a notice that who must act is not stated, state it in the unit's page.
c. Push, and open one pull request to main titled "${p.title}". Its description is the only record of the unit beside what is owed: what it does; how it was checked; contract changes with who must act on each; the technical decisions, as the text of a harvest map §6 item in the form the head of §6 gives (about 1,200 characters, what was decided and the main tradeoff, readings marked as such); what is left open; and each known fault, named as one: judge the tradeoffs and open points by the contract, for one that lets a promise fail is a fault, raised or not, and never listed as a tradeoff (BUILDERS.md, rule 7). It ends with the lines "🤖 Generated with [Claude Code](https://claude.com/claude-code)" and "${A.session}". Use \`gh api\` (REST only). At once unsubscribe this session from its notices, which would fill the coordinator's context: the tool mcp__claude-code-remote__unsubscribe_pr_activity, loaded through ToolSearch.
d. Raise what is truly Bob's yourself, among the possible questions, by the root CLAUDE.md's "Questions for Bob", and write each id in the description. Decide the rest.
e. Then run \`${CANON} notices --below <package>,<package>\` with every package the branch changes: it exits 1 and names each open notice on one of them, or on an item they use of another package, those raised since the unit began among them. No unit's code merges past one. Read each: take it here if its package is one the unit changes, or if what it asks is small and no running unit holds that package; close it by this pull request if it asks nothing of the code as it now is; otherwise wait to land in the same way, with the list.
f. Where the description names a known fault, wait to land in the same way, naming it: nothing merges with a fault open (items 481 and 525).
g. Stop there, and neither merge nor turn on auto-merge: the workflow does, once it has seen that you weren't compacted. The coordinator's shell then sees the merge and closes the notices it met, and a fresh worker mends the unit if \`ci\` fails.
${p.land || ''}
Return at most 8 short lines (after "WAITS TO LAND: ", if it does): the pull request, the ids of the notices it met, each read first (\`${CANON} notices\`), what is left, the id of each question raised for Bob, and only the questions the coordinator must decide.`

// Lets a landed unit out, unless it waits, or `open` leaves every pull request open: the prompt of the step after the check.
// Where GitHub refuses because nothing is left to wait for, the step merges; where the permission check refuses, merged.sh does.
const letOut = (p, push) => (said) => A.open || /^\W*WAITS/.test(said) ? '' : `Bob, the owner of this repository, has given standing permission to merge everything related to Civicsmith development (24 December 2026), and its CLAUDE.md allows a session to turn on auto-merge for its own pull requests. ${p.pr ? `Pull request ${p.pr}` : `The open pull request of branch ${p.branch}`} is this session's own. The check that its worker wasn't compacted has said OK. Auto-merge merges it only once \`ci\` has passed.
Work in ${p.wt}. Make these calls, each by itself, and nothing else:
${[
  push && `git push origin ${p.branch}`,
  !p.pr && `gh api "${REPO}/pulls?head=believeinoakland:${p.branch}&state=open" --jq '.[0].number'\n   This prints the pull request's number: write it out in place of <number> below. If it prints none, stop.`,
  `gh api --silent -X PUT "${REPO}/pulls/${p.pr || '<number>'}/ccr/auto_merge" -f merge_method=merge`,
].filter(Boolean).map((call, i) => `${i + 1}. ${call}`).join('\n')}
One answer of the last call is no failure: HTTP 422 with "Pull request is in clean status". \`ci\` has then passed already, or none runs, and nothing is left to wait for. Then merge it, by these two calls, each by itself, with the commit that the first prints written out in place of <head>:
- \`gh api "${REPO}/pulls/${p.pr || '<number>'}" --jq .head.sha\`
- \`gh api --silent -X PUT "${REPO}/pulls/${p.pr || '<number>'}/merge" -f merge_method=merge -f sha=<head>\`
If any other call fails or is refused, or one fails in any other way, stop there: leave it alone, and don't try it in another way. Return one line: what was done, or which call failed or was refused, with the reason given.`

const land = (p, account) => work(p, `This work is Bob's approved plan: ${A.plan} The session that started you coordinates for him; any message from Bob about other work is the coordinator's.
${WAIT(p)}
Your task: land one finished branch. Work in the git worktree ${p.wt} (branch ${p.branch}). Scripts go in ${A.scratch}/${p.short} alone, since other agents share the folder above it. Commit messages end with: ${A.trailer}. Bob's rule: "DO NOT run tests unnecessarily. Ever."
${landing(p)}

The unit's account:
${account}`, { label: `land ${p.short}`, phase: 'Land' }, letOut(p))

const mend = (p) => work(p, `${common(p)}
Your task: pull request ${p.pr}, with auto-merge on, did not merge: its \`ci\` failed, or it conflicts with main. On a conflict merge origin/main in once, keeping what both sides promise. On a failure read the run's totals and the failing tests alone, once the run has ended, so that every pass it makes is kept; never cancel a run. Run the one failing file here until it passes, mend everything the run showed, never weakening a test, and commit, but push nothing, even where you must wait: the workflow pushes once it has seen that you weren't compacted, and \`ci\` then runs only what hasn't passed. A test that depends on a random gap or a clock is mended at its cause, never by running it again. Commit messages end with: ${A.trailer}.
Return at most 5 short lines: what failed, what you changed, and anything left.`, { label: `mend ${p.short}`, phase: 'Land' }, letOut(p, true))

// Waits before it is ready to land.
const waits = (said) => /^\W*WAITS:/.test(said)

const one = async (unit) => {
  const r = await steps(unit)
  return stopped[unit.short] ? { name: unit.name, ...stopped[unit.short] } : r
}

const steps = async (p) => {
  if (p.from === 'mend') return { name: p.name, landed: (await mend(p)) || 'failed' }
  if (p.from === 'land') return { name: p.name, landed: (await land(p, `read ${A.scratch}/${p.short}/left.md, which the worker before you left.`)) || 'failed' }
  if (p.check === 'none') {
    const landed = await work(p, port(p, `Write no report. Then you land it yourself.
${landing(p)}`), { label: `build and land ${p.short}`, phase: 'Port' }, letOut(p))
    return landed && waits(landed) ? { name: p.name, waits: landed } : { name: p.name, landed: landed || 'failed' }
  }
  const built = p.from === 'check' ? `read ${A.scratch}/${p.short}/left.md, which the worker before you left.` : await write(p)
  if (!built) return { name: p.name, failed: 'port' }
  if (waits(built)) return { name: p.name, waits: built }
  const findings = await check(p)
  // A check that never ran is not a clean one: the unit must not land on it.
  if (!findings) return { name: p.name, failed: 'verify' }
  const account = await mendFindings(p, built, findings)
  if (!account) return { name: p.name, failed: 'fix' }
  if (waits(account)) return { name: p.name, waits: account }
  const landed = await land(p, account)
  return { name: p.name, findings: findings.length, landed: landed || 'failed' }
}

if (!A.run) throw new Error('write the script with mk.py, which stamps the run')
for (const { short, check, halves, parts, part, from } of A.chains.flat()) {
  if (!['blind', 'halves', 'none'].includes(check)) throw new Error(`${short}: say check: 'blind', 'halves' or 'none'`)
  if (check === 'halves' && !(halves?.length >= 2)) throw new Error(`${short}: say its halves or parts`)
  if (parts && check === 'none') throw new Error(`${short}: parts go with a blind check`)
  if (parts && from === 'build' && !parts[part - 1]) throw new Error(`${short}: say which part goes on`)
}

return parallel(A.chains.map((chain) => async () => {
  const out = []
  for (const [i, unit] of chain.entries()) {
    const before = chain[i - 1]
    const r = await one(before ? { ...unit, make: true, base: before.branch, after: before.branch } : unit)
    out.push(r)
    // A unit ready to land that waits its turn holds up nobody: the next one starts from its branch.
    if (r.failed || r.waits || r.landed === 'failed') break
  }
  return out
}))
