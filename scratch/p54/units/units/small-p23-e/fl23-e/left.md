fl23-e, the lander's account. Branch claude/sm-23-e, pushed at 5043789d3. No pull request: a known fault is open. claude/sm-23-a and 912 are on main.

DONE
- origin/main merged in at 2cb8f785e, with four conflicts. Main has moved since; merge-tree then found no conflict with it.
- substrate/norms: main's item 882 (`corrects`) came in. `normsByDocument` follows it now: of a kept text the correction alone is told, in place of the older; a later edition or copy is told beside it. Of a text not known to be kept the last norm on the passage is told, as before. Its test, and the one correction in case-checks' documents.cases.ts, say `corrects`. Contract 99.3 KB.
- slice/case-judging: n43xr942b (V1) is mended here, by step a of the lander's task, though the builder's account had left that package to the coordinator. No running unit's worktree changed it when looked. One line of a test was turned round on purpose: a free standard's document that travels passages_only is no fault now.
- After the merge: `pnpm check` of substrate/norms, slice/case-judging, slice/case-checks, edge/words passed; `pnpm typecheck` passed; biome clean; package-keys --check passed; `merged --dry-run` raises no notice.

NOT READ BY A BLIND CHECKER: 1a26bd789 and 5043789d3 (the merge has code of its own: src/kept.ts, disagrees in case-judging/src/checks.ts).

THE FAULT (the "limit of V2"), judged a fault by z2ae71; read in the code, not run
Once the document a sold standard was declared from is expunged, src/unfree.ts `sourceOf` learns its capture only from looks under kind "capture". Else `came` is null, and `standsTo` ties a case's document by provenance receipts (gone with the document) and by removedElsewhere (only homes of the same bytes at the time). So these go along whole:
 1. another capture of an address that a request or a sweep had captured;
 2. another redacted copy of the original it was a copy of;
 3. the same bytes given again after the expunging.
A way to mend, not tried:
 - for 3: looks under { kind: "extraction", document } should name the capture that was read (intake/acquisition src/log.ts:88; check that they stay readable once the document is gone);
 - for 1: slice/looks has no read of every capture found at an address (`subjectsLooked` gives the latest only). It needs one, or substrate/norms keeps the captures and addresses when a norm's document is expunged; check the second against d5kpaf;
 - for 2: nothing found that keeps the original's digest.
 - when `came` stops being null, `isWithin` no longer holds every archive back: keep that where the ties aren't all known.

NOTICES: nnp66pceb second part met, stays open for its first. n43xr942b met, to be closed by the pull request. nxh1d8dm8 (normsChangedAfter, substrate/norms): not touched, taken by Port B #2's second unit of nn1h913mj; the description names it. Also on changed packages, requirements not touched: njtd3tgv7, n3fd68j9k (nh6ewp, item 904), ny0rka9bc (vkn739, item 881). Run `canon notices --below` again before landing.

HELD BACK ALSO by pull request 928 (claude/w14-action), which changes packages/edge/words/src/words/items.ts, as this branch does. 927 and 930 change none of its files.

LEFT: mend the fault; a blind check of what comes after ad05c52a4 and the merge; then the pull request with the text of the §6 item (from "Decided" on docs/engineering/slices/port/owed/fl23-e.md; take its section "Open, and in the way of landing" out once mended).
FOR BOB: nothing raised.
