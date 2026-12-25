export const pkg="slice/docket"; export const file="slice-docket.ts"; export const source="docket";
export const head=`
The contract of \`slice/docket\`: what comes to a team about a case it published, once a member files it. What members file is the team's record, seen by members and never published by itself; and of each filing this package keeps who it is from, which document it rests on, how it came, how it stands, and whether it may go out in public. No act here changes a signed edition, places anything in public or makes anything evidence.

What others send, and what the assistant suggests, wait in \`slice/docket-inbox\`, which files each by the one way there is (\`foreseeFiling\`, then \`fileFor\`). What an owner signs, a filing's entry among it, and all that the public docket still owes, are \`slice/docket-signing\`'s, which asks this package whether a filing or a document may be published (\`mayPublish\`). Both stand above this package. The public docket itself, what a court order withholds and what was deleted as unlawful to hold are \`slice/public-docket\`'s, the published editions \`slice/publication\`'s; reading a docket without an account is \`slice/public-read\`'s; and whose a document was, and whether they withdrew it, are \`intake/sources\`'. A re-evaluation, a plan's checkpoint and a litigation hold are made by the packages that keep those, from the feeds here.

It lives in the meaning scope. A published case is public, so every member sees what was filed on it, whatever they may see of its project; the project is named by its id alone, as the signed case names it.

Rule: who sees a filing. A filing that rests on a document the call may not see answers as one that does not exist, and is in no page, no count and no item. One whose document is no longer held is seen as that document last was. The document is the one in force: a redacted copy that took the first one's place, once there is one (\`restateFiling\`). Where that copy was purged, nothing says any more who could see it: the filing is then seen as the first document is, and what was said on the copy, all that it states now among it, is told to nobody until a member states it anew on another copy.

Rule: how a response came. Of each response is kept the one arrival by which its document came to the team, chosen as it is filed and never after, or that it can't be told. An arrival fits where it may have reached the team on the day the response came or since, and no other filing of the same document on that edition came by it, but one taken back. Each counts, one that a member says no person gave too, since who gave one may be stated otherwise later; and one by which the only other filing may have come, of which that isn't known, fits and is never taken for the only one. Where the team made a redacted copy with the same bytes, or cut the document from one, as a file of a redacted archive is, what the copy's original came by never fits, and is neither counted nor told of; but for a file that the original archive is known to have held too it is one like any other.

| What there is | What is asked | What is kept |
|---|---|---|
| somebody sent it to the docket (\`slice/docket-inbox\`) | nothing | the arrival of what they sent, whatever else fits |
| one arrival fits, when it reached the team is known, and no other can be hidden from the member | nothing | that one; or that no person gave it, where none can have, as when it was fetched |
| several fit, no other can be hidden, and no person can have given any | nothing | that no person gave it |
| any other case in which the member can be told of an arrival: several fit, or none does; when the only one reached the team isn't known, or whether the original of a copy came by it; or there may be others | the filing is refused (\`ArrivalUnclear\`), and the member names one of \`arrivalsToName\`, or says that they can't tell | the one they named, though another filing came by it or it is of before that day, as where one letter is of two people; or \`not_told\` |
| there may be an arrival, and the member can be told of none | nothing, since there is nothing to choose from | \`not_told\` |
| it is no response, and was filed from the record | nothing | nothing |

Rule: whether its sender withdrew a response. That goes by the arrival kept and no other, asked at each reading of \`intake/sources\` (\`withdrawnOf\`): neither another person's withdrawal, nor another sending of the same bytes, nor the end of the document or of what was stated changes it. A withdrawal counts that was made since the arrival: for what was sent through the inbox since it came; for what a member brought in on a later day than the response came, since the start of the day it came; for what they brought in that day or before, since they brought it in; and where it isn't known when it came through the inbox, as in a team's copy put back, since the start of the day the response came.

| What is known | May the response be listed? | What the docket owes for one that it owes |
|---|---|---|
| a withdrawal stands, with its day | no, nor as a receipt (\`sender_withdrew\`) | that one came and was withdrawn, with that day |
| one waits in the inbox until a member records it | not yet, nor as a receipt (\`source_protected\`) | the response |
| each has ended, since its sender agreed anew, or none was made | yes | the response |
| nobody has said who gave the arrival, as is usual of what a member uploads; or \`not_told\` is kept | yes, and wherever it is shown or weighed it is said that a withdrawal couldn't be seen (\`senderUntold\`) | the response |
| no person gave it | yes | the response |
| it can't be asked | not now (\`source_protected\`) | the response |

A response listed already when its sender withdraws stays listed. In a team's copy put back nobody has said who gave an arrival, and a withdrawal counts again once a member has recorded both anew, or a part that holds them is opened; what was listed of a withdrawal stays as it was.

Rule: how a filing stands. One state at a time, moved by the acts named and by nothing else.

| It stands | By | Who may | What the docket owes for it | It leaves by |
|---|---|---|---|---|
| \`to_place\`, for an owner | filing or restating it to be public | a member who holds contribute | its entry, for a response from the subject or a holder, a statement of theirs, a disclosure and a court order; else nothing: an owner chooses | being placed, declined, restated or taken back |
| \`record_only\` | filing or restating it so; never what the docket owes | the same | nothing | being restated or taken back |
| \`placing\` | an owner's signature (\`entryMoved\`) | an owner | as before | the entry's being placed, or stopping, when it stands as before; till then nobody restates it, declines it or takes it back |
| \`placed\`, \`received\` without its text, \`withdrawal_listed\` | the public docket's having the entry | an owner's signature | nothing | a later entry that takes that one back: it may then be placed again, and is owed again where it was |
| \`declined\` | \`declineFiling\` | an owner | nothing | nothing |
| \`taken_back\` | \`takeBackFiling\` | who filed it, and of what is owed an owner alone | nothing | nothing; the same may be filed again |

That its words were expunged is no state: it stands as it stood. While something is owed for it, or an owner has to choose, the owners are told by an item of `slice/docket-signing`'s; of the rest nobody is told, and `filings` shows each.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the filing, the document and the item by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) which field of what was given is wrong (\`field\`), a text's length and its bound where it is too long (\`size\`, \`bound\`), and the case's edition (\`edition\`). What a package beneath told of its own refusal is passed on whole.
`;
export const sections=[
 ["binding",["DOCKET_PACKAGE","DOCKET_READINGS","FILING_ID","FilingId","Docket","DemandKindReader","TodayReader","DocketStart","startDocket"]],
 ["shared by the ops",["DOCKET_PAGE_MAX","DocketPageOf","PositionMalformed","DOCKET_TEXT_MAX","TextMalformed","DayMalformed","DocumentUnknown"]],
 ["filing to the team's record",["FilingKind","FiledWhere","HomeDetails","PrintedDetails","FromOutside","FilingStated","CameNamed","RestsHeld","NotNamedInCase","NoStanding","MustBeListed","DocumentMissing","NothingReplaced","FiledAlready","SubmissionOther","OwnerDecides","ArrivalUnclear","ArrivalShown","arrivalsToName","StatedRefused","Filed","fileToDocket"]],
 ["a filing judged before it is made, for the packages that make one",["FilingToMake","NotFiled","FilingForeseen","foreseeFiling","fileFor","FilingOutline","judgeOutline","filingOfItem"]],
 ["a filing as members see it",["PlacingBar","DeclinedFor","FilingStands","PressureKind","Pressure","FoundBy","FilingSeen","FilingShown","FilingUnknown","filings","FilingAct","readFiling"]],
 ["acts on a filing",["FilingMoved","FilingSettled","restateFiling","KindFixed","CopyNotFitting","NotTheFiler","takeBackFiling","declineFiling","markPressure"]],
 ["who has standing, and what they are told",["ResponseTold","subjectsOf","StandingGiven","standingOf"]],
 ["whether it may be published, for the package that places entries",["ToPublish","Weighed","weigh","NotPublished","MayPublish","mayPublish","FilingNow","filingFor","FilingDue","filingsOwed","EntryDid","entryMoved","StopsPlacing","PlacingsRegistered","registerPlacings"]],
 ["removing what may not be held",["ExpungedPlace","NothingThere","DemandKindUnlisted","FilingExpunged","FilingExpungedRegistered","registerFilingExpunged","expungeFromDocket"]],
 ["for the packages above",["DocketPosition","DocketMoved","docketMovedAfter","pressureOf","docketExpungedUnderHold","restingReader"]],
];
export const gone={RegistrationRefused:"the docket registers with nobody any more; the two others have it",FilingRests:"divided: the arm for an item is fileSubmission's of slice/docket-inbox, the other is RestsHeld",grantEnded:"which entry ended a grant is slice/public-docket's (endOfGrant)"};
export const edits={
 DOCKET_PACKAGE:[["Filings, what was done on each, which arrival each came by and which grants of standing ended are only added to and are exported.","Filings, what was done on each and which arrival each came by are only added to, and travel in a team's copy of either kind: none is a source's."],["Suggestions no member has decided on, and that a filing's entry is being placed, never travel.","That a filing's entry is being placed never travels."]],
 HomeDetails:[["as `docketDoor` tells, or said since","as `docketDoor` of `slice/docket-inbox` tells, or said since"]],
 PrintedDetails:[["Nothing here looks for these: a member does.","Nothing here looks for these: a member does, and `null` in its place says that nobody has yet, so that nothing goes out unasked."]],
 CameNamed:[],
 RestsHeld:[],
 FiledAlready:[["One closed as withdrawn by its sender stands in the way of none; nor does one that no longer says who it was from, its statement being expunged; nor one the call may not see (rule: who sees a filing); nor does one that waits to be closed so (`sender_withdrew`) in the way of the same sent again: of what came by an arrival that its giver hasn't withdrawn (rule: how a response came).","None of these stands in the way: a response whose sender withdrew it, of the same sent again by an arrival that its giver hasn't withdrawn, which is owed as its own (rule: whether its sender withdrew a response); one that no longer says who it was from, its statement being expunged; and one the call may not see (rule: who sees a filing)."]],
 SubmissionOther:[["What is stated is of another case or edition than the item was sent about.","What is stated of something sent to the docket is of another case or edition than it was sent about."]],
 OwnerDecides:[["it would file an item whose sender claims standing as anything but a response from the subject or a holder; or","it would file what was sent by somebody who claims standing as anything but a response from the subject or a holder (`fileSubmission` of `slice/docket-inbox`); or"]],
 ArrivalUnclear:[["The response can't be told to have come by one arrival of its document (rule: how a response came): none fits, or several do, or it isn't known whether the only one does, or there may be others that the caller is not told of. Nothing is filed.","Which arrival of its document the response came by has to be asked (rule: how a response came). Nothing is filed."]],
 ArrivalShown:[["where this package isn't told it: of what was taken from the inbox before the team's copy was put back, or of which a member has said that no person gave it;","where that isn't known: of what was taken from the inbox before the team's copy was put back, or of which a member has said that no person gave it;"]],
 StatedRefused:[],
 fileToDocket:[["says what it waits for (`PlacingBar`); the filing is then seen by who may see the document.\n\nAn item is first filed as a document, as received, its giver the sender by the name they gave, and then marked as recorded in the inbox. Where the instance is stopped between these, the same call again goes on, and brings no second document. An item already filed is answered as it was; one whose filing was taken back is filed again from its document, and keeps the arrival it came by. What is stated is of the case and the edition the item was sent about. One whose sender claims standing is filed by any member as a response from the subject or a holder; as anything else by an owner alone, the reason saying why the claim is not taken. One whose sender claims none, and that is refused as `FiledAlready`, is marked as recorded too, since its document is made by then and nobody could discard it: stated otherwise, as from somebody else, it is still filed by this op. Of a response is kept by which arrival it came (rule: how a response came). Admitted","says what it waits for (`PlacingBar`); the filing is then seen by who may see the document. Of a response is kept by which arrival it came (rule: how a response came); something sent to the docket whose filing was taken back is filed again here from its document, and keeps the arrival it came by. What waits in the inbox is filed by `fileSubmission` of `slice/docket-inbox`. Admitted"],["{ readonly states: AsData<FilingStated>; readonly rests: FilingRests },","{ readonly states: AsData<FilingStated>; readonly rests: RestsHeld },"],["  | StatedRefused\n  | ArrivalUnclear\n  | ArrivalUnknown\n  | FiledAlready\n  | SubmissionUnknown\n  | SubmissionStanding\n  | SubmissionOther\n  | OwnerDecides,","  | NotFiled,"]],
 PlacingBar:[
  ["for a response, which its author sent to be shown, only such a withdrawal does, by whoever gave the arrival it came by (rule: how a response came). So does what can't be asked of these;","for a response, which its author sent to be shown, only such a withdrawal does, by whoever gave the arrival it came by (rule: whether its sender withdrew a response). So does what can't be asked of these;"],
  ["it is a response whose sender withdrew it, once a member has recorded that, unless they agree anew to be named (rule: how a response came). An owner closes it (`declineFiling`);","it is a response whose sender withdrew it, once a member has recorded that, unless they agree anew to be named. What the docket owes for one from the subject or a holder is then the entry that says so, which this doesn't hold; one from anyone else an owner declines;"],
  ["`photo_unchecked`, `copy_being_made`, `copy_impossible`: it is a document the team adds, and the copy that goes in place","`photo_unchecked`, `copy_being_made`, `copy_impossible`: it is a document the team adds, or what a statement rests on, and the copy that goes in place"],
  ["`expunged`: it states nothing any more.","`expunged`: it states nothing any more;\n- `not_withdrawn`: of the entry that says that a response was withdrawn alone: it is no response the docket owes whose sender's withdrawal stands, so that there is no such thing to say, and no day."],
  ["alone. A letter or an email has no archive copy, and a response is listed without one.","alone; the entry that a response was withdrawn by `not_withdrawn` alone. A letter or an email has no archive copy, and a response is listed without one."],
  ["That a court order names the document, or that it was deleted as unlawful to hold, is not among these: an owner is told as they prepare its entry (`NotPublished`).","That a court order names the document, or that it was deleted as unlawful to hold, is not among these: `NotPublished` has both, and an owner is told as they prepare its entry."],
  ['  | "expunged";','  | "expunged"\n  | "not_withdrawn";']],
 DeclinedFor:[["it came with parts taken out, which the team may decline from anyone; its sender withdrew it, which ends the duty to list it, for a response from anyone whose withdrawal a member recorded; the case","it came with parts taken out, which the team may decline from anyone; the case"],["the team does not list it.","the team does not list it. That its sender withdrew it is none of these: where the response was owed, the docket says that one was withdrawn."],['"redacted" | "withdrawn" | "nothing_to_disclose"','"redacted" | "nothing_to_disclose"']],
 FilingStands:[["How a filing stands: for an owner to place; kept to the record by a member's choice; being placed; placed, by its newest entry's number, and the entry that took that back since, or `null`; listed as received without its text, with the same; declined; or taken back. A placing's id is `slice/docket-signing`'s. One whose entry was taken back is on the public docket no more: it may be placed again, and one the docket owed is owed again.","How a filing stands (rule: how a filing stands): for an owner to place; kept to the record by a member's choice; being placed, by the placing's id, which is `slice/docket-signing`'s; placed, by its newest entry's number, and the entry that took that back since, or `null`; listed as received without its text, or as a response that was withdrawn, with the day its entry gives, each with the same; declined; or taken back."],['  | { readonly is: "received"; readonly entry: number; readonly takenBackBy: number | null }','  | { readonly is: "received"; readonly entry: number; readonly takenBackBy: number | null }\n  | {\n      readonly is: "withdrawal_listed";\n      readonly entry: number;\n      readonly day: EntryDay;\n      readonly takenBackBy: number | null;\n    }']],
 Pressure:[],
 FilingShown:[["whether, for a response, it can't be told whether its sender withdrew it (rule: how a response came), and `false` for anything else;","the day its sender withdrew it, for a response of which a withdrawal stands, else `null`; whether, for a response, it can't be told whether they did (rule: whether its sender withdrew a response), and `false` for anything else;"],["  readonly senderUntold: boolean;","  readonly withdrawn: EntryDay | null;\n  readonly senderUntold: boolean;"]],
 FilingAct:[['    | "received"\n','    | "received"\n    | "withdrawal_listed"\n']],
 FilingSettled:[["The filing is placed, being placed, received, declined or taken back, and the act is for one that is not;","The filing is placed, being placed, received, listed as withdrawn, declined or taken back, and the act is for one that is not;"]],
 declineFiling:[["A response or a statement the docket owes is declined only because parts of it were taken out, or because what the filing stated was expunged, or, a response, because its sender withdrew it (`sender_withdrew` in its `bars`; rule: how a response came): the record then keeps that it came and was withdrawn, the public docket says nothing of it, and what the same person sends again is filed, and owed, like any other; a court order never. An entry already public is not touched by a withdrawal.","A response or a statement the docket owes is declined only because parts of it were taken out, or because what the filing stated was expunged, and a response that its sender withdrew for neither: the docket owes the entry that says so. A court order is never declined."]],
 subjectsOf:[["It is a help to who files, and no list of parties: `NotNamedInCase` goes by the whole text. A name a court order withholds is not here.","It is a help to who files, and no list of parties: `NotNamedInCase` goes by the whole text. A name a court order withholds is not here. With it comes what whoever gives a response is told before they give it: `docketDoor` of `slice/docket-inbox` tells a sender so, and a member who files a response for somebody learns it here, so as to tell them."],["  { readonly subjects: readonly string[] },","  { readonly subjects: readonly string[]; readonly told: readonly ResponseTold[] },"]],

 standingOf:[["oldest first, save what an entry that a court order withholds gave; what one it withholds ended is ended.","oldest first, save what an entry that a court order withholds gave; what one it withholds ended is ended (`endOfGrant` of `slice/public-docket`)."]],
 ToPublish:[["What is to be published: a filing, whole or as a receipt, which shows nothing of its document; or a document","What is to be published: a filing, whole, as a receipt, which shows nothing of its document, or, of a response, that one came and was withdrawn, which shows nothing of it at all; or a document"],['readonly as: "whole" | "receipt" }','readonly as: "whole" | "receipt" | "withdrawn" }']],
 NotPublished:[["(`slice/publication`'s `orderOver`)","(`orderOver` of `slice/public-docket`)"],["an edition or a copy was deleted for the document as unlawful to hold, and no owner has let it in again (`slice/publication`'s `unlawfulOver`): the entry that deleted it, and the file given as the cause, which only members are told;","the document, or one of the same bytes, was deleted from an edition or an entry as unlawful to hold, and no owner has let it in again (`unlawfulOver` of `slice/public-docket`): the entry that deleted it. That it is of this document is told to members alone;"],["another copy of the document would go now than was weighed, or the filing states or rests on something else since.","another copy of the document would go now than was weighed, or the filing states or rests on something else since, or was withdrawn as of another day."],["readonly unlawful: { readonly by: EntryRef; readonly cause: Sha256Hex } }","readonly unlawful: EntryRef }"]],
 MayPublish:[["as `slice/publication`'s `EntryFacts` is given it; `null` for a receipt, and where there is no document;","as `EntryFacts` of `slice/public-docket` is given it; `null` for a receipt and for a response withdrawn, and where there is no document;"],["its fingerprint sealed where another file goes in its place; `null` where `brings` is;","its fingerprint sealed where another file goes in its place, and, where none is carried, of every document that a case would state by a sealed one alone; `null` where `brings` is;"],["The file is of `brings` and of no other;","The file is of `brings` and of no other. A response goes as it was sent. Of a statement whose file a member supplied, and of a document the team adds, it is the copy that a case would carry;"],["withdrew it (rule: how a response came).","withdrew it (rule: whether its sender withdrew a response);\n- `withdrawn`: for a response withdrawn, the day its entry gives, and `null` for all else."],["      readonly senderUntold: boolean;\n    }","      readonly senderUntold: boolean;\n      readonly withdrawn: EntryDay | null;\n    }"]],
 mayPublish:[["A response whose own arrival was withdrawn may not, nor its receipt, whatever else has the same bytes and though its document is gone; and none is held back for a withdrawal of anybody else's.","Of a response whose sender withdrew it nothing may go but that one was withdrawn, and that only once a member has recorded it and while it stands (rule: whether its sender withdrew a response)."],["though the edition that carried it was deleted since; a receipt, which states none, is not held back by that. The same bytes held as another document it doesn't tell of: `slice/publication`'s `clearEntry` judges the order again, and that as well.","though the edition that carried it was deleted since, nor one deleted as unlawful to hold; a receipt, which states none, is not held back by either. `clearEntry` of `slice/public-docket` judges both again."]],
 FilingNow:[["and when it was last placed, received, declined or taken back,","and when it was last placed, received, listed as withdrawn, declined or taken back,"]],
 FilingDue:[["whether the docket owes it, or a member only chose to have it in public; and what keeps it from being placed.","whether the docket owes it, or a member only chose to have it in public; what keeps it from being placed; and, for a response that its sender withdrew, the day they did: where it is owed, what is owed is then the entry that says so."],["  readonly bars: readonly PlacingBar[];","  readonly bars: readonly PlacingBar[];\n  readonly withdrawn: EntryDay | null;"]],
 filingsOwed:[["A response from the subject or a holder, a statement of theirs, a disclosure a member filed and an order addressed to the team are owed until an owner has ended them: one that is barred, or whose sender withdrew it, is among these all the same, its `bars` saying so, and one whose entry was taken back is again.","What is owed is owed until an owner has ended it (rule: how a filing stands): one that is barred, or whose sender withdrew it, is among these all the same, saying so."]],
 EntryDid:[["or the public docket took it, whole or as a receipt, under a number,","or the public docket took it, whole, as a receipt or as a response withdrawn on a day, under a number,"],['      readonly did: "placed" | "received";\n      readonly entry: number;\n      readonly by: Actor;\n      readonly session: SessionId | null;\n    }','      readonly did: "placed" | "received";\n      readonly entry: number;\n      readonly by: Actor;\n      readonly session: SessionId | null;\n    }\n  | {\n      readonly did: "withdrawal_listed";\n      readonly entry: number;\n      readonly day: EntryDay;\n      readonly by: Actor;\n      readonly session: SessionId | null;\n    }']],
 entryMoved:[["nor does the same said twice. Placed or received is said once the public docket has the entry:","nor does the same said twice. That the entry was placed, in any of the three ways, is said once the public docket has it:"]],
 ExpungedPlace:[["and the suggestion it was taken up from; the note of a mark of pressure; a suggestion; or why a claim was set aside (`setClaimAside`), by its inbox item. Why a home address","and the suggestion it was taken up from; or the note of a mark of pressure. A suggestion that nobody took up, and why a claim was set aside, are `slice/docket-inbox`'s to expunge, and why a home address"],["was left visible in the document of an owner's own disclosure or order is `slice/docket-signing`'s to expunge.","was left visible in the document of an owner's own disclosure or order `slice/docket-signing`'s."],['  | { readonly at: "pressure"; readonly filing: string }\n  | { readonly at: "suggestion"; readonly suggestion: string }\n  | { readonly at: "claim"; readonly item: string };','  | { readonly at: "pressure"; readonly filing: string };']],
 expungeFromDocket:[["and its words are taken from what was to be placed (`registerPlacings`).","and its words are taken from what was to be placed (`registerPlacings`); the suggestion it was taken up from goes in that commit too (`registerFilingExpunged`)."],["and not the document, which `intake/capture` expunges: where","and not the document, which `intake/withholding` expunges: where"],["It answers the inbox items that still hold the same words, which `intake/sources` expunges.","It answers the inbox item that each filing was sent as, which may still hold the same words, and which `intake/inbox` expunges."],["Rung: irreversible.","It asks for the member's password. Rung: terminal, and never undone."]],
 docketMovedAfter:[["by it `slice/understanding` raises the edition's findings for re-evaluation, and the package that keeps litigation holds offers one.","by it `slice/reevaluation` raises the edition's findings for re-evaluation while a contest `stands`, and `slice/litigation-holds` offers a hold, asking `pressureOf` whose mark it is."]],
 docketExpungedUnderHold:[["in order, for the package that keeps the holds. What was deleted from the published record is told by `slice/docket-signing`.","in order, for the package that keeps the holds: the filing and the case's project; what the hold was asked of (`over`), by which its placers are found, `null` for the whole store; the ground, by whom and when. The suggestion that went with a filing is told by this alone. What was deleted from the published record is told by `slice/docket-signing`, and a suggestion or a claim expunged by itself by `slice/docket-inbox`."],["    readonly what:\n      | { readonly filing: FilingId }\n      | { readonly suggestion: WorkProposalId }\n      | { readonly claim: InboxId };\n","    readonly filing: FilingId;\n    readonly project: Id<string>;\n    readonly over: Id<string> | null;\n"]],
 restingReader:[["the composition root gives capture (`registerRestingReader`)","the composition root gives `intake/withholding` (`registerRestingReader`)"]],
};
export const news={
DocketStart:`/** What the docket is given at startup: its store handle and its hold on ops; the handles of sources, which knows by which arrivals somebody gave a document and whether they took it back, of capture, which knows every arrival, of withholding, which knows what was taken out of a redacted copy, of attestations, which knows a capture's archive copy, of file safety, which says whether a document is in use, of renditions, which knows the copy in which one travels, of the public docket and of the published editions; authority's readers of who holds contribute, who owns a project and whether one is hidden; its hold on the record's kernel, by which it asks who saw a document since removed; the team's jurisdiction, whose zone says what day an instant was; the kinds of lawful demand; the team's day; the clock; and randomness. */
// canon:kr2j97 — x
export type DocketStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly sources: Sources;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly attesting: Attesting;
  readonly safety: FileSafety;
  readonly renditions: Renditions;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly record: RecordHold;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly today: TodayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`,
startDocket:`/** Takes what the docket is given; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, before \`slice/docket-inbox\` and \`slice/docket-signing\`, which fill its two slots as they start (\`registerFilingExpunged\`, \`registerPlacings\`). It has no consumer, and raises no item: how a filing stands is read, and who is told of it are those two's to say.

**Who may call.** Every look admits a member's session, and those that say so the assistant; every authored op admits a session of a member who holds contribute, or, where it says so, of an owner of the case's project alone, and never an administrator in an owner's place. */
// canon:x05w58 — x
// canon:p5p0rd — x
export declare const startDocket: (
  start: DocketStart,
) => Outcome<Docket, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch>;`,
FilingToMake:`/** A filing as it would be made: what it states; what it rests on; and how it came to the team:
- \`member\`: a member files it from the record. that something the team watches or sweeps had brought its document in is found here (\`FoundBy\`);
- \`assistant\`: a member takes up what the assistant suggested;
- \`sent\`: somebody sent it to the docket, as that inbox item, whose file became the document by that arrival (\`fileItem\` of \`intake/inbox\`). By which arrival it came is then known, and \`came\` is \`null\`. */
// canon:37xj01 — x
export type FilingToMake = {
  readonly states: AsData<FilingStated>;
  readonly rests: RestsHeld;
  readonly found:
    | { readonly by: "member" | "assistant" }
    | { readonly by: "sent"; readonly item: InboxId; readonly arrival: ArrivalId };
};`,
NotFiled:`/** Why a filing is not made. */
export type NotFiled = StatedRefused | ArrivalUnclear | ArrivalUnknown | FiledAlready;`,
FilingForeseen:`/** A filing judged and not made. Made only by \`foreseeFiling\`, and good only in the call that asked it. */
export type FilingForeseen = Branded<object, "FilingForeseen">;`,
foreseeFiling:`/** Takes the handle, the context of a member's own call and a filing as it would be made, and judges it whole, storing nothing, or refuses with what filing it would. It is the one judge of a filing that isn't made yet, whoever makes it. It waits, for what was taken out of a redacted copy that a statement rests on and for nothing else; so it is asked before any transaction is open. */
// canon:8z96g9 — x
// canon:8p0q9n — x
// canon:37xj01 — x
export declare const foreseeFiling: (
  docket: Docket,
  ctx: CallContext,
  filing: FilingToMake,
) => Promise<Outcome<FilingForeseen, NotASession | CapabilityMissing | NotFiled>>;`,
fileFor:`/** Takes the handle, the open transaction of a package of the meaning scope, which it joins, the context of the same call and the filing foreseen in it, and files that, so that it is on the record in the commit of the caller's own act; or refuses, and the caller's commit then keeps nothing. It waits for nothing, and it is the only way a filing comes to be: \`fileToDocket\`, \`fileSubmission\` and \`takeUpResponse\` of \`slice/docket-inbox\`, \`slice/action\` and the package that keeps plans all go by it. All that may have changed since it was foreseen is judged again:

| Meanwhile | Then |
|---|---|
| the document was put out of use, or a withdrawal of its giver's came in or was recorded | it is filed, and its \`bars\` say so |
| the document was limited out of the caller's sight, or expunged | \`document_unknown\` |
| the same was filed | \`filed_already\` |
| an arrival came, or was taken by another filing, or who gave one was stated | the rule is gone by anew (rule: how a response came): what then has to be asked is \`arrival_unclear\` |
| the edition was withdrawn, deleted or withheld by an order | it is filed, as \`NotNamedInCase\` says |
| the grant of standing was ended | it stands for what came until that day |
| the caller holds contribute no more | \`capability_missing\` |

What was taken out of the copy isn't asked again: a copy never changes. */
// canon:5x14zt — x
// canon:q97db6 — x
// canon:jp8djv — x
export declare const fileFor: (
  docket: Docket,
  tx: Transaction,
  ctx: CallContext,
  foreseen: FilingForeseen,
) => Outcome<Filed, NotASession | CapabilityMissing | NotFiled>;`,
FilingOutline:`/** What may be judged of an outside response before a member has stated it: the case, the edition, what it is and from whom, and the document, \`null\` where there is none yet. */
export type FilingOutline = {
  readonly case: string;
  readonly edition: number;
  readonly kind: Extract<FilingKind, "response" | "statement" | "reaction">;
  readonly from: AsData<EntryFrom>;
  readonly document: string | null;
};`,
judgeOutline:`/** Takes the handle, a call's context and an outline, and returns what \`foreseeFiling\` would refuse a filing of it with, as far as an outline tells that, or that it finds nothing: by the same judgment, so that no suggestion is held that no member could file, and nothing sent becomes a document for a filing that is refused. By which arrival a response came isn't asked, so one whose sender withdrew it stands in the way of none. It waits for nothing, and answers a call of the assistant's too. */
// canon:3r4djs — x
export declare const judgeOutline: (
  docket: Docket,
  ctx: CallContext,
  outline: FilingOutline,
) => Outcome<
  true,
  CaseUnknown | EditionUnknown | DocumentUnknown | NotNamedInCase | NoStanding | FiledAlready | TextMalformed
>;`,
filingOfItem:`/** Takes the handle, a call's context and an inbox item, and returns the filing it was first filed as, with how that stands, or \`null\` for none; or refuses where that is one the call may not see. By it whoever files what was sent finds an act already done, and files nothing twice. */
// canon:rmtktn — x
export declare const filingOfItem: (
  docket: Docket,
  ctx: CallContext,
  item: Id<string>,
) => Outcome<Filed | null, FilingUnknown>;`,
ResponseTold:`/** What whoever gives a response to a published case is told before they give it, each a fact of how a docket works:
- \`subject_is_listed\`: a response from the subject, or from someone given the subject's rights, is listed;
- \`withdrawal_is_told\`: if they take it back before it is listed, the docket still says that a response came and was withdrawn, and on which day, without their name or anything of its text;
- \`stays_listed\`: once it is listed it stays, though they take it back. */
// canon:qvby4n — x
// canon:39yen6 — x
// canon:f5684r — x
export type ResponseTold = "subject_is_listed" | "withdrawal_is_told" | "stays_listed";`,
FilingExpunged:`/** Takes, in the open transaction of an expunging, which it joins, a filing whose words go, and on what ground, by whom and when; and takes with it, on the same ground and in the same name, what is held elsewhere of what the filing was made from, leaving a tombstone. It is called for every filing whose words are expunged, once each, whatever that was made from, after the words here are gone and before the commit. It awaits nothing. A throw undoes the whole act, here and there, and nothing is expunged. */
// canon:2tmbhk — x
export type FilingExpunged = (
  tx: Transaction,
  gone: {
    readonly filing: FilingId;
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly at: Instant;
  },
) => void;`,
FilingExpungedRegistered:`/** What is called as a filing is expunged is already registered. */
export type FilingExpungedRegistered = "filing_expunged_registered";`,
registerFilingExpunged:`/** Takes the handle and what is called as a filing is expunged, and registers it; there is one. It is for \`slice/docket-inbox\`, which gives up the suggestion the filing was taken up from in the same commit, and which registers it as it starts, before any call is served. Until it is registered, expunging a filing that the assistant had suggested throws and removes nothing, so that no suggestion is left standing in silence; any other filing is expunged as ever. */
// canon:9vk4q9 — x
// canon:2tmbhk — x
export declare const registerFilingExpunged: (
  docket: Docket,
  expunged: FilingExpunged,
) => Outcome<true, FilingExpungedRegistered>;`,
pressureOf:`/** Takes the handle, a call's context and a filing, and returns every mark of pressure put on it or taken off it, the latest first, with the case and its project; or refuses one the call may not see. The first says how it stands: a kind, or \`null\` for none. On a filing taken back it is pressure no more. It waits for nothing. */
// canon:2ch1t7 — x
// canon:756rbf — x
export declare const pressureOf: (
  docket: Docket,
  ctx: CallContext,
  filing: string,
) => Outcome<
  {
    readonly case: Id<"CASE">;
    readonly project: Id<string>;
    readonly marks: readonly (Omit<Pressure, "kind"> & { readonly kind: PressureKind | null })[];
  },
  FilingUnknown
>;`,
CopyNotFitting:`/** What a filing is to rest on, or the copy that is to stand in its document's place, is no redacted copy that it may rest on.
- *In a document's place* (\`restateFiling\`), whatever the filing is: it is no redacted copy of that document, however else the same bytes came, or not all who may see the document may see the copy, so that the filing would go out of the others' sight. One made from several documents goes by what was taken out of that one.
- *A response, a statement or a reaction,* whether from the start or in its document's place, rests on no redacted copy that the team made, and on no file cut from one, though only who it is from leaves anything out of it. What somebody sent is what they sent, though the team made a copy with the same bytes: a response goes by the arrival it came by (rule: how a response came), and is refused where that is \`not_told\`, or is of the copy's original alone. A file cut from a redacted archive is what was sent where the original archive is known to have held the same file, or where that document came whole in another way too, a limited one told of only to who may see it. Once either archive is expunged, so that this can't be told any more, a response is filed by the arrival that the member names, and the two others are refused.
- *But a statement* whose document was fetched signed in, or of which that can't be told, may rest on a copy that leaves out only what may be a key to that session: every removal is of the class \`security\` or \`other\` (\`RemovalClass\` of \`intake/capture\`), and the caller may see the document it was made from. Of a copy since expunged that can't be told, and it is refused. */
// canon:yq4kcs — x
// canon:yz1ber — x
// canon:ycvscw — x
// canon:vkn739 — x
export type CopyNotFitting = "copy_not_fitting";`,
};
