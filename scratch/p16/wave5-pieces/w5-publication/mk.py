import re
P='/home/user/w5-publication/packages/slice/publication/contract.ts'
s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
r("""// **What goes.** Every row is only added to, and what is published is changed by a signed entry alone. Two kinds of
// entry take something from it, for cause (`DeletionGround`). One deletes an edition whole: from its commit no read
// gives anything the edition said, and what stays is its number, its fingerprint, its stamps, its signing key among
// the team's, that each file it had was published in it, and which documents it stated. The other deletes one document
// from an edition that stays: every file of it goes, by whichever fingerprint the edition states it; the edition's
// text, its conclusions, its manifest and the fingerprint stay, and the edition can never again be checked whole. What
// went is then destroyed, save what another edition or entry still carries, where it stays readable until it is
// deleted there too.
""","""// **What goes.** Every row is only added to, and what is published is changed by a signed entry alone. Two kinds of
// entry take something from it, for cause (`DeletionGround`). One deletes an edition whole: from its commit no read
// gives anything the edition said, and what stays is its number, its fingerprint, its stamps, its signing key among
// the team's, that each file it had was published in it, and which documents it stated. The other deletes the copy
// that an earlier entry carried, and that entry stays whole. What went is then destroyed, save what another edition or
// entry still carries, where it stays readable until it is deleted there too.
""")
r("""  RefusalDetail,
  SignatureRefused,""","""  RefusalDetail,
  SignatureRefused,""")
r("""  SignerNotOwner,
  Stamp,
  TeamDiffers,""","""  SignerNotOwner,
  TeamDiffers,""")
r("""owed it asks for no alarm.
 *
 *  `deleted-editions`""","""owed it asks for no alarm.
 *
 *  `deleted-editions`""")
r(""" *  no docket entry carries, its archives and any upload of one under way, and says that it has done so only once the
 *  last is gone. Of a document deleted from an edition that stays it removes likewise each file of that document, an
 *  archive that held it and came with another among them, and each archive that held one, which `case-files` then
 *  writes again without it. A store that fails is asked again at growing intervals, and nothing is passed over. It
 *  destroys likewise the copy an entry carried, once an entry deletes that. */""",""" *  no docket entry carries, its archives and any upload of one under way, and says that it has done so only once the
 *  last is gone. A store that fails is asked again at growing intervals, and nothing is passed over. It destroys
 *  likewise the copy an entry carried, once an entry deletes that. */""")
r(""" *  and the file of it carried there now, its original or the copy in its place, or `null` where none is, or it was
 *  deleted there. */""",""" *  and the file of it carried there now, its original or the copy in its place, or `null` where none is, or the
 *  entry's copy was deleted. */""")
r(""" *  editions first and each oldest first. An edition deleted states nothing any more. One whose document was deleted
 *  from it still states it, with no file. Internal: of which document an entry's fingerprint is, no reader is told. */""",""" *  editions first and each oldest first. An edition deleted states nothing any more. An entry whose copy was deleted
 *  still states it, with no file. Internal: of which document an entry's fingerprint is, no reader is told. */""")
i=s.index("/** A stamp that takes something from an edition"); j=s.index("// ---- findings ----")
s=s[:i]+s[j:]
r("""/** The file was published, and wherever it was carried it has since been deleted for cause: the edition whole, the
 *  document it is of, or the copy an entry carried; the detail's `order` is the docket entry that deleted the first
 *  of them. */""","""/** The file was published, and wherever it was carried it has since been deleted for cause: the edition whole, or the
 *  copy an entry carried; the detail's `order` is the docket entry that deleted the first of them. */""")
r("""passages relied on, or, of a register's file, the rows relied on; or that an edition carried it and was since
 *  deleted, or had the document it is of deleted from it, without where in it, and which entry did that; or that an
 *  entry carried it as its captured copy, and which entry deleted that. */""","""passages relied on, or, of a register's file, the rows relied on; or that an edition carried it and was since
 *  deleted, without where in it, and which entry did that; or that an entry carried it as its captured copy, and which
 *  entry deleted that. */""")
r(""" *  it now, whatever a court order withholds, none where it stands nowhere: what was deleted since, an edition, a
 *  document in one or an entry's copy, is not among them, nor what is known by its fingerprint alone. Internal: it
 *  is for whoever is about to delete something, to tell them where else its files stand, and is shown to no reader. */""",""" *  it now, every path of an edition that has it among them, whatever a court order withholds, none where it stands
 *  nowhere: what was deleted since, an edition or an entry's copy, is not among them, nor what is known by its
 *  fingerprint alone. Internal: it is for whoever is about to delete something, to tell them where else its files
 *  stand, and is shown to no reader. */""")
r("""/** Takes the handle, and returns the reader by which `intake/withholding` learns, as a document is removed from the
 *  record, where its bytes stand in public: `placesCarrying` of the one digest, each edition and each entry's copy
 *  once, whatever an order withholds, without what an edition knows by its fingerprint alone or what was deleted. It
 *  answers at once and writes nothing. The composition root registers it (`registerPublishedReader`). */""","""/** Takes the handle, and returns the reader by which `intake/withholding` learns, as a document is removed from the
 *  record, where its bytes stand in public: of what `placesCarrying` answers for the one digest, each path of an
 *  edition's case file at which it is listed, two paths being two places, and each entry whose captured copy it is,
 *  whatever an order withholds. An archive that holds it is no place, nor is an entry's own text, an edition that knows
 *  it by its fingerprint alone, or what was deleted. It answers at once and writes nothing. The composition root
 *  registers it (`registerPublishedReader`). */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why""")
r("""/** Takes the handle and a docket entry that deleted an edition, a document or a copy, and returns when the last of
 *  what it removes was destroyed,""","""/** Takes the handle and a docket entry that deleted an edition or a copy, and returns when the last of what it
 *  removes was destroyed,""")
r(""" *  manifest and files give the same bytes. Once a document is deleted from the edition, each archive that held a
 *  file of it is destroyed and written again without that file, under another digest; the manifest in it is the
 *  same, and still lists the file. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
""",""" *  manifest and files give the same bytes. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
""")
r(""" *  archives. Every file is served by its own digest from the moment of publication, whatever state the archives are
 *  in, but what was deleted since, which the manifest still lists: `deleted` gives each such file by its path, with
 *  the docket entry that deleted it, so that a check that misses it can be told why. */""",""" *  archives. Every file is served by its own digest from the moment of publication, whatever state the archives are
 *  in. */""")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:v29t05""","""// canon:v29t05""")
r("""  readonly deleted: readonly { readonly path: string; readonly by: EntryRef }[];
""","")
r(""" *  published, which supersedes the one before, if any; an edition was withdrawn, or deleted; a document was deleted
 *  from one, which stands all the same; an order, perhaps on another case's docket, began or ended its hold on
 *  something of an edition;""",""" *  published, which supersedes the one before, if any; an edition was withdrawn, or deleted; an order, perhaps on
 *  another case's docket, began or ended its hold on something of an edition;""")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Move""","""export type Move""")
r("""/** Takes the handle, a position and a limit, and returns a page of what was deleted, an edition whole, one document
 *  of it or the copy an entry carried, and was destroyed while a litigation hold stood in the team, or could not be
 *  asked, oldest first: one for each, however many files it had, written with the first removal made so; with what
 *  it was, a document by the fingerprint `deletionsOf` of `slice/public-docket` gives of it and a copy by the entry
 *  that carried it, its project,""","""/** Takes the handle, a position and a limit, and returns a page of what was deleted, an edition whole or the copy an
 *  entry carried, and was destroyed while a litigation hold stood in the team, or could not be asked, oldest first: one
 *  for each, however many files it had, written with the first removal made so; with what it was, a copy by the entry
 *  that carried it, its project,""")
r("""      | { readonly was: "document"; readonly edition: EditionRef; readonly material: Sha256Hex }
""","")
r("""  readonly deletionGround""","",0)
# publishedPlaces' type until intake/withholding lands: left as is; swapped by the tool below
# binding
impl={
'./src/start.ts':['startPublication'],
'./src/rebuild.ts':['publicationRebuild'],
'./src/tables.ts':['CASE_KIND','PUBLICATION_PACKAGE'],
'./src/readings.ts':['PUBLICATION_READINGS'],
'./src/positions.ts':['readPosition'],
'./src/publish.ts':['drawCaseId','publishEdition','linkPublished','CASE_PART_BYTES'],
'./src/findings.ts':['findingEdition','settleFinding'],
'./src/judge.ts':['nextEdition','foreseeEdition'],
'./src/verify.ts':['verifyEdition'],
'./src/carry.ts':['clearEdition','filesOwed','carryFile','beginCarrying','carryPart','finishCarrying','abandonCarrying','readyEdition'],
'./src/dropping.ts':['dropCarried'],
'./src/case-files.ts':['armCaseFiles'],
'./src/where-stands.ts':['whereStands'],
'./src/reads.ts':['publishedEdition','signaturesOf','signingKeys','editionAsSigned','publishedCases','editionsOf','hasPublished','isPublished','findingAt','editionsOfFinding','editionsNaming','casesResting','restingDocuments','movesAfter','publishedRemovedUnderHold'],
'./src/files.ts':['placesCarrying','publishedPlaces','destroyedAt','whereIs','publishedFileSize','readPublishedFile','caseFileOf'],
}
names=re.findall(r'^export declare const (\w+)',s,re.M)
allb=[n for v in impl.values() for n in v]
assert sorted(names)==sorted(allb),set(names)^set(allb)
def bind(m):
    return m.group(0)
out=[];lines=s.split('\n');cur=None
for l in lines:
    m=re.match(r'export declare const (\w+)',l)
    if m: cur=m.group(1); l=l.replace('export declare const','export const')
    if cur and l.endswith(';') and not l.startswith(' '):
        l=l[:-1]+' = '+cur+'Impl;'; cur=None
    out.append(l)
assert cur is None
s='\n'.join(out)
imps=''.join('import { '+', '.join(f'{n} as {n}Impl' for n in sorted(v))+f' }} from "{k}";\n' for k,v in sorted(impl.items()))
k=s.index('// ---- starting ----')
s=s[:k].rstrip()+'\n'+imps+'\n'+s[k:]
open(P,'w').write(s)
