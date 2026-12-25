import re,sys
import lib
from lib import parse,head,edit,TIT
D='/home/user/six-filings-contracts/docs/engineering/slices/splits/contracts/'
def rule(t,start,subs):
    """edit a paragraph of the head that begins with start, tables left"""
    i=t.index('// '+start); j=t.index('\n//\n',i) if '\n//\n' in t[i:t.index('\nimport ')] else t.index('\n\nimport ',i)
    u=' '.join(l[3:] for l in t[i:j].split('\n'))
    for a,z in subs:
        assert a in u,(a,u); u=u.replace(a,z,1)
    return t[:i]+head(u)+t[j:]
def lit(t,a,z):
    assert t.count(a)==1,(t.count(a),a); return t.replace(a,z)
def item(t,name,**k):
    o=[x for n,x,_ in parse(t) if n==name][0]
    return lit(t,o,edit(o,**k))
f=D+'slice-filings.ts'; t=open(f).read()
t=rule(t,'Rule: what is so, and what is shown.',[('a breach is grounded or something moved','a breach is grounded, an action rests on anything or something moved')])
t=lit(t,'''// | clean | a list of phrasings, a name the record holds, a proposal, on any version that has it | pointed out |
// | pointed out | the member's words that it stands, or that it claims a breach | resolved, for the reasons that stood as that was written |
// | resolved | a reason that came later | pointed out |
// | not borne out | nothing: it stops no approval | |
// | contradicted | its words rewritten, or that cite taken away; no way of stating or resolving it | as those words read |
''','''// | clean | a list of phrasings, a name the record holds, a proposal, on any version that has it | pointed out |
// | pointed out | the member's words that it stands, or that it claims a breach | resolved, for the reasons that stood as that was written |
// | resolved | a reason that came later | pointed out |
// | pointed out, resolved | its words rewritten | as the new words read |
// | not borne out | a cite that bears it out, its words rewritten, or stated as other than fact; or nothing, since it stops no approval | as it then reads |
// | contradicted | its words rewritten, or that cite taken away; no way of stating or resolving it | as it then reads |
''')
t=rule(t,'Rule: the label.',[('or from an approved text that began as one','or from an approved text that, in it or an earlier version, took its words from one'),
 ('puts it back.','puts it back, until a later one of the whole finds none.')])
t=rule(t,'Rule: whose words,',[("Another package's words stand in an approved file alone, whose stamp needs them.","Another package's words stand in an approved file alone, whose stamp needs them, and a project's stake in that stamp; as they are expunged where they are held, they go here too.")])
t=rule(t,'Rule: acts that meet.',[('all it judged by, and compares.','all it judged by, what another team says of itself too (`workNamed` of `slice/import`), and compares.')])
t=lit(t,'  DryRunMismatch,\n  ForeignCode,\n  Op,','  DryRunMismatch,\n  ForeignCode,\n  OffendingItems,\n  Op,')
t=lit(t,'  FindingRefused,\n  RestsOn,\n}','  FindingRefused,\n  RestsOn,\n  RestsOnHeld,\n}')
t=item(t,'TemplateVersion',subs=[('and what it was made from;','and what it was made from, `withheld` where that is a text the call may not see;')],
 code=[('{ readonly text: TextId } | null','{ readonly text: TextId } | { readonly withheld: true } | null')])
t=item(t,'TemplateListed',addc=['mnvwe4'])
t=item(t,'templates',addc=['mnvwe4'])
t=item(t,'TextCite',addc=['ens6rx'])
t=item(t,'SentenceShown',subs=[("since it can't then be checked for this reader;","since it can't then be checked for this reader, and `language_unread` for one stated as fact in a language that check doesn't read, English alone being read, where it finds nothing: it is not said to be borne out;")],
 code=[('readonly faults: readonly Pick<SentenceFault, "code" | "said">[] | null;','readonly faults: readonly FaultShown[] | null;')])
o=[x for n,x,_ in parse(t) if n=='SentenceShown'][0]
t=lit(t,o,'''/** What the check finds in a sentence, and the words it is of. */
export type FaultShown = { readonly code: SentenceFault["code"] | "language_unread"; readonly said: string | null };
'''+o)
t=item(t,'NothingToDocument',subs=[('and the action rests on no determination and no question.','and the action rests on no determination and no question, by what is so: of one that rests on what the call may not see, `withheld` is said and not this.')])
t=item(t,'FaceLine',addc=['mdja54','tytt9b','hy2tqr'])
t=item(t,'Approval',subs=[("with the team's identity and its stakes as they stood;","with the team's identity and its stakes as they stood, the project's `expunged` once it was;")],
 code=[('readonly stamp: InBandStamp;','readonly stamp: Omit<InBandStamp, "matterStake"> & {\n    readonly matterStake: InBandStamp["matterStake"] | "expunged";\n  };')])
t=item(t,'OutgoingShown',subs=[('the template version it began as, with whether','the template version its words were last taken from, in it or an earlier version, with whether'),
 ('What it says stays a draft until a member approves it.','Where `words` reads `null`, its sentences, blanks, lines and exhibits are none, since they would say some of it again. What it says stays a draft until a member approves it.')],addc=['mnvwe4','bwetvc'])
t=item(t,'TextWithheld',subs=[("Something of the text, or of what it rests on, is withheld from the caller, so it can't be checked for them, nor say all that it must. Somebody who may see it approves it.","A sentence cites something withheld from the caller, or something that the file must disclose or show as an exhibit is, so it can't be checked for them, nor say all that it must. Somebody who may see it approves it. What else of the action is withheld refuses nothing.")])
t=item(t,'checkOwnWords',subs=[('borne out, not borne out, or contradicted.','borne out, not borne out, or contradicted, one in a language the check doesn\'t read being not borne out (`language_unread`).')],
 code=[('readonly faults: readonly Pick<SentenceFault, "code" | "said">[];','readonly faults: readonly FaultShown[];')])
t=item(t,'askForFilings',subs=[('Takes what to look at, and asks for it:','Takes what to look at, of a text that can still be revised, and asks for it:')],code=[('ActRefused | TextUnknown | ForeignCode','ActRefused | TextUnknown | TextSent | ActionOver | ForeignCode')])
t=item(t,'proposeForFilings',subs=[('holds it apart,','holds it apart, while its text can still be revised,')],code=[('TextUnknown | SentenceUnknown','TextUnknown | TextSent | ActionOver | SentenceUnknown')])
t=item(t,'openFilingsProposals',subs=[('Answers the proposals that no member has resolved on the latest version of their text, of the texts the call may see.','Answers the proposals open, of the texts the call may see: those of which the latest version has a sentence that no member has resolved for that reason, while the text can still be revised. One leaves as its sentences are resolved or rewritten, the text is sent or its action ends, and is back where that is undone.')])
t=item(t,'disclosuresFor',subs=[('and findings as they are read,','and findings,'),('A text and a packet disclose by this alone.','It answers at once, so that whoever writes asks it in the transaction. A text and a packet disclose by this alone.')],
 code=[('readonly RestsOn[]','readonly RestsOnHeld[]'),('Promise<{ readonly discloses: readonly FaceDisclosure[]; readonly withheld: boolean }>','{ readonly discloses: readonly FaceDisclosure[]; readonly withheld: boolean }')])
o=[x for n,x,_ in parse(t) if n=='textsResting'][0]
new=lib.make('''= Takes the handle, and returns what empties, for good, a stake that a project declared at an instant from the stamp of every approval here, for `kernel/authority` (`registerStakeCopied`), whose `expungeWords` asks it: on the same member's act, each text's own hold asked before anything of it goes. What is gone already it passes over.
@9vk4q9
export declare const stakeCopies: (
  filings: Filings,
) => (
  ctx: CallContext,
  project: Id<string>,
  since: Instant,
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;''')
t=lit(t,o,new+'\n\n'+o)
open(f,'w').write(t)
f=D+'slice-counsel-packets.ts'; t=open(f).read()
t=rule(t,'Rule: what a version holds.',[('What is held no longer hides a packet from nobody who could see it as it went, or where that can\'t be told (`thingsSeen` of `slice/project-stances`).',"Whoever could see a thing as it went still knows of the packet (`thingsSeen` of `slice/project-stances`). Where nobody can say who could, as of one purged (`untold`), whoever sees the project it was of when it was pinned, which is kept with the pin, does; and where that is gone too, only who made a version of the packet.")])
t=item(t,'PacketUnknown',subs=[('whichever project it was made in.','whichever project it was made in; of what is held no longer, by the rule of what a version holds.')])
open(f,'w').write(t)
