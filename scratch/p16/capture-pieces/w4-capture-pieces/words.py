R="/home/user/w4-capture-pieces/packages/intake/"
def ed(p,prs):
    c=open(R+p+"/contract.ts").read()
    for a,b in prs:
        assert c.count(a)==1,(c.count(a),a); c=c.replace(a,b)
    open(R+p+"/contract.ts","w").write(c)
ed("gathering",[
('''  | HandOverAbsent
  | LimitRefused
  | FilesUnavailable,
''','''  | HandOverAbsent
  | LimitRefused,
'''),
('''/** No upload of the caller's own is open under that id. */''',
'''/** No upload of the caller's own is open under that id, or what had come of it is held no more; its bytes are not said
 *  to be wrong, and it is begun again. */'''),
(''' *  see. A document limited to projects is seen by their members alone, and so is each file cut from it. The file is
 *  filed by the one act of `intake/capture`, `fileDocument`, and the upload ends in that commit. Admitted to a member's
 *  session. */''',
''' *  see. A document limited to projects is seen by their members alone, and so is each file cut from it. The file is
 *  filed by the one act of `intake/capture`, `fileDocument`, and the upload ends in that commit. Where its parts, or
 *  the whole made of them, are held no more (`file_absent` of `finish`, in `KeptFiles` of `intake/captured-files`), it
 *  is `upload_unknown`, and never `digest_mismatch`. Admitted to a member's session. */'''),
])
ed("withholding",[
(''' *  too: whether a place stands yet is the reader's to ask. It says of an edition no more than its number, so not which
 *  of its files that was; but an entry carries one copy, so naming the entry names the file. No digest is kept here;
 *  what the published record states of such a copy, or shows, is public whatever is kept here. It is of the document's
 *  own bytes alone: of a page's parts nothing is asked; and a place that carries only an archive the document was cut
 *  from, or a covered copy made from it, is not among them. Of a removal on the confidential ground it is always
 *  `null`, whether anything carried the bytes or not. Whoever reads it tells the owners of such a case the ground and
 *  when, and nothing else of the document.
''',
''' *  too: whether a place stands yet is the reader's to ask. Each names the very file there (`PublishedPlace`), which may
 *  be destroyed alone. No digest is kept here; what the published record states of such a file, its path in an edition
 *  among it, is public whatever is kept here. It is of the document's own bytes alone: of a page's parts nothing is
 *  asked; and a place that carries only an archive the document was cut from, or a covered copy made from it, is not
 *  among them. Of a removal on the confidential ground it is always `null`, whether anything carried the bytes or not.
 *  Whoever reads it tells the owners of such a case the place, the ground and when, and nothing else of the document
 *  removed.
'''),
('''/** One place in public that carries a file: an edition of a case, or an entry of its docket, by its captured copy. Each
 *  is what an owner can have deleted for cause, an edition whole and an entry's copy alone, so it is named by its
 *  number. Which of an edition's files it was isn't said. An entry carries one copy, and so the entry names it. */
export type PublishedPlace =
  { readonly case: Id<"CASE">; readonly edition: number } | { readonly case: Id<"CASE">; readonly entry: number };
''',
'''/** One place in public that carries a file: a document of a case's edition, or an entry of its docket, by its captured
 *  copy. Each is what an owner can have destroyed alone, the edition or the entry staying. So a document of an edition
 *  is named by the edition's number and the path at which the edition's own manifest lists it, which is public and
 *  stays; and an entry, which carries one copy, by its number. A document that an edition lists at two paths is two
 *  places. An archive of an edition's files, which its manifest doesn't list, is none. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type PublishedPlace =
  | { readonly case: Id<"CASE">; readonly edition: number; readonly path: string }
  | { readonly case: Id<"CASE">; readonly entry: number };
'''),
])
