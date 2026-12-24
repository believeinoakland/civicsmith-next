> **This page failed its trial (harvest map §6 item 527). At least four of its statements are wrong, row E6 among them. Kept as evidence; build nothing from it.**

# Whether the person who sent a response has taken it back

Places: **T** `task.md`; **D** `packages/slice/docket/contract.ts`; **S** `packages/intake/sources/contract.ts`; **C** `packages/intake/capture/contract.ts`; **P** `packages/slice/publication/contract.ts`; **V** `packages/kernel/provenance/contract.ts`, each with the line where the quotation starts; **K** `canon.md`, with the entry's key. Curly quotation marks hold exact words.

## 1. The question

**Of one response, at the moment of asking: is a withdrawal of everything, by the person who sent it, given after it came, recorded in that person's history?**

It is asked of one *sending*. It is not asked of a document, since one document can carry two people's responses, nor of a person, since a person can send again after withdrawing.

| Answer | Meaning |
|---|---|
| **TAKEN BACK** | Yes: such a withdrawal is recorded |
| **WAITING** | Not recorded, but such a withdrawal of the sender's waits in the inbox |
| **NOT** | Neither, by what the record holds |
| **CAN'T TELL** | The record lacks something the answer needs, and the software says what |

Beside the answer stands a second one, the **hold**: *as far as withdrawals go, may this response, or a receipt for it, be listed now?* The two can differ. Any waiting withdrawal of the sender's holds the listing (rule 4), even one that wouldn't take the response back, and even when an earlier one already has.

| Answer | May it be listed? | May an owner close it as withdrawn? |
|---|---|---|
| TAKEN BACK | No | Yes, though another withdrawal still waits |
| WAITING | No | Not until it is recorded |
| NOT | Yes, unless a withdrawal of the sender's waits | No |
| CAN'T TELL | See 4E: no where a recorded withdrawal may reach it or one waits; else yes | No |

**Terms**

- **Response**: a filing of kind `response`, and before that the inbox item or knock that brought it.
- **Sender**: the *source* (`SRC…`) stated for the arrival that is this response. Not the name in the filing's `from`, and not the member who filed it.
- **Arrival**: one coming-in of a document. The same bytes can arrive more than once, each time from its own giver.
- **Withdrawal**: a source's `withdraw` (`answerAsSource`), or a `ConsentEntry` whose `gives` is `"withdrawal"`. Its `of` is `"everything"`, one detail for one audience, or the confirming of one hostile claim.
- **Given**: when the sender withdrew (`ConsentEntry.given`; `SourceAnswer.at` while it waits). **Came**: when the response reached the team. Neither is when a member filed or recorded it.
- **Close as withdrawn**: the owner's act that the task adds. No contract has it yet.

**Not this fact, though the words are alike:** `withdrawEditions` (the team no longer stands behind an edition); `standing_withdrawn` (the team ends someone's standing); `takeBackFiling` and `taken_back` (a member undoes a filing); `take_back` and `takenBackBy` (an owner takes back a public entry); `declineFiling`, `setClaimAside` (the team's own decisions); a capture request's `withdrawn`.

## 2. The rules

**Order.** Is it a response (1)? Whose (2)? Does a recorded withdrawal reach it (3, 5, 6)? Then TAKEN BACK. Else, does one that waits? Then WAITING. Else, is something missing? Then CAN'T TELL (10). Else NOT. The hold is worked out by rule 4 whatever the answer.

**1. Only a response can be taken back by its sender.** It is “something its author sent to the team about the case” (D 453). A statement is something “said in public elsewhere” (D 454) and a reaction something “anyone else said elsewhere” (D 454): nobody sent them. The task speaks of “the person who sent a response” (T 3), whoever that is: subject, holder of standing or anyone else.

**2. The sender is the source stated for the arrival that is this response.** “A source is the person behind something given to the team” (S 745). “each arrival has its own giver, and to state one's changes nothing of another's” (S 895), and “For one arrival a later statement governs” (S 899). Of an item sent to the docket: “Who gave it is stated as an upload's giver is (`recordGiver`), by the member who filed it” (S 483); until then it has no source. A pulled knock's source “is its sender for good” (S 887).

**3. A withdrawal of everything takes the response back; a narrower one takes back only what it names.** A source answers “to what, or everything about them” (S 1248). “Once a member records the withdrawal the two rules meet” (T 5), and “The withdrawal ends the duty.” (T 8) A narrower one is of its own object: “A consent covers one entry for one audience” (K f5684r). It may be no more than a no to a question, since to withdraw “is also how they decline” (S 1249). A withdrawal of the sender's *name* is open (O1).

**4. It counts only once a member has recorded it. While any withdrawal of the sender's waits, neither the response nor its receipt is listed.** “Their consent or withdrawal enters the source's history only when a member records it” (K vh5cnx). “A withdrawal waiting in the inbox holds any publication that names the source, a scheduled one included, until a member records it” (K jp8djv), whatever it is a withdrawal of. A listed response and a receipt both name whom they are from (`from` in `EntryBody`, P 922 and 955). A filing is barred when its document came “from one whose withdrawal waits in the inbox, until a member records it, for a response and its receipt too” (D 692).

**5. It must be this sender's own.** “The right to be listed is the sender's own, so they may give it up.” (T 13) “A claim that two sources are one person is recorded with its evidence and does not merge their histories.” (K 54kb1a)

**6. It must have been given after the response came.** “the same person may send a response again, which is then owed like any other” (T 13). So a withdrawal reaches what was sent before it and nothing sent after. The order in which things were filed or recorded doesn't matter. A withdrawal's time is “for one that came by the source's secret when it arrived, and else as the member who recorded it states” (S 1289). A response's time is
- the inbox item's `received`, an exact instant, where it was sent as an item or came as a knock;
- else the filing's `states.received`, “the day it came to the team, or was made public” (D 501), as a day where the team is. Never the instant a member uploaded it.

**7. What is public stays public; every later listing is bound.** “A withdrawal binds only later publications.” (K f5684r) So a response may be listed after a recorded withdrawal of everything only if it was sent after it (rule 6). Where that can't be shown, it isn't listed.

**8. A response taken back is not listed, not even as a receipt, and only an owner closes it.** “the response is closed and not listed” (T 3). “The team's record keeps that it came and was withdrawn, and the public docket says nothing.” (T 8) “only an owner of the project closes it, with a reason that members can read” (T 13). Until then it stays on the owner's list, as something to close: “each item a task for the project's owner until done” (K 8p0q9n). The closing must be told apart from every other ending, as “withdrawn by its sender” (T 8). It can't be `takeBackFiling`, which for what is owed is “only as filed wrongly” (D 930). Today's `declineFiling` allows an owed response to be declined “only because parts of it were taken out, or because what the filing stated was expunged” (D 949); the task adds this further ending. Whether it is a new act or a new ground of that one, no text fixes.

**9. Nothing else is a taking back.** Not an act of the team's or a court's, not silence, and not words that no member has recorded.

**10. What can't be told is said to be so, with the reason.** “Undetermined is a first-class answer, and is stated with its reason.” (K 8ghvb1) It never allows closing, which needs a recorded withdrawal, and the response stays owed.

**11. The answer is worked out afresh at each use, and last in the turn in which an entry becomes public.** Withdrawals and givers are recorded in another package, so `FilingSeen`, which “changes with every act on the filing” (D 785), doesn't move with them. A publisher of a case asks “last, in the turn in which the case becomes public” (S 1530); an entry is a publication too (rule 4), and “Until it is public nothing of it is.” (D 1508)

**12. A recorded withdrawal stays.** History entries “stand beside it, and none is edited” (K gd690k). No consent reverses it: “Everything may be withdrawn, never consented to” (S 1264). Only a new sending is owed.

**13. The answer applies to everyone; what is said of the source doesn't grow.** `withdrawalsWaiting` works without sight, “so that a withdrawal holds a publisher who may not see it” (S 1568), and its caller “tells only that one waits” (S 1569).

**What the contracts lack.** `withdrawalsWaiting` tells only of withdrawals that wait: once one is recorded it falls silent, and “the owner could publish it without being told” (T 5). `consents` and `sourcesOf` show recorded withdrawals and givers, but only to a member's session and by its sight, and `docket-placing` has no session. `attributionsChanged` is no sure signal, since it names documents “for which what `attributionOf` answers may have changed” (S 1577), and a withdrawal by someone who had consented to nothing need change nothing there. The sources' tables are ones “no other package reads” (S 8). So `intake/sources` must itself answer this fact for a given sending, without sight.

## 3. Who uses the answer

Two mistakes. **Wrong yes**: said to be taken back when it wasn't. **Wrong no**: the reverse.

| Who, and when | Use | Wrong yes | Wrong no |
|---|---|---|---|
| **The owner's closing** (new), checked at its commit | Allowed only if TAKEN BACK | “a withdrawal recorded by mistake could hide a true response” (T 8) | “a task nobody can ever finish” (T 11): neither listed nor closed |
| **`prepareEntry`, `placeEntry`** for `filing` and `receipt`, before signing and at the commit | Refuse if TAKEN BACK or held | The docket leaves out what it owes | “the team publishes the name and words of somebody who has asked it not to” (T 10), and “Publishing is irreversible.” (K 17htym) |
| **`docket-placing`**, finishing a signed entry alone | Stops the placing. Today it verifies again only “the signature, the key and the ownership” (D 263) | The owner must sign again for nothing | The same harm, with nobody watching |
| **`docketOwes`, `owed`, the To-do `response_owed`**, at each read | If TAKEN BACK, ask for closing, not listing; once closed, nothing | The owner is led to close an owed response | The owner is told to list what must not be |
| **`bars` in `readFiling`, `filings`** | Say why it can't be placed, also once the withdrawal is recorded | Members believe a sender gave up a right | The bar vanishes on recording, and nothing takes its place |
| **The To-do `sign_again`** for a stopped placing | If TAKEN BACK, don't ask for a signature | An entry that should be signed is dropped | The owner is asked to sign what will be refused |
| **`fileToDocket`, `fileFor`, `takeUpResponse`** (`filed_already`), **`suggestResponse`**, and **`setClaimAside`** (`sent_before`), when it comes again | A sending after the withdrawal is a new one | The new, owed response is refused or set aside | The withdrawn sending is owed anew |
| **`restateFiling`** | A response taken back can't be restated into public | A true one is kept off | A withdrawn one is listed |
| **Members reading the record** | See that it came and was withdrawn | Think the subject gave up their answer | Think the team left one out |
| **The sender** | Relies on it | Their answer is suppressed | They are exposed after asking not to be |

If a withdrawal is wrongly said to wait, a listing is delayed. If one that waits is missed, the harm is the wrong no. If one that waits is taken for recorded, an owner closes on something no member has answered for.

Not users: the public docket, its feed and the timeline's published lane, which “gives nothing of the team's own shelf” (D 1963); and the signing of cases, which asks what may be shown of a source behind evidence.

## 4. The cases

Unless a row says otherwise, the filing is a response, not yet public, its sender is stated as one source, and the times are exact.

### A. Which withdrawal, and how far it got (given after the response came)

| # | Situation | Answer | Ground |
|---|---|---|---|
| A1 | None by this source | NOT | 4 |
| A2 | `everything`, by the secret, not yet recorded | WAITING | 4 |
| A3 | The same, recorded (`recordAnswer`) | TAKEN BACK | 3, 4 |
| A4 | `everything`, told to a member in any other way and recorded (`recordWithdrawal`) | TAKEN BACK. It is “never refused for want of a consent” (S 1388). `bySecret` false matters only for dating (E4) | 3 |
| A5 | Narrower (a detail or a confirmation, a *no* to `askConsent` too), not yet recorded | NOT, **held** | 3, 4 |
| A6 | Recorded, of an attribute, the pseudonym or a confirmation, for either audience | NOT, no longer held; owed | 3 |
| A7 | Recorded, of a `name` entry, for `public` or `team` | **Open**, O1 | – |
| A8 | A consent, waiting or recorded | No effect | 3, 12 |
| A9 | The sender's try was refused (`answer_unrecognized`, a bound), or no reply reached them | If the inbox kept it, A2; if not, NOT, and the software can't know of the try. Trying again is safe: “one that repeats a withdrawal still waiting makes no second item, and only its time moves on” (S 1271) | 4 |
| A10 | A member's recording was refused, for whatever reason | As before it | 4 |

### B. Which came first (withdrawal of everything)

| # | Situation | Answer | Ground |
|---|---|---|---|
| B1 | Response, then withdrawal, in whatever order they were filed and recorded; a response filed only after the withdrawal was recorded too | TAKEN BACK, from its first moment as a filing | 6 |
| B2 | Withdrawal, then response: the first ever, or one sent again, in the same bytes or others | NOT, owed. Held while the withdrawal waits, which has no regard to dates | 6, 4 |
| B3 | Response, withdrawal, response | First TAKEN BACK, second NOT | 6 |
| B4 | Then a second withdrawal | Both TAKEN BACK once recorded. If the first still waited, there is one item with the later time, “the last time where a withdrawal was sent again while it waited” (S 1249), and it reaches both | 6 |
| B5 | A letter or email that came before the withdrawal and was uploaded after it | TAKEN BACK | 6 |
| B6 | Told to a member on Monday, recorded on Wednesday as given on Monday; the response came on Tuesday | NOT | 6 |

### C. Whose response

| # | Situation | Answer | Ground |
|---|---|---|---|
| C1 | From the subject, a holder or `other`; whatever the sender claimed; sent by a member of the team from their session | The same rules. One from `other` isn't owed, but is no more to be listed | 1 |
| C2 | Several responses of one sender, to any cases | Each sent before it is TAKEN BACK, and closed by an owner of its own case's project. If the sender meant only one: O4 | 3, 6, 8 |
| C3 | Two people sent the same bytes and one withdrew | TAKEN BACK for that one's filing, NOT for the other's. There are two, since `filed_already` is for one “as the same kind and from the same” (D 606). While it waits both are held, since the bar goes by the document | 2, 4, 5 |
| C4 | The document also arrived with no person giving it, as when it was fetched | By the sender's own arrival. A waiting withdrawal holds it, though `withdrawalsWaiting` passes such a document over because it “names no source, and is not held” (S 1566): that is so of a case, but the entry names the sender. So that function alone isn't enough | 2, 4 |
| C5 | Another source, linked as the same person (`link`), withdrew | NOT, until a withdrawal is recorded for this response's source | 5 |
| C6 | It came as a knock and was filed from its document | The knock's sender, known for good; one secret is one source over all its knocks | 2 |
| C7 | A file cut from an archive | By the archive's arrivals: it has “the arrivals of what they came from” (S 942) | 2 |
| C8 | It stands in place of one listed as received (`inPlaceOf`) | Each is judged by itself | 6 |
| C9 | No person gave any arrival: all were fetched, or stated `no_one` | NOT: there is no source, so nothing recorded can be its sender's. If a person did send it, the giver is to be corrected; where that is refused (`not_given`): O2 | 2, 4 |

### D. What is not a taking back

All leave the answer as it was.

| # | Situation | Why |
|---|---|---|
| D1 | The sender won't have their address public, or was asked to send it again and didn't | It is then “listed as received: its day” (D 1190), which is still a listing |
| D2 | The sender sends a second, different response | Each is owed: “every response the subject sends” (K 8p0q9n) |
| D3 | Their standing is ended | It covers “only future submissions” (K ta9082) |
| D4 | A filing is taken back, declined or marked as pressure; an item is set aside, discarded or returned; an edition is withdrawn, deleted or replaced; an order withholds the entry; the project becomes a counsel matter; the document is limited, opened or put out of use | Acts of the team or a court (9). Any other bar on the filing changes neither the answer nor the closing, which lists nothing |
| D5 | `recordDisclosure`, `sayKnowsSource`, `expungeDetail` | They say who a source is. `mistaken` marks an earlier disclosure, never a withdrawal. A withdrawal whose evidence was expunged still stands, its evidence reading `null` |
| D6 | A `statement` or `reaction` whose giver withdrew | The question doesn't arise (1). The hold while it waits still applies (D 692) |

### E. Where it can't be known

| # | What the software sees | Answer | Meanwhile | What makes it known |
|---|---|---|---|---|
| E1 | **Nobody has stated who gave it** (`unstated`). Everything sent to the docket begins so, since `sendToDocket` takes no secret | CAN'T TELL | Owed, and may be listed: the bar for an unstated giver is “for anything but a response, which its author sent to be shown” (D 692). The owner is told that no withdrawal could be looked for, and why | `recordGiver`, by the member who brought it, or after they have left by any member who may. If the sender is a source already held, that one is named, and its secret then serves here |
| E2 | **It waits unfiled in the docket's inbox.** Its `source` is empty: that field is “for a knock and an answer” (S 553) | CAN'T TELL | Nothing to list. None of `setClaimAside`'s reasons fits: “it is not from them; it is no response to the case; or the same was sent and filed before” (D 434) | A member files it, states its giver and records the withdrawal; an owner closes it. So the record keeps that it came |
| E3 | **The sender asked in words**: a second docket message, a knock's note, a letter, a call. Software can't tell what the words mean, nor who wrote them | As the record has it: NOT, or E1 | No hold: words are “material held in an inbox, never record state” (K vh5cnx), and only a source's `withdraw` holds publication | A member who is satisfied who wrote uses `recordWithdrawal`, citing the item, with `given` as when it came |
| E4 | **The same day, order unknown.** (a) The response has only a day, and the withdrawal was given that day. (b) The withdrawal was recorded by a member, its `given` is the last instant of a day or can't be told from the moment of recording, and the response came that day before it. A member who knows only the day “gives its last instant, or now where it is today” (S 1387), so the hour may be made up. (c) Both at the same instant | CAN'T TELL | Not listed (7), not closed (10), still owed. The owner is told to ask the recorder, who can read the evidence, or the sender | The recorder records it again with the exact instant; or the sender withdraws again, or sends the response again |
| | *Not in doubt:* different days; a response with an exact time after `given` (NOT); a withdrawal by secret, or one stated at another exact instant, after an exact `received` (TAKEN BACK) | | | |
| E5 | **No date for the response**: no item, and what the filing states was expunged | CAN'T TELL if a withdrawal of everything is recorded for the sender, else NOT | Can't be placed (`expunged`) | It is stated anew, or declined as `expunged` |
| E6 | **Several arrivals from different givers**, and the filing rests on a document, not on an item | If the answer is the same for every arrival, that one; else CAN'T TELL | Held if any giver's withdrawal waits. Not listed if any giver's recorded one may reach it (7) | Taken back as filed wrongly and filed again from its item, or a wrong giver corrected |
| E7 | **The caller may not see** the giver, the withdrawal, or what the document was cut from (`originUnseen`) | For that caller, CAN'T TELL; never that no one gave it | The answer without sight governs listing and closing (13) | – |
| E8 | **The giver only passed the response on**; nothing on the filing shows it | The record says TAKEN BACK when the giver withdraws. In truth the author gave up nothing (5) | Not listed. The owner checks this before closing | The right giver stated for the arrival. If the giver acted for the author: O5 |
| E9 | **The sender withdrew as another source**, as by a doorbell secret nobody has connected with this response | NOT, for this response's source | No hold (5) | The same source stated as giver, or the withdrawal recorded for this one too |
| E10 | **Recorded by mistake**: the wrong source, an impostor with the secret, which “proves possession of the secret, never identity” (K 8wv430), or only to note that a source “gave none” (S 1387) | TAKEN BACK: the record shows no difference | Not listed. The owner need not close it; that is what their part and their reason are for (T 13). The evidence of one of everything is read by its recorder alone (S 1332), so the owner asks them | The sender sends again, or a wrong giver is corrected. Otherwise O3 |
| E11 | **Posted before the withdrawal, arrived after it** | NOT: only the coming is kept | Owed. An owner who sees it from the letter can ask the sender | As E4 |
| E12 | **The team's copy was put back from an export.** Filings and closings are there; of the sources' tables “none is ever exported” (S 144), and who gave a document “is not known here and never will be” (V 319) | One closed before stays closed. Any other from before: CAN'T TELL, never NOT | As E1. The owner is told that an earlier withdrawal may have been lost | The giver, where it can be stated, and the withdrawal recorded anew |
| E13 | **Its document is gone.** `sourcesOf` refuses it | What was recorded still holds; whether it can still be asked is O6 | Can't be placed (`document_gone`). One already closed stays closed | O6 |

A package that can't be reached is no answer: it is never read as NOT, and nothing is listed on it (10).

### F. By how the filing stands, once a withdrawal reaches it

| # | Stands | What must be true |
|---|---|---|
| F1 | `to_place` | WAITING: barred. TAKEN BACK: barred, and an owner closes it (8) |
| F2 | `placing` | Not public yet, so the placing stops for both (11). If TAKEN BACK it is then closed, not signed again |
| F3 | `record_only` (from `other` alone) | Never public, and can't be restated so. It is closed too: “When the person who sent a response takes it back before it is published, the response is closed and not listed.” (T 3) That makes no exception for one that isn't owed |
| F4 | `placed`, `received` | TAKEN BACK, but the entry stays and nothing is owed (7). The text behind a receipt is never listed. If the withdrawal was given before the listing and recorded after: O7 |
| F5 | The same, with `takenBackBy` set | “one the docket owed is owed again” (D 745), but listing it anew would be a later publication: not listed (7), and an owner closes it, since “The withdrawal ends the duty.” (T 8) |
| F6 | `declined`, `taken_back` | Settled; nothing to do. If one taken back is “filed again from its document” (D 646), it is the same sending with the same answer |
| F7 | Closed as withdrawn | Not owed, not placeable; members can read who closed it, when and why. It still rests on its document: `restingReader` names each filing “that no member has taken back” (D 1953), and the sender did this. Whether it still contests the edition: O8 |

### G. What each act does to the answer

| # | Act | Effect |
|---|---|---|
| G1 | The sender withdraws everything by secret | NOT → WAITING. TAKEN BACK stays, and is held as well. No change where the giver is unstated |
| G2 | `recordAnswer`, `recordWithdrawal` | Worked out by rules 3 and 6: TAKEN BACK, NOT or CAN'T TELL. Recorded twice: no change, save that a later `given` reaches later sendings. `recordWithdrawal` doesn't end another that still waits |
| G3 | Discarding or expunging a waiting withdrawal | Impossible: it “cannot be discarded” (S 688), and “A source's answer cannot be expunged.” (S 1691) |
| G4 | A consent recorded afterwards | None (12) |
| G5 | `recordGiver`, the first statement | CAN'T TELL → any. TAKEN BACK at once if that source had withdrawn everything since the response came |
| G6 | `recordGiver`, a changed one | Worked out anew: the new giver's withdrawals count, the old one's don't. While one waits, nothing is freed: that source “stands behind it until the withdrawal is recorded, whatever is stated of its giver meanwhile” (S 1567). A closing already made isn't undone: O3 |
| G7 | The response is sent again | A new response, NOT once its giver is stated. The old one stays TAKEN BACK. `filed_already` must not refuse it, nor is it `sent_before`: that refusal stands only against a filing “nobody has taken back” (D 606), and the task has the new one “owed like any other” (T 13) |
| G8 | `fileToDocket`, `fileFor`, `takeUpResponse`, `pullItem` | None. Interrupted and called again: the same filing, the same answer |
| G9 | `restateFiling` | None by itself. A corrected `received` day may change the order where there is no item. Changing `from` changes nothing (2) |
| G10 | `placeEntry` | Refused if TAKEN BACK or held. A withdrawal that arrives after the entry is public finds F4 |
| G11 | `placeEntry` of a `take_back` | None on the answer; then F5 |
| G12 | The owner's closing | The answer stays TAKEN BACK and the duty ends. Asked again: already settled. Interrupted before its commit: still to close. If the owner does nothing it stays unlisted and on their list, with no time limit. It touches no later sending |
| G13 | `expungeFromDocket` on the filing | None on what the sender did. Before closing: E5 where the date is lost; else an owner closes it as withdrawn or declines it as `expunged`. After closing: “A filing keeps its id, its case, its edition, its kind and how it stood” (D 1860) |

A withdrawal removes nothing from the team's record: “Material is added, not removed, save by purge and expunging.” (K nnapet)

**Who must learn of a change:** the owners of the case's project, by the To-do, `docketOwes` and the bars. The recorder can be any member who holds contribute and may see the source, so the software can't count on them to tell the owner. An answer shown or stored earlier may be out of date. Nobody outside is told.

## 5. What is open

| # | Question | Cases | What the texts say | What would settle it |
|---|---|---|---|---|
| **O1** | Does a recorded withdrawal of the sender's *name* alone take the response back, or bar its listing? | A7 | It names one detail (3) and binds later publications (7). A response is “public whole, under the name they give, or not on the docket at all” (D 345). But a response isn't listed on a consent: the bar for a person whom nothing allows showing is “for anything but a response” (D 692). Owed and unlistable is what the task turned down (T 11). Which name was withdrawn is told only to the entry's readers | A ruling: closes it, bars it, or neither. Until then show the owner that it is there and don't list, only because a listing can't be undone |
| **O2** | How does a sender take back a response for which no source can be stated? | C9 | A withdrawal needs a source's history. `recordGiver` refuses an arrival that was fetched. The task has the closing follow a recorded withdrawal | A place to record it, or a ruling that the owner's closing is the record there |
| **O3** | How is a mistaken withdrawal, or a closing made on one, put right if the sender doesn't send again? | E10, G6 | The one remedy given is a new sending (T 13). Nothing marks a withdrawal as mistaken, lists over one, or reopens a closed response | Such acts, and whose they are; or a ruling that there are none |
| **O4** | How does a sender take back one response and nothing else? | C2, E3 | `of` can't name a response. `everything` takes back their other responses and consents too | A withdrawal that names a response, or a ruling that `everything` is used |
| **O5** | Whose withdrawal counts where one person sent it for another: a lawyer, a clerk, a successor in office? | E8 | “The right to be listed is the sender's own” (T 13), yet it is “The subject of a published case” (T 5) who has it, and that may be an office | A rule on who may give up the right |
| **O6** | Can a response be closed as withdrawn once its document was expunged? | E13 | Withdrawals stay in the history, and the task excepts nothing. But `sourcesOf` refuses the document, and no text says that its giver is still told to another package | Whether `intake/sources` goes on answering this fact for a document that is gone |
| **O7** | If the withdrawal was given before the listing and recorded after it, must the owner take the entry back? | F4 | It binds later publications, and this was one. An owner may take the entry back; no text says they must, and what was public “is not unsaid by taking it back” (D 1523) | A ruling on that duty |
| **O8** | Does a response closed as withdrawn still contest the edition? | F7 | The feed says that a filing no longer does “having been restated or taken back” (D 1899), which this is neither. “a contesting response prompts a re-evaluation notice” (K 3r4djs), and the record keeps the response | Whether closing sends `contests` with `stands: false` |

## 6. Where the two pages differed

| Difference | Decided |
|---|---|
| Asked of a filing (one), or of a sending, filed or not (two) | A sending: the task speaks of “the person who sent a response” (T 3), and what was withdrawn before filing must be judged alike afterwards |
| One answer (one), or an answer and a separate hold (two) | Separate. In one, a narrow withdrawal that waits, or one given before the response came, reads as WAITING, though recording it takes nothing back |
| Same instant: can't tell (one), open (two) | Can't tell: the software can't see the order, and rule 10 covers that. The rule for equal instants (S 1294) is about consents |
| Same day, member's date: always in doubt (one, two) | Narrower than both: only where `given` may be the stand-in that S 1387 prescribes. Otherwise the stated instant counts (S 1289) |
| Order unknown: not listed (one), no bar (two) | Not listed: a recorded withdrawal binds later publications, and the exception for a later sending isn't shown |
| `name` withdrawn: don't list under it (one), leave it to the owner (two) | Open whether it bars; one's rule kept only as a caution. Both missed that D 692 excepts responses |
| No person gave it: NOT (one), open (two) | The answer is NOT; how such a sender could withdraw is open (O2) |
| `record_only`: whether closed is open (one), told only as not owed (two) | Closed: T 3 has no exception |
| Several arrivals: a full rule (one), the owner says (two) | One's, put as a single rule |
| Closing: a further ground of `declineFiling` (one), a value of its own (two) | No text fixes the form, only that it reads as withdrawn by its sender |
| Same bytes from two people, while one's withdrawal waits: both held (one), not said (two) | Both held: the bar in D 692 is on the document |
| Document expunged: open (one), can't tell (two) | The fact stands; whether it can still be asked is open (O6) |

**Only one page had:** the copy put back (E12), the re-evaluation feed (O8) and `restingReader` (F7), from two; the date lost by expunging (E5), what isn't a taking back (D1, D2) and the late letter (E11), from one. Their grounds hold.

**Dropped:** two's open question whether an unfiled item may be ended as withdrawn. The texts give it a way (E2); a shorter one would be a new wish, not a doubt about the fact.
