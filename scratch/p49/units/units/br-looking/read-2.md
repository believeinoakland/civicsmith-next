# Reading of 08f5a09595 alone
| # | Weight | Finding | Mend |
|---|---|---|---|
| 1 | 3 | `suggestionsIn`: once a request's row was gone (its asker removed its words, or ONE of several things it named was expunged or purged), its proposals were told to nobody: not to who asked, even with their switch on, nor to those who had been told. A recipe asked from five tables and made from one was lost with any of the other four; what the assistant had been paid for stayed in the store for good, listed nowhere, not among those set aside either | ui/feed `remove` keeps the row of `asked` (who, kind, when), `names` = 0; `askerOf` answers by it. No migration |
| 2 | 3 | the same for requests removed BEFORE this lands | an asker not known goes by each member's own switch, as on main |

**Who can start it:** the three kinds are `alone` in app/plane asked.ts, so the asker alone has one; `startAssistantRun` wants `has === caller`, and `handOverJudge` refuses any other while the asker's is off.
**Who is told (asker off):** the list, the position (`after`), the aside list, accepting and setting aside all go by `isTheirs`; to others it is `proposal_unknown`. An asker who switches theirs off later takes what came of their requests from the others: that is the rule as settled.
**A member's own proposal:** by their own switch, as before.
**compose.ts:** one `maySuggest` in both places; `feedMade` is set before any op is served; `askerOf` applies no sight and its answer goes to nobody. `slice/assistant`'s `suggestions` (drafting) keeps the bare switch, rightly.
**To-dos and pages:** a request removed leaves the queue, and its run's item was its member's alone. With finding 1 the run's page named a proposal that no page listed; no longer.
**An AI:** its own list is by who sent it, unchanged; tools.ts has a comment changed alone; the request is the run's (`composed.ts`), so an AI can't name another's.
**What the mend keeps:** nothing new of a member: the run's row and the proposal's hold the same already; the act's words say "That it was done, and when, stays."
