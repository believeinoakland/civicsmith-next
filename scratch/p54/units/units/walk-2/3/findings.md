# Story 3, second walk (copy s3, main c8aa3b89c5). Written as it went.
Step numbers: as the plan's rows, 1.1 is the first thing of the first row.
## 1. Cleo: welcome, lead, photo (phone)
- WORKS 1.1 The team's focus first on Home once Fay has saved it ("Potholes and roads | Your team looks at this. Start with it, or with anything below."), nothing else hidden (vnentt). Picture shots/20.
- WORKS 1.2 a lead written down and told as nobody else's until shared (jx14j5).
- WORKS 1.3 the photo arrives from the phone by "A file or photo"; "Say how you got it first" when nothing is chosen; the day, time, place, holder and word are asked (t5casm, y8kt8x). A plain (baseline) JPEG is read ("TAR LANE") and has a safe view.
- FAILS F1 (3) A photo that the member took herself is told "It has this grade because it was handed over in person." and "Only a copy graded B can be vouched for ... If whoever issued it has published it, capture it from there": untrue of how it came, and no way on for a photo of her own.
- FAILS F2 (3) Document of a photo: the photo isn't shown; the page says "There are no words to show" or "TAR LANE"; the picture stands only in "See the file and its safety checks" > "Show the safe view", or under "What a published photo covers".
- FAILS F3 (3) What she was made to write (day, place, who held it, her word) is shown nowhere on the document, though Add says "are kept with it, so anyone can see where it came from".
- FAILS F4 (3) a progressive JPEG: "The program that reads pictures of pages refused it", and no safe view ("It can't be drawn. It could not be converted."); so neither Cleo nor anybody sees it. Same with pier-7-gate.jpg.
- FAILS F5 (4) Who your team is: nobody chosen for "Who sees this", though members only is the default (8b7npp).
- FAILS F6 (3) Held captures says of a photo "Whether your team holds its figures in a later state can't be told: nobody has said yet what they count and when, or the document is out of use."
## 2. Find
- WORKS 2.1 Find "pothole", "repair potholes within days": the town's own promise by its passage (w94q8r), what was looked through and what wasn't. 2.2 vote: "no vote had been taken"; Find in this by events says that votes under no number aren't listed, "so read the document before you say that nothing was decided". Nothing typed: "Tick what to look for, or write a name or term, first."
- FAILS F7 (3) Document, "Look for it" with nothing typed (other document, theme): nothing at all happens (ui/document picking.ts `words === "" ? null`).
- FAILS F8 (3) Find in this, a term: each result is the bare word ("vote", "vote", page 1 twice), no words around it.
- FAILS F9 (3) a lead's words aren't found by Find and Find nowhere says that it doesn't look in leads.
- F10 (4) two Tobias Fenn in Find's list not told apart.
## 3. Question
- WORKS 3.1 question, cite by words, refusal without "supports"; 3.2 one marked passage of a PDF page by selecting words: lines whole, cited alone (ka4v3v); 3.3 second theme of the same name told apart by its test.
- F11 (3) Question > Cite a passage > a PDF's page: only the whole page can be chosen, no link to the page to mark lines.
- **FAILS F12 (3)** Question > Themes and what relies on this > See the themes: after "Recorded by ann" it goes on saying "Nothing cited here is in a theme yet.", though the theme's page and the document list the placement. Cause: ui/question seen.ts:694 asks `connectionsOf`, whose contract (substrate/ties contract.ts ~1071) says "connectionsOf lists no theme"; so no theme can ever show on any question.
## 4. Get a record; Request records (Ann)
- WORKS 4.1 the guide, 9 steps, goes to the right pages, "Show me where" rings Capture, the law, the draft, the approval; on another page it says "This step is on another page. Go to its page". 4.2 public page captured from its address after a confirm (g2rnmv). 4.3 office found by role "Town Clerk, City of Port Ellery", who holds it isn't known (rsfpbk). 4.4 what was asked for stands beside the letter in Approve (zkkt2h, part 2 of nbpaxtmm3 seen mended). 4.5 sending recorded on the same page with the letter's file, day 30 December. 4.6 "Keep it to this project" in Add from a project.
- F13 (4) Language must be typed as a code ("Say which language it is written in first"), though the team reads English alone.
- F14 (3) The template, and "Change the letter", show raw "{{addressee_role}}", "{{laws}}", "{{team}}" to a newcomer.
- F15 (4) Sent: "Undetermined, because the words of the document sent could not be compared with those approved", where they were compared and differ (slice/filings outgoing.ts asApproved: never "no" by design; the reason given isn't the true one).
- F7 again: ui/action choosing.ts, "Look for it" with nothing typed for the office: nothing happens.
- F16 (3) "Add what you sent to your team's record first ... and choose it here": no link to Add there.
## 5. Replies and dates
- WORKS 5.1 the fee quote kept as a reply, £45.00, "This is what they asked for. It doesn't say that anybody paid it.", "The law it goes under has no such step." (wdnkz7). 5.2 late reply of 21 December (Ben): Action, the actions' list, Home, Queue each now say "was due from them by November 7, 2026. The last reply recorded is of December 21, 2026", none says that no reply came (hkq3f6).
- F17 (3) Queue: documents kept to Pier 7 and added for it (our letter, fee quote, late reply) stand under "UNDER NO QUESTION OR PROJECT YOU CAN SEE" for Ben and Ann, who are in Pier 7.
- F18 (3) Queue: "It is not established who issued this document" asked of our own letter, brought in as "I made it myself".
- F19 (3) the actions' list of Pier 7: "No date is on it." for the request whose page holds the date "answer to a records application: Undetermined, because the closed days of 2027 aren't known".
- WORKS 5.3 a date cited to a passage that lacks the day: "Undetermined · December 15, 2026 | A day that it goes by wasn't found in the words cited for it, as they were read."; not on Home, not in the queue, nobody late by it (hkq3f6). 5.4 Ben ends the clerk's date: "Met after its date · December 21, 2026", with why; gone from Home and Queue (ttasb2). Counting right: 5 business days, Sundays alone closed in the made-up town = 7 November.
- **F20 (1, mild)** the same false day, under "How this was worked out": "The body itself said when this is due. It is no deadline the law sets. | Due December 15, 2026", flat, though its passage (the Clerk's letter) names no such day. The mark stands only on the line above the fold.
- F21 (3) the same page says "Undetermined, because nobody has recorded when they received it" of the letter of 2 November, and under the date's explanation "Received by the office on November 2, 2026".
## 6. Plan
- WORKS 6.1 Plan what to do lists a question just asked with "asked in the project, which doesn't draw on it yet", and opens a plan on it (k78vkr). Guide "Pick up a plan": 4 steps; where the button isn't there it says so.
- F22 (3) no way from a question to a plan: the question's page has neither a link to nor an act for a plan (dp99nh: "A plan can be opened from any question with one act").
- F23 (1, known: nhxerzkbg, filed there as weight 3) option with a day that its passage lacks: "The Harbour Master answers the board: October 15, 2026 | The body itself said when this is due." And worse than the notice says: at the plan's head, "Undetermined, because something it turns on can't be told | A date that this option hangs on has passed."
- WORKS 6.2 the option written from what the plan offers, chosen, with a reminder offered; "Choose at least one matter it serves". 6.3 a scenario of two phases, checkpoint of 14 days = January 14, 2027, the second phase waits for the Harbour Master's duty, "Started" since it stands Overdue (vx2p7p). 6.4 action started from the option, with why it goes first; guide "Start and send" says at each step where to go on. 6.5 the option's false day, once put on the action: "Undetermined ... wasn't found" in the action and in the plan's own "Started" and "What happens when". 6.6 action abandoned, scenario set aside, plan closed (9setwz).
## 7. Matter (the contracts rule)
- WORKS 7.1 the contract brought to "Is the contract for more than £50,000?": "If the rest were sure, it would read: YES | Read there: £72,000 | Held against: £50,000", and what isn't sure is said (vq682y, y0t5qf; part 2 of ncxmcpcwh mended but for the statement's "GBP 50,000").
- **F24 (2)** "Open the document in another tab to mark a passage | What you have chosen here stays." opens the document in the SAME tab, and what was chosen in the form is gone. Cause: ui/shell start.ts `#followed` (888-912) takes over every link of the program without looking at its `target` ("_blank" by `linkBeside`, layout.ts). Made twice.
- Known, seen again: ncxmcpcwh 1 (the preview "this isn't the kind of document" before the words of its kind are pointed at), 3 ("Needed to tell: the signed contract" after it was brought).
- F25 (4) Matter, "What it rests on": "Checked on January 1, 2027" where the team's clock had December 31.
- F26 (4) Matter: what was chosen for "The words that show what kind of document it is" stands above that heading, and the same passage can be taken twice.
- F27 (3) Find lists the determination as "No title"; neither the project nor its questions' list leads to it by a name.
- WORKS 7.2 the Clerk's certificate (handed over): "Not known, because only a copy fetched from the public body's own site counts here"; the minutes: "the passage holds words that Civicsmith can't read surely", with the sentences. Nothing is told as broken or followed.
## 8. Queue (phone), the town's page changed
- WORKS 8.1 Ben compares both texts one above the other ("21 days" / "14 days. Notice was posted"), folds away and shows again, keeps the version cited (6g50yn, 7awm24). 8.2 "This is for the whole team, not for you alone ..."; leaves it for later with a reason: gone from Ben's and Ann's Home and Queue; Ann sees "By ben | After the board's sitting of 12 January." under What you answered and brings it back to both (225wjw). 8.3 Cleo looks now: the change is noticed in her queue under her question; "A newer copy · The same words, at the same place".
- F28 (3) right after "Look now" found a changed page (new copy of 11:10 PM listed beneath) the document still says "Unchanged at its source as of December 31, 2026 at 10:41 PM."; only on opening it again "Changed at its source".
- F29 (3) queue item "This has changed at its source. About a document": the page isn't named; two links "See to it on its page" that lead to two different pages; "This bears on no project that could set it aside" of a question asked in Cleo's own project. In "Compare the two" both copies are linked as "a document".
## 9. Objective, project (phone, Ann; Ben)
- WORKS 9.1 objective stated, a goal opened, "served by this project By ann", and the way to untie it; Cleo's citation moved to the newer copy. 9.2 Ann makes Ben an owner at once as the sole owner; the rules of each vote are told before; Ben's vote to remove her is told to her in her queue and on the page with who, why, "1 of 2 have voted".
- F30 (3) a vote to remove an owner can't be taken back by whoever began it, nor declined by whom it is about: no act on the page or in the queue (kernel/authority has `voteOwnerRemoval` alone). It stays in Ann's queue as a TO DO whose one button ends her ownership. The canon is silent (qhktnd, bwh1tx): a question rather than a flaw.
- F31 (4) in Ann's queue the button on the vote about herself reads "Vote to remove this owner" (the page has "Vote to stop being an owner").
- WORKS 9.3 closing the project, with a reason; what closing leaves is said before; opened again with a reason: plans, actions, questions, owners all there; both in "What was done with this project". Fay (administrator, not in it): "Hidden ... Administrators can see that it exists, what it is called and who owns it", no more.
- F32 (3) "What is still open is kept beside your reason", but closed it says "What was still open when it was closed: Can't be worked out", with no why, while two requests under way, a plan and dates were open; and nothing of them is told before closing (ui/projects project-life.ts:346-352 tells the objective's gaps alone, which a project without conditions hasn't).
- F33 (4) Request records on a phone scrolls sideways (452 of 390 px): "Fingerprint of the stamped text (SHA-256)" in the letter's approval doesn't wrap.
## 10. Gil (outside), last
- WORKS 10.1 project, objective, actions, plan, letter, request, the three papers kept to Pier 7 (document and file), lead, matter, Cleo's question: each "There is no such ... that you can see", as of an id that doesn't exist; Find, Queue, Home, the Clerk's page tell nothing of them (8vc2p7). He has the newcomer's welcome, with the team's focus. Ann's questions of Pier 7 are seen by the whole team, as the page says before one is asked.

# How to get there, item and place for each flaw (main c8aa3b89c5). Made twice or more, or read in the code as well: F2, F4, F7, F12, F19, F20, F23, F24, F32. All others seen once.
No open notice has any of them unless named here (looked in ui/*, slice/action*, slice/plans, slice/filings, slice/determinations, slice/looks, slice/following, intake/capture, intake/text, found/images, found/passages, 03:20 UTC).
| No | As whom, the way | Should, item | Place |
|---|---|---|---|
| F1 | Cleo: Add > A file or photo > "I made it myself", C > Open it > Why this copy has grade C | "because a member made it"; a way on for one's own photo; y8kt8x, t5casm | edge/words codes/intake-capture.ts:66 `in_person`; the held text of ui/document |
| F2 | same, Document | the photo on its page, or a word where it is | ui/document (the picture is drawn in keeping.ts "a photo" alone) |
| F3 | same | the custody shown; y8kt8x | ui/document record.ts reads no `deviceOrSetting`, custody, attestation |
| F4 | same, with `pothole-tar-lane.jpg` (progressive) | why in words a member can use ("save it again as ..."); a safe view | found/images codecs/dct.ts refuses 0xc2 (known limit, stated in contracts); the safe view here is the walk's own drawer, so that half may be its fault |
| F5 | Fay: Your team > Who your team is | members only chosen; 8b7npp | ui/settings |
| F6 | Cleo: Add > See held captures | nothing of figures said of a photo | edge/words find-screens.ts:206, ui/intake held.ts |
| F7 | Document > The other document, Which theme; Request records > Which office; press with nothing typed | say what to type | ui/document picking.ts; ui/action choosing.ts:83; look at ui/find, ui/matter, ui/projects, ui/question too |
| F8 | Document (minutes of 14 Sept) > Find in this > "vote" | words around each | ui/find |
| F9 | Cleo writes a lead, Find its words | say that leads aren't looked in, as it does of questions and watched addresses | ui/find; slice/find |
| F10 | Find, nothing typed | tell the two apart (rtc5ed) | ui/find |
| F11 | Question > Find one the team has > a PDF's page | a link to mark lines | ui/question citing.ts |
| F12 | Question > Themes and what relies on this > Place a passage in a theme > See | the theme | ui/question seen.ts:694, `themesAt` |
| F13, F14 | Request records > A template > Begin; Change the letter | the team's language filled; the letter as it reads | ui/action text-prepare.ts |
| F15 | Request records, after "Record that you sent this" with another wording | "the words differ, or could not be compared" | edge/words action-screens.ts:850 |
| F16 | Request records > Record that you sent it | a link to Add | ui/action |
| F17 | Ben, Ann: Queue, after Add from Pier 7 with "Keep it to this project" | under Pier 7; 3e8sf3 | slice behind ui/home queue.ts:74 |
| F18 | Ann brings her own letter in, Queue | not asked of what a member made | the item "It is not established who issued this document" (edge/words items.ts:1181) |
| F19 | Ann: request sent 30 Dec, its date put on with the day 30 Dec; Pier 7 > See every action and date; also on Project | "Undetermined, because ..."; 8ghvb1 | ui/action actions.ts:184 (`next === null`) |
| F20 | Ann: Action > Add a date by hand > A date the office stated itself > passage "This answers your application", day 15 Dec 2026 > Add > How this was worked out | the day not found said there, and not that the body said it; 9080e6, fgdedr | ui/action due.ts `basisSaid` |
| F21 | the same page | one of the two | ui/action |
| F22 | Question page | an act or link "Plan what to do"; dp99nh | ui/question |
| F23 | Plan > Write it > date the body stated, false passage, day past | nhxerzkbg, open, weight 3: raise it | slice/plans, ui/matter plan-options.ts; the start page's "Dates of the option" too |
| F24 | Matter > Bring a passage > document with no passage marked > the link | another tab; vq682y | ui/shell start.ts:888-912 |
| F25, F26 | Matter | the team's day; the chosen beneath its heading | ui/matter |
| F27 | Find > the determination | a name | slice/find, ui/find |
| F28, F29 | Cleo: Document > Look now; Queue | as said above | ui/document versions.ts; ui/home queue.ts |
| F30, F31 | Ben: Pier 7 > Vote to remove this owner; Ann: Queue | as said above | kernel/authority, ui/home |

**Not reached:** a reminder of a date (offered, not set); a checkpoint judged (its day is 14 January); an action ended as resolved (it was abandoned instead); the answer a day later. **My own mistakes, no flaws:** Capture needs its second press; a ticked matter that I unticked; the made-up duty of the lease falls due by the seed's own choice of a rule.
**Left in the copy:** s3 stopped, its folder kept. Two photos, one brought in by me as a plain JPEG (scripts/pothole-baseline.jpg, not of the walk's papers).
