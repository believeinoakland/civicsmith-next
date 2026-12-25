import re
S='/tmp/claude-0/s/952222146101/scratchpad/organisations/w4-people/'
paper=open(S+'paper.ts').read()
c=open('contract.ts').read()
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
def cut(s,a,b,new=''):
    i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
def item(src,name,kind=None):
    """(start,end) of an item with its doc comment and citations"""
    m=re.search(r'^export (declare )?(const|type) '+name+r'\b',src,re.M)
    assert m,name
    i=m.start()
    # back over // canon and /** */
    while True:
        p=src.rfind('\n',0,i-1)+1
        l=src[p:i]
        if l.startswith('// canon:'): i=p; continue
        if l.rstrip().endswith('*/'):
            i=src.rindex('/**',0,i); break
        break
    j=m.end(); d=0
    while True:
        ch=src[j]
        if ch in '({[<': d+=1
        elif ch in ')}]' or (ch=='>' and src[j-1]!='='): d-=1
        elif ch==';' and d==0: break
        j+=1
    return i,m.start(),j+1
def paperText(name):
    i,_,j=item(paper,name); return paper[i:j]
def drop(name):
    global c
    i,_,j=item(c,name); 
    k=j
    while c[k]=='\n': k+=1
    c=c[:i]+c[k:]
def comment(name):
    """take the paper's comment"""
    global c
    pi,pm,_=item(paper,name); i,m,_=item(c,name)
    c=c[:i]+paper[pi:pm]+c[m:]
for n in 'IDENTITY_CLAIM_ID IdentityClaimId PERSON_FACT_ID PersonFactId registerBindingReader SourceReader registerSourceReader IDENTITY_CLAIM_TYPE PERSON_FACT_TYPE ClaimKind ClaimBasis IdentityClaim GradeAboveBasis ClaimEndsRefused ClaimUnknown claimIdentity withdrawIdentityClaim IdentityCluster identityOf samePersonCandidates PersonFactKind PersonFact FactUnknown recordPersonFact withdrawPersonFact personFactsOf ObligationsUnread PersonAt personAt SourceLink SourceUnknown SourcesUnreadable linkSourceToPerson sourceLinksOf personFactsListed'.split(): drop(n)
# Candidate moves beside the proposals
drop('Candidate')
for h in ('identity: one person, one record, never merged','person facts','the protected link from a source to a person'):
    c=sub(c,f'// ---- {h} ----\n\n','')
for n in 'BindingReader Binding registerHypothesisTest lineKinds acceptOrganisationsProposal linesResting linesOutside'.split(): comment(n)
c=sub(c,'  readonly identity: Readonly<Record<ClaimKind, RelationshipKindName>>;\n','')
# find
comment('ORGANISATIONS_FIND_FIELDS')
# start and package
c=sub(c,'its tables, its three id kinds and','its tables, its id kinds (the\n *  line\'s, and one whose ids mark its own rows and are answered as positions alone) and')
c=sub(c,'''(one per line kind, `holds` one per capacity, and
 *  one per identity claim's kind, each evidenced''','''(one per line kind, `holds` one per capacity,
 *  each evidenced''')
# LineEnd
c=sub(c,'`careerOf`, `staffingAt`, `personAt`), the line reader,','`careerOf`, `staffingAt`), the line reader,')
# expunge
i,_,j=item(c,'expunge')
c=c[:i]+'''/** Takes a line (`{ line }`) and a ground, and expunges the line through `kernel/store`, leaving a tombstone and
 *  never the content, as the act of a named member in their own session, the authority that releases and redacts;
 *  never a machine's. Beside the tombstone is kept which entity the line led from and by which documents and events
 *  it was seen (`lineSeenBy`), and nothing else it said; of a member's declared tie not even that. Expunging one
 *  expunges its disclosures and what the machine noticed of it. A line belongs to no one bundle, so the hold asked is
 *  any in place: while one is, or it cannot be told, the confidential ground is refused, and the other three proceed
 *  with that recorded on the tombstone, from which the package that keeps the holds tells those owed word of it
 *  (`kernel/store`'s `expunge`): this act tells no one. A correction is a withdrawal, not this. Rung: terminal, and
 *  never undone. */
'''+paper[paper.index('// canon:5qbxm3',item(paper,'expunge')[0]):item(paper,'expunge')[2]]+c[j:]
# not `declare` but bound
c=sub(c,'export declare const expunge: Op<','export const expunge: Op<')
i,m,j=item(c,'expunge'); assert c[j-2:j]=='>;'; c=c[:j-1]+' = expungeImpl;'+c[j:]
# new items
rem=paperText('RemovedForGood'); pos=paperText('UnderHoldPosition'); des=paperText('ExpungedDespiteHold')
i,_,j=item(c,'expunge')
c=c[:j]+'\n\n'+rem+'\n\n'+pos+'\n\n'+des+c[j:]
i,_,j=item(c,'linesMark')
ls=paperText('lineSeenBy').replace('export declare const','export const')
assert ls.endswith('| null;'); ls=ls[:-1]+' = lineSeenByImpl;'
c=c[:j]+'\n\n'+paperText('LineSeenBy')+'\n\n'+ls+c[j:]
i,_,j=item(c,'OrganisationsProposal')
c=c[:i]+paperText('Candidate')+'\n\n'+c[i:]
# export classes
c=sub(c,'''    | "identity_claim"
    | "person_fact"
    | "contact"
''','''    | "line_removed"
''')
c=sub(c,'''    | "tie_noticed"
    | "source_link",''','''    | "tie_noticed",''')
i,m,_=item(c,'EXPORT_CLASSES')
print(c[i:m])
open('contract.ts','w').write(c)
