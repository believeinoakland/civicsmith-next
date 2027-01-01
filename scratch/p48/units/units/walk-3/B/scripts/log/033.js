const ann=await who("ann"); await btn(ann,"Change the letter"); await slow(ann,1000); await ann.page.getByLabel(/^The words of the letter/).first().fill(`To the Selectboard

Our complaint is about 14 Capstan Street 555 0142.

Corin Vale of Saltworks wrote: “The Harbour Master broke the law, and Tobias Fenn lied to the Selectboard.”

The Harbour Master signed behind the Selectboard's back.

The contract was for £50,000.

The contract is for £72,000.

The pier was shut for 23 days in September 2026.

The record shows no emergency order.

Nobody asked the Selectboard to approve it.

Please put the contract to a vote at a public sitting.`); await vis(ann,/^Keep this as the next version/); await slow(ann,3000); await sents(ann); await slow(ann,4000);
const D=/^A determination/, F=/^A finding of/, R=/Received/; await cite(ann,1,[R]); await cite(ann,3,[],"Opinion"); await cite(ann,4,[D]); await cite(ann,5,[D]); await cite(ann,6,[R]); await cite(ann,7,[D]); await cite(ann,8,[D,F]); await vis(ann,/^Keep this as the next version/); await slow(ann,3000); await sents(ann); await slow(ann,3000); await sentlist(ann); 
