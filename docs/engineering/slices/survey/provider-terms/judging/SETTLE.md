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
