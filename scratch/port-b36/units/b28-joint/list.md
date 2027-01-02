# The one list of suites for item 1395 (by Port B #28; nothing of it has run)

Before it: 1394 on main and taken in, types green over `...[origin/main]`, biome, package-keys, merged --dry-run. By `pnpm check <folders>`, from the joint's tree, where nothing is edited meanwhile. It keeps the order of the tiers, two tasks at once on the whole machine, and a file that passed by `pnpm once` on the same code doesn't run again. Start each part in the background with a log of its own and read EVERY failure of a part before anything runs again.

**Part 1 low** (15):

    pnpm check packages/substrate/analysis packages/substrate/calendar packages/substrate/dataset-forms packages/substrate/datasets packages/substrate/event-forms packages/substrate/money packages/substrate/money-sums packages/substrate/norm-binding packages/substrate/norms packages/substrate/obligation-forms packages/substrate/obligations packages/substrate/office-acts packages/substrate/organisation-forms packages/substrate/organisations packages/substrate/people packages/substrate/time

**Part 2 slice** (10):

    pnpm check packages/slice/action-dates packages/slice/aspirations packages/slice/case-signing packages/slice/contradiction-acts packages/slice/plan-replies packages/slice/plans packages/slice/project-journal packages/slice/projects packages/slice/steps packages/slice/understanding

**Part 3 top** (5):

    pnpm check packages/app/plane packages/edge/words packages/ui/document packages/ui/projects packages/ui/subjects

After taking main in, make the list anew: `git diff --name-only origin/main...HEAD -- packages | grep -v '\.md$' | cut -d/ -f1-3 | sort -u`. Never here, but in ci: the packages that worker.md names (ui/shell among them). Unchanged packages that use what changed run in ci; the units name as likeliest: substrate/patterns, slice/case-checks, slice/case-evidence, slice/question-reading, slice/determinations, slice/norm-answers, slice/success-records.

Changed and never run: substrate/money-sums authority.cases (moved), substrate/analysis fence.cases and calculations.cases, substrate/organisations expunge.cases, ui/projects projects.test.ts. What weighs in each: b28-old/low.md, slice.md, ui.md.
