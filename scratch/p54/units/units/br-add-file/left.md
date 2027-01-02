# claude/br-add-file: left

- No test was run here; types and biome only. ui/shell's (CHECK_HOST) run in ci: steps.test.ts, and the changed shell, session, standing.
- Check line (after a second reader): `pnpm check packages/edge/words` (one word added). ui/shell is ci's. No other package's code changed.
- packages/ui/case and slice/import-arrivals: their steps (add_file, put_piece; reversible on claude/br-case too) work as they stand. Nothing is needed of claude/br-case.
- Not tested: that ui/shell's made-up weights are the ops' real ones. ui/shell doesn't depend on intake/gathering, so nothing holds them together but the reader. No check was added for it, as none was asked for.
- claim and enroll (ground who_may_act) stay allowed as steps, as before: each is the person's own account, sent with the password they have just chosen. Refusing that ground would stop claiming and joining.
- A dry run that breaks (`args` throwing in `#foresee`) still says nothing: no press is being answered there. Left.
- Notice n577nt45d is closed after the merge (ids-final.txt).
- docs/engineering/slices/port/owed/br-add-file.md: "Must act", nobody.
