# Bob's two private pages: how each is updated next time
Both are private to Bob, on the account that Port #30 runs under. Keep them so. No spending figure goes here, or anywhere in the repository.

## Port state
- Slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`, https://claude.ai/artifact/E3YnMWAPhMUqm1SyNLGpq9. ARCH-HANDOFF.md names `66f82dc2-...`, the page of the earlier account: to be changed there.
- Counted 29 December 2026, 02:39 to 02:43 UTC, at ecc5588c. Next time: docs/harvest/port-state-notes.md; read the live page, change it, publish index.html (`publish_files`) with the version just read.
- Counts then: 197 folders, 194 with code, 3 without (`slice/plans`, `slice/plan-replies`, `dist/installer`); 200 to be; 73 of 88 screens; 45 flaws (8 of them on `slice/plans`); 1,019 other notices; 0 open pull requests; 1 open question.
- port-state-notes.md is out of date in one point: `docket-inbox`, `slice/filings` and the assistant have their code now.

## Civicsmith AI model map
- Slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`, https://claude.ai/artifact/XDwzotPETp1nsg12fpCjP6. Made from the artifact type "Data" (`7dfcf06e-b15d-4b48-aeaf-1d6edfc6d7a0`). The README on `claude/ai-first-tests` names the earlier account's slug, `a6fc602c-...`; that branch is another session's.
- The page is the database document `files/index.html`, field `text`, equal to tools/ai-first-tests/map/index.html on `claude/ai-first-tests`. Six data sets, `datasets/jobs`, `forms`, `models`, `judged`, `steps`, `money`, each a .csv uploaded as an asset.
- To update: take the changed .csv from that branch, `upload_asset`, then `db_write` `update` on `datasets/<name>` with the new `source.url` and `updated.at` (when the data changed) and `ifVersion`. Leave the old asset. Text in index.html goes the same way.
- One row of `steps.csv` differs from the branch: tables going to the AIs (`qxf1any7b`) reads "decided", since Bob answered it on 28 December at 22:08 UTC (item 1122); the branch still says that it waits for him. Make the same change, unless the branch has it.
- `money.csv` stands on the page alone: read it from the page (`datasets/money`, `read_asset`), change it there, and never save it under a folder that is pushed.
- To look at it: the emulator takes no .csv uploads; it shows the page with `--db` and the same rows as .json.
