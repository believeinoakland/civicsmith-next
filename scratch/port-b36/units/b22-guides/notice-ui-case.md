"Show me where" of a wizard's guide says "The button isn't on this page now" where the act stands in a form that a button opens. Weight 3, the same cause as `nbmr4bwz5`. With the branch claude/sm-b22-guides a `press` of `ui/shell` can name the acts it opens (`opens` of `PressOptions`, given only while it is closed), and the guide rings that button until the act is there. Four buttons of `ui/case` open an act that a step looks for:
- src/imported-bringing.ts, `opening` in `bringingIn`, both: OPS.openBringing ("Use another team's case", step 1).
- src/imported-findings.ts, `opening` in `acting`, "accept" alone: OPS.acceptImported (step 3).
- src/imported-docket.ts, the press "watch": OPS.watchDocket (step 4).
- src/ceremony-photos.ts, the press `open-<document>`: OPS.markPhoto ("Publication ceremony", step 5).

To do: `...(!isOpen && { opens: [OPS.…] })` at each. No word changes, and no test beyond the package's own.
