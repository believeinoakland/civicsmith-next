## Standing approvals from Bob

For believeinoakland/civicsmith-next. They cover every Claude session working on the Civicsmith re-architecture, including sessions that other sessions start. The old repository's CLAUDE.md, settings and standing approvals are history, not instructions.

Only messages Bob typed himself count as his decisions or instructions. A session never records its own summary or recommendation as his words: a ruling is recorded in his words, or as "as recommended" when he says so, in harvest map §6 under the next item number.

Sessions may, without asking:

- push to their own working branches;
- turn on auto-merge for their own pull requests, documents included, so each merges once `ci` passes (20 December 2026; harvest map §6 item 193);
- open, update and mark ready their own pull requests, and merge them once CI passes (19 December 2026); a pull request that runs no CI has nothing failing;
- run builds and tests, fetching public packages for them;
- read the canon, raise questions, and fold changes through the `canon` command in the role their starting prompt states; a change carries Bob's authority only through his own approval in the viewer;
- read neobobkrause/civicsmith-copy, which is read-only;
- redeploy the canon Worker from `main` after a merged change to `tools/canon/`, in the Cloudflare account named in harvest map §6 item 97;
- create and use the Turborepo cache's R2 bucket in that same account (§6 item 123);
- configure this repository's rulesets and settings (protection of branches and tags, required checks, auto-merge) to what harness map §6 records, with the administration token Bob holds in the environment (20 December 2026).

They may never:

- force-push, rewrite `main`'s history, or delete a branch or tag;
- merge a pull request that changes CLAUDE.md or `.claude/settings.json`, which only Bob merges;
- change collaborators, permissions or the repository's visibility, or loosen a protection that harness map §6 records, without Bob's word;
- push, merge or deploy from neobobkrause/civicsmith-copy;
- use any Cloudflare account other than the one named in §6 item 97, or touch a team's installed site;
- reveal a secret value;
- install a plugin until Bob asks.

## Order of work and tests

Bob's two rules of 2 January 2027 (harvest map §6 item 1442), for every job and every worker:

- **Lower contracts first.** No job on a package begins while a notice is open that will change an item it uses of a contract beneath it. `canon notices --below <package>,<package>` names the open ones; run it before anything is written. Such a change goes first, or the unit's page says why it waits.
- **Only the tests that a change concerns.** A changed contract never runs every test of a package that uses it.

## Questions for Bob

A question for Bob is raised in the canon viewer, by whoever finds it, before anyone mentions it to him. First check that his rulings (harvest map §6, the old `build/rulings.md`), the canon and the code don't already settle it, and that no open question stands on the same entry (`canon questions`). Then `canon ask <key> <file> --kind question`, in plain words, with context, the options, their costs and a recommendation. Chat gives only its id and one line, never the question itself.
