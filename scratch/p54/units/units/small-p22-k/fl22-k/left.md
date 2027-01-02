fl22-k, landing: claude/sm-22-k holds origin/main 400f99df0, merged clean, and is pushed. No pull request, by the coordinator's word: claude/sm-22-m lands with this branch in it. pr.md beside this file is this unit's part of its description. A trial merge with claude/sm-22-j at 6e2a7ee8e has no conflict.

LEFT, for whoever lands claude/sm-22-m:
- Fold ja743p (words in pr.md and on the unit's page, "For the canon"). It needs the architecture role and a §6 number, so it was not done here. The code departs from the canon until then.
- app/plane: both sides changed it (887 brought slice/projects). It type-checks after the merge; its tests were not run again. sm-22-m changes compose.ts anyway: run them once there, or leave them to ci.
- compose.ts already registers norms', judgments' and contracts' consumers. A second registration under the same name stops the program from starting, so add only entities', people's and money's (nskt0cra0).
- Pull request 888 (claude/sm-22-s) changes substrate/norms and app/plane: it holds sm-22-m back while it is open. 883 and 893 touch none of this unit's packages.
- claude/sm-22-h (874) is on main and merged in here. claude/sm-22-b has NormChanged (nhekq2s1j).
- Close at the merge: nk29qkpb8, n6x6sw42v, nmk948zbq, ng4zddcz1.
- `canon notices --below` also names, on this unit's packages and not met: nqfe2g4ne (kernel/record focusOf), n1jefq0qm, n3qty8m6p, nv4a1nm3n, nyy9xds6b (norms, item 882), nskt0cra0 (app/plane). On packages beneath or used: nnkv475yw, np0cg8nfd (entities); nr991nqsq, n9451g4j7, n6zrg9fhd, ndxj3sn5p (organisations); nm0cjpkhb (norm-binding); ny5j1sk55 (money); n21zcw8gs (determinations); n0yvv2abf, n9kde17j9 (analysis); n3j4w5ps3, neh36vsrc (datasets); npgyc4c6c (obligations); n5bvm445r (case-facts); n8k331wqm (case-document); n4v1a2xx0 (register-files); n6h98r47s, n1psj4xka (case-preparation). The last run reached these through app/plane; this worker read those on the seven packages alone.
