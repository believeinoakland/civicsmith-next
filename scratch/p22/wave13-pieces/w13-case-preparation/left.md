# w13-case-preparation: written and checked; only the landing is left
Branch claude/w13-case-preparation, pushed at 9fab843de, with what the blind check found mended. account.md beside this says what is in it.
1. Once claude/w13-case-checks is on main (or its check changed more): merge that in, run `pnpm check` of the packages it touched among slice/case-preparation, app/plane, edge/words, slice/network.
2. claude/sm-22-c also changes slice/network's contract.ts and gather.ts: expect a conflict with whichever lands second.
3. Notices: the lists in the unit's page (Met) and in the account; each is judged met.
4. claude/six-success-records fills registerDeterminations of slice/case-checks: until it is in, the program prepares no case.
