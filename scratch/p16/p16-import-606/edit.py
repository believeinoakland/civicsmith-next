D='/home/user/p16-import-606/docs/engineering/slices/splits/contracts/'
def go(f,es):
    t=open(D+f).read()
    for a,b in es:
        assert t.count(a)==1,(f,t.count(a),a[:70]); t=t.replace(a,b)
    open(D+f,'w').write(t)
go('slice-import-keeping.ts',[
(""" *  only the time of a reading is another; or a document it has was expunged where it is filed, on that ground and under
 *  that answer of the hold. */""",
""" *  only the time of a reading is another; or a document it has was expunged, `here` (`removeDocument`) or where it is
 *  filed, on that ground and under that answer of the hold, told once for each edition that lost a file of it. */"""),
("""      readonly happened: "document_gone";
      readonly edition: ImportedEditionId;
""","""      readonly happened: "document_gone";
      readonly edition: ImportedEditionId;
      readonly here: boolean;
"""),
("""  /** It was expunged from here. */
  | {""","""  /** It was expunged from here: when and on what ground is said with what the case rests on (`ImportedMaterial`). */
  | {"""),
(""" *  `not_come`, with why; `differs`, since what came is not it; or `removed` from here by an expunging. It is opened,
 *  once file safety has released it, as any document is, and never through this package. */
""",""" *  `not_come`, with why; `differs`, since what came is not it; or `removed` from here by an expunging, with its ground,
 *  when, and by whom. That last is `null` for one expunged where it was filed, of which `intake/withholding` tells who
 *  did, and all of it is `null` for the moment until that is heard here. The fingerprint and what the signed text says
 *  of it stay. It is opened, once file safety has released it, as any document is, and never through this package. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
"""),
("""    | { readonly state: "waits" | "held_back" | "not_carried" | "differs" | "removed" };
""","""    | {
        readonly state: "removed";
        readonly expunged: {
          readonly by: Actor | null;
          readonly at: Instant;
          readonly ground: ExpungeGround["ground"];
        } | null;
      }
    | { readonly state: "waits" | "held_back" | "not_carried" | "differs" };
"""),
("""/** Takes the reading handle and an edition held, and returns the documents that capture filed from it, each once,
 *  whether or not the team holds one still. It may be asked within an open transaction, and is before the edition is
 *  removed (`removeEdition`), which leaves nothing that tells. It applies no sight. */
""","""/** Takes the reading handle, an edition held, and `null` or the fingerprint it states of one document, and returns the
 *  documents that capture filed from it, or those filed of that one from whichever edition, each once, whether or not
 *  the team holds one still. It may be asked within an open transaction, and is before the edition is removed
 *  (`removeEdition`), which leaves nothing that tells. It applies no sight. */
"""),
("""export declare const filedFrom: (held: ImportsHeld, edition: ImportedEditionId) => readonly InformationId[];
""","""export declare const filedFrom: (
  held: ImportsHeld,
  edition: ImportedEditionId,
  material: Sha256Hex | null,
) => readonly InformationId[];
"""),
("""/** Takes the writing handle, an open transaction, an imported case, the ground, the member and the hold's answer, and
 *  removes what the publisher's page""","""/** Takes the writing handle, an open transaction, an edition held, the fingerprint it states of a document or
 *  observation, the ground, the member and the hold's answer, and removes that document alone, filed or not; or answers
 *  that nothing of it is held, or the refusal, and the caller undoes all. It goes in each form a case carries it in,
 *  sound or altered: its original, the copy carried in its place, its extracted text, and each container it came in,
 *  whatever else came in that. It goes from every edition of every case that holds it, and from whatever is being
 *  brought in, and their bytes from the store a moment after; one that waited to be filed is filed no more. No edition
 *  takes it in again but where a member gives the file itself (`addToEdition`).
 *
 *  Each such edition stays, under its number: its signed text, its signature and its manifest, which goes on listing
 *  the file, are untouched, and so are its other files. It lacks the file from then on (`removed_here`), says on what
 *  ground, when and by whom (`ImportedMaterial`), and is checked again; it can't be checked whole while it lacks it. It
 *  tells of each (`ImportsHeldTold`). A document expunged where it is filed goes from here in the same way, by
 *  `import-file`. What the signed text says of it or quotes from it stays, and so does a table of it given to a
 *  calculation. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
export declare const removeDocument: (
  writing: ImportsHeldWriter,
  tx: Transaction,
  edition: ImportedEditionId,
  material: Sha256Hex,
  ground: ExpungeGround,
  by: Actor,
  answer: HoldAnswer,
) => "nothing_held" | GroundIncomplete | HoldInPlace | HoldUnknown | null;
/** Takes the writing handle, an open transaction, an imported case, the ground, the member and the hold's answer, and
 *  removes what the publisher's page"""),
])
go('slice-import.ts',[
(""" *  `slice/import-lens`). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ImportAct""",""" *  `slice/import-lens`). A document expunged is told once for each edition that lost it, with no member where that was
 *  done where it is filed, which `intake/withholding` tells of; which document, `importedMaterials` says. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ImportAct"""),
("""/** What of an imported case is expunged: an edition, whole; what a member wrote here:""",
"""/** What of an imported case is expunged: an edition, whole; one document or observation of it, by the fingerprint the
 *  edition states of it (`ImportedMaterial`), which goes alone, while the edition stays; what a member wrote here:"""),
(""" of `slice/import-lens`. One document of the case is expunged where it is filed (`intake/withholding`): from then on
 *  it is answered here as removed, and its file and its text are gone from here a moment after, from every edition of
 *  every case that holds them, by a consumer, since no commit spans that package's scope and this one's. No edition
 *  brings them in again, and one that comes later says that it lacks them for that (`NotCome`), but where a member
 *  gives the file itself, for that edition (`openBringing` and `completeWith` of `slice/import-arrivals`). Where it was
 *  confidential and a litigation hold was placed in between, they wait for its release. The edition then lacks it and
 *  is checked again, which says so, and an acceptance given before stands, that gap being raised on it. One not filed
 *  goes with its edition. */
""",""" of `slice/import-lens`.
 *
 *  A document that this team filed is expunged where it is filed (`intake/withholding`): from then on it is answered
 *  here as removed, and it is gone from here a moment after, by a consumer, since no commit spans that package's scope
 *  and this one's. Where it was confidential and a litigation hold was placed in between, that waits for its release.
 *  One not filed, since it waits for that, is held back or came altered, is expunged here. One filed that is named here
 *  goes from here at once, and the documents filed of it are answered, for the member to expunge there too.
 *
 *  Either way it goes from every edition of every case that holds it, in every form (`removeDocument` of
 *  `slice/import-keeping`). No edition brings it in again, and one that comes later says that it lacks it for that
 *  (`NotCome`), but where a member gives the file itself, for that edition (`openBringing` and `completeWith` of
 *  `slice/import-arrivals`). The edition stays, says what was done and on what ground, and is checked again, which says
 *  that it lacks the file: it can no longer be checked whole. An acceptance given before stands, that gap being raised
 *  on it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
"""),
("""  | { readonly at: "edition" }
  | { readonly at: "acceptance\"""","""  | { readonly at: "edition" }
  | { readonly at: "document"; readonly material: string }
  | { readonly at: "acceptance\""""),
("""/** Nothing is held at the place named, or it""","""/** Nothing is held at the place named, a document that did not come or went before included, or it"""),
(""" *  reason, and removes it for good, leaving that it was done, by whom, when and on what ground. A signed text""",
""" *  reason, and removes it for good, leaving that it was done, by whom, when and on what ground. A document goes alone,
 *  and nothing else of the edition with it (`ExpungedPlace`). A signed text"""),
(""" *  member who says so. Words the publisher still serves are not kept again when they are next read. The documents filed
 *  from it are the team's own captures: those that remain are answered, for the member to expunge.""",
""" *  member who says so. Words the publisher still serves are not kept again when they are next read. The documents filed
 *  from what went are the team's own captures: those that remain are answered, for the member to expunge."""),
(""" *  while a litigation hold covered the case, or could not be asked, in order, for the package that keeps the holds: a
 *  document gone from an edition here since it was expunged where it is filed is among them.""",
""" *  while a litigation hold covered the case, or could not be asked, in order, for the package that keeps the holds: a
 *  document expunged, here or where it is filed, is among them once for each edition it went from."""),
])
