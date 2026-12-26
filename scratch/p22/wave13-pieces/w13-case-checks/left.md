# w13-case-checks: the first fixer has ended (469128f9c, pushed)
Dealt with: all of H1, and H2-1 to H2-3. H2-4, H2-9, H2-13, H2-20 and H2-A1 say the same as H1-2, H1-7, H1-4, H1-12 and H1-A4, and are met by those.
Left for the next fixer (check-H2/findings.md): H2-5 to H2-8, H2-10 to H2-12, H2-14 to H2-19, H2-A2. For H2-8, `Pins.acts` now has the acts a case states. H2-12's mend in TOLD.questions (moved.ts) serves `goneSince` too, by which a review copy stands.
t.sh <file>... runs test files one after another; `pnpm check` of the four packages takes 5 minutes, slice/case-checks' own tests 264 s of them.
