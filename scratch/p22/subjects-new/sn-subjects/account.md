# sn-subjects: account

Branch claude/sn-subjects, worktree /home/user/sn-subjects, one commit on d38af5040; not pushed, no pull request. origin/main is 17 commits further and isn't merged in. (a) to (g) are all done; nothing waits.
`pnpm check packages/ui/subjects packages/edge/words` passed; ui/subjects passed again after a last rename. biome is clean, key lists are current, no citation is stale.

**Done**
- Calculation, samples: drawn from a table's rows with nothing frozen first, on the table's page and for a calculation that counts one; of several things counted the member chooses, with nothing chosen beforehand. A sample is read back by `readDraw` (src/calculation-draw.ts): question, seed, size, who and when, each thing with its visits, 25 to a page. This holds on its own page, where one was just drawn, and on a calculation that rests on one. The visit form offers those things. `drawsFrom` is listed for a table and a set. A sample that can't be seen shows the refusal of one never made, and nothing else.
- Calculation, tables (src/calculation-tables.ts): the list on /app/calculation, and choosing one for an input cell.
- Calculation, spreadsheets (src/calculation-recompute.ts): "Work out the workbook again", each time it was worked out, and accepting it with a reason, after which the `recompute` answered is shown.
- Person: what was removed for good (src/person-removed.ts), from both reads, and which removals are told of elsewhere.
- Offices: where each came from (src/office-origins.ts) in People, on the office's page and in an organization's list, asked once for a page.
- Mended on the way: a visit seen in a month or a span was cut to a wrong day; an empty list drew a stray line; a table's unread cells broke over several lines; several inputs of one kind had no name to tell them apart.
- Words: 8 of Calculation and `removed-untold` left edge/words, and `its-document`; the new ones are `screen.calculation.*`, `screen.person.removed*` and `screen.places.office-*`.
- Drawn with the real shell over made-up answers at desktop and phone width; looked at beside the drawings of Calculation, People and Person at desktop, and of the phone pictures at a sample, a table, a spreadsheet and a person. The drawings' phone versions were not drawn. The harness is in the scratch folder's shot/ (`node shoot.ts [name]`). Accepting was not pressed through in the browser; the test covers it.
- Tests: one new for a sample from tables, two for reading a sample back, two for spreadsheets, one for removals; the case that a spreadsheet can't be accepted went.

**Contract:** the comments of `people`, `person` and `calculation` alone. The user is ui/interface; "Must act" says `none`, and `canon merged --dry-run` raises no notice.

**Notices to close by the pull request's number:** `nk0p4bban`, `nfw42yhya`, `n6g23efsd`.
**Stands, and isn't this unit's:** `n0p5n3k54` (substrate/analysis, `Workbook`): no read tells which recompute an acceptance rests on. I found the same in the contract; somebody had raised it already, so I raised none. The page doesn't guess it. `canon notices --below` lists it and others on packages beneath; whoever lands this has to judge them against item 440.

**Decided, each with its tradeoff**
1. After a spreadsheet differs, the page doesn't say "it can't be relied on", nor its one-word status, but only that something beneath it changed (`2r71bh`). A reader learns of a difference from the list of times it was worked out.
2. One not worked out here shows why and no counts, since six zeros would read as findings. The task asks for the counts of each; here they are left out.
3. A program's reasons for a cell, and five of its refusals, have words as sentences of the screen; any other code is shown as it is. A new code shows raw until it is worded.
4. A row shows its first 12 cells, and says how many columns are left out. The table's page has them all.
5. A visit can be counted for the things on the page now shown, which the form says. The member turns the page for others.
6. A sample drawn from another sample's page opens its own page, so an address never shows another's sample.
7. "No sample that you can see", and the like, stand wherever a list is empty, hidden things or not. It is less plain than "none".
8. Removals are a list under Correction, and no marker where the thing stood, since the reads don't say where that was.

**For whoever comes after:** rule 8 of ui/subjects' CLAUDE.md says `each` can't be asked inside another. In what follows an answer it can: Person did so already, and the sample of a calculation does, which worked in the browser. I left the rule's words, as the task has it.

**Questions for Bob:** none new. `qkfafhpsp` stands, and is built as item 609 (2) has it.
