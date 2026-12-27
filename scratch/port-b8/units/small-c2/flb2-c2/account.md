flb2-c2: item 882 built on claude/sm-b2-c2, commit c3f7e9bb0, not pushed. `pnpm check` of the five packages passed (191 tasks, 0 failed), root `tsc -b` and biome are clean.

BEFORE LANDING: `ci` will fail on one test of a package I was told not to change, slice/content.
packages/slice/content/test/workers/passages.cases.ts, "a passage longer than is kept is read on ...", replaces a paywalled standard with a free one at the same place and doesn't say it is a correction: now `correction_refused`. I left it alone and did not run it; I read it. The mend, in the test only: `standard()` takes `corrects: boolean | null = null` and gives it beside `supersedes`; `declared()` passes it on; the last call becomes `declared("free", wrong.id, true)`. It needs the coordinator's word, or an owner of that package. It stands under "Must act".

ONE DEPARTURE FROM THE PAGE, to read before the merge.
The page frees a passage wherever the last norm holding it isn't kept. Built instead: only a norm that says `corrects: true` opens it. So a later edition (`false`), or an old row (null), that names the same place as free opens nothing.
Why: `aj7pvs`, 882 (5) and the form's own words ("The earlier text stays with your members") say so, and the task puts first that nothing opens which no member called a mistake. It closes more than the page, never more open.
To go back to the page's rule: `isOpened` in src/kept.ts, two rows of the test, and the contract's comment.

What was done
- substrate/norms: `corrects` in declareNorm, Norm, norm.json and the norm table (step 4, nullable). `correction_refused`, judged after `supersession_refused`, so an unseen norm is answered as one not held. `keptTexts` by the table in design.md.
- substrate/norm-binding: acceptNormsProposal passes `corrects` on from the member's declaration.
- ui/subjects: the menu "What is this entry?", nothing chosen, named by the entry replaced, so another entry begins it blank; sending without an answer says one is needed. The relations read Corrects / Follows / Replaces, and Corrected by / Followed by / Replaced by.
- ui/find sends null. edge/words has the words.
- slice/export and slice/restore name no columns of the table, so nothing is to be done. This was read, not tried.
- The page 882-correction-or-edition.md says at its head that it is built; docs/engineering/slices/port/owed/flb2-c2.md is the unit's page.

Tests: one case walks the table, old rows in the old table's shape included (sight.cases.ts); one has the refusal's rows (declare.cases.ts); the menu is in the case of ui/subjects that enters a rule. Not tested, since no other test was asked for: the pass-through in norm-binding, the menu when a proposal is taken up (the same code as entering), and the relations' new words.

Contract changes, with users (97,979 bytes)
- declareNorm, new CorrectionRefused -> slice/content, its test, as above. No other user's code must act.
- DeclarationGiven, Norm, takeUpInNorms, keptTexts -> none. norm-binding acceptNormsProposal: one refusal more -> none.
`canon merged --dry-run` would raise that one notice. It also lists items of intake/text, slice/content and slice/find: those come with 888.

Notices taken (882's folds), to be closed by whoever lands it: n1jefq0qm, n3qty8m6p, nv4a1nm3n, nyy9xds6b (norms); n631n4n6g, nrah7pgd8 (norm-binding); nh1gf1m87 (ui/subjects); nh596912c (edge/words). The other open notices on these packages aren't this unit's.

Technical decisions
- `corrects` is optional in declareNorm's type, and absent reads null. The page has it required, but some twenty packages' tests declare norms and I may not change them. Tradeoff: the compiler doesn't remind a caller; a needed answer left out is refused, so nothing opens.
- A correction whose own text was partly expunged, or whose bundle was purged, opens nothing from then on. Tradeoff: what it had opened closes again.
- A correction that is itself superseded keeps what it opened open, unless a later norm keeps the place (the page's rule). A correction of a later edition opens nothing of the edition before it.
- The screen tells a kept text by the standard's access (reading room, paywalled), since the contract has no item for it. Tradeoff: if standards came to keep another access, the menu would miss it, and the op would refuse.

Possible question for Bob, on aj7pvs (look for a newer answer first)
Context: a later edition can name the same place of the same document as the earlier paid entry, and say that it is now free to read. Nobody said that the earlier entry was a mistake.
Options: (a) the place stays closed to the assistant. Cost: it can't read a text a member calls free, and this can't be undone afterward, since the question is asked only over an entry whose own text is kept. (b) It opens, as the page had it. Cost: a "later edition" then opens the earlier text, against the words on the form.
Chosen and recommended: (a). Members read the text either way. Do you agree, Bob?
