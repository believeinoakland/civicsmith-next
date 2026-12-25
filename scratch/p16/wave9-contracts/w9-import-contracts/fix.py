import re,subprocess
from build import reflow_block,ts
D='/home/user/w9-import-contracts/docs/engineering/slices/splits/contracts/'
R='/home/user/w9-import-contracts'
F={k:open(D+n).read() for k,n in dict(K='slice-import-keeping.ts',I='slice-import.ts',A='slice-import-arrivals.ts',L='slice-import-lens.ts').items()}
def flat(b): return re.sub(r"(?<!\|)(?<!\n \*)\n *\*  (?!\|)"," ",b)
def doc(f,name,*subs):
    t=F[f]; m=re.search(rf'^export (?:declare )?(?:const|type) {name}\b',t,re.M); assert m,name
    e=t.rfind('*/',0,m.start())+2; assert re.fullmatch(r'\s*(//[^\n]*\n\s*)*',t[e:m.start()]),name
    s=t.rfind('/**',0,e); b=flat(t[s:e])
    for old,new in subs:
        if old=='END': b=b[:-2].rstrip()+' '+new+' */'
        else: assert b.count(old)==1,(name,old,b.count(old)); b=b.replace(old,new)
    F[f]=t[:s]+reflow_block(b)+t[e:]
def raw(f,old,new):
    assert F[f].count(old)==1,(f,old,F[f].count(old)); F[f]=F[f].replace(old,new)
def before(f,name,text):
    """a new item, before the comment of another"""
    t=F[f]; m=re.search(rf'^export (?:declare )?(?:const|type) {name}\b',t,re.M); s=t.rfind('/**',0,m.start())
    F[f]=t[:s]+item(text)+t[s:]
def item(text):
    text=re.sub(r'^//c (.*)$',lambda m:'\n'.join(f'// canon:{k} — {ts[k]}' for k in m.group(1).split()),text.strip('\n'),flags=re.M)
    return re.sub(r'^/\*\*.*?\*/',lambda m:reflow_block(m.group(0)),text,flags=re.S|re.M)+'\n'
def head(f,old,new):
    t=F[f]; h,r=t.split('\n\n',1); paras=[' '.join(l[2:].strip() for l in p.split('\n')) for p in h.split('\n//\n')]
    j='\n'.join(paras); assert j.count(old)==1,old; j=j.replace(old,new)
    import textwrap
    F[f]='\n//\n'.join('\n'.join('// '+l for l in textwrap.wrap(p,117,break_long_words=False,break_on_hyphens=False)) for p in j.split('\n'))+'\n\n'+r
MAY='It may be asked within an open transaction.'

# ---- V12
head('K','and sees what that has written;','and sees what that has written, as does one said to be asked within one;')
doc('K','casesInHand',('This and the next four may be asked within an open transaction.',MAY))
for n in ['editionInHand','findingsInHand','gapsInHand','editionPage','placeOfEdition','checkOutcome','keyStands','movesInHand','moveNumbered','editionsWith','wantedFiles']: doc('K',n,('END',MAY))

# ---- V1
doc('K','EntryKey',('the first of these that holds, worked out','the first of these that holds, in this order, so that one listed and revoked is `revoked`; worked out'))
raw('K','''  /** The page marks it as revoked. */
  | "revoked"
''','')
raw('K','''  | "of_an_edition"
  /** The team's page listed it when it was asked, at an address a member gave. */''','''  | "of_an_edition"
  /** The team's page, at whichever address, lists it and marks it as revoked. */
  | "revoked"
  /** The team's page listed it when it was asked, at an address a member gave. */''')

# ---- V2
before('K','EditionUnknownPlaceholder','') if False else None
t=F['K']; mark='// ---- shared by whoever reads or acts ----\n'; assert t.count(mark)==1
F['K']=t.replace(mark,item('''
/** Takes the writing handle, and has the alarm set for what the consumers here now owe, answering the instant it is set for. Called, in no transaction, once one has committed in which any function that takes that handle was, by the package whose transaction it was, so that a check or a filing asked for starts at once, and what is let go goes. Work never armed for is still found at the next firing or start. */
//c 9pt351
export declare const armImportsHeld: (writing: ImportsHeldWriter) => Promise<Instant | null>;
''')+'\n'+mark) if '9pt351' in ts else None
doc('A','armImports',('for what is due here, answering when.','for what is due here and for what `slice/import-keeping` owes (`armImportsHeld`), answering when.'))

# ---- V3
doc('K','importedDocument',("for `slice/import-lens`, and for the edge, which draws the case from the facts by the format's own page and never from bytes another team wrote.","for `slice/import-lens`, and for `slice/import`, by which everybody else has them (`importedDocument`)."))
raw('K','export declare const importedDocument: (','export declare const documentInHand: (')
raw('I','  importedDocument,\n','')
raw('I','  importsResting,\n','')
before('I','EditionOfDocument','''
/** Takes the handle, the call's context and an edition, and returns its case document and manifest, for the edge, which draws the case from the facts by the format's own page and never from bytes another team wrote. */
//c hps4gm ctgmk2
export declare const importedDocument: (
  importing: Importing,
  ctx: CallContext,
  at: ImportedRef,
) => Promise<
  Outcome<
    { readonly document: CaseDocument; readonly manifest: Manifest },
    EditionRefused | TextLost | FilesUnavailable
  >
>;

''')
raw('I','import type { AcceptedWork } from "@civicsmith/slice-case-facts";\n','import type { AcceptedWork } from "@civicsmith/slice-case-facts";\nimport type { Manifest } from "@civicsmith/slice-case-judging";\n')
raw('I','  ExpungeGround,\n  GroundIncomplete,\n  HoldAnswer','  ExpungeGround,\n  FilesUnavailable,\n  GroundIncomplete,\n  HoldAnswer')
raw('I','  RegistrationRefused,\n  Words,\n} from','  RegistrationRefused,\n  TextLost,\n  Words,\n} from')
raw('I','  MarkCounts,\n  NotYetChecked,\n','  MarkCounts,\n  MaterialTaken,\n  NotYetChecked,\n')
raw('I','  MarkCounts,\n  NotCome,\n  NotYetChecked,\n','  ListedReason,\n  MarkCounts,\n  MaterialTaken,\n  NotCome,\n  NotYetChecked,\n  OnlyListed,\n')
raw('I','  CheckList,\n  EditionExpunged,\n','  CheckList,\n  DeletedThere,\n  EditionExpunged,\n')
head('I','what it declares is passed on here, for everybody else.','what everybody else uses of it is passed on here.')
head('K','which passes on what is here.','which passes on what they use of it.')

# ---- V4
doc('K','ImportsHeldChange',('or a document it has was expunged',"what was read of its publisher's pages, or a check of an edition beside them, changed how those `reached` stand with it (`PublisherStanding`), or how the key of a move that reached them stands, though the publisher did nothing that is told here: once for the call that changed it, and not where only the time of a reading is another; or a document it has was expunged"))
raw('K','''      readonly takenBack: boolean;
    }
  | {
      readonly happened: "document_gone";''','''      readonly takenBack: boolean;
    }
  | { readonly happened: "publisher_read"; readonly reached: readonly ImportedEditionId[] }
  | {
      readonly happened: "document_gone";''')
doc('I','startImport',("it writes the case's history and the feed (`importChangesAfter`), and has an act that judges the edition read it again (`EditionSeen`).","it has an act that judges an edition reached read it again (`EditionSeen`), and writes the case's history and the feed (`importChangesAfter`), but where the publisher's pages alone read otherwise (`publisher_read` of `ImportsHeldChange`), which is no act of anybody's."))
doc('I','EditionMoved',("or the publisher's docket brought something.","or the publisher's docket or pages brought something, how the key of one of its entries stands and what it took from the edition among it."))

# ---- V5
doc('K','keepKeys',('takes no place of one a member gave.',"takes no place of one a member gave, unless it is at that very address: then what it lists now is kept, still as the member's."),('END','Where a move here is signed by a key that then stands otherwise, it tells of it (`ImportsHeldTold`).'))

# ---- V6
doc('L','ApplicationUnknown',('No application in force has the id, or it is of a project the call may not see; the two answer alike.','No application has the id, or it is of a project the call may not see; the two answer alike. To `takeOffStatement` one taken off already is none either; `expungeAppliedWords` still finds it.'))
doc('L','AppliedHere',('taken off, and in no answer','taken off: weighed and listed no longer, and found by its id'))
doc('L','expungeAppliedWords',('Takes an application, the ground','Takes an application, one taken off too, by the id it was answered with, the ground'),('Any contributing member who sees the application may.',"Any contributing member may, of one of the team's; of a project's, one who sees the project."))

# ---- V7
before('K','editionsWith','''
/** Takes the reading handle and an edition held, and returns the documents that capture filed from it, each once, whether or not the team holds one still. It may be asked within an open transaction, and is before the edition is removed (`removeEdition`), which leaves nothing that tells. It applies no sight. */
//c tnxf4b
export declare const filedFrom: (held: ImportsHeld, edition: ImportedEditionId) => readonly InformationId[];
''')

# ---- V8
doc('K','keepEdition',('for each older edition beside it, that a newer one is out (`PublisherMove`);','for each edition then held there but the oldest, whichever came first, that it is out, where its signature holds and its signed text was not told of yet (`PublisherMove`), so that one older than another held says so too;'))

# ---- V9, V10, A2
doc('K','keepSaid',('of an edition listed, its digest, whether it still stands, what orders withhold and what entries deleted of it, never a reason, which the entry gives.','of an edition listed, its digest, what orders withhold of it, and each withdrawal and deletion it is stamped with, by its entry, with the reason the stamp gives, but one that was expunged (`forgetMove`). Where an edition held then stands otherwise with its publisher, it tells of it (`ImportsHeldTold`).'))
before('K','TakenFromEdition','''
/** Why something was done to an edition, as a page of its publisher's lists it: in its words, or that a court order withholds the entry that says. */
//c 0dzqr5
export type ListedReason = Words | { readonly withheld: OrderRef };
/** A withdrawal of an edition, or a deletion of it whole, that its publisher's page lists and whose docket entry was not verified here: that entry's number, and the reason the page gives. It is that team's word, signed by nothing, and moves nothing; it is said, so that nobody builds on the edition unaware. */
//c 72gswq 4k6wt1
export type OnlyListed = { readonly entry: number; readonly reason: ListedReason };
/** A document that a publisher deleted from an edition, by its fingerprint, and what shows that: its docket's `entry`, verified here; or only the `listing` of a page of the publisher's, which nobody signed. */
//c 693q64 bdshj6
export type MaterialTaken = { readonly material: Sha256Hex; readonly by: "entry" | "listing" };
''')
doc('K','TakenFromEdition',("by its docket's entry that did and on what ground, as its pages last listed it or as the entry itself was read (`move`, `null` until then), which alone gives the reason;","by its docket's entry that did, on what ground and why, as the entry itself was read (`move`) or, while that is `null`, as its pages last listed it, which nobody signed;"))
raw('K','''    readonly ground: DeletionGround["is"];
    readonly move: (PublisherMove''','''    readonly ground: DeletionGround["is"];
    readonly reason: ListedReason;
    readonly move: (PublisherMove''')
doc('K','PublisherStanding',('the withdrawal that covers this one; the publisher\'s deletion of it, whole, and what it took',"the withdrawal that covers this one, and the publisher's deletion of it, whole, each by its verified entry, and either as those pages only list it (`listed`), `null` where they don't or its entry was verified; what it took"),('neither of which takes anything from','none of which takes anything from'))
raw('K','''  readonly deleted: (PublisherMove & { readonly happened: "deleted" }) | null;
''','''  readonly deleted: (PublisherMove & { readonly happened: "deleted" }) | null;
  readonly listed: { readonly withdrawn: OnlyListed | null; readonly deleted: OnlyListed | null };
''')
raw('K','  readonly taken: readonly Sha256Hex[];','  readonly taken: readonly MaterialTaken[];')
F['I']=F['I'].replace('  readonly taken: readonly Sha256Hex[];','  readonly taken: readonly MaterialTaken[];'); assert F['I'].count('readonly MaterialTaken[]')==2
doc('I','ImportedFinding',('by their fingerprints.','each by its fingerprint and by what shows it (`MaterialTaken`).'))
doc('I','AcceptedWorkFacts',('of what the finding rests on, kept since or not.',"of what the finding rests on, kept since or not, each with whether a verified entry shows that or only the publisher's page lists it."))
doc('I','acceptImported',('can be accepted, by a member who has read that:','as an entry verified here or its page alone says, can be accepted, by a member who has read that:'))
doc('K','forgetMove',('removes what the moves drawn from it say, leaving a tombstone; or answers the refusal, and the caller undoes all.',"removes what the moves drawn from it say and the reason the publisher's pages listed for it, whether or not it was ever read, leaving a tombstone, so that neither is kept again; or answers that nothing of either is held, or the refusal, and the caller undoes all."),('What the publisher did stays, and each `Words` of it says','What the publisher did stays, and each `Words` of it, here and in what is `listed`, says'))
m=F['K'].index('export declare const forgetMove'); k=F['K'].index(') => GroundIncomplete | HoldInPlace | HoldUnknown | null;',m)
F['K']=F['K'][:k]+') => "nothing_said" | GroundIncomplete | HoldInPlace | HoldUnknown | null;'+F['K'][k+len(') => GroundIncomplete | HoldInPlace | HoldUnknown | null;'):]
doc('A','expungeDocketEntry',('and what every move drawn from it says (`PublisherMove` of `slice/import`),',"what every move drawn from it says (`PublisherMove` of `slice/import`), and the reason the publisher's pages list for it, though the entry itself was never read,"),('That the entry came,','That the entry came, where it did,'),('The words are not kept again when the docket is next read. Where nothing is held of the entry, or it was refused or withheld, there is nothing to remove.','The words are not kept again when the docket or a page is next read, and an entry first read after this is kept as expunged. Where neither what it says nor a reason listed for it is held, there is nothing to remove.'))
doc('A','EntrySeen',('| refused, withheld | a later reading |','| none | a reading, its listed reason expunged before | expunged, where it is verified |\n *  | refused, withheld | a later reading |'))

# ---- V11
before('K','FileOverLimit','''
/** Its publisher deleted it for cause, as an entry of the publisher's docket says, so it can't be had from there. A copy that somebody holds already can still be brought in from its files. */
//c mtb4xp 693q64
export type DeletedThere = "deleted_there";
''')
raw('K','readonly why: "deleted_there"; readonly by','readonly why: DeletedThere; readonly by')
doc('A','NotPublishedThere',('END','An edition it published and then deleted is told as that (`DeletedThere`).'))
raw('A','''  | WithheldThere
  | EditionUnplaced
''','''  | WithheldThere
  /** Its publisher deleted the edition, whole, by a court's order that names it: it was published, and its number,
   *  fingerprint and docket entry stand there still. */
  // canon:mtb4xp — '''+ts['mtb4xp']+'''
  // canon:tnxf4b — '''+ts['tnxf4b']+'''
  | DeletedThere
  | EditionUnplaced
''')
raw('A','  BringInto,\n  EditionRefused,\n','  BringInto,\n  DeletedThere,\n  EditionRefused,\n')

# ---- V13
doc('I','NothingThere',('or it is of a project, or is a flag, that the call may not see.','or it is a flag that the call may not see.'))

# ---- V14
raw('I','import type { SchedulerHold } from "@civicsmith/kernel-scheduler";\n','')
raw('I','  readonly scheduler: SchedulerHold;\n','')
doc('I','ImportStart',('its holds on ops, the record and the scheduler;','its holds on ops and on the record, of which it asks whether the call sees a document (`editionsOfDocument`);'))
raw('A','import type { RecordHold } from "@civicsmith/kernel-record";\n','')
raw('A','  readonly record: RecordHold;\n','')
doc('A','ImportArrivalsStart',('its holds on ops, the record, the scheduler and the catalog','its holds on ops, the scheduler and the catalog'))
doc('K','ImportKeepingStart',('its holds on ops, the record and the scheduler;','its holds on ops, on the record, which knows each edition as a row and has a cascade start from it, and on the scheduler;'))

# ---- A1
doc('K','keepCaseFiles',('each by its digest and the path it is wanted at, `null` for one that is no file of the case itself, as a piece sent or an archive, and keeps them until the act lets them go.',"each by its digest; the path it is wanted at, `null` for one that is no file of the case itself, as an archive or a file sent, or a piece of one; and which of the case's files such a one carries, itself among them where it is one, `null` while nobody has looked into it; and keeps them until the act lets them go, answering those it does not keep, since a document they hold was expunged after they were put."),("By the path a document's expunging finds a copy or a text of it here.","By its path and by what it carries a document's expunging finds each file that holds a copy or a text of it. So what an archive carries is said with it where a manifest tells that already, and else by keeping it again as soon as it is opened, before anything is taken out of it; and nothing is taken out of one that is not kept."))
raw('K','''  files: Iterable<{ readonly sha256: Sha256Hex; readonly path: string | null }>,
) => void;''','''  files: Iterable<
    { readonly sha256: Sha256Hex } & (
      | { readonly path: string }
      | { readonly path: null; readonly carries: readonly Pick<FileWanted, "path" | "sha256">[] | null }
    )
  >,
) => readonly Sha256Hex[];''')
doc('K','putCaseFile',('| gone | the expunging of a document it holds, whatever marks stand |','| gone | the expunging of a document it is known to hold, whatever marks stand |'),('| let go | `letGoCaseFiles` |','| gone | `keepCaseFiles`, which first says that it holds one expunged since it was put | likewise |\n *  | let go | `letGoCaseFiles` |'))

for k,n in dict(K='slice-import-keeping',I='slice-import',A='slice-import-arrivals',L='slice-import-lens').items():
    p=subprocess.run(['pnpm','exec','biome','format','--stdin-file-path=packages/x/contract.ts'],cwd=R,input=F[k],capture_output=True,text=True)
    assert p.returncode==0 and p.stdout.strip(),(n,p.stderr[-1500:])
    open(D+n+'.ts','w').write(p.stdout); open(f'out/{n}.ts','w').write(p.stdout)
    print(n,len(p.stdout.encode()),[i+1 for i,l in enumerate(p.stdout.split('\n')) if len(l)>120 and 'canon:' not in l])
