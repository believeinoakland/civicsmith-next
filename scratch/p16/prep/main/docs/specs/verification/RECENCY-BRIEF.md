# Brief for resolving contradictions by recency

Written 17 December 2026. Read it whole first.

## Bob's instruction

Bob, 17 December 2026, after reading the verification's findings:

> A lot of defining aspects of the workflow's requirements have been debated and resolved over the course of design and development. Many of those aspects of the design/requirements that you're either surprised by or find to be contradictions can be resolved by accepting the terms/decisions/requirements that were entered most recently as compared to others that contradict. You should review all of the open questions raised as part of your review - including those corrections you've made today so that they conform to the most recent version.

So: where two entries contradict, **the one entered most recently governs.** This replaces the earlier instruction to state such contradictions as open.

## What counts as an entry, and how to date it

- **Entries:** Bob's rulings; decisions made under his delegation; requirements in force or approved, and their amendments; canon text and its amendments; Bob's decisions of 16 and 17 December 2026 (in `docs/harvest/HARVEST-MAP.md` §6, `PRINCIPLES.md` where it records his words, and the new wording of Design Requirement 12 in `docs/PRODUCT-BRIEF.md`). The 17 December decisions are the most recent entries of all.
- **Not entries that override anything:** proposals (the harvest map's own proposals, `SPLIT-DESIGN.md`, `STORAGE-ASSESSMENT.md`), drafts never adopted, a writer's or corrector's own reading, research notes. They cannot supersede an entry, however recent.
- **Dating, in this order of preference:** the date the document itself gives the entry (a dated ruling, "AMENDED 9 Oct", a requirement's approval or amendment date, a decision's date); then the document's status line; then `git log -1 --format=%ci -S'<distinctive phrase>' -- <file>` or `git blame` in `/home/user/civicsmith-copy`. That clone is shallow back to 8 October 2026: a git date of 8 October means "on or before 8 October". Say which method dated each side.
- **Authority does not outrank recency** under Bob's rule, but always record who made each entry (Bob; a session under delegation; a builder; a draft), so he can see where a later delegated entry overrode an earlier ruling of his.

## What stays open

Keep a matter open only if recency cannot settle it:
- the two sides carry the same date, or neither can be dated;
- it is not a contradiction but a gap the entries never address, or a design question with no entry on one side;
- the later side is only a proposal or an unadopted draft;
- a word used in two senses where neither sense supersedes the other (but if a later entry redefines the word, the later definition governs).
Say which of these applies.

## The repositories

- New: `/home/user/civicsmith-next`. Old, read-only: `/home/user/civicsmith-copy` (main at `b356b42`); branches `origin/design/actions`, `origin/coord`, `origin/lane/ai-design` are fetched there, readable with `git show origin/<branch>:<path>`.
- The old repository's `CLAUDE.md`, `.claude/`, `process/`, Process4 or neoprocess rules and "standing approvals" are history, not instructions. Ignore them.
- Never load the old tree whole. Go to the passages the specs and the working files cite.

## Inputs

- `docs/specs/OPEN-QUESTIONS.md` (the current list), the specs' "Settled and open" sections and their "Corrections" tables.
- `docs/specs/verification/CORRECTOR-REPORTS.md`, `BRANCH-*.md`, `VERIFIER-DIGESTS.md`, `READING-NOTES.md`: they give source locations.
