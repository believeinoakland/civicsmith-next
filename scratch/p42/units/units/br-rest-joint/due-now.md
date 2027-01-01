no package: docs/engineering/slices/contracts/RULES.md docs/engineering/slices/port/OWED.md docs/engineering/slices/port/owed/br-rest-joint.md docs/engineering/slices/port/ui-drawings.md pnpm-lock.yaml
packages/app/plane | OWN 2 src 0 test | BENEATH packages/fleet/pdf-worker/contract.ts; packages/kernel/members/contract.ts; packages/kernel/credentials/contract.ts | DECLARED packages/fleet/pdf-worker/contract.ts packages/found/formats-pdf/contract.ts packages/found/reading/contract.ts packages/intake/text/contract.ts packages/kernel/credentials/contract.ts packages/kernel/members/contract.ts
packages/dist/installer | DECLARED packages/ui/assets/src/files/screens.css
packages/edge/words | OWN 11 src 1 test | BENEATH packages/fleet/pdf-worker/contract.ts; packages/kernel/members/contract.ts; packages/kernel/credentials/contract.ts | DECLARED packages/fleet/pdf-worker/contract.ts packages/found/formats-pdf/contract.ts packages/found/reading/contract.ts packages/intake/text/contract.ts packages/kernel/credentials/contract.ts packages/kernel/members/contract.ts
packages/fleet/pdf-worker | OWN 5 src 2 test | BENEATH packages/found/formats-pdf/contract.ts
packages/found/formats-pdf | OWN 7 src 2 test
packages/found/jurisdictions | OWN 1 src 1 test
packages/found/readers-civic | DECLARED packages/found/jurisdictions/src/languages/en-phrases.ts
packages/found/reading | OWN 8 src 2 test | BENEATH packages/found/formats-pdf/contract.ts
packages/found/recognisers | DECLARED packages/found/jurisdictions/src/languages/en-phrases.ts
packages/found/redaction | OWN 3 src 2 test
packages/found/register-files | DECLARED packages/found/jurisdictions/src/languages/en-phrases.ts
packages/found/rule-questions | DECLARED packages/found/jurisdictions/src/languages/en-phrases.ts
packages/intake/acquisition | OWN 2 src 1 test | BENEATH packages/fleet/pdf-worker/contract.ts; packages/found/reading/contract.ts; packages/found/formats-pdf/contract.ts
packages/intake/fetch | BENEATH packages/kernel/credentials/contract.ts
packages/intake/interpretation | OWN 1 src 0 test | BENEATH packages/found/reading/contract.ts; packages/found/formats-pdf/contract.ts
packages/intake/text | OWN 9 src 2 test | BENEATH packages/found/reading/contract.ts; packages/found/formats-pdf/contract.ts
packages/kernel/credentials | OWN 6 src 3 test
packages/kernel/members | OWN 2 src 2 test
packages/slice/ai-accounts | BENEATH packages/kernel/credentials/contract.ts
packages/slice/ai-catalog | BENEATH packages/kernel/credentials/contract.ts
packages/slice/ai-use | BENEATH packages/kernel/credentials/contract.ts
packages/slice/case-judging | DECLARED packages/found/jurisdictions/src/languages/en-phrases.ts
packages/slice/content | OWN 1 src 4 test
packages/slice/determinations | OWN 3 src 2 test
packages/slice/restore | BENEATH packages/kernel/credentials/contract.ts
packages/tool/case-checker | DECLARED packages/ui/entry/package.json packages/ui/find/package.json packages/found/jurisdictions/src/languages/en-phrases.ts
packages/ui/assets | OWN 1 src 0 test
packages/ui/case | BENEATH packages/kernel/credentials/contract.ts
packages/ui/document | OWN 11 src 2 test | BENEATH packages/fleet/pdf-worker/contract.ts; packages/kernel/members/contract.ts
packages/ui/entry | OWN 10 src 2 test | BENEATH packages/kernel/members/contract.ts; packages/kernel/credentials/contract.ts
packages/ui/find | OWN 6 src 2 test | BENEATH packages/substrate/obligations/contract.ts; packages/found/civil-time/contract.ts; packages/substrate/calendar/contract.ts; packages/substrate/contracts/contract.ts; packages/substrate/norm-binding/contract.ts; packages/substrate/obligation-forms/contract.ts
packages/ui/home | OWN 3 src 1 test | BENEATH packages/kernel/members/contract.ts; packages/kernel/credentials/contract.ts
packages/ui/intake | OWN 3 src 1 test
packages/ui/interface | DECLARED packages/ui/document/src/contradiction.ts packages/ui/document/src/document.ts packages/ui/document/src/figures.ts packages/ui/document/src/lines.ts packages/ui/document/src/naming.ts packages/ui/document/src/ops.ts packages/ui/document/src/parts.ts packages/ui/document/src/picking.ts packages/ui/document/src/reading.ts packages/ui/document/src/seen.ts packages/ui/document/src/tied.ts packages/ui/entry/src/doorbell.ts packages/ui/entry/src/join.ts packages/ui/entry/src/languages.ts packages/ui/entry/src/offices.ts packages/ui/entry/src/ops.ts packages/ui/entry/src/parts.ts packages/ui/entry/src/setup.ts packages/ui/entry/src/sign-in.ts packages/ui/find/src/explore-seen.ts packages/ui/find/src/find.ts packages/ui/find/src/ops.ts packages/ui/find/src/parts.ts packages/ui/home/src/home-areas.ts packages/ui/home/src/item.ts packages/ui/home/src/queue-quiet.ts packages/ui/intake/src/ops.ts packages/ui/intake/src/standing-act.ts packages/ui/intake/src/watched.ts packages/ui/matter/src/answer-shown.ts packages/ui/matter/src/dates.ts packages/ui/matter/src/figures.ts packages/ui/matter/src/harm.ts packages/ui/matter/src/matter.ts packages/ui/matter/src/parts.ts packages/ui/matter/src/plan-about.ts packages/ui/matter/src/plan-going.ts packages/ui/matter/src/plan-seen.ts packages/ui/matter/src/plan.ts packages/ui/matter/src/question.ts packages/ui/matter/src/rule.ts packages/ui/projects/src/dashboard-steps.ts packages/ui/projects/src/objective-aims.ts packages/ui/projects/src/objective-measure.ts packages/ui/projects/src/objective-seen.ts packages/ui/projects/src/objective.ts packages/ui/projects/src/ops.ts packages/ui/projects/src/parts.ts packages/ui/projects/src/project-accounts.ts packages/ui/projects/src/project-cases.ts packages/ui/projects/src/project-dates.ts packages/ui/projects/src/project-ground.ts packages/ui/projects/src/project-questions.ts packages/ui/projects/src/project-seen.ts packages/ui/projects/src/project-ties.ts packages/ui/projects/src/project-work.ts packages/ui/projects/src/project.ts packages/ui/projects/src/themes.ts packages/ui/settings/src/account.ts packages/ui/settings/src/becoming.ts packages/ui/settings/src/bias-policy.ts packages/ui/settings/src/bias-seen.ts packages/ui/settings/src/bias-sets.ts packages/ui/settings/src/bias-writing.ts packages/ui/settings/src/bias.ts packages/ui/settings/src/identity.ts packages/ui/settings/src/languages.ts packages/ui/settings/src/members.ts packages/ui/settings/src/offices.ts packages/ui/settings/src/one-member.ts packages/ui/settings/src/ops.ts packages/ui/settings/src/recovery.ts packages/ui/settings/src/security.ts packages/ui/settings/src/team.ts packages/ui/settings/src/ties.ts packages/ui/settings/src/tools.ts
packages/ui/matter | OWN 12 src 3 test
packages/ui/projects | OWN 17 src 3 test | BENEATH packages/kernel/members/contract.ts
packages/ui/settings | OWN 18 src 2 test | BENEATH packages/kernel/members/contract.ts; packages/kernel/credentials/contract.ts
packages/ui/shell | BENEATH packages/kernel/credentials/contract.ts
tools/checks | DECLARED packages/kernel/credentials/contract.ts packages/kernel/members/contract.ts
