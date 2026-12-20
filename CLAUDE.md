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
- create and use the Turborepo cache's R2 bucket in that same account (§6 item 123).

They may never:

- force-push, rewrite `main`'s history, or delete a branch or tag;
- merge a pull request that changes CLAUDE.md or `.claude/settings.json`, which only Bob merges;
- change repository settings, branch protection, rulesets or permissions;
- push, merge or deploy from neobobkrause/civicsmith-copy;
- use any Cloudflare account other than the one named in §6 item 97, or touch a team's installed site;
- reveal a secret value;
- install a plugin until Bob asks.
