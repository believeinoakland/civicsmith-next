# What members will see and do: a summary for Bob

23 December 2026, brought up to date with harvest map §6 items 348 to 401, 417, 418, 543, 544 and 546. This covers the next tier: capture, reading, search, investigations, cases, the assistant and action. The technical contracts are the session's to approve; this page is yours.

**What you need to do:** say if anything here is wrong, or approve it. What you ruled yourself is marked *(your ruling)*. The rest follows your earlier rulings, or is a detail a session settled; the details you're likeliest to object to are listed near the end.

**How far it is built:** much of capture, reading, AI accounts, testing AIs, publication, exports and putting a team's copy back is written and tested in code. Search, investigations, case preparation, the assistant and action are not yet, but have their contracts. Nothing is deployed, and no AI provider, sign-in or real site has been tried.

## What each part does

**Capturing documents.** A member gives an address or uploads a file. It is kept as evidence at once. It can't be read, searched, cited or published until the safety scan clears it; until then the document says it is waiting, and why. A member may look at a safe picture of it meanwhile, marked as unchecked. If a scan finds something, two members can release the file, and it then returns to use. A second scanner can release it only where the built-in scanner alone raised the alarm. Every stored file is scanned again each week. New files go first, but a scan that is four weeks late gets a share of each batch *(your ruling)*. Each file is also marked low or high risk to open. Pages and images Civicsmith fetched itself are usually low; everything a member uploads is high. A high-risk original opens after a clean deeper check, or after two warnings. A safe copy can be made instead, up to 50 MB.
- When an attempt brings nothing in, the whole team sees who tried, and the capture screen says so before the member presses *(your ruling)*.
- A site that offers only `http` is fetched. The copy says the connection was unprotected, and its grade is held down *(your ruling)*.
- Civicsmith can fetch a page signed in, on a member's own act, with a browser of its own that remembers the member's sign-in *(your ruling)*. A member can also use their own browser: they save the file and drop it in, or use Civicsmith's optional browser tool, which is in the first build *(your ruling)*. The tool isn't listed in any browser's store until you confirm it is ready for general release *(your ruling)*. What comes in that way carries the lower grade of received material.
- Word and Excel files from before about 1993 are read too *(your ruling)*.

**Reading and content.** Once cleared, the text of every document is read and searchable. The finer work (matching names to people and offices, dated facts, table cells) is done when a member opens, cites or asks for it. So an office's page has two lists: documents matched to it, and documents where its name appears but nobody has looked yet. A picture beside the text is read when a member asks; until then the document says it was read in part. Text read from a faint picture is shown with its mistakes, labeled. A member can cite an area of a page where no reading tells which words stand in it; the citation then says that its words may be wider than the area. A member can read a captured document in their own language, as a labeled machine translation beside the original. It is never cited or published *(your ruling)*.

**Public registers.** A member can bring in rows from public registers, such as campaign finance. They see what would be added before anything is, and the register is then checked weekly. A selection that names a person is read again only when a member asks. For now, a register behind a fee gives rows only where a member fetched it in their own browser; saved and uploaded, or fetched by Civicsmith signed in, it is plain text.

**Search.** Results come in separate lists: passages, the team's own notes, money, events and so on. They are not mixed into one ranking, because a ranking across unlike things can't be explained. A search inside a project starts with that project's chosen material, and a member can step outside it at any time. Nobody's searches are recorded. Asking for grade `>=B` means B and better *(your ruling)*.

**People.** Listed by name, a person stands under the first word of the name as it was entered. For now a letter with an accent comes after z; putting Ángel beside Angela is the next step *(your ruling)*.

**Investigations.** Questions and evidence are shared by the whole team. What a project makes of them (its conclusions, chosen material, objective, milestones) belongs to those who joined it. A hidden project is never named or counted anywhere. In two cases a member can guess that one exists: "Limiting confidential material later" and "Being asked how to be named", both below. A step that is still waiting for something may be started; what it waits for stands beside it *(your ruling)*.

**Cases.** One owner prepares and signs a case. No one else's approval is needed. Before signing, Civicsmith lists everything that would stop publication, and tells each person only what they may know. A published case can be checked by anyone with a program that runs on their own computer. Another team can import it, and hears of a later withdrawal when it watches the case.
- **The key that signs a case.** Civicsmith advises a key held by the owner's device, or a security key, and says what a passphrase risks. It requires neither: an owner may sign with a passphrase, of at least 12 characters *(your rulings)*.
- **A confidential source** *(your ruling)*. A spoken account stays at D. The case says why the name is withheld, who vouches, how the source knows, and what independent evidence supports it. A document shown independently to be genuine keeps its letter, marked "source withheld"; any other loses one.
- **Deleting an edition** *(your ruling)*. An owner may delete a published edition where a court orders that it, or something in it, be deleted, or where its material is unlawful to hold. It goes whole or not at all, and a stamp says why. A later edition without that material can explain it. The owner is told that copies elsewhere aren't reached.
- **AI's part.** A line says that AI helped, from the record, only when some of the text began as a machine draft, and names which parts *(your ruling)*. A part stays marked even when a member has rewritten it.
- **Before joining and before publishing,** a plain sentence says that an add-on in your browser can see and do what you can, so use a browser profile without any. A member also sees when and in how many places they are signed in, never where those are, can end each, and gets one notice when their account is used from a browser not seen before *(your ruling)*.

**The assistant.** It can look and propose. It never concludes, signs or publishes. It can ask for a public page whose address it found word for word in a search result, in a page Civicsmith fetched, or in a document the team holds that isn't confidential, and Civicsmith then fetches it *(your ruling)*. It may also try such an address with only a date or a short number changed, such as last year's budget where it found this year's. It says that it did, Civicsmith allows only a few tries in a run and records how the address was reached, and any other address the assistant works out is only suggested to the member *(your ruling)*. It looks into a person's professional and financial part in a matter as it would an organization's, within the member's question; no one's private life is ever the subject *(your ruling)*. Every AI is told the same 23 rules, which you have approved *(your ruling)*. A run over a question sees no project at all; a run over a project sees only that one. Each part of it is offered only after the AI behind it passes your test. An AI that has its own web search uses it. Any other searches with Exa, through the team's own Cloudflare account, unless an administrator or the member picks another engine. Exa trains its AI on searches, and the screen says so. The assistant may search with words it read in confidential material, and the screen says that too *(your ruling)*. So a source's name could reach an outside company without anyone deciding it. It still doesn't visit an address that only a confidential document holds. When a member does the searching, Google opens in their own browser *(your ruling)*. What a member asks and is told stays on their own device; the team's Cloudflare account holds it only until the device has it, a day at most, or longer where a litigation hold covers the project and no device has collected it. When a member marks an answer right or wrong, the team keeps the verdict and the cause of the error, never the question or the answer *(your ruling)*. The log says that the assistant searched the web, never the words it used; a member can put a search on the record *(your ruling)*.

**AI accounts.** Members, projects and teams connect their own accounts, by subscription or API key, or use Cloudflare's built-in AI. All are in the first build *(your ruling)*.
- A personal subscription serves only its holder. A member may lend an API account to projects they've joined, with a limit on what teammates spend *(your ruling)*.
- Each member can have a budget on a project's or the team's account. When it is used up, work goes on with the member's next account *(your ruling)*; Civicsmith asks first when that changes who pays.
- The built-in AI stops at its free daily amount until an administrator agrees to pay and sets a limit *(your ruling)*.
- An administrator can add an AI that isn't on Civicsmith's list. Where it takes a pasted key, Civicsmith itself tells the team's Cloudflare gateway of its address, so there is no step to do in Cloudflare's dashboard *(your ruling)*. For that the keyholder needs a permission over every AI gateway in the team's account. A team may decline it and do the step by hand. The address of an AI already added can't be changed: it is added again, with its key. Not built yet.
- The team alone decides which privacy checks an AI must meet, and may write its own. Civicsmith only suggests *(your ruling)*.
- The plans of Kiro, Augment and ByteDance aren't offered. Z.ai's plan, and ChatGPT plans through Codex, are, with the provider's own words shown first *(your ruling)*.
- **No subscription can be connected through a provider's own program yet.** The keyholder, the one small program that holds sign-ins, will start and run these programs itself, so that nothing else Civicsmith wrote can reach a sign-in *(your ruling)*. That is built. It still needs a trial on Cloudflare, the installer and its screens.
- Every supported plan will say whether its provider's terms allow work that runs with nobody present: allowed, ruled out or not clear, judged by one standard for all, with the provider's own words. Civicsmith refuses that work only where the terms unambiguously rule it out *(your ruling)*. In the judging of 22 December none was found to, so none is refused; a few kinds of account are still to be judged, and read "not clear" until then. Where they are unclear, the member is told so and decides.

**Action.** A project can record a determination, send letters and requests, track deadlines, place holds, file, escalate and plan. A member must have joined the project to do these, with one exception: anyone who can see a matter may place a litigation hold on it, and lift it. An action can also be made outside any project, and then every member sees it. Civicsmith refuses to call something a violation when the rule doesn't bind that body, or when it can't tell whether it does. Teams start from letters already drafted, beginning with Oakland's. A draft names its sources and says who wrote it, Civicsmith where no person did. It is offered before anyone has reviewed it, labeled as needing competent review before filing, until a lawyer has reviewed it *(your ruling)*. The label never stops a member from filing, and isn't part of what is sent. "Support for litigation" means helping in someone else's case without joining it *(your ruling)*.

**Leaving and moving.** A full export carries leads shared with a project, and leaves out private ones, telling each author *(your ruling)*. When a team's copy is put back into a new Civicsmith, its founder gets in first, or another present administrator where whoever puts it back names one, with a reason. Every administrator is told *(your ruling)*. Naming the founder takes a reason too. The link they get in with works once, within 7 days. Every file is scanned again there; one already cleared can be used meanwhile. A page whose parts were still arriving says what it lacks, and must be captured again to get them.

## What Civicsmith will refuse that a member might not expect

- **A file no scanner can clear**, such as one with a password, stays out of use *(your ruling)*. The member is told what to try next, and a team can add a second scanner.
- **Marking a document verified when it is held only over `http`.** That needs grade B or better, and such a copy earns at most C. A public archive's copy has the same limit. Such a document can still be used, and released if a scan flagged it.
- **Limiting confidential material later**, where something outside the named projects may rest on it. The refusal always reads "Something outside those projects may rest on this", and adds only what the member can see *(your ruling)*. A member who sees nothing resting on it can guess that a hidden project does; you accepted that.
- **Limiting material that another member also brought in.** The other member made no promise to the source.
- **Removing confidential material under a litigation hold** waits until the hold is lifted, because you ruled that nothing named in a hold is purged. Three removals still go ahead: a court order, a lawful demand, and material that is illegal to hold. The last is a member's own judgment, so the hold is noted on it, and whoever placed the hold and the administrators are told. An old session's note said an ordered removal needs the hold lifted first; I depart from that, since lifting a hold frees everything else it covers.
- **A statement of fact in a case that cites nothing.** Every such sentence, in the account or in what the case says about itself, must be tied to evidence or removed before signing. It may cite what the team did, such as a request it sent, a search it made or what it left out. A team's own reason, such as why it chose the subject, needs no citation and is shown as the team's own words.
- **Undoing another member's work as an administrator.** Only the member who made a connection, source or placement withdraws it. A team's reading guide is different: any contributing member may take it out of the team's, with a reason, and its author keeps a copy *(your rulings)*.

## Details sessions settled, so you can object

**The three I'd look at first**
- **A member may publish an account the assistant drafted without changing a word.** The case says so.
- **When a project deletes a published case for cause, another team that imported it keeps its copy,** marked. A court order against the publisher isn't addressed to them. If the material is unlawful to hold, that team must remove it itself.
- **One member's judgment that two of the team's claims conflict makes a duty for others to settle.** Anyone who sees both sides can settle it in one act, on the record.

**Confidential material**
- A member who is handed material in confidence, or uploads it, may limit the material itself to named projects, not only hide who gave it. That member can open it to the team later. Before leaving, they hand it to another member of those projects, who takes their place; with no hand-off, those projects still read it and nobody can open it further *(your ruling)*. Nothing fetched from a public source can be limited this way.
- A case with an unnamed source gives the day the material came in, never the hour. If the case would be published that same day, the publisher is warned and can wait until the next day.
- A document's original stays as it is after a redacted copy is made, seen by whoever could already see it *(your ruling)*.

**Members' work**
- When the member behind a watch or a sweep leaves the team, it pauses and appears as a to-do. Any contributing member of the project may take over a sweep *(your ruling)*. Whoever removes a member first sees what will pause, and how many pieces of confidential material that member holds.
- **The password is asked again** for approving a signing key, inviting someone, bringing back a removed member, setting what a member may do, opening the join link, and any act that can't be undone. All administrators are told of those that give someone access *(your ruling)*.
- A question asked in a member's own private matter stays in that private project until they make it a team question. When they do, its steps show with it, notes and names included.
- What was dated from a canceled meeting has no date until a member gives one. If the meeting was put off, the date is "undetermined" until the new date is known.
- Every member can read another's stated aspirations. Private notes are read by their author alone, are in no export, and stay unread if the author leaves.
- Any contributing member may erase a guide's words for good, on the same four grounds as a document. The act names them.

**Cases and the public**
- **Being asked how to be named.** A member whose observation a case would use chooses to be credited as the team, the project, their cover, or their handle, and a case can't be signed until they do *(your ruling)*. A later edition keeps their choice for that same observation, and asks again. If the project is hidden from them, being asked tells them that some project has a case coming, never which. The author of a calculation is told the same way that their method note will be published.
- **Seeing your own cover.** Your account shows a member the cover an administrator gave them, so that they know what they choose about. Only they see it, signed in *(your ruling)*.
- If an author has left without choosing, their observation can't be used. Every edition asks again, so a corrected edition may have to drop what a departed member wrote. The owner sees only that no answer came, not why.
- **A case's draft keeps no history in ordinary use:** words written over are gone. Once a litigation hold covers the case, the draft as it stands is kept, and so is each saved version after it, until the hold is released *(your ruling)*. Those versions can be demanded in the lawsuit.
- **Home addresses in a published document.** Where a document in a case has a person's home address printed in it, the house number and street are covered, and the case says that something is covered and why. A member may leave the address visible and give a reason, such as whether an official lives in the district. A member checks each covered copy, since finding addresses automatically misses some. The team keeps the whole original *(your ruling)*.
- **Taking back a response to a published case.** Its sender may take it back before it is listed. The public docket then says that a response came and was withdrawn, with the day, without name or text *(your ruling)*. Whoever sends one is told so beforehand. Where a case has one subject, readers will know who it was.
- **A member's file on a published case's docket** goes there as a copy cleaned of its hidden details, such as who wrote it or where a photo was taken, and the entry says that it is a cleaned copy. The team keeps the original *(your ruling)*. What an outsider sends is published as they sent it.
- A case that has been checked and is waiting to be signed must be checked again if anything it covered changes. One letter the team sends to the subject is enough.
- In a case from a member's own private matter, the owner must state that nothing in it is about a private person. Civicsmith can't check the words itself.
- When an owner chooses to open a hidden project's thinking at publication, it opens as it stood at signing. Later work stays hidden.
- A case prints its signers' own ties, and any ties contributors have already disclosed. A contributor with an undisclosed tie is told privately; the publisher is not.
- A review copy shows the evidence as a member last saved it, with the date. If a source withdraws, all the evidence leaves the copy until an editor draws it again.
- Someone who says they are the subject of a case can't be discarded from the inbox, except by an owner with a reason.
- Strangers may send a published case 5 items an hour from one sender and 60 in all, for each of two kinds. Readers of a review copy may send 20 and 100. These numbers are chosen, not measured.
- A plan lists options that rest on a suspected matter, shown as suspected. An option resting only on a hunch or a declared bias is not proposed.

**Registers and exports**
- Street addresses and telephone numbers in a register are dropped as it arrives, and a member can't overrule that. One inside free text stays.
- No person's phone number is copied out of a document into Civicsmith's own records. Of a home address only the town, the ZIP code and the neighborhood are kept, not the house number or street *(your ruling)*. The neighborhood is worked out inside Civicsmith; where that can't be done it is "undetermined". A captured document itself stays as it came.
- Lists of donors aren't held back: a document that donors' rows were taken from goes whole into a case that relies on it, and a team's full export leaves out no file because it names donors *(your ruling)*. A row from federal campaign reports carries a notice that the law bars selling it, or using it to solicit or for commerce.
- Records about who a source is are never included in a team's export.

**AI**
- When an account's owner switches a use off, that work stops. It doesn't move to another account.
- A team's results from testing an AI are shown to other teams at once. Its name is shown only once it has been checked with that team, which for now is yours to do *(your ruling)*.

Every other decision, with what it costs, is in harvest map §6.

## What comes later

Only what you ruled comes later:

- **After the beta:** publishing at a set time, "working on" notices, team translations, and rebuilding and judging the route a document took to reach the team.
- **After the first full release:** audio, video and discussion-forum formats.
- **When a team asks for it:** the question "If this finding holds, what could we do, and what else would have to be true?" Until then a team opens a plan to get part of the answer, and works out the rest itself.

An earlier version of this page also put off redacting a document inside Civicsmith, the extra file types (mail, calendar and others), fetching through a member's own browser, and a team testing its own unlisted AI. Those were the sessions' choices, not yours, and are withdrawn: all four are in the build.

## What the assistant still needs from you

The test that every AI must pass, and the service that publishes the approved list, are now built. No AI can be offered to members until you make the key that signs the list, and set the pass marks after the first measuring run. That run needs an AI account; OpenAI, your founding provider, comes first. The 23 rules every AI is told are approved, and the run will use them; if it shows that one is misread, the changed rule comes back to you *(your ruling)*.
