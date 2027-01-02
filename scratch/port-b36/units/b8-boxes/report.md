# claude/sm-b8-boxes: report

The description (pr.md, beside this) says what was changed, measured and decided. Beside it:

- Notice nh1ktdvhv holds two flaws; both are mended. It is not closed: the coordinator closes it after the merge.
- Notice raised: n2tx4f6wq on found/images `cleanDocument` (the same looser quote rule in src/clean/html.ts leaves a meta author or a comment in the copy).
- Scripts: one.mts (a reading by kind and size), all.sh, red.mts and rn.mts (redactFile), fuzz.mts (old against new; `old/` is main before the change), im.mts (the found/images trial).
- 10,000 random files gave equal readings. Insertions over the limit are refused as before, with another `size` in the refusal: it is the count at which the walk stopped.
- Before-and-after times are of this machine, which other workers shared; the "before" ones of the table for formats were taken in one run with the "after" ones. redactFile's were taken apart.
- Still slower than in step: a Word file of 100,000 boxes in table cells takes 16 s, since it is read in several stretches with several walks each; odt with 20,000 changes open at once over 20,000 paragraphs 13 s until it is refused, for the same reason. Both answer.
- found/images and the other packages that use `openDocument` but found/reading and found/redaction were not run here; ci runs them.
