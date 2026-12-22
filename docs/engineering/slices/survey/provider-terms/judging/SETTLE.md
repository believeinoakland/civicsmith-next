# Settling what two readers left open

Two readers judged each packet apart, by FACTS.md and DEFINITIONS.md. Where they differed, or where a verdict turned on a point those files left open, a third reader settles it. That is you. You settle by the rules below, which are the same for every packet, and by the packet's own words. You are not told who a packet is about, and you don't look.

## Facts added, the same for every packet
- F1. Each person holds their own account with the provider and answers for the provider's rules on who may hold one: age, country, true name. The application does not check it.
- F2. Where a provider sells an account by seats, each member served through it has a seat of their own.
- F3. The members are volunteers of the group. They are not its employees or contractors. The group is an association of residents, not a trading business; it uses the account for its own work.
- F4. A published finding says which parts of its text an AI drafted. A letter or a filing carries no such mark.
- F5. The records read are public records, and documents members were given. Some name private people, and some may hold sensitive details about a person, such as health or political opinion. Nobody named is asked for consent.
- F6. The application was made by others; the group runs it unmodified.
- F7. The person who reviews a letter, request or complaint before it is sent is a member, and may have no legal qualification.

## Rules added
- S1. Rules on who may hold an account (F1) do not lower Q4. List them in `note`.
- S2. A duty that the application or the group could take on, and that FACTS.md does not show it has, is `conditions-unmet` with `by` set to `application` (something built into the software: a mark on text, an identifier with each request, passing the provider's rules on to members, a limit on what is sent) or `group` (something the people running a copy do: accept a contract, appoint someone, buy seats). A condition nobody could meet by acting, since it turns on what the group or the work is, has `by` set to `status`.
- S3. Specific words govern general ones before rank is considered. A general ban on "automated means" or on "programmatically extracting output" does not reach a means of use that the same provider's documents offer for that same kind of account; cite both. It does reach a means they do not offer for that account.
- S4. A duty only to obey the law, or not to defame, harass or deceive, does not by itself address Q6 or Q7. Words that name a kind of act or information this work involves do.
- S5. "Business", "professional", "internal business purposes": if the packet defines the word, use that. If not, two ordinary meanings stand (a trading business; an organization's own affairs), so answer `conflict` and give both.
- S6. A duty to say that AI was used is met for published findings by F4, and is not met for letters and filings where its words reach them.
- S7. Having to open an account, or to be verified as its holder, is not a registration or approval for this use (Q8). Registering an application is. A clause that asks approval only for something this use may or may not be is `conflict`, which Q8 may now have.
- S8. An answer from a document not read is `not-read`, even if a help page touches it, when the packet says that the unread document governs that very point.
- S9. If the readers' two verdicts are `allowed` and `conditions-met`, choose `conditions-met` if any cited words state a condition, else `allowed`.

## What you do
Each docket (dockets/<id>.md) lists the open answers of one packet, each with the two readings and their reasons, in an order that says nothing about which reader gave which. For each, open the packet (packets/<id>.md) and read the quotations cited and those near them that bear on the point. Then settle it: one of the two verdicts, or another if the rules call for it.

Write out-C/<id>.json: {"packet":"P07","settled":[{"n":1,"verdict":"…","by":"application|group|status" or null,"quotes":[…at most 4],"why":"at most 30 words","note":null or "…"}]}, one for each number in the docket. `by` is given for `conditions-unmet` only. Open nothing but this folder's SETTLE.md, FACTS.md, DEFINITIONS.md, and the dockets and packets you are given; not the internet. The same words get the same verdict in every packet. Check that each file is valid JSON and has every number.

Report in under 120 words: packets done, and any rule here that you had to stretch.

## Added after round 2, once for every packet, before any disputed answer was settled
Written by the coordinating session from `round2/POINTS-TO-SETTLE.md` (the numbers in brackets), which knew the names. They govern over the rules above where the two differ.

**A fact added**
- F8. The work is lawful where it is done, and any consent the law itself requires is had. This is assumed, as it is for every provider, and nobody has checked it.

**One place for each limit**
- S10. Judge a limit once, at the question it belongs to, and mention it in `note` elsewhere: the way in at Q1; where it runs, and a place of use, at Q2; keeping the credential at Q3; who is served, and duties toward them, at Q4; running unwatched at Q5; what information or subject the work holds at Q6, never again at Q7; what is written and sent at Q7. A purpose limit ("software engineering only") is judged at Q6 and Q7, and at Q5 where the words limit automation itself; Q1 gets a note. [15, 17]
- S11. Where several limits reach one question, the verdict is the first of these that holds: `barred`, `conditions-unmet`, `conflict`, `not-read`, `conditions-met`, `allowed`. `by` names the one hardest to cure: `status`, then `group`, then `application`. The others go in `note`. [4]
- S12. Where a provider's program can be driven in several ways and the words limit one, the route has the verdict of the least limited way that fits FACTS.md. Say in `note` which way that is, and what is said of the others. [1]

**Connection**
- S13. R1 needs words showing that a key is used by software other than the provider's own program. A key or token shown only for the provider's own program is `no-route` for R1. R2 needs a person's sign-in. The provider's program run with a key alone is `no-route` for R2. In both cases say in `note` "program by key", with the quotation. Where a route is `no-route`, no other question is answered for it. [8, 9]
- S14. An exception ("unless previously approved", "unless we agree") counts for the act it names, on whichever page it stands, and makes that act `conditions-unmet`, by `group`. If another rule with no exception also reaches the use, the verdict is `barred`. A means open only to applications the provider lists or enables is `conditions-unmet`, by `application`; Q8 is `approval`. [10]
- S15. Words against direct calls ("in the form of API calls", "directly invoking the model APIs") reach R1 and not R2. Words against use "outside" the provider's tools or product, or as a "backend", have two meanings when another application drives the provider's own unmodified program: `conflict` for R2, unless the documents offer driving that program from other software on that same account (S3). [11]
- S16. Descriptions ("designed for", "recommended", "should", "best for") are advice: they lower nothing and go in `note`. "Not intended for" has two meanings, advice and limit: `conflict`. "Only", "must", "may not", and an "intended for" in the contract itself, are limits. Live use by the members is production. [12]
- S17. "Hosted service", undefined: a service its maker hosts for customers, or any application on a hosted server. `conflict`, at Q2. [1]

**Who**
- S18. A duty to make users or end users comply, or to give them terms or notices, applies only where the account serves someone other than its holder. It is then `conditions-unmet`, by `application`. "Users" are the people who use the application, not those who get a letter or read a finding. Members know that an AI answers them, so a duty to tell users that is met. [4, 14]
- S19. "Personal use", "private use", "personal capacity", undefined, are met by an account that serves only its holder, who is neither paid nor employed for the work. For an account that serves a group they are not met (`status`). "Business" words follow S5; where words offer alternatives ("personal or internal business purposes"), one that is met is enough. [16]
- S20. Volunteers are not employees, contractors or consultants. If the list of permitted users has "agents" or "personnel", undefined, that is `conflict`; if it has neither, and no other words admit them, `conditions-unmet`, by `status`. "Anyone you authorize" admits them.
- S21. "Developed by Customer" means made by the customer, which F6 denies. But a permission that doesn't reach a use is not a ban on it: look to the other words, and if there are none, `not-addressed`. [13]

**Subject and acts**
- S22. Consent about people named in the records. [6]
  - Consent, permission or authorization *of the persons themselves*, for personal information of any kind: `conditions-unmet`, by `status`, since the work is on people who are not asked.
  - The same, but only for private or sensitive information: `conditions-unmet`, by `application`, which could keep such details out. So is a flat bar on sending sensitive information.
  - "Without permission", "without authorization", "without proper authorization", with nobody named: two meanings, the person's leave or a lawful right. `conflict`.
  - Only the consent, right or basis that the law requires ("necessary consents", "as required by law", "or another legal basis"): `conditions-met` by F8 if the words name personal information, else `not-addressed`.
  - An example inside a clause ("such as posting personal information without consent") counts as words of the clause. A rule on what is put on the provider's own site reaches only that.
- S23. "Tracks or monitors people", undefined: surveillance of a person, or following what an official does in office. `conflict`, at Q6. [7]
- S24. "Any purpose that could have a legal or material impact on that person": deciding something about the person, or any purpose that may affect them. `conflict`, at Q6 and Q7. [3]
- S25. "Lobbying", undefined: organized influence on legislation, or any effort to sway officials. `conflict`, at Q7. Where the clause itself says what it means, or ties it to something narrower, use that. [2]
- S26. AI text passed off as human. [5] A ban on misleading or deceiving is S4. A ban on *representing* that output is human-made is a ban on a statement, which an unmarked letter doesn't make: `not-addressed` by itself, with a note. A ban on representing *or implying* it has two meanings for a signed, unmarked letter: `conflict`, at Q7. Words that require a mark or a disclosure are S6.
- S27. Legal work. [18] Q7 gets one verdict. Words that reach *preparing legal documents* or filings and ask for a qualified reviewer are `conditions-unmet`, by `group` (F7); note that ordinary letters and record requests aren't reached. Words on giving *advice*, *counsel*, *interpretation* or *recommendations* have two meanings when members draft their own group's complaint: `conflict`. "Don't rely on this for legal advice" is advice.

**Smaller points**
- S28. A general ban displaced under S3 by a means the provider offers is not a condition, and neither is an ordinary rate limit: if nothing else limits, the verdict is `allowed`.
- S29. For Q3, words on keeping one kind of credential don't count for another. A description of the program storing its own sign-in permits that (`allowed`); a duty of care that covers it makes it `conditions-met`. For Q2, words that name containers, remote machines, pipelines or backends permit a server.
- S30. For Q8, an approval asked for something FACTS.md doesn't mention at all is `not-addressed`, with a note. One asked for something FACTS.md shows only part of the work may involve is `conflict` (S7).
- S31. Where the packet says that a document it doesn't hold governs the account, and nothing read answers the point, the verdict is `not-read`, for Q1 too.

**Added after the third reader, by a fresh reader who saw the clauses alone, without names or packet numbers**
The coordinating session found three kinds of clause that the third reader's workers had placed differently, and asked a reader who did not know whose words they were. Its rules, and the answers they change, are in `round2/corrections.json`.
- S32. An example counts as words of its clause, within any limit the clause's heading states. If the heading ties the violation to law, so is the example. If it is unclear whether the heading limits the example, `conflict`. (Narrows S22.)
- S33. Words that ban only the practice or advice for which the law requires a licence are `conditions-met` by F8, their examples included. A review the provider itself demands is not: S27 stands. Words forbidding use "as a basis" for legal decisions are a limit with two meanings: `conflict`. (Narrows S27.)
- S34. A limit on production, trial or evaluation use is judged at Q1. (Completes S10.)

## What the third reader does in round 2
Each docket lists the open answers of a packet, with both readings and the words of every quotation either of them cites, and then the answers both readers gave alike. Settle every open one by all the rules above. Then look over the agreed ones, and list under `changed` any that a rule from F8 or S10 to S31 alters; leave the rest. Open the packet itself wherever nearby words may bear on the point.

Write out-T/<id>.json: {"packet":"P07","settled":[{"n":1,"verdict":"…","by":"application|group|status" or null,"quotes":[at most 4],"why":"at most 30 words","note":null or "…","rule":"S22" or null}],"changed":[{"a":3, …the same fields}]}. For a route that S13 rules out, settle Q1 as `no-route` and each other answer on that route alone as `no-route` too.
