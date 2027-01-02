# Left by builder A
- **To run** (by the last reader, once, with piece 2 and builder B in): the suites of `slice/assistant` and `ui/ai`. In `slice/assistant`, `exchange.cases.ts` and `second-look.cases.ts` were brought up to date and not run; `parts-told` was green before piece 2's `exchange.ts` was merged in, and not run since (read through against the merged code: its values are the same).
- **Merged:** claude/sm-b36-flow up to d0562326a1 (types green), with `resultOf` and `exchange.cases.ts` put together by hand. A later commit of piece 2 to ui/ai wants another merge.
- **Builder B:** names.md. `asRead` maps every list by place since piece 2's ceb718447c, which is merged in.
- Nothing else is open.
