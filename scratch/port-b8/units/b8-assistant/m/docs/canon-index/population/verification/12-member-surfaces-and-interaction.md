# Verification: spec 12, member surfaces and the interaction constructs

**Verdict:** the map is sound. Every rule (1-156 and the lettered ones) and every section has a row, the check prints "map and canon agree", and almost all entries are word for word. There are 8 defects: three same-as rows that drop clauses, one narrowing, one duplicate, one attribution, one contradiction that is not noted, and one same-as row with the wrong key.

## Findings

1. **Row rule 4 (same-as vs70vw): clauses lost.** Source: "There is one queue. Anything can reach a member through it. A member does not learn three inboxes." vs70vw: "There is one queue. Each class also has a home beyond it: ...". Neither vs70vw nor the preamble of its group (vh79t5) nor m9b8rh says that anything can reach a member through the queue, or that a member does not learn three inboxes. The map note calls it a restatement, but the reach clause is a rule in its own right. Enter it, or add it to an entry and change the row.

2. **Row rule 74 (same-as rab5ae): meaning narrowed.** Source: "The ceremony's last step offers publishing now or at a set local date and time. ... if anything changed it does not publish and tells the owner once." rab5ae: "A signed edition may be set to publish at a time the owner chooses ... otherwise it stops, once, and needs a new signing." The entry loses three things: that the choice is offered at the ceremony's last step, that the time is a *local* date and time, and that the owner is *told*. "Stops, once" does not say anyone is informed. These clauses need an entry under Experience, or rab5ae needs a note.

3. **Row rule 154 (same-as ff60cc): narrowed.** Source: "Everything public is the team's. Its name heads every public page. Civicsmith appears only as a small credit ..." ff60cc: "A published case is headed by the team as publisher and signer. 'Made with Civicsmith' appears in small type at the foot of the public page, in the complete edition and in the case file." The source rule covers everything public and every public page. The entry covers only the published case. Other public pages, such as the team's own public face beyond a case, are no longer covered.

4. **Row rule 36 (entered dmn90r): repeated unit not marked same-as.** Source: "A task is never silently dropped. Unactioned, it ages with a recorded reason. A proposal likewise ages rather than vanishes." The first sentence is already 03rh50 (spec 14, The task inbox): "A task is never silently dropped. ...". dmn90r restates it with no link and no same-as. The row should be same-as 03rh50 for that clause, with dmn90r carrying only the aging of tasks and proposals and linking to 03rh50.

5. **Row "How it works: Wizards and guided starts: libraries and required wizards" (entered 6axazg): attribution and history in the entry.** The body contains "Civicsmith's, shipped with releases and approved by Bob" and "A first library of seventeen scripts was approved, with the welcome wizard as a first version." The brief keeps who said it out of entries. The first is an attribution: the product's word would be "approved by Civicsmith's maintainers", or the name should go to a source row. The second is a dated event, not a rule, and belongs in the record.

6. **Row "Open: administrators' powers against spec 01 rule 26" (entered ezwtwp), with 37g14z and y830vm: a contradiction not noted.** The source's open item is the hand-built script editor "against spec 01 rule 26 ('and only those')". 37g14z (settled) says: "Building by hand is an advanced editor an administrator grants." y830vm (settled) closes the administrator's list: "... Nothing else is an administrator's." That list has no editor grant. As entered, two settled entries contradict each other. ezwtwp asks only whether the grant is a gate that Design Requirement 12 withdraws. It drops the closed-list half of the question, and neither the map note nor an entry records the conflict. Either make the clause in 37g14z provisional and point it at ezwtwp, or widen ezwtwp to cover the closed list.

7. **Row "Terms: Status" (same-as csg1xb): the key does not carry the term.** Source: "A queue item about how things stand, raised only when a member's action can change it. Internally a condition." csg1xb says only "a Status item is a signal about a working system". The condition "raised only when a member's action can change it" is in 13278s, which this row does not name. Add 13278s to the keys.

8. **Row "How it works: The queue's three classes: severity declined" (same-as r8ep1r): reason and design clause not carried.** Source: "The canon declined a severity ladder because it encodes how loud a thing is, not what it means, and 'everything becomes a warning'. Severity is mostly derivable: an unhandled To-do past its deadline is what 'warning' means here." r8ep1r has no why and says only "they are not levels of severity". The stated reason and the derivability clause appear in no entry.

## Inferred, not confirmed

- I could not see source rows (`canon show` does not print them). That the superseded sides named in the notes for rules 9a, 30, 63, 85, 87, 129 and 146 are recorded as source rows rests on the check passing, not on reading them.
- Challenge qhc3xn32g on qb6wyp: I confirmed only that qb6wyp has one open question, not what the challenge says.
- I judged the 54m3ne why (the "weight must be felt" quote) as the source's own reason for the weight half of the aim, and so not over-claimed.
- In the spec's own "Who does what", "raises, teams and ages queue items" reads as a slip from replacing "groups" with "teams". That is a defect in the spec, not the canon, and no entry repeats it.
- Row 235 (same-as 19f91f): I confirmed Bob's adoption in the harvest map, §6 item 132 (19 December 2026).
