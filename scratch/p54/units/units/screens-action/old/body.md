# The action screens

The action screens are brought up to today's contracts, and Matter gets what it lacked at an escalation's stages. (Item number: to be asked for by the coordinator.)

## What changes for a member
- No member says that a rule was broken. An action, a letter and a counsel packet carry Civicsmith's own statement, whole or not at all (items 990, 991, 995, 1107). Nobody can write in the blank that holds it, and an account begun from the record has that blank in place of the words. Words that accuse are named at their sentence, with what to write instead.
- Each statement names its determination and the documents it was worked out from, and what Civicsmith states now where that has changed since. Another team's case is named with its edition and what that team has at stake, and a letter says whether a finding is shown to be theirs.
- What went with a passage removed from a letter, or with a document, is said wherever something may lack it: who holds an office, offices suggested, dates, events, rules, determinations, a packet, a letter sent.
- A kind of action goes by what the team's places call it. A law offered tells on what day it was read.
- Work that was asked for and isn't done stands beside its button on Action and Start and send, and beneath the form on Brief counsel.
- The file of a counsel packet names no member but as its stamp does, and gives no reason why a rule has no statement or a blank no value. Before, it gave both, against `exportPacket`'s promise. The file of a letter waits until every document it names was read.
- Where a search finds offices but not the one meant, a new one can be entered.
- Matter: an action is attached to the stage an escalation stands at, after what would refuse it is told, beside the offices that oversee the one that acted. At legal tools the kinds that the places know are listed by how careful to be. The office's replies are judged. An action is started from there.

## What was set aside, and what can't go (item 1250; Bob's item 1228)
- **A refused statement says which it is and why.** Before an action is started, each of Civicsmith's statements that can't go on it stands whole beside its reason, with the part of the rule, the documents in its way, and the way on: leave this one out, open the determination, or the project's case where it is a case that lacks. Before, a code alone was told, for all of them together.
- **What was set aside stands apart** on Action (proposals), on Matter where an act is set beside rules (comparisons) and on Case (drafts of the account and of what changed, and sentences pointed out), and on Docket (what was suggested as a response, which can still be filed): folded beneath those still open, counted, marked where it is machine work, with who, when and why; it can still be taken up, and one taken up since says so.
- **Suggestions that name something gone can be removed,** all at once, on the same three pages. Nobody can be shown one, so the page says that it can't tell whether there are any, that those set aside or taken up go too, and that they don't come back; and that one which also names something hidden from this member stays, for a member who may see that.
- An action attached to an escalation goes by its name and kind.

Decisions of the session: (a) the removal is offered always, also where nothing is shown. *Tradeoff:* one more line on each page; else words that nobody can see could be removed by nobody. (b) Matter asks for the project's comparisons alone, where it read the team's first 50 and showed those of the project among them. (c) Docket reads what was set aside for the case's project, and for whoever may not see that project the team's. *Tradeoff:* two reads; else, once the team has set 200 aside, one set aside today would be shown nowhere.

## Technical decisions
1. A kind's `label` goes before the product's own word, also for the product's three kinds. *Tradeoff:* a label isn't translated.
2. How current a law is stands with its day in sight, as on Help, without the place's name. *Tradeoff:* two places that say the same give one mark.
3. In a choice, which has no room for a mark or a note, both stand once beneath it. *Tradeoff:* they stand apart from the one they are of.
4. A plan's date tells what went by the plan's `removed`, which is of all its options. *Tradeoff:* it may tell of something that another option lacks.
5. Theories asked for are found by the packet's project, else by the first thing it is about. *Tradeoff:* of a packet with no project, those asked about its other things aren't shown.
6. The language of a hold notice begins as English, since the words it begins with are. *Tradeoff:* whoever writes in another changes it.
7. Every action of the project that isn't there yet can be chosen to attach, and the program says at once which can't be. *Tradeoff:* a long list, but none tells which rest on an earlier determination of the same line.
8. What an attachment at the last stage would be refused for is asked with every rule pursued, and the member says in the form which it is about. *Tradeoff:* a refusal by a rule would be told only at the press; the program has none but that a rule is named and pursued.
9. "Start a letter" leads to Start an action for the project, where the determination is chosen again. *Tradeoff:* one more choice; that page takes no determination by its address.
10. The legal tools stand with their name and how careful to be, without where each is filed. *Tradeoff:* that is told only by Start an action, for the office chosen.

## How it was looked at
Every screen of `ui/action`, and Matter at notifying the office, legal tools, judging its response and political accountability, was drawn in Chromium in the real shell, over made-up answers, at 1280 and 390 pixels, and three of them dark. Not drawn: Start and send for an option of a plan, Start an action once it is started, a request once it stands, a packet for a defense. `ui-drawings.md` says where they differ from the design.

---

# Beneath the screens: three units in one

Three finished units in one, so that the packages they share are checked once: which act a published case speaks of, in the case (item 1157); every owner agrees before one signs (item 1247); and, of item 1250, on a docket somebody may say where anybody can get a document, what was set aside is told, and what names something since gone can be removed. It stands on pull request 1288.

## Item 1157: a case says which act it speaks of

A published case says exactly which act it speaks of, as data as well as in words (item 1157, `s4een1`, `bcw5xd`, `jehzrp`, `cg6zej`): the second half, in the case. Design and "Must act": docs/engineering/slices/port/owed/act-named.md.

- A case carries `act.named`: kind, days, what the act concerned, the other parties, the larger event, and their published numbers. Its words are made of that alone, and the open checker makes them again. A case whose words say another act than its data doesn't recreate.
- The checker tells which acts of two cases are one, by published numbers (`--other <case document>`).
- Another team's accepted case now serves for a letter where the numbers settle that the act is the same; tested from a case file brought in to the letter.
- A case that states an outcome isn't ready while what it says of the act would fit another act of the record, compared in the zone in which the act is told and with each larger event that the other's papers give. Its owners are told which details are missing, which acts it would fit, and the ways on: a document that gives the detail, joining two events that are one, or taking the act out. Without an outcome they are told, and nothing waits.
- A review copy tells an act by its office alone where any detail of it was read in a document that wasn't public and that nobody has looked through (flaw n6swc2pq4).

Decided by the session that built it, none of it Bob's words, for him to overturn:
1. A prepared case is void once what it says of an act comes to fit another act of the record, or what the record gives of the act changes; another act that a detail tells apart changes nothing. An act's data says that it is told whole only where another team's case could be known by it: awards, renewals, terminations and expiries of a numbered contract. *Tradeoff:* there a reader can still infer that the team holds a detail it doesn't tell; else no other team's case could serve.
2. A paper that alone gives a detail, such as a contract's number, isn't put into a case by itself. *Tradeoff:* the case waits until a member cites it; else a case would publish a document that nobody chose.
3. In a review copy one such paper takes the whole act but its office out of sight, and not that detail alone. *Tradeoff:* the reader is told less until somebody has looked through it.

- **Read once more:** the zone by which two acts are compared, the larger events and "a person". A case is asked whether it moved in the zone in which it told the act; another act that its papers put within several larger events is held to each; "a person" fits only another person. No fault found.

## Item 1247: every owner agrees

**Every owner of a project agrees to a prepared case before one of them signs it** (item 1247; notices unit 14a, to Bob's item 1090, `zsh6r9`). Until now one owner could prepare, sign and publish alone. The screens are unit 14b; between the two, a project with several active owners can publish nothing.

### What it does

- **Who is asked:** the project's owners whose membership is active, but for whoever prepared the case, who agrees by signing. It is worked out at each look, so an owner added is asked from then on, and one who left or is inactive isn't. A sole owner is asked nothing.
- **`agreeToCase`** and **`withholdAgreement`** (`slice/case-preparation`): an owner agrees to one prepared case by its id, or says what they object to; to take an agreement back is the same act as not to agree. No key and no password, since nothing is published by it. Refusals: `agrees_by_signing`, `not_held`, `case_unseen`.
- **An agreement ends with its case.** A prepared case has one text for good, and whatever it rests on voids it; prepared again, everybody is asked anew. The draft's words change nothing.
- **What is shown:** `PreparedShown.owners` (agreed, objects or asked, and since when); to owners who may see all of the case also the objections, and the bar and each finding against it, judged over the prepared text (`readPrepared`), and who of the others can't see all of it (untold where the case states an act or a determination, which only that owner's own call can tell).
- **No signature without all** (`slice/case-signing`): `ownersAwaited` is asked in the turn that records a signature, before each part of a file that is carried, and in the turn that publishes. `owners_not_agreed` refuses the first and stops the rest; the consumer writes the stop within the hour, and any act of the signer's at once. `whatToSign` tells whom the case awaits, and `openRequests` shows every owner the requests for comment still open.
- **Signed again:** a signing that is over, its hours or an agreement gone, stands in no new one's way, though its stop isn't written yet; the new one writes it.
- **What is told:** a To-do to each owner asked; a Status to the others when one objects, without the words; a To-do to the preparer once all agree.
- **Kept:** two tables, a row for each act, never changed, and the objections apart, so that `expungeFromPreparation` removes them for good. Both are exported. In a copy put back the case is void and who had answered stays.

### Decisions of the session, under Bob's delegation, none his words

1. **An owner who may not see all of a case can't agree until it is shared with them or left out;** they can object. `zsh6r9` says "having been shown the same text". *Tradeoff:* somebody has to share it first.
2. **An agreement taken back after the signature stops the publishing for good,** though it is given again: `zsh6r9`, "then stops". *Tradeoff:* one more signature.
3. **Prepared again, everybody is asked anew,** also where only the time differs. *Tradeoff:* many small causes void a case.
4. **An owner who left or was inactive and is back had agreed to this very text, so that stands.** *Tradeoff:* they aren't asked whether they still think so; they can take it back.
5. **That an owner objects is told to every member who has joined; what they object to, to the owners who may see all of the case.** The words may quote it. *Tradeoff:* a member sees a disagreement without its reason.
6. **Of a case void or published, who had answered is told and no objection's words,** as with the case's text. They stay in the record until expunged. *Tradeoff:* whoever prepares it again has to have read them before.
7. **`asked` never says why an agreement is still awaited.** So unit 12a (items 1239 and 1244) adds one refusal, told to that owner alone, and changes nothing else that is shown.
8. **The To-do that all agree is raised by `slice/case-signing`,** which alone knows that the case is signed already, and not by `slice/case-preparation` as the design had it.
9. **`ownersAwaited` answers whose agreement is missing,** where the design had `ownersAgreed`, a yes or no: the same answer serves `whatToSign`.
10. Only the publisher says that they have no undeclared tie, as before (`ebenw9`).

Item 1223 (the owners choose a case's rules) fits: the rules are the draft's words, so a change to them leaves the prepared text and its agreements as they are and is said by `draftMoved`; a determination or a list that moves voids the case, and the agreements end with it.

## Item 1250

**1. Where anybody can get a document, on a docket (`6mfsp9`; items 1204, 1216 D).** Until now a paper that Civicsmith didn't fetch from an open address counted as not public on a docket, and nobody could say otherwise. Whoever files or brings a document that the team adds (an outcome's, a disclosure's, an owner's own) may now say, in place of what it prints of anybody's home, that anybody can get it, and where: a web address, or an office that gives it to anybody who asks. It then goes as it is, as in a case.
- **On whose authority. No ruling of Bob's speaks of a docket; that it holds there is a session's reading, for him to overturn.** What it rests on, all said of a published case:
  - item 1207 (29 December 2026): "If the original document included personalized information about people was public then there's no justification for hiding that information in a published case.";
  - item 1216, D, on what somebody else put online: "agreed, though a member's confirmation isn't necessary". That a member may say where anybody can get a document that isn't found to have been public is itself a session's reading (1216, reading 3; 1204, decision 3);
  - item 1218: "a home address that a public document itself prints may be left in sight in the case's copy of the document."

  *Why on a docket too:* it stands beside the case, is as public, and shows documents by the same rule. *Tradeoff:* one member's wrong word, which nobody checks but the owner who signs, puts a private person's home address, or a list of people by race or age, on the public docket for good; it can't be called back. Without it, a public paper that somebody handed in can't be put there as it is.
- Civicsmith checks neither. An owner is told who said it, and where, before they sign (`publicBy`), as for a photo and as a case does it.
- The entry's text doesn't say by whose word a document goes. So what the owner was told goes along with their signature (`placeEntry`, `publicBy`), and where another word holds by then the entry is refused and prepared again (`entry_differs`). Before, somebody could say "anybody can get it" after the owner had looked and before they signed, and they signed without hearing of it. The same holds of a photo's mark.
- Such a word opens no private link. Where a copy goes in the original's place, a link that holds a key, or by which somebody shares a file of theirs, is still named by its site alone, unless it is the very address that the member says is open to anybody; so in a case too (`slice/case-checks`), stricter than item 1204, decision 6. *Tradeoff:* a reader must ask the team for the link, though the document can be had elsewhere.
- Once another document is chosen in the form, what was said of the one before is asked again.
- The one told is the member who first said it of that document: whoever restates the rest later only repeats it. Of an owner's own document it is the owner who signs.
- What the record itself shows to have been public needs no word, and none is told. A photo's areas are still its marks' to say.
- Of what was signed, the list of placings says that it was public by the signer's word, not where. *Tradeoff:* the place is told before the signing and not kept after it, since nothing there could remove it again. Of a filing it stays with the filing.
- Mended with it: that list gave only two of the answers a member may give (`none`, `covered`), though a document that was public goes whatever is said of it.
- Asked on the forms of `ui/case`, and shown on the filing and before signing.
- A statement made elsewhere and a response are as before: they say what they tell of a home, and go as they were sent.

**2. What was set aside (items 1228, 1229; `b386fv`), asked by Port B.** `openDraftings`, `openActionProposals` (`slice/action-dates`) and `openComparisons` answer, with `aside`, what was set aside, with who, when and why, and take `about`, as the reads of pull request 1282. Each accepting act takes up one that was set aside, judged anew, and both acts are told from then on. The three acts of setting aside are reversible now, and their words say so.
- *Who sees one:* whoever may see all that it rests on, as with an open one; one made in a run over a project, that project alone; one whose words were expunged, nobody.
- In `slice/action-dates` one that names a thing since gone is told to nobody, set aside too, by that package's rule for open ones. *Tradeoff:* a member who remembers it doesn't find it; telling a thing gone from a thing hidden would tell of the hidden.
- There the words of one taken up after it was set aside stay with it, and go in an expunging with the words that the taking up wrote. In `slice/determinations` the reason goes when a document that the comparison names is expunged.

**3. Suggestions for a draft whose ground is gone (`neeqbgg9j`; `d5kpaf`, `2tmbhk`).** A suggestion of words that cites something since removed was shown to nobody and couldn't be named in an expunging, so its words, which may quote what was removed, stayed for good and went out with an export. An expunging may now name every such suggestion of a draft at once (`proposals_of_gone`), open, set aside or taken up, with a ground, a reason and the hold's check as any other; why it was set aside goes with it. Decisions of the session:
- It stays a member's act, on a ground; nothing removes them by itself. *Tradeoff:* until a member does it, the words stay.
- No id is wanted, since nobody is shown one. Naming one by its id is refused as before, and doesn't tell gone from hidden.
- One that also names a thing hidden from the member stays, and they aren't told; somebody who may see that thing can remove it.
- "Gone" is what not even whoever sees the whole record can see: also a bias statement no longer in force, a conflict no longer told of, or an argument taken out of an answer. What can't be told is never taken for gone.
- **What may come back loses its suggestions for good.** A conflict that was dismissed can be raised again, and a bias statement adopted again. A suggestion that named it, removed in between, doesn't come back with it: it has to be proposed anew. *Tradeoff:* else its words couldn't be removed as long as anything might return, which is always.
- `slice/case-checks` tells it, through `slice/review-copies`. `ui/case` offers it here.

**4. Before an action is started (`n7jtqhner`; `xqks2a`).** `beforeStarting` of `slice/action-dates` says of each thing it would be refused for what it concerns and why, as the act itself does, and no longer a bare code: so which statement of Civicsmith's can't go on the action, and the reason. `ui/action` shows it here.

**5. The same for comparisons and for what is proposed for an action (`n38vdrv8e`, `n816kt1ft`; `d5kpaf`).** Decisions of the session, in the form of part 3:
- `expungeFromDeterminations` takes `comparisonsOfGone`, a project: all of its comparisons, open, set aside or drawn on, that name something since gone, as an act that only a document since expunged told of. A document that was expunged is still named there to whoever could see it, so a comparison that names only such a document is shown as before, and goes by its id.
- `expungeFromAction` takes `proposalsOfGone`, an action: whatever was proposed for it and names something since gone, a letter taken back or a law taken off the action's list too.
- **Here too what may come back loses for good what was proposed on it:** a law or a claim taken off an action and put back later, or a rule of a profile that a later release has again. What was removed in between isn't restored.
- Removing a letter's words takes with it what was proposed about that letter, open or set aside too, not only taken up. *Tradeoff:* a proposal whose own words were harmless goes with it, and nobody is told that it did.
- What also names a thing hidden from the member stays, and they aren't told. Where nothing goes the act is refused (`nothing_there`), so whoever repeats one that was interrupted leaves this out.

**6. A refused statement tells its portion (`ntj47tvbf`; `xqks2a`).** Of two statements on one rule the refusal, and so the preview, says which portion each was of; of a whole rule nothing is added.

## What the three do together

- A prepared case that is void because what it says of an act comes to fit another act ends its owners' agreements with it, as any other void does; prepared again, everybody is asked anew.
- Nobody is asked to agree while a case states an outcome of an act that isn't told apart: it can't be prepared until then. Where it states no outcome, each owner who may see all of the case reads the notice beside the text (`readPrepared`), and which other acts they may see.
- **The owners' agreement is for a case, and not for its docket** (`zsh6r9` speaks of what a case holds). So with several owners one of them alone can still put a document on the public docket as it is, by a word of their own that anybody can get it.

Mended in the join: the acts that set a suggestion, a comparison or a proposal for an action aside are reversible now, and are no longer worded as acts that can't be undone.

## For the canon

- `s4een1` / item 1157: its "Not built" is out of date once this is on main.
- `4jh774`, `slice/case-preparation`: it also holds the owners' agreement: `agreeToCase`, `withholdAgreement`, `ownersAwaited`.
- `6b2qe8`, `slice/case-signing`: it signs and publishes only while every owner agrees.
- `zsh6r9`, to add: "An owner who may not see all that a case rests on can say what they object to, and can agree once it is shared with them or left out." And: "One taken back once the case is signed stops it, though it is given again; it is then signed anew."
- `cg6zej`, among its acts: "Agree to this case; Don't agree, and say what you object to."
- `6mfsp9`: its last sentence ("And on a case's docket nobody can say where anybody can get a document, so one that isn't found public counts as not public there.") goes. In its place: on a case's docket too, whoever files or brings a document may say where anybody can get it; it then goes as it is, and an owner is told who said so, and where, before they sign.
- `d5kpaf`, to add: "Suggestions that name something since gone, which nobody is shown, can be removed all at once. What was removed doesn't come back though the thing does."

## Readings that Bob should be told

None of these is his word; each is for him to overturn.

1. On a docket a member may say that anybody can get a document, and it then goes with every home address in it (item 1250, 1). His rulings 1207, 1216 and 1218 speak of a published case. One wrong word can't be called back, and one owner's signature is enough.
2. An owner who may not see all of a case can't agree to it until it is shared with them or left out; so it can't be published meanwhile (item 1247, 1).
3. An agreement taken back after the signature stops the publishing for good, though it is given again (item 1247, 2).
4. A case with an outcome waits while what it says of the act would fit another act; and a paper that alone gives the detail isn't put into the case by itself (item 1157, 2).
5. Removing what names something gone is for good, though the thing may come back (item 1250, 3 and 5).
6. Until the screens of unit 14b are there, a project with several active owners can publish nothing.

## Notices

Closed: the 53 of `ids.txt`. Open stay `n75yfta4w` (with unit 12a), `n1xykp2kn`, `n0p9zqa7s`, `n65asyv7n`, `nmvnje1z7` and `nt3m7c9rt`. What the screens must still show: "Must act" in `docs/engineering/slices/port/owed/` (`br-14a.md`, `set-aside.md`, `act-named.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
