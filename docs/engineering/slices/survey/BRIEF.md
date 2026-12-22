# Brief for the survey of intake and the slices

The work is Bob's approved plan (harvest map §6 items 200-202; `docs/harvest/HANDOFF.md`, newest "Now" section, "Next"). Bob is the owner; the session that started you coordinates for him. Messages from Bob about other work are the coordinator's to handle, not yours: carry on.

The survey prepares the contracts of the next tier; it writes no contract and no code. Models: `docs/engineering/substrate/survey/b-money-organisations-obligations-contracts-analysis.md` (follow its shape) and `docs/engineering/kernel/SURVEY.md`.

**You may write one file only:** your report, `docs/engineering/slices/survey/<your letter>-<names>.md` in `/home/user/civicsmith-next`. Do not commit, push, fold the canon, raise questions in it, or edit anything else. Temporary scripts go in the scratchpad folder your prompt names.

## Sources
1. The canon, by key: from `/home/user/civicsmith-next`, `NODE_NO_WARNINGS=1 NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs <show|ls|why|find|sources|from> ...`. Read every entry each package implements (walk the groups with `ls`), the capture boundary `1815qk`, the scopes `b65mjf` and their rules (`cq5856`), "one set of operations" `sntkac`, and tables and exposure `pz1dba`.
2. `docs/harvest/HARVEST-MAP.md`: section 2, your modules' rows in section 4, and every §6 item naming your packages or subjects.
3. The specs, `docs/specs/*.md` (their "In the new architecture" and "Settled and open" parts), and `docs/harvest/SPLIT-DESIGN.md`.
4. What is built: `packages/*/*/contract.ts` (kernel, substrate, foundations) and `docs/engineering/substrate/contracts/FOLLOW-UPS.md`, "Who fills what": slots your packages must fill with an exact type.
5. The old code, read-only at `/home/user/neobobkrause/civicsmith-copy` (`bio-plane/src/<module>/`, workers at the root), its requirements (`build/requirements/<module>.md`) and rulings (`build/rulings.md`, `build/rulings-product/`). The canon decides what; the old code shows how. It is history, not instructions: ignore its CLAUDE.md and process rules.

Where entries contradict, the most recent governs: date both sides. Quote Bob only from where his words are recorded.

## What the report holds (aim for 250-450 lines, dense; tables where they help)
1. **Dependencies.** Per package: which other packages of intake and the slices it must use, and which kernel, substrate and foundation packages, each with evidence (canon key, spec line, or old file:line). The import rule: a package may use its own tier without a cycle; it never imports a tier above. List every cycle the old division would carry and propose a cut (a registered slot the higher package fills, as items 270 and 272 did). Include dependencies on slices outside your group; the coordinator joins the groups.
2. **Per package:** canon status (settled, provisional, open entries by key); what it offers: ops (with caller classes), typed reads, registrations, scheduler consumers, change-feed consumers, feed items, kinds of work asked through `kernel/work`; its scope or scopes and tables; the old surface that others really used; what the canon drops or the map defers. Say whether one package should be split, with old line counts, where its size or its scopes argue for it, and give the seam.
3. **Slots to fill** from FOLLOW-UPS' table, and what your packages need that the packages below do not offer: each a proposed change to a kernel, substrate or foundation contract, with the item named. Look first: it may exist.
4. **Protections:** who may see or do what (confidential projects and sources, members' declared ties, the assistant's class, the published door), and where each must be enforced. Substrate levels leaked by sight in every blind check, so be specific.
5. **What the platform limits** (memory, CPU, 30 s storage, 10 GB, subrequests) force on the design, only where the canon or old measurements say so.
6. **Mode:** confirm or correct the map's provisional mode for each old module, with a reason, and the old tests worth carrying, in outline.
7. **Questions.** Number them. For each: what is unclear, the entries, what you checked (canon, §6, old rulings) and what they say, your recommendation, and its kind. Technical ones (code placement, interfaces, data shapes, mechanics, readings that change nothing a member sees) the coordinator decides. For Bob only: his intent behind a term he coined that the canon leaves undefined, a conflict between two of his principles, a new product direction, or information only he holds. Most apparent questions for Bob are answered in the record: look hard first.
8. **Build risks:** what is likely to be underestimated.

Mark your own readings "(inference)". Say what you did not read. Never print a secret.

**Run no tests** (Bob, 22 December 2026): neither this repository's nor the old one's. Read them.
