const ann=await who("ann"); await ann.go(SEND); await ann.page.locator("main").getByRole("button",{name:/^Change the letter/}).waitFor({timeout:40000}); await btn(ann,"Change the letter"); await slow(ann,1500); await ann.page.getByLabel(/^The words of the letter/).first().fill(`To the Selectboard

Our complaint is about 14 Capstan Street 555 0142.

Corin Vale of Saltworks wrote: “The Harbour Master broke the law, and Tobias Fenn lied to the Selectboard.”

The Harbour Master signed behind the Selectboard's back.

The contract was for £90,000.

The contract is for £72,000.

The Supplier is a private company.

The rule was not followed.

Civicsmith found that the rule was not followed.

Please put the contract to a vote at a public sitting.`); await fields(ann,"The words of the letter",900); await vis(ann,/^(Keep|Save|Make)/); await slow(ann,6000); await yes(ann); await grep(ann,/These do: \| [^|]*/g,120,70,8); await ann.page.getByText("APPROVE IT").first().waitFor({timeout:50000}).catch(()=>0); await cut(ann,"Approve it","TEMPLATES",1800); await cut(ann,"APPROVE IT","TEMPLATES",1800);
