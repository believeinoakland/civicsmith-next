# Blind reading of br-people-2a (71879076a, a2081d87d)
Mended in 15ca338cf (redaction) and 50921f898 (jurisdictions); both are read by nobody else yet.
1. LEAK, mended. words.ts/text.ts/page.ts: shownIn summed over all needles; with mayStand the allowed words' count was slack for others. Shown: csv `Jane Doering`,`Black`; mayStand [Black]; a cell `\black\black` (undone: "lack") and "Jane D\u006fering" -> copy kept her. Now Times, per needle (isPast).
2. LEAK, mended. mayStand words stayed silently in comments, tracked deletions, hidden paragraphs/sheets, notes, alt text, PDF annotations: formats gives those a place, so they counted as shown. Now isAside (office.ts) and pdf annotations: still_shown, or stillShown under allow.
3. Mended (also on main): same letters as one word and as several: the later overwrote (`alone`).
4. Mended (also on main): xl/comments part no sheet names, words in two runs, not joined in hiddenOf.
5. Time, mended: passages with the same first four letters (CASE-2024-...) were all gone through: 10,000 took 5 s shown, 4 to 20 s hidden, slower than the old search. Now by the lengths there are: under 0.2 s.
6. Search old against new: 83,400 texts, 42,758 with hits, 0 different (with the old mended as in 3). Scripts in try/.
7. personHeading: ~200 of ~700 headings of mine missed; lists widened. Invisible signs and full-width letters are read. "medical" alone was read as Medi-Cal. Slowest heading of 1,000 signs 55 ms.
8. A language without lists: gave a reader that answers null to all; now null in place of the reader.
Left as it is, and why: a workbook cell that shows 5 and states beside it exactly a name that another cell shows passes isUnshown, as on main under "allow": no program writes such a cell. A sheet's name with such words refuses. Hidden rows/columns and partly hidden paragraphs count as in sight (contract says so): formats doesn't mark them.
Null on purpose: height, weight, employer, job title, latitude, "File", "EIN", "Bidder", "Seq"; "Citizen" and "Party" alone are who.
