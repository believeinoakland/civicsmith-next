# Left on claude/br-public (29 December, after the blind reading)
All is mended, written and pushed; every changed package typechecks. **No suite has run since the mends** (the coordinator: no `pnpm check` until origin/main holds 1253).
1. Merge origin/main once 1253 is on it. Then `pnpm check` for each folder of `git diff --name-only origin/main` under packages/, in the background, half an hour or more each, the case's one at a time. Smallest and lowest first: intake/capture, slice/renditions, slice/case-judging, slice/case-check-forms, slice/case-document, slice/case-facts, slice/case-evidence, slice/case-checks, slice/case-preparation, slice/case-signing, slice/success-records, slice/docket, slice/docket-inbox, slice/docket-signing, slice/publication, tool/case-checker, edge/words, ui/case. A failure: read first, then `pnpm -w once <file>` in the package.
   Likeliest to fail, never run: slice/case-checks after.cases (the list told whole; `mayShow` of a document that was given and not fetched), settled.cases (minutes that were given), cut-rules.test (evidence made without `timeline`); slice/case-judging covered.test (the calculation's input that names the list); slice/docket reading.cases (`w.read` may bring `source_protected`); slice/success-records whole.cases.
2. Then biome, `canon package-keys --check --since origin/main`, body.md, and the pull request (ready, no auto-merge, unsubscribe).
3. Notices that stay open:
   - k8jkfx in every package (ntq0m192d ndx98h34c nb1qk9b4x nhb66veet najfjrp1d njxf42cbs): "a photo that was public is shown as it is" is item 1217.
   - nffryxbbd (6mfsp9): a photo or a scan of such a list goes by the Photos step, which doesn't ask about lists. With item 1217 (material-trait.md says so).
   None of the 14 carries item 1180's text in its wording as it stands now.
4. The canon entries 6mfsp9, vdyj3p, vkn739, rjqgja still say "not built": to be folded after the merge (body.md).
