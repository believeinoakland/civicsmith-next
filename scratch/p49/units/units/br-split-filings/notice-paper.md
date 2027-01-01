On slice/case-document `CaseAct`, kind flaw. Weight 2. Found by reading, on claude/br-split-filings 8b99446693 (item 1397), 1 January 2027; not tried.

**A case gives the published numbers of an act's office, of what the act concerned and of the other parties, and says nowhere in which document each was read.** The comment of `CaseAct` said that each detail "is there only where a document that states it goes with the case". That isn't so: whoever states the act asks whether the document may go (`mayGo` of slice/success-records, src/act-told.ts), and leaves the number out where it may not, but the case then neither carries that document by the number nor names it. What a case brings is made of what the outcome and the rule's words rest on (`broughtBy`, src/ruling.ts).

So a reader who wants to check "City Clerk (number 12-7)" can't tell from the case where the number comes from. Since item 1397 the number stands in Civicsmith's own statement of each rule too. It was so before for every number of an act as data.

Should: each number with the document it was read in, named as the case names anything else that it doesn't carry (`LeftOutThing`), by the rules for names that go outside; and where the document itself may not be named, words that say that it isn't. To be done before a first case is signed, since it changes what a case holds. Breaks: `s4een1`.
