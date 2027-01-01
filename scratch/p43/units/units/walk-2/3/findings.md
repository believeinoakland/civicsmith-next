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
