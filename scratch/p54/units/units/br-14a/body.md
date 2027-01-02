**Every owner of a project agrees to a prepared case before one of them signs it** (item 1247; notices unit 14a, to Bob's item 1090, `zsh6r9`). Until now one owner could prepare, sign and publish alone. The screens are unit 14b; between the two, a project with several active owners can publish nothing.

## What it does

- **Who is asked:** the project's owners whose membership is active, but for whoever prepared the case, who agrees by signing. It is worked out at each look, so an owner added is asked from then on, and one who left or is inactive isn't. A sole owner is asked nothing.
- **`agreeToCase`** and **`withholdAgreement`** (`slice/case-preparation`): an owner agrees to one prepared case by its id, or says what they object to; to take an agreement back is the same act as not to agree. No key and no password, since nothing is published by it. Refusals: `agrees_by_signing`, `not_held`, `case_unseen`.
- **An agreement ends with its case.** A prepared case has one text for good, and whatever it rests on voids it; prepared again, everybody is asked anew. The draft's words change nothing.
- **What is shown:** `PreparedShown.owners` (agreed, objects or asked, and since when); to owners who may see all of the case also the objections, and the bar and each finding against it, judged over the prepared text (`readPrepared`), and who of the others can't see all of it (untold where the case states an act or a determination, which only that owner's own call can tell).
- **No signature without all** (`slice/case-signing`): `ownersAwaited` is asked in the turn that records a signature, before each part of a file that is carried, and in the turn that publishes. `owners_not_agreed` refuses the first and stops the rest; the consumer writes the stop within the hour, and any act of the signer's at once. `whatToSign` tells whom the case awaits, and `openRequests` shows every owner the requests for comment still open.
- **Signed again:** a signing that is over, its hours or an agreement gone, stands in no new one's way, though its stop isn't written yet; the new one writes it.
- **What is told:** a To-do to each owner asked; a Status to the others when one objects, without the words; a To-do to the preparer once all agree.
- **Kept:** two tables, a row for each act, never changed, and the objections apart, so that `expungeFromPreparation` removes them for good. Both are exported. In a copy put back the case is void and who had answered stays.

## Decisions of the session, under Bob's delegation, none his words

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

## For the canon

- `4jh774`, `slice/case-preparation`: it also holds the owners' agreement: `agreeToCase`, `withholdAgreement`, `ownersAwaited`.
- `6b2qe8`, `slice/case-signing`: it signs and publishes only while every owner agrees.
- `zsh6r9`, to add: "An owner who may not see all that a case rests on can say what they object to, and can agree once it is shared with them or left out." And: "One taken back once the case is signed stops it, though it is given again; it is then signed anew."
- `cg6zej`, among its acts: "Agree to this case; Don't agree, and say what you object to."

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
