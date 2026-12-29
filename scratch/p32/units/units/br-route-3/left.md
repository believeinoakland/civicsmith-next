# br-route-3: what is left
Built and pushed (claude/br-route-3, e10dc74c2). No pull request. body.md is ready for it; it is stacked on 1239, whose f0dfe792e it holds, and holds origin/main b656b4096.

Next step, in this order:
1. `pnpm check packages/ui/shell packages/ui/feed packages/ui/question packages/ui/matter packages/ui/settings packages/ui/subjects packages/ui/home packages/edge/words packages/app/plane`: it was cut off by time (account.md says what passed; that is in the record and isn't run again). Give it no time limit under half an hour. Mend what it finds.
2. A blind reader; then the pull request, once 1239 is in.
3. On merging: close n2rth6sey; n49jxrq54 was not found open anywhere (ids.txt).

What the two screens left out need:
- ui/document: `askedWork: AskedMemory` (NOTHING_ASKED) in the memory, `askedWork: askAsked({ kind: "document" or "contradiction", id }, memory.askedWork)` in asks, `askedHere(view, ["respects"])` beside the button of ask_for_respects, and `askedHere(view, { but: [...] })` under the heading "screen.shell.asked-besides".
- ui/case: the same with { kind: "case_draft", id: draft } and ["drafting"] beside ask_for_drafting; and { kind: "case", id } and ["responses"] on the docket.
Others: see docs/engineering/slices/port/owed/br-route.md.

Known and told in body.md: "Open the assistant" on a run over a question kept to several projects leads to the question; the panel of another device may not list the run there.
Not done: a line for `askedHere` and `openAssistant` in packages/ui/shell/CLAUDE.md's table.
