The page Standard lets a member set aside what is proposed of a rule, by an act whose words say "It can still be taken up later." (`set_aside_norms_proposal` in packages/edge/words/src/words/acts.ts, drawn in packages/ui/subjects/src/standard.ts), and no page takes one up. The page asks for proposals with state "open" alone, and the kind "rules" in the project's list gives no address, so the list itself says that these can't be taken up on any page yet.

So the page promises what no page lets a member do (canon b386fv: "A member may still take it up later, like any other"). Found by reading the code on claude/sm-b18-aside, not by a run.

To mend: as the page Calculation does it (asideHere in packages/ui/subjects/src/calculation-proposed.ts): ask for those set aside, show them with setAside of ui/shell and the act that takes up an open one; and have the row of the kind in packages/ui/projects/src/aside-kinds.ts lead there (its `to`).
