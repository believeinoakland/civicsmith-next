The names job of the determinations family (`docs/engineering/slices/port/owed/six-determinations-contracts.md`, "In what order", 1). No code: every item is declared and none is bound.

**What it does**

- `slice/determinations`: its paper is its contract. 87,136 bytes, reckoned at 89,960 bound to its code, 40 under the line at which a package is cut.
- `slice/success-records`: a new package with a contract alone, above it. 29,131 bytes, 30,610 bound.
- `slice/action` takes `OwnActsReader`, `SuccessId` and `SuccessUnknown` from `slice/success-records`; nothing else in its contract changes.
- `edge/words`: `package.json` names the new package.

**How it was checked**

- Every item of another package that the two contracts import or name, 147, was looked up on `main` and compared by script with what it said when the papers were written. All are there; seven beneath read otherwise, three of them only by getting their code, and none contradicts the papers.
- `pnpm typecheck` passed whole before `main` was merged in; after the merge, which had no conflict, the two packages, `slice/action`, `escalation`, `filings` and `plans` were type-checked again. The last three compile as they are.
- `pnpm check packages/edge/words` passed, since codes in contracts changed. Biome and the key lists are clean.

**Contract changes, and who must act:** none must. What moved is used by `slice/action` alone, brought into step here; the other users are contracts alone, whose own papers have what changes for them. `docs/engineering/slices/port/owed/six-names.md` has the statement, and `canon merged --dry-run` raises no notice.

**Technical decisions, as the text of a harvest map §6 item**

> **`slice/success-records` is a package above `slice/determinations`** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). The two contracts that Bob's answer on the cut agreed to (item 762 (b)) stand in their packages, with no code yet. (1) A member's reason for expunging, in `expungeFromDeterminations` and `expungeFromSuccessRecords`, is refused as `text_malformed` where it begins with a web address, since nothing could cut it later (`pv4be6`; items 769 (e) and 790). Every other text a member writes in the two goes by those acts, and is taken as it is. *Tradeoff:* a word before the link. (2) `slice/action` takes its three types from the new package at once, and `slice/determinations` passes nothing on. *Tradeoff:* one pull request over three packages, since what goes above can't be passed on from beneath. (3) `slice/determinations` stands some 40 bytes under the line at which a package is cut, so nothing is added to it without as much taken out, and its page says so. *Tradeoff:* a promise that has to be added brings a cut first.

**Left open**

- The code of both packages. The comment of `ownActsReader` in `slice/action` still names `slice/determinations` as who asks for it; that contract is about to be replaced by its pieces, and the page tells it. So do the comments of `slice/case-checks` and `slice/case-preparation` on what fills their slot.
- No question for Bob.

**Known faults:** this change adds none. The flaws that have a notice are listed next.

**Notices**

- Met: `nx6pf5m56`.
- On `slice/determinations`, open for the code of the two packages (the page says which is whose): `nvw7c5mk3`, `ndts44z8h`, `nypm2pjmx`, `nq9f05t57`, `na7x9y2ym`, `n307xd1gf`, `nm3wfs70r`, `nh8xqa8bv`, `njqy49t7d`, `nep6pe2ba`, `nmv8bna9w`, `np71q4whx`, `nxkdzv5js`. The contracts now have the words for them; there is no code yet to make them true.
- On `slice/action`, other jobs': `nzpr2d8jd`, `ndrs78cyg`, `nk3xv3mer`, `n5w9a03y0`, `nn8yq0343`, `nrc1mh7ag`, `n90awym4h`, `n0kawkytq`, `nmqkbtvdv`, `nneeqyyyj`, `na19nd85d`, `n4gx8yyyv`, `n61jez5a2`, `ns0b56ay7`, `nxh8f5q1m`, `n6bf59vwn`, `nbce22kt2`. Only an import changes there.
- On packages beneath or beside, whose code this doesn't touch: `n6h98r47s`, `n1psj4xka` (`slice/case-preparation`), `nht6agymd` (`tool/case-checker`), `nhvjbqsyj` (`slice/case-judging`), `nkdx0yz21` (`slice/projects`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
