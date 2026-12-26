# p16-subjects-order: account

Branch claude/p16-subjects-order, pushed with origin/main (327a0e0bb) merged in; pull request 554 is open, its description brought up to date, no auto-merge. New since the first check: commit 77d4e5f79, which mends the fault `n7em6gq3s`. What stood before is described in 554 and wasn't changed.

**Done**
- `kernel/instance`: a new look for a member's session, `responseStatuses` (`response_statuses`), lists the response statuses of the places chosen, one to a key: its words, and each law, kind of action and basis it is given with. Where the places word a key differently, it says so with what each says. No place chosen is told from places that list none.
- Proceeding, "Hold an order as an obligation": after the passage, the member may choose what the office reported, then the passage in which it says so, which is required once a status is chosen. Both go in `reported`; with none chosen, `reported` is empty. A status that the places differ on is shown and can't be chosen; one no longer listed isn't sent. The note that this can't be quoted yet is gone.
- How this date was worked out, on a duty's page: "What the office reported about it", in the places' words with the passage, never graded. Words still being read, unreadable, differed on or no longer listed are each told apart.
- New file `src/response-statuses.ts`, used by both screens; `calledApart` in `from-places.ts` now serves kinds and statuses.
- Also brought up to date: words in edge/words, ui-drawings.md, both packages' CLAUDE.md, the unit's owed page.

**Contract changes**
- `kernel/instance`: `responseStatuses`, `ResponseStatus`, `StatusGiven` added; no standing item changed. User: `ui/subjects`, in step here. "Must act": none. `canon merged --dry-run` raises no notice.

**Notices** (none closed yet: 554 isn't merged)
- To close with 554: n7yh9xhm1, n7b5g9wyp (ui/subjects), n7em6gq3s (kernel/instance).
- n5e8gs514 (kernel/instance, `j69h1r`, a source's tables in an export): looked at; it asks nothing here, since instance keeps no source's table. Close it with 554 too.
- n6g23efsd (ui/subjects, samples) stays open; it waits for substrate/analysis.

**Tests and checks**
- `pnpm check packages/kernel/instance packages/ui/subjects packages/edge/words`: 144 tasks passed. The merge of main after it touched none of the three. Biome is clean; key lists are what the canon says. I didn't look at `ci`'s result.
- Added: two tests in kernel/instance (all places as listed; two places that differ). Two tests of ui/subjects were extended: a status and its passage are sent, one differed on is not; a duty's page shows both.
- Drawn with made-up answers, not a running program: the form and a held duty's page, each at desktop and phone width, the phone ones with places that differ. The layout holds; two titles were reworded after. The drawings have no part for this.

**Technical decisions, each with its tradeoff**
- The same words under another law or kind of action are one status; only other words are a difference. Otherwise a team with two places couldn't quote "implemented" at all.
- A status the places word differently isn't offered, though `declare_obligation` would take its key: which wording was meant couldn't be told later. Such an answer can't be quoted.
- One status is asked for when a duty is held. An office that has answered twice has its other answer left out; the act itself takes several.
- Every status is offered, each with the kind of action it answers, since nothing ties a proceeding to such a kind. The list is longer.

**Known state**
- faults-now.md still has the row of n7em6gq3s as holding: the records worker marks it.

**Questions for Bob:** none new. `qf4q7t6zg` stands and is built as decided meanwhile.
