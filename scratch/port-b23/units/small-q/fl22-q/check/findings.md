# fl22-q: blind check

V1 (defect) src/judge.ts, tiesOnly (names: as === "joins"; `if (tells)`), rule in contract.ts:18-28. A part told alone passes when the sentence is given as `says: "joins"`, with no rests, and through `checkJoiningWords`. Source "The city paid the vendor, and the check bounced.": joins "The city paid the vendor." -> null (shown). The same from "... in counterfeit bills", "In a dream, the city paid the vendor", "The mayor signed the lease, and the witness lied". `names: true` skips `takesAll` and `less`, and "paid", "signed", "sold" aren't known as telling. It was so on main too, but the notice's own case still reaches a member.

V2 (defect) src/quotes.ts isOutright, `isCut`. A quote ending on its verb with a word after it is let off the check: from "The vendor was paid in counterfeit bills." the quote "The vendor was paid" passes; so "The lease was signed" from "... by an impostor", "... in invisible ink", "... then torn up"; "The mayor resigned" from "... in the novel"; "The vendor was paid" from "... $0", "... and the check bounced"; "The park was closed" from "... on Mondays". A passive or a verb with no object is a whole statement and shows no break. The paraphrase of each is withheld.

V3 (defect) src/form.ts LISTED. `[\p{L}\p{N}]{1,3}[.)] ` after "; " takes "Mr.", "Dr.", "Ms.", "St.", "J.", "no." for an item's mark, so the sentence is parted there and its rest never looked at: "The city paid the vendor; Mr. Smith made it up." -> "The city paid the vendor." passes, told and quoted. Same for "; Dr. Lee lied", "; and Mr. Smith made it up", "; no. 5 was a lie", "; Mr. Smith voided it".

V4 (defect) src/lists/english-less.ts doneBy (passive branch) with isDoer/NAME of english-whole.ts. Any capitalized word is somebody named: "The lease was signed by Impostors." -> "The lease was signed." passes; "approved by Mistake", "by Forgery", "by Default", "by Mock Council" too. The active branch guards "Impostors signed the lease"; the passive doesn't.

V5 (defect) src/lists/english-less.ts when(). A date is dropped from what is so: "The lease is valid in 2019." -> "The lease is valid."; "The road is closed on June 3, 2026." -> "The road is closed.". Only until/before/after/during are guarded by isOver, though the same comment says it says so of no other day.

V6 (gap) contract.ts:20-28. The rule calls what may be left out a closed form, but the code leaves out more than it names: ", not the contract" (unframed); to whom and how much ("to Acme", "$5,000"); "Acme $5,000 and Beta $9,000"; who somebody is (", the mayor,"); "The audit found that"; a relative clause ("the vendor who paid Smith"); a further figure of the same thing ("The rent is $900, and in 2020 $700" -> "The rent is $900", ONLY_FIGURES); and it lets an act be left out beside a state ("Smith was the clerk, and the mayor hired Jones").

V7 (gap) src/lists/english-whole.ts DID, with joinedIn of english-less.ts. "read" and "wrote" are listed as acts, but never serve in a joined statement: "The bids were opened, and the clerk read the minutes." -> "The bids were opened." is withheld (passed on main), as "... and Smith wrote the memo". With "signed the minutes" it passes. An ordinary true case of the contract's own form (a listed act on a listed paper) is withheld, and the words are idle.

# From the account

A1 (defect) "Left open": what stands outside the sentence. "The city paid the vendor. This was a lie." -> "The city paid the vendor." passes, told and quoted (probed); by the account also a heading above, and a held thing's status or note. The false statement reaches a member (gzmswj; contract head: what can't be borne out is left out). It now stands inside net9gvh81, this unit's own notice, so closing that would close it unmended (BUILDERS.md, rules 6 and 7). The contract names no such limit.

A2 (gap) "SIZE": the task asked that the package get smaller; english-less.ts and english-whole.ts together are about 3 KB larger than english-less.ts was.

A3 (gap) Decision 7: "Jones signed the lease." -> "The lease was signed." is withheld, though "Smith signed the lease." passes. The contract says that by which named person a thing was done may be left out, and names no such exception among its tradeoffs. (english-less.ts, isMany.)
