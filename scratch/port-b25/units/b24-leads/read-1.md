# The built part of unit 3 (47f0054ba1), read against claude/br-undo. Nothing was run.
**Sound. No mend, so no commit of mine.**

1. `claim_identity` in `ELSEWHERE` (ui/home src/acts.ts:373). The item's door names no thing (`on: null`, substrate/people src/items.ts:62), so `actsOf` takes the item's subject, the first of the two records (:56), and the link goes to `/app/person/<that>`. That page has the act (`claimIdentity`, ui/subjects src/ops.ts:274). An item is raised only where its reader sees both records, so the page isn't refused them. Right.
2. Cells of a CSV file, in four packages: the same test of `sheet` and the same words as ui/find (parts.ts:258-264) and ui/document (:287-290). A page counts from zero in all, a whole document is told first, and a place with no `sheet` is told as before. ui/matter's second copy in plan-dates.ts is gone, and its callers give the place itself. The new cases hold a range, a cell and a workbook's sheet; walked by hand, each gives the keys it names.
   Not changed, and it doesn't weigh: where a long row is read in parts, `ref` says which and "Cells A5:D5" doesn't; ui/find and ui/document do the same.
3. **The copies: agreed.** The identical function stands in ui/find, ui/question, ui/projects, ui/matter and ui/action, with a wider one in ui/document and another form in ui/subjects. It holds no state and no rule that could drift unseen but the one word "csv". ui/shell is over its limit (101,144 bytes). edge/words could hold it, as it holds `actWords`; but that changes the contract beneath every package for some ten lines. Should the name of that one table ever change in `found/formats`, the seven are found by searching for `"csv"`.
   pr.md gave ui/shell as the one shared place, which isn't so; its tradeoff is mended.
4. ui/case and ui/published still say "csv": raised by the drawer as nx139b0s0, in Port's packages.
5. pr.md's two rulings are what the code does.
