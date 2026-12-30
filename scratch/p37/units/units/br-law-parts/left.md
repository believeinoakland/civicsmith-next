# br-law-parts: what is left

Branch claude/br-law-parts, on the LOCAL claude/br-chapter as of cb9909f649 (its worktree is here; origin's copy was older). **No test has run.**

## Read by nobody but the writer
Every commit of the branch after claude/br-chapter's. Look first at `packages/substrate/norm-binding` (`src/facts.ts` adoptionJudged, `src/adoption-ends.ts` actSaid, `src/reads.ts`, 3 places in `contract.ts`), then `packages/ui/subjects/src/standard-parts.ts` (doneBy, doneTo, provisionNamed), `related` in `standard-forms.ts`, `standard-provisions.ts`.

## Runs, lowest first (once, together with br-chapter's and br-ends')
New files first by `pnpm -w once` in the package's folder; then the one `pnpm check` of each.

| Package | New or changed file first | Then |
|---|---|---|
| substrate/norm-binding | test/sections.test.ts | check |
| edge/words | (30-odd new words, no code) | check |
| ui/subjects | test/provisions.test.ts, test/taken-in.test.ts, test/moved.test.ts, test/subjects.test.ts | check |

All others rest on norm-binding's contract, which br-chapter changed already, and are left to `ci`. No app/plane list names the two ops newly pressed (hold_norm_portion, record_policy_override).

## Doubtful, unproved while nothing ran
1. sections.cases, first case: two adoptions stand there, one naming no section and one naming 5. After 5(a) is repealed I expect "adoption_undetermined", since the one is gone and the other open.
2. provisions.test, "looked for in the rule's own text": it compares the ask as JSON, in the order the code writes its keys.

## Known and left
- **A doubt about claude/br-ends, for its reader:** where no section is named, `provisionsOf` (`src/provisions.ts`) takes the innermost of those whose passage covers the one cited, though 5 and 5(a) were entered with the same page. A repeal of 5(a) then ends an adoption or an imposition for certain, though 5 may be what says it. ends.cases.ts holds that as meant ("the item cited", nested). From the pages it now comes only where a member says that no listed provision fits, or can't tell. A safe mend is to drop one for a narrower only where the narrower one's passage doesn't cover its own. Not touched here.
- No act withdraws a provision, and `requires` is taken only as it is entered.
- A link by an unnamed part can't be held (`path: null` means the whole). A field for it in `Relation` would belong in `substrate/norms`, whose contract stands at its bound (99,979 bytes).
- Taking up a proposal offers no provision (the owed page).
- When it lands, `n2455b02g` closes.

## Drawn
draw.ts, shots/ (wide 1100 and phone 390): entering, whom it binds, a law's link, a standard, a policy with its override. Plain fields stand for the shell's. Mended after looking: the help on a new place apart from its question, one passage not named twice, the way to the rule's page where it lists no provision.
