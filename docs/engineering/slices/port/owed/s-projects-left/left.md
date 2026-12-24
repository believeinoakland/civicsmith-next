# What is left of `slice/projects`

Written by one worker whose context was compacted, and stopped by Port #8 on 24 December 2026 at about 01:58 UTC, as it waited for `slice/understanding` (and what else it rests on) to merge. Bob's ruling: harvest map §6 item 472, "Keep, check in halves".

- **Code:** written, bound to its contract and committed. Its tests that need the unbuilt slices were never run, nor was `pnpm check` on the whole package.
- **Blind check:** made in two halves. The findings are `projects-1.json` and `projects-2.json` here, each with its place, evidence and the promise it breaks. None is mended yet, and none was reproduced by running code.
- **To do:** merge `main` once `slice/understanding` is in; mend the findings, each half by a fresh worker, one after the other on this branch; run what was never run; then land. Check each finding against its source first, and reject one that is wrong with a reason.
- The other files here are the writer's own scripts for wiring the package into `app/plane` and its test world. They may help or not. `projects-understood.patch` is an edit of its that casts the types away so that tests run without `slice/understanding`: it must never be committed as code.
- Take this folder out before the branch lands.
