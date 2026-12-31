# H1 findings (before the account was read)

H1-1 | defect | packages/intake/interpretation/src/contacts.ts:25-28 (`Leaving.#in`), :96-101 (`Contacts.refused`)
In an agenda, minutes or a staff report a telephone number stays in the label, key and facts where a street follows it. `contactFinder` answers one merged stretch for the two, and `#in` drops every stretch that is `street_address`, the number inside it with it. Probe (p3.mjs), type `meeting_agenda`: "Jane Doe 510 555 0199 1234 Elm Street" stays whole; "555-0199 1234 Elm Street" stays whole; "call 510 555 1234 Oak Grove Avenue project" stays whole; and `leftOut` is absent. The other way round, "Jane Doe 510-555-0199 1234 Elm Street" comes as one `phone` stretch, and the street is lost, which the three kinds must keep. `refused` has the same fault: the first is taken as holding a street alone, so a proposed or stated name with that number is accepted. The words also go into NAME_WORDS.
Breaks: contract `Named` ("A telephone number is left out of every thing, whatever the kind of document"; "A street ... stays"), `NamesRefused.phone_in_text`; canon vkn739; ruling 596.

H1-2 | defect | src/agenda.ts:62-72 (`itemsOf`)
A link before the first item's number is told as nobody's (`null`), not as untold (`undefined`), where the first item's `opens` is dropped for a gap, or is `null` because two subject lines stand before the number: `begins === null && before !== undefined` makes the "either" region only for a later item. Probe (items.mjs): subject on page 0, page 1 not read, number on page 2, link on page 0 under the subject: `null`. `drawFiles` then passes it over (`item === null` continue) without `isUnread`, so page 0 as a part ends `done`, found 0, though the file is lost.
Breaks: contract `InterpretKind` ("A link that two items may hold is tied to neither ... or where text between that line and the number ... was not read"), `InterpretStands` (`links-unread` where one that may belong to an item cannot be placed); rule of `Stretch` in found/recognisers.

H1-3 | defect | src/running.ts:176-190 (`writeDrawn`) with src/saying.ts:129-134,163-172 (`isResolved`, `firstHolding`)
A name resolved is told as not resolved. Two things of a document with one key, label and place (a person twice on one page of a roster, a party twice, "General Fund" twice) have one mark; `drawNames` writes both, and the second deletes the first's row, so DRAWN keeps the number of the last alone. `documentsNaming` takes the first thing that holds the words and asks for that number: `resolved: false`. `mentionFrontier` (looking.ts:138-148) likewise says `positive_only` for it. After a reading again `renumber` gives the row the first number, and the answer turns to true with nothing changed. The same where the first place of the name lies outside the part that was opened and a later thing of the same name was resolved.
Breaks: contract `DocumentNaming` ("whether this copy has had that name resolved to an entity since it was made").

H1-4 | defect | src/meaning.ts:173,186-198 (`isListInPart`, `judged`)
Of a kind watched by its substance (staff_report, regulation, policy), a document whose text is partly missing is compared by its reader as if it were whole. Probe (p7.mjs): a staff report whose page 2 was not read the second time answers `changed`, `meaningful: true`, `significant`, `item_pulled` "resolution:89123"; nothing in the answer says that text was missing but `pages: null`. A policy gives `instrument_changed`, section II now null.
Breaks: contract `ChangeShown.meaningful` ("null where nothing may be claimed"), `compareCaptures` ("so that no entry is told as gone that was only not read", said of lists); canon ksyp4z ("claims no change"), 8ghvb1. Recommendation: treat any side with `ofPart` as undetermined for what is gone, or say `textMissing` in the trail and claim no meaning.

H1-5 | gap | src/meaning.ts:186-198 (`judged`)
Two staff reports whose words differ outside the references (the cost from $100,000 to $900,000) answer `routine`, `meaningful: false`, no change, `report_unchanged` (p7.mjs). The wrapper asks after a difference only in telephone numbers and streets (`leftOutDiffers`); so a changed telephone number is told as a change and a changed sum is not. Only `pages` shows it, and for a document without pages nothing does. The same for an agenda whose hour and room changed.
Breaks: canon cjsybp (substance: any change to the evidentiary digest is significant), 5etp4n; contract `compareCaptures` ("Where nothing is certain it reports the difference rather than say there is none").

H1-6 | gap | src/civic.ts:148-161 (`tables`), src/reading.ts:169
The financial readers are given the text alone: `documentOf` passes no `supplied`. So the facts `contentOf` gives are untrue of any document that isn't whole or was machine-read: `pagesUnread: []` and `imageTablesUnread: 0` where pages were not read (p6.mjs: pages 1 and 2 missing, `pagesUnread: []`), and each table's `method: "text_layer"` where an engine read the page.
Breaks: canon 0xnnfv (machine-read text is never presented as the publisher's), ksyp4z; contract `contentOf` (facts of the document whole). Recommendation: supply them, or leave these facts out.

H1-7 | gap | src/civic.ts:228-243 (`staff_roster`, `org_chart`), src/reading.ts:62-79
A roster's and a chart's reader leaves telephone numbers and streets out by itself, before `Leaving` sees the words, and says so nowhere; so `leftOut` is absent, from the thing and from the document's facts. Probe (p5.mjs): "Jane Doe, City Clerk, (510) 555-1234, 1234 Elm Street" gives label and title with no `leftOut` anywhere. A staff directory says it in the document's facts and not in the thing's.
Breaks: contract `Named` ("the fact `leftOut` lists what was left out, `phone`, `street_address` or both"), which names a roster among the kinds.

H1-8 | gap | src/saying.ts:141-149, src/stated.ts:236-243 (`inUse`, `statedRun`)
A stated reading's name and quote, held to the words of bytes since found altered and then sound again, are still given by `documentsNaming` and `statedReadings` before the document is read anew: `textsHeld` answers `waiting`, which both let through, and neither asks `soundAt`. Proposals ask it (`isTold`, proposals.ts).
Breaks: contract head ("what was found, or drawn, before `soundSince` is given by no item here"). If a member's word is meant to be exempt, the contract has to say so.

H1-9 | defect | src/given.ts:81-88 (`mayBeMachines`), src/reading.ts:32-51 (`placesOf`)
A thing that the publisher's own text names is told as read by a machine (`machineRead: true`) wherever a machine read any page within 50 pieces of it, for every kind whose reader writes a key or a fact in a form of its own: the words looked for in the publisher's text include the entity's key and facts as normalized, which never stand there letter for letter. Probe (p8.mjs): a staff report of 32 pages, "Resolution No. 89123" on page 1, a scanned map on page 32: the thing `resolution:89123` is `machineRead: true`. A staff directory's entries likewise (key and `address` in lower case). An agenda's are right, since its keys stand as written. The flag goes on into `documentsNaming`.
Breaks: contract `Named` ("whether a machine read any of that text from a picture"). Recommendation: look only for the words the document has, or compare without case and leave normalized keys and codes out.

# From the account

H1-A1 | gap | src/comparing.ts:264-277 (`settled`), account "Gaps in contracts"
Two documents nothing recognized whose words are the same and whose bytes differ answer `unchanged` with `why: "type_assessed"` ("The type judged the change"), `type: null` and `typeWhy: null`: no type judged anything. The account leaves it "until a screen needs them", and has `edge/words` guess the reason from the missing `typeWhy`.
Breaks: canon r63ywg (the trail and reason say where the reasoning stopped); BUILDERS.md, rule 7. Recommendation: a code of its own in `ChangeShown.why`, or a flaw notice on `ChangeWhy` of found/recognisers now.
The account's tradeoff 38 is H1-8, and its tradeoff 6 is H1-9; neither reason makes the promise hold.
