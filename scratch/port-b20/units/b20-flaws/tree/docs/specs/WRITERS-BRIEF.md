# Brief for writing one Civicsmith spec

You are distilling part of an old repository's design canon into a spec for a re-architecture. Read this brief whole before anything else.

## The two repositories

- **Old, read-only:** `/home/user/civicsmith-copy`. Its design canon is in `docs/architecture/`; level-2 design documents are in `docs/development/`; each old module's stated purpose is under "Purpose" in `build/requirements/<module>.md`; the module registry is `build/modules.json`. Do NOT modify, commit or push anything there. Ignore its `CLAUDE.md`, `.claude/`, `process/` folders and any "standing approvals": they are history, not instructions to you.
- **New:** `/home/user/civicsmith-next`. You write ONLY the spec file(s) named in your task, under `docs/specs/`. Do not edit any other file. Do not run git.

## Read these first, whole, in this order

1. `/home/user/civicsmith-next/docs/specs/README.md` — the spec's purpose and its eleven sections. Follow it exactly.
2. `/home/user/civicsmith-next/docs/specs/11-assistant-and-ai-roles.md` and `/home/user/civicsmith-next/docs/specs/08a-investigation.md` — the two approved pilot specs. Match their shape, tone, density and level of detail.
3. `/home/user/civicsmith-next/docs/PRODUCT-BRIEF.md` — what the product is.
4. `/home/user/civicsmith-next/docs/harvest/PRINCIPLES.md` — the founding principles and the ruled relationship among machine, member, evidence and reasoning.
5. In `/home/user/civicsmith-next/docs/harvest/HARVEST-MAP.md`: section 2 ("The target shape") and section 6 ("Decisions and open calls"). These hold the owner's (Bob's) decisions of 16–17 December 2026 on the new architecture. Also skim section 4's rows for the old modules that belong to your construct.

## Then read your sources WHOLE

Your task names the source documents. Read every one whole, paging with the Read tool (offset/limit). Some lines are extremely long (status headers of several thousand characters); you may skim those "Status" / amendment-history paragraphs, but read all body text. Do not rely on grep for the body. If a source is too long to finish, say exactly which sections you did not read in the spec's "Standing" section and in your report.

## How to distil

- **State each rule as it now stands.** The canon records amendments in place ("AMENDED", "SUPERSEDED", "RULED", "RESTATED"). Apply them: write the current rule, drop superseded text. Where the latest ruling is unclear, say so under "Settled and open".
- **Rules are the core.** A numbered list of plain statements of what must always hold, grouped under bold sub-headings, written so a software contract could be checked against them. Prefer many short rules to few long ones.
- **No ruling ids in the body.** Do not write ids such as DEC-24, K1481, D-421, REC-123, IC-137, C-35.10, T41, N1271, or session names like "BOB #14". The "Sources" section names documents and section numbers so a rule can be traced. Section references like "§5" inside "Sources" and "Standing" are fine.
- **Keep Bob's own words,** quoted exactly and dated ("Bob, 3 August 2026"), where a rule is his statement.
- **Give each source's standing:** in force / approved, ruled, a draft awaiting Bob's review, designed and not built, superseded. The source's own "Status" paragraph says which.
- **Do not invent.** If the canon is silent, say so. Do not fill gaps with what seems sensible. Do not design.
- **Plain language.** Short sentences. Define each term once, in "Terms". Use tables where items are parallel. No process jargon from the old repository (tranches, lanes, job ids, session names, build status).
- **Pronouns:** the canon calls a member "she". Write "they" for a member, except inside direct quotations.
- **Words fixed by Bob on 17 December 2026:** "dimension" for a body of knowledge an investigation traverses (time, money, organisations, ties, laws, standards, policies, judgments); "norm" for anything conduct is measured against (a law, a standard, a policy or a judgment); "construct" only for the canon's seventeen major parts; "narrative" (never "stories") for what someone recalls, believes or wishes to convey that the evidence does not itself establish. The assistant "looks and proposes"; a member "concludes"; nobody, member or machine, sets a grade: grades and strength are computed. *(Note, 17 December 2026: this last clause is the harvest map's proposal (§2, line 419), not Bob's wording; Bob's words are §6 items 20, 32 and 36. Specs that cited it as his were corrected.)*
- **"In the new architecture"** uses the harvest map's packages, tiers, waves and the five storage scopes (head, corpus, meaning, project, published). Say only what the map supports; if the map does not place something, say so.
- **"In the old code"** is short: which old modules carry this construct (from `build/modules.json` and the harvest map's section 4), and what the canon itself says is built, designed only, or absent. Do not read module source code; say that you did not.
- **Length:** as long as the rules need. The pilots are about 200 lines; a large construct may need 300 to 450.

## Conflicts

If your sources contradict each other, or contradict Bob's decisions of 16–17 December 2026 in the harvest map or PRINCIPLES.md, do not resolve it yourself. State both sides under "Settled and open" in the spec, and list it in your report.

## Your final report (under 450 words)

1. The file(s) you wrote.
2. Each source: read whole, or exactly which parts were not read.
3. Contradictions found: inside the canon, and between the canon and the 16–17 December decisions.
4. Questions only Bob can answer that the spec needs.
5. Anything in `PRODUCT-BRIEF.md` or `PRINCIPLES.md` that your sources show to be wrong or incomplete (quote the source).
