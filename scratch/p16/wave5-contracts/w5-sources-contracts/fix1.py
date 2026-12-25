S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
import re
class F:
    def __init__(s,n): s.p=S+n; s.t=open(s.p).read()
    def sp(s,a,b,new,incl=False):
        i=s.t.index(a); assert s.t.count(a)==1,(a,s.t.count(a)); j=s.t.index(b,i)
        if incl:j+=len(b)
        s.t=s.t[:i]+new+s.t[j:]
    def w(s,old,new):  # whitespace/comment-prefix tolerant
        rx=r'(?:\s|\n *\*  |\n// )+'.join(re.escape(x) for x in old.split())
        m=re.findall(rx,s.t); assert len(m)==1,(old,len(m))
        s.t=re.sub(rx,lambda _:new,s.t)
    def save(s): open(s.p,'w').write(s.t)

# ---------------- inbox
f=F('tpl/inbox.ts')
f.w("| an answer that isn't recognized | nothing is kept | yes | it refuses the sender, saying no more |",
    "| an answer that isn't recognized | nothing is kept | yes | it refuses the sender, saying no more |")
f.w("`startSources` binds it before any call is served.",
    "`startSources` binds it before any call is served.")
f.sp("// Rule: a copy put back.","import type {","""// Rule: a copy put back. What a sender gave is a source's: the items with their words and contact, the senders with their pseudonyms, and what was removed of an item leave the team in a complete copy alone, and there only locked (`LeavesLocked` of `kernel/store`). They come back member by member, as each opens their part (`intake/source-parts`); until then, and in a reduced copy, nothing here says that there were any: `kernel/store` keeps back the mark of what was expunged in such a table too, and the totals of knocks turned away stay behind in both kinds.
//
// The bytes of a file that waited stay behind in both kinds (`InboxItem.fileStayed`), being no part of the record. Whoever asks for a copy, signs it or is told of it is told so before it is made, by `slice/export`, so that members pull first what is to go along.
//
// The key that senders' secrets are digested under (`InboxStart.secretKey`) is in no copy. So a sender who came back is known by their secret where the copy was put back in the same installation, which has the key still, and nowhere else (`Sender.answers`). And until a part that holds them is opened they are known nowhere: a withdrawal by the right secret is not recognized then, and is refused like any other failure, which the sender is told and so can reach a member another way. A secret presented here meanwhile makes a new sender, as any does. When a part brings the earlier one back, each keeps their id and what is told of them, and what the secret says is said by both (`Sender.same`).
//
// What members did here stands, whichever part is opened after it. What was last done with an item governs, by when it was done: one that was returned here isn't discarded again by a part. What was expunged stays expunged: a part brings back nothing of it, and what one part says was expunged is taken out of what another brought before. An address that was cut back here in every reason (`cutInReasons`) comes back cut. A part that is still closed can't be looked into, and may hold such a thing, sealed, until it is opened.

// On paper alone: `LeavesLocked`, `OwnerLocked` and what is said here of the marks of what was expunged are new words of `kernel/store`, not on `main` yet. They land before this contract does, and this paragraph goes then.

""")
f.w("The counts","The counts") if False else None
f.w("whether the gatekeeper is on, and the totals of knocks turned away, travel in every copy; and the counts by which bounds are held, the files being put, the feed and the places read to never leave.",
    "whether the gatekeeper is on travels in every copy; and the totals of knocks turned away, which tell when people knocked, the counts by which bounds are held, the files being put, the addresses cut back, the feed and the places read to never leave.")
f.w("a binding of this team's alone, kept the same across restarts, given again where the team's copy is put back, and shared with nothing else;",
    "a binding of this team's alone, drawn as Civicsmith is installed, kept the same ever after, shown to nobody and shared with nothing else;")
f.w("A member's part holds each item they may see, as `inboxItem` answers it to them, with what became of it, and its sender; and of each sender the digest of their secret, which tells nothing without the key (`InboxStart.secretKey`). Put back, an item or a sender that is held already stays, and takes what the part says more of it; one that was handled in the copy and waits here is handled.",
    "A member's part holds each item they may see, with what `inboxItem` would answer them of it in a session of their own, what became of it, and its sender; and of each sender the digest of their secret, which tells nothing without the key (`InboxStart.secretKey`). It is asked with the context of a member who is away, and the owner of each kind answers for them alike (`InboxKindSpec.seen`). Put back, an item or a sender that is held already stays, and takes what the part says more of it, but for what was done, expunged or cut back here.")
f.w("A sender, whoever may see them: their id; their pseudonym, `null` where they presented no secret; whether they would be known here by their secret, which `false` says of one who presented none, and of one from a team's copy put back where another key is given (rule: a copy put back); and whether",
    "A sender, whoever may see them: their id; their pseudonym, `null` where they presented no secret; whether they would be known here by their secret, which `false` says of one who presented none, and of one from a team's copy put back where another key is given (rule: a copy put back); whether a part of a copy brought them back; the others here who presented the same secret, which there are only where one of them came back after the secret had made another; and whether")
f.w("  readonly answers: boolean;","  readonly answers: boolean;\n  readonly cameBack: boolean;\n  readonly same: readonly SourceId[];")
f.w("Takes the handle and a secret as it was presented, and returns whose it is, or `null` for one nobody presented here (rule: for `intake/sources`).",
    "Takes the handle and a secret as it was presented, and returns whose it is, the one held here longest first: none for one nobody presented here, and more than one only where they are the `same` (`Sender`) (rule: for `intake/sources`).")
f.w("(inbox: Inbox, secret: string) => SourceId | null;","(inbox: Inbox, secret: string) => readonly SourceId[];")
f.w("and returns that item, or every item that sender sent, that became that document or that is that arrival,",
    "and returns that item, or every item that sender sent, or one who is the `same` (`Sender`), that became that document or that is that arrival,")
f.w("Takes the hold, the context of the call that brought the answer and what the source answered, `null` for an answer its owner doesn't recognize, and keeps it or counts it as the table says (rule: a source's answer), answering when it came.",
    "Takes the hold, the context of the call that brought the answer and what the source answered, once for each sender whose secret it is (`senderBySecret`) and none for an answer its owner doesn't recognize, and keeps each, in one commit, or counts it as the table says (rule: a source's answer), answering when it came. However many it is, it counts as one.")
f.w("  given: AnswerGiven | null,","  given: readonly AnswerGiven[],")
f.w("in every reason given here that is the address and nothing more (rule:","in every reason given here that is the address and nothing more, and in each that a part of a team's copy brings later (rule:")
f.save()

# ---------------- sources
f=F('tpl/sources.ts')
i=f.t.index("// What is put back is seen by nobody"); j=f.t.index("import type {")
print(f.t[f.t.index("// Rule: a copy put back."):j][:200])
f.sp("// What is put back is seen by nobody","import type {","""// What is put back is seen by nobody who couldn't have seen it in the team it was taken from: where that rests on something still closed, it is seen by those alone who recorded it or are named to read it. What was expunged here, or cut back for a paid result, stays so, whichever part is opened after it, as rule "a copy put back" of `intake/inbox` says.
//
// What it says against showing a source counts at once. What it says for it, as a consent or a public citation, counts as far as it did in that team: each part says of each whether it opened its detail when the parts were made, judged on everything held, seen by the part's member or not, and with no withdrawal waiting. So nothing need be opened to learn what spoke against it, nor known to have stayed out. One that opened nothing then, or that came through a later copy in a part still closed, opens nothing here until a member records it anew.

// Rule: a consent in doubt. An opened part can hold a withdrawal nobody here knew of, though a consent was recorded here meanwhile. The withdrawal governs by its own day; and each consent it would have ended had it come later, whichever day either has, is in doubt against it until a member says which holds (`settleConsent`). What it reaches is a consent of its source, as `ConsentEntry` says; and, of another source, each that a name or the pseudonym be shown, where the two are the `same` (`Sender` of `intake/inbox`), or the part says that its source gave an arrival whose giver was stated here meanwhile, and it is of everything, of a name or of the pseudonym. A withdrawal that waited in the part reaches the same, from when it is recorded; until then it holds publication as every waiting one does. Whoever sees the consent is asked, though they may not see the withdrawal or its source, since else nobody might be. How a consent stands:
//
// | It stands so | From | Shows its detail | Until |
// |---|---|---|---|
// | it holds | it was given, and no withdrawal at that instant or later | yes | a withdrawal is given at that instant or later: ended; or one comes to light: in doubt |
// | put back | it came with a part | as it did in the team it came from (rule: a copy put back) | as one that holds, by its day |
// | in doubt | a withdrawal that came to light reaches it, and nobody has said which holds | no | a member says that the consent holds: it holds as though given after that withdrawal; or that the withdrawal does: ended |
// | ended | a withdrawal was given at its instant or later, or was said to hold against it | no | never: the source consents anew |
//
// One reached by several withdrawals is in doubt until it was said to hold against each. One recorded once a withdrawal has come to light is in no doubt against it. Of an arrival whose giver was stated here meanwhile and whom a part says to be another source, `withdrawnOf` counts what either withdrew, and `sameGiver` either as its giver, until a member states its giver again.

// On paper alone: `LeavesLocked`, `OwnerLocked` and a class for rows that travel in a complete copy only are new words of `kernel/store`, not on `main` yet. They land before this contract does, and this paragraph goes then.

""")
f.w("What is held of a source leaves locked (rule: a copy put back).","What is held of a source leaves locked (rule: a copy put back), and `kernel/store` keeps back the mark of what was expunged there.")
f.w("A member's part holds of each source they may see what `source`, `consents`, `giversStated` and `detailReads` answer them, with what only readers are told where they are one, and their own word on whether they know the source; and neither that anything was left out nor what. What two parts hold of one thing is put back as both say it together.",
    "A member's part holds of each source they may see what `source`, `consents`, `giversStated` and `detailReads` would answer them in a session of their own, with what only readers are told where they are one, their own word on whether they know the source, and each question put to the source (`askConsent`) about what they see, so that it is answered still; and neither that anything was left out nor what. It is asked with the context of a member who is away. What two parts hold of one thing is put back as both say it together, but for what was expunged or cut back here.")
f.sp("/** Answers whether a part of a team's copy put back here is still closed. */","// ---- a source ----","")
f.w("the withdrawal that came to light and whose it is, which may be another source's; since when; and what a member said, `null` until one has.",
    "the withdrawal that came to light, the day it was given, by the team's local day, `YYYY-MM-DD`, and whose it is, which may be another source's, `null` where the call may not see it; since when; and what a member said, `null` until one has.")
f.w("  readonly withdrawal: ConsentId;\n  readonly source: SourceId;","  readonly withdrawal: ConsentId;\n  readonly given: string;\n  readonly source: SourceId | null;")
f.w("Admitted to a session of a member who holds contribute and may see both.","A withdrawal that `ConsentEntry.doubts` doesn't name is unknown. Admitted to a session of a member who holds contribute and may see the consent, whether or not they see the withdrawal.")
f.w("whoever may see it and its withdrawal and holds contribute being free to take it, and seen by nobody else.","whoever may see the consent and holds contribute being free to take it, and seen by nobody else.")
f.save()
