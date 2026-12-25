Findings (written before the builder's account was read)

1. MEDIUM. drawsHeld (datasets/src/sets.ts) asks drawRow for each draw, which judges the whole frame anew: every id of a set
   (up to 100,000) once per draw. drawsFrom judges the frame once. Calculation's first page now reads this always, so several
   samples of one large set make an everyday read slow or fail (rw0sg1). Mend: each frame judged once in a call; draws not re-read.
2. LOW. givenByTypes (datasets/src/datasets.ts) still takes the row's stand-in capture (the table's own key) for a frozen table
   of uses, though Table now says it has none; contract of TableTaking says "from its capture and extent". Refused today only
   because no capture has that digest. Mend: refuse capture_unknown by itself, and say so in the contract.
3. LOW. subjects.test.ts comment "No list has a sample of such a set" is untrue now. Comments broken or over width in
   workbooks.ts, sets.ts, calculation-draw.ts.
Sight: drawsHeld lists, positions and `next` pass drawSeen + frameSeen; project named by focusSeen; no leak, nothing visible left
out. atAcceptance is the row's own number, dense from 0, and hides nothing new. Table null by document===null: right for all reads.
Checked clean: not_computed typing and words; Workbook/Recompute/Table users; resting; model uses; UI wording and paging.
