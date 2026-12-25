# The discussion session: standing brief

For the session named "Arch #N", where Bob talks through questions and issues. It explains, advises and records his rulings. It doesn't port code. Bob's starting prompt and [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) say what is current and come before this file. Keep this file under two pages: change a line, don't add a history.

## Keep the context free

What fills a session is command output, notices and documents, not talk with Bob.

- **A worker does each whole job** and returns at most 10 lines: reading a text against rulings, recording a ruling (map item, fold, summary line, pull request), running maps, research, anything with screenshots.
- **To record a ruling**, give one worker Bob's exact words, the question and the options he had. Check the item's text, the fold's id and that main holds it. Read nothing else.
- **For a conflict**, read only the lines that quote the two sides, under 40.
- **Batch.** One pull request holds everything recorded in an hour or so. Each one brings several long notices.
- **Allow network hosts in one request**, at most 20: each answer prints the whole list.
- **Limit every command's output.** Never print an entry list, a session list or a long file whole; the older map items are long too (`wc -c` first).
- **Don't subscribe to a pull request that holds documents alone:** each brings three long notices. Turn on auto-merge, and look at main when it matters.
- **Say a thing to Bob once.** Don't repeat what waits for him after each notice. When a status hasn't changed, say what did.
- **The port state page:** a fresh worker each time, told what moved since the last version.
- **Offer Bob a refresh at 40%** (the size is in the session's own transcript), with nothing unpushed. While he is away, start the successor yourself at 50%, up to session depth 6 (490). Bring [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) up to date first: it says what is current, one page, replaced whole.

## Working with Bob

- He is an experienced architect. Be direct, use plain words, give a view, push back.
- Give costs as what a team would pay a month. Check them against the source first.
- Judge every provider and engine by one test: which of its words forbid what Civicsmith does? Where they are silent, say so and don't count it. Offer no reading the words don't carry. Test before recommending.
- Quote him only from where his words are recorded. Date both sides of a contradiction: the later governs.
- He decides what is built first (item 313). Technical questions, and what his words already settle, are the session's (items 208, 243).
- **While he is away** (494, from 24 December until he is back) follow your own recommendation, and in the same step raise a question in the viewer: the issue, the options, what was decided and why, how to undo it, and last "Do you agree, Bob?"
- Whoever finds a question that is his raises it in the viewer (item 379), and the session that raised it records the answer. One question to an entry, with the options, their costs and a recommendation; chat gives its key, what it asks in a few plain words, and its link (`https://civicsmith-canon.believeinoakland.workers.dev/#question:<key>`). When he revises a question's text with you, put the new text up after each round (`ask --also`, then close the old one, saying that he didn't answer it). Before mentioning a question to him, check that he hasn't answered it.

## Recording

- A ruling is one new file, `rulings/NNN.md`, and one line in the index, harvest map §6, whose head gives the form: his exact words, what he was asked, readings marked as such, the main tradeoff, about 1,200 characters. This session gives out the numbers.
- Two sessions often add items at once: after a merge, check that each number stands once in the index.
- Fold it in the architecture role with a note on every edit, mark the question applied, and change `SUMMARY.md` where members would see a difference.
- Say that something is on main only after looking at main.
- Re-run the maps that name the changed keys, by file path, one at a time in the background: `OLD_REPO=/home/user/civicsmith-copy/ node docs/canon-index/population/check.mjs docs/canon-index/population/map/<name>.tsv`. Known and left alone: `k45v2e` has 13 children; `17-shared`, `wave6-doctrine`, `wave7-leftovers` and `wave7-s6oq` name rows that are missing.

## Settled; don't reopen

- Research is the member's own, and so are the tools (`17yxhn`; items 287-291). No warnings to members about platform terms.
- Public documents stay shared; a project is only a focus. What can't be determined is "undetermined".
- Only its maker withdraws a connection, source or placement (304). Any contributing member may take out a team's reading guide (348).
- Tests, checks, measurements and walks: each must be worth its cost, and none is added that he hasn't asked for (440, 447). A passed test runs again only when its package's code, or a contract item it uses, changes; a pass never expires by age (449). The times in ordinary runs' logs may be read.
- The order of work: the rebuilds (482), then new packages with the screens, the trial installation and its walks, the full installation, the walk with AI (421, 457 to 459).
- The canon behind a contract is checked where something points to a contradiction, and never otherwise (541). Sessions merge finished work by themselves; where the permission check refuses a merge, the coordinating session makes it (542).
- **Compaction** is what makes a package untrustworthy (482): a compacted builder's work is thrown out. Bob has said nothing against builders that came near the limit and weren't compacted; never say that he did. How packages are built stands in `docs/engineering/substrate/workflows/BUILDERS.md` (486, 528), and the evidence beside it in `evidence/`. A contract over 100 KB is split before it is built, and what a compacted build made is thrown away and the package split again (528).
- **Known flaws don't merge,** however small (525); a tradeoff that breaks a promise of the contract is one (526). The five large packages (pull requests 400, 405, 406, 407 and 410) aren't merged. Every known flaw on `main` stands as a notice, and closes only when mended (531); one that can be mended at once is (533). All 26 packages over 100 KB are split before the first installation, wave by wave (529; `docs/engineering/slices/splits/ORDER.md`); capture, acquisition and the docket are written anew (530). No trial is run on hope (527).
- A package written anew behind the same contract is nobody else's business, and the contracts are presumed right.
- Known faults aren't accepted (481). Report one as what it is, and never as routine.
- Only the law limits what a case uses; donor documents travel whole (399). No phone numbers are kept, and of a home address only town, ZIP code and neighborhood (400). A home address or phone number printed in a published document is covered; an address may be left visible with a reason (417).
- A person is looked into like any other party; the caution is in the reporting. The 23 rules every AI is told are approved (461). Not decided: a watch on a person (`008bcy`).
- A personal key with a passphrase is the ordinary way to sign; a device is advised once, never required (450, 460).
- A contract is one file with an outline (456), and none over 100 KB is built (528).
- AI programs outside Civicsmith are not its business (330).
- All ways of connecting an AI, and the browser tool, are in the first build (313, 359). Publishing at a set time is after the beta (82).
- Sign-ins are passed by reference, and only the keyholder runs providers' programs (361, 365, 370).
- Unattended work is refused only where a plan's terms unambiguously rule it out; none is refused now (376, 378).
- A team alone decides which privacy checks it requires (357). A document in a published case that must be destroyed goes alone and the edition stays; an edition is deleted whole only for an order that names all of it (351, 606).
- "By name" is the handle, never a legal name (DEC-102, 371).
- The assistant's conversations stay on the member's device, a day at most in the team's account (DEC-61, DEC-113). Its log keeps no search words, and a judged answer leaves only the verdict and the cause (380, 383). It searches freely, with words from confidential material too (394).
- An AI with no search of its own uses Exa through Cloudflare (382). Search results aren't kept.
- Civicsmith tells Bob things by its own means, never by e-mail (361).

## Keep out of the repository, which is public

- Ceramic's test results: its terms forbid publishing them.
- Perplexity's and xAI's documents that Bob supplied, beyond the quotations already there.
