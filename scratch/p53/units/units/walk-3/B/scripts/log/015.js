const ann=await who("ann"); await ann.go(CORIN); await main(ann,"",1500); await mark(ann,"The Harbour Master broke the law, and Tobias Fenn lied to the Selectboard."); await btn(ann,"Mark to cite"); await mark(ann,"The pier was shut for 23 days in September 2026."); await btn(ann,"Mark to cite"); await grep(ann,/Passages marked/g,0,300,1);
await ann.go(SEND); await pick(ann,/^What this action sends/); await slow(ann,800); await pick(ann,/^Your own words/); await slow(ann,800);
await ann.page.getByLabel(/^The words of the letter/).first().fill(`To the Selectboard

The contract names Dray and Sons as a private company.

The Harbour Master broke P.E.B.L. § 21 on 1 September 2026.

Tobias Fenn is a liar.

Did the Harbour Master violate the bylaw?

Corin Vale of Saltworks wrote: “The Harbour Master broke the law, and Tobias Fenn lied to the Selectboard.”

The Harbour Master signed behind the Selectboard's back.

The contract was for £90,000.

The contract is for £72,000.

Resolution 14 of December 2026 doesn't approve it.

Please put the contract to a vote at a public sitting.`); await btn(ann,"Keep these words"); await slow(ann,1000); await vis(ann,/^Begin this letter/); await slow(ann,3000); await cut(ann,"The words of the letter",null,6500);
