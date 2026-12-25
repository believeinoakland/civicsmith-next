import re,json
S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
exec(open(S+'fix1.py').read().split('# ---------------- inbox')[0])
f=F('tpl/sources.ts')
f.w("So nothing need be opened to learn what spoke against it, nor known to have stayed out.","So what spoke against it counts though it is still closed, or stayed out, and nobody is told of it.")
f.save()
p=S+'changes.mjs'; t=open(p).read()
def r(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
r("each doubt there is or was of it, one against a withdrawal the call may not see left out, none for a withdrawal.","each doubt there is or was of it, none for a withdrawal.")
r("(rule: a consent in doubt), nor for showing anything does one put back while a part of its copy is closed (rule: a copy put back).","(rule: a consent in doubt), and one put back shows no more than it did where it came from (rule: a copy put back).")
r("and nobody has given it since, and, of an entry put back, while no part of its copy is closed (rule: a copy put back).","and nobody has given it since, and, of an entry put back, only if it was so where it came from (rule: a copy put back).")
r("but one that an opened part of a team's copy says gave it counts beside the one stated (rule: a consent in doubt).","but one that an opened part of a team's copy says gave it counts beside the one stated (rule: a consent in doubt), and so does one who presented the same secret (`Sender.same`).")
r("What follows from an item pulled, a source's answer that came or what became of one, from another","What follows from an item pulled, a source's answer that came or what became of one, what a part of a team's copy brought, from another")
new=[
["InboxKindSpec","A reader that cannot tell answers false.","A reader that cannot tell answers false. It only reads, and is asked for a member who is away too, whose part of a team's copy is made (`inboxLocked`): it then answers as in a session of theirs.","V8"],
["SourceId","one for each secret presented at the doorbell,","one for each secret presented at the doorbell, and one more where a part of a team's copy brings a sender back whose secret had made another here (`Sender.same`),","V4"],
["expungeItem","and it can never be undone.","and it can never be undone, by a part of a team's copy opened later either (rule: a copy put back).","V1"],
["markPaidResult","one taken back brings nothing back.","one taken back brings nothing back, nor does a part of a team's copy opened later (rule: a copy put back).","V1"],
["AnswerUnrecognized","a question that is not that source's,","a question that is not that source's, but for a withdrawal of one who came back (`answerAsSource`),","V5"],
["answerAsSource","Everything may be withdrawn, never consented to.","Everything may be withdrawn, never consented to. Of a sender whom a part of a team's copy brought back (`Sender.cameBack`), a withdrawal whose question isn't known here is taken as one of everything, since the question may be in a part still closed; and one of everything or of the pseudonym is kept for each sender whose secret it is (`Sender.same`).","V4, V5"],
["sameGiver","behind which stands one source, or two that a standing entry says are one person,","behind which stands one source, or two that a standing entry says are one person or who presented the same secret (`Sender.same`),","V4"],
["sameGiver","A document that stands on `no_source` is in no pair.","Behind a document stands, beside the giver stated, one that an opened part of a team's copy says gave it (rule: a consent in doubt), and whoever gave its bytes where they came untold (`arrivalsUntold` of `intake/capture`). A document that stands on `no_source` is in no pair.","V13, A1"],
["withdrawalsWaiting","Of one sending, as a response to a case, `withdrawnOf` is asked.","Whoever gave its bytes where they came untold (`arrivalsUntold` of `intake/capture`), as in an archive limited to projects, stands behind it too. Of one sending, as a response to a case, `withdrawnOf` is asked.","A1"],
["attributionOf","The package that publishes asks it,","That the bytes came untold as well (`arrivalsUntold` of `intake/capture`) is no part of it, nor of `restsOf`: a case would tell its readers of a document they may not see; `withdrawalsWaiting` and `sameGiver` count it. The package that publishes asks it,","A1"],
]
r("].filter(c=>c[1]!==c[2]);","// ---- the blind check\n"+"".join(json.dumps(c,ensure_ascii=False)+",\n" for c in new)+"].filter(c=>c[1]!==c[2]);")
open(p,'w').write(t)

# ------------- parts
f=F('tpl/parts.ts')
f.sp("// Rule: a member's part.","import type { ActiveMember }","""// Rule: a member's part. It holds what that member could see of any source as the parts were made, as each owner answers it for them, and says nothing of what it leaves out. All parts of a copy are made together, in one turn, of what was held at one instant: one for each member active then who had chosen a passphrase, and for each of the others one that is filled with chance and locked by a lock nobody has the opener of. They stand in an order drawn by chance. So neither who made the copy, nor who signed it, nor who holds or opens it can tell whose a part is, how much it holds, how many members chose, or that anything stayed out. Sealed beside its rows is the member it is for, and nothing of the others.

// Rule: how long a part is. All parts of a copy are of one length, which goes by none of them: it is `PART_BYTES`, or the first fourfold of it, again and again, that would hold all that is held of sources, everything once, whoever may see it and whoever chose; and beside that the length of one part of each complete copy that was put back here, whether or not any is still closed. So it is the same whoever chooses, and tells at most that more than `PART_BYTES`, or a fourfold of it, is held.

// Rule: who is told what. Each member who may see something of a source is told in their own session that a complete copy was asked for and by when to choose; and, once the parts are made, whether something they may see is in nobody's part, so that it stayed out, and never what. The administrators, whoever makes the copy and whoever reads it are told in every complete copy alike, by `slice/export`, that something may have stayed out, and nothing here tells them more: no answer to them says who chose, how many did, or that anything did stay out. Every other member is told nothing of a copy here.

// Rule: the states of a copy's parts.
//
// | State | From | Then |
// |---|---|---|
// | asked for | `askForParts`, once `slice/export` was asked for a complete copy | a member chooses, and may choose again, their last choice counting; at the instant given nobody chooses any more, and the parts are made |
// | made | the run after that instant | the pages are taken, in any order and again (`partPage`). They are made anew, and what was taken of the earlier ones is taken again, once something held of a source is expunged; and as often again by chance, one time in two that the last page of a making was given out, so that a new making tells nobody that something was expunged |
// | done with | `endParts`: the copy was completed, or given up, or its time ended | the locks and the pages are gone; what a copy holds is out of reach |
//
// And of one part in a Civicsmith where the copy was put back:
//
// | State | From | Then |
// |---|---|---|
// | closed | `copyPutBack` | its member opens it (`openMyPart`), however late |
// | being opened | an owner has put back what it holds, and not every one | it counts as closed, and is opened again from the start, which comes to the same |
// | open | every owner has | its pages are let go |
//
// Nobody can say which parts are closed for good, being filled with chance, or that something stayed out of all of them. So once any copy was put back, whatever was opened since, members are told that something may be missing (`SourcePartStanding`). A part still closed goes along in a further complete copy as it is, sealed, within its own member's new part, if they choose a passphrase for that; it can be opened there once the new one was, so that what was expunged here meanwhile is known by then. If they choose none it stays out, and they are told so.

// On paper alone: `LeavesLocked`, `OwnerLocked` and `TeamCopyKind` are new words of `kernel/store`; that `AwayCredentials` serves for making parts is one of `kernel/credentials`; and what fills `PartLocks` is a new foundation, `found/part-locks`. None is on `main` yet. They land before this contract does, and this paragraph goes then.

""")
f.w("Every table is exempt from purge. That a copy was put back here, and of which kind, travels in every copy; a part still closed travels as it is, sealed, in a complete one, so that its member can open it there; and who chose a passphrase,",
    "Every table is exempt from purge. That a copy was put back here, and of which kind, travels in every copy; a part still closed leaves locked, within its member's own new part; and who chose a passphrase,")
f.w("what makes the credential of a member who is away, under whose sight alone their part is made;",
    "what makes the credential of a member who is away, by which each active member, whether or not they chose, is looked for as the parts are made and while passphrases are chosen, to lock what they may see for them alone or to tell them alone that it isn't locked, and for nothing else;")
f.w("Takes nothing, and answers each complete copy whose parts are asked for and not made yet, the first asked first. Admitted to a member's session, whether or not they may see anything of a source.",
    "Takes nothing, and answers each complete copy whose parts are asked for and not made yet, the first asked first; none to a member who may see nothing of a source, as though none were asked for (rule: who is told what). Admitted to a member's session.")
f.w("/** No complete copy of that id is being taken. */","/** No complete copy of that id is being taken, or the caller may see nothing of a source; the two answer alike. */")
f.w("It answers alike whether or not the caller may see anything of a source. Admitted to a member's own session.","Admitted to a session of a member who may see something of a source.")
f.w("which making this is, a number that grows with each; how many pages every part has;","which making this is, a number that grows with each, and tells nothing by it (rule: the states of a copy's parts); how many pages every part has (rule: how long a part is);")
f.sp("/** How the source part of this team's copies stands:","/** The opener opens no part","""/** How the source part of this team's copies stands: each copy the record has been through, the latest first, its kind, when it was taken and put back, and when the caller opened their part of it, `null` where they haven't, whether or not they have one. That others may have parts still closed, and that something may have stayed out, is so of every complete copy, and is told of no one (rule: the states of a copy's parts). */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type SourcePartStanding = {
  readonly copies: readonly {
    readonly copy: Id<string>;
    readonly kind: TeamCopyKind;
    readonly taken: Instant;
    readonly putBack: Instant;
    readonly opened: Instant | null;
  }[];
};

/** Takes nothing, and answers how the source part stands. Where it names any copy, the place where a member states who gave a document, or records a consent, says that earlier withdrawals may be missing and are to be recorded again first; and that a source from before may not be known by their secret. Admitted to a member's session. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export declare const sourcePartStanding: Op<Record<never, never>, SourcePartStanding, ArgumentsMalformed | NotASession, "look">;

""")
f.w("It answers when it was opened, again where it was open already,","One that came sealed within the caller's part of a later copy is opened after that. It answers when it was opened, again where it was open already,")
f.w("they never chose one, or no such copy was put back here. The three answer alike.","they never chose one, their part of a later copy that holds it isn't open, or no such copy was put back here. All answer alike.")
f.w("What an item about choosing a passphrase says: that a complete copy was asked for, and until when one is chosen.","What an item about choosing a passphrase says: that a complete copy was asked for, and until when one is chosen; that a lost one can't be replaced; and that a file still waiting in the inbox stays behind.")
f.w("/** Answers every member active on the team now, in order of handle. */","/** Answers every member active on the team now, in order of handle. */")
f.w("/** The parts of a copy as they were made:","""/** The least length of a part, in bytes: 4 MiB, some thousands of items with their words (rule: how long a part is). */
// canon:m3nb22 — A count is a disclosure
export declare const PART_BYTES: 4_194_304;

/** The parts of a copy as they were made:""")
f.save()
# store words
p=S+'store-words.ts'; t=open(p).read()
f=F('store-words.ts')
f.w("the same rows again change nothing, and what two parts say of one row is put together.","the same rows again change nothing, and what two parts say of one row is put together, but nothing comes back of what was expunged there, or in what an earlier part said.")
f.w("Takes the context","Takes the context") if False else None
f.w("`seen` takes the context of a call made for one member, `kernel/ops`' own (`Call`),","`seen` takes the context of a call made for one member, who may be away, `kernel/ops`' own (`Call`), answers as in a session of theirs,")
f.save()
