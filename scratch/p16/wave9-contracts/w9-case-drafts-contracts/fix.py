import re
def sub(f, prs):
    t=open(f).read()
    for a,b in prs:
        # match across comment line breaks
        pat=re.escape(a).replace(r'\ ', r'(?: |\n \*  (?:  )?)')
        n=len(re.findall(pat,t))
        assert n==1,(f,n,a)
        t=re.sub(pat,lambda m:b,t)
    open(f,'w').write(t)
sub('new-cd.txt',[
 ("and which edition it stood for as the act found it. */",
  "and which edition it stands for: as the act found it, or, for a draft just begun, as it begins; but for `evidence`, which is asked after the act, as the act left it. For a read, as it stands. */"),
 ("Until it does, a draft can be written, moved, named and set aside and has no copy: no evidence stands, no link is live, no comment is any draft's, and a cite of anything but a question, a level, an exclusion or the edition before is `cite_unknown`. */",
  "Until it does, whatever would ask the keeper throws and changes nothing, every act that begins, writes, moves or sets aside a draft among them: evidence and links may be held that nobody here can see, and none is ever left standing beside other words. So the composition root starts both packages before any call is served. */"),
])
sub('new-rc.txt',[
 ("Grants with their readers' names, comments, acknowledgments and what was expunged are exported.",
  "Grants with their readers' names, comments, acknowledgments, and that something was expunged, by whom and on what ground, are exported."),
 ("None is a source's: no table here tells who gave the team something. */",
  "None is a source's: a reader is somebody an owner named, and what they sent stands here only once a member recorded it, as the project's, for all who joined it to read. So it leaves open, though what the inbox keeps of the same item leaves locked. */"),
 ("// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows\nexport declare const REVIEW_COPIES_PACKAGE",
  "// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows\n// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it\nexport declare const REVIEW_COPIES_PACKAGE"),
 ("which sentence of it, or which entry of its list, from 0, or `null` for a part that is one text; and why.",
  "which sentence of it, or which entry of its list, from 0, and which text of that, by its name in `DraftWords` (`entry` is `null` in a part that is no list), or `null` for a part that is one text; and why."),
 ("told by its form, and it alone is covered.",
  "told by its form and not among the draft's `offices`, and it alone is covered."),
 ("the sentence cites something that may not be shown now, of which no more is said. A member rewords it, or takes the cite out. */",
  "the sentence cites something that may not be shown now, or of which that can't be told, and no more is said. The last two cover the text whole. A member rewords it, takes the cite out, or writes `offices`. */"),
 ("{ readonly entry: number } | null;", "{ readonly entry: number | null; readonly field: string } | null;"),
 ("/** A sentence or an entry of the statement is covered whole from this reader (`WordsCovered`), so nobody could say that they read it. */",
  "/** A sentence of the statement, or what an entry of it leaves out or why, is covered whole from this reader (`WordsCovered`: `by_order`, `not_shown`), so nobody could say that they read it. */"),
])
sub('head-rc.txt',[
 ("related work and whom it is addressed to, as they now stand |","related work and whom it is addressed to, and what it says of a thing it discloses, though that stands within the evidence, as they now stand |"),
 ("told by its form, an office's too: `COVER_MARK` stands in its place.","told by its form, unless a member wrote it among the draft's `offices` (`DraftWords`): `COVER_MARK` stands in its place."),
 ("and a sentence that cites what may not be shown now (`DraftComposer.mayShow`)","and a sentence that cites what may not be shown now, a finding that rests on such a thing or an entry so withheld included, or of which that can't be told (`DraftComposer.mayShow`)"),
])
t=open('build.mjs').read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r("  openReviewCopy: [],",'''  openReviewCopy: [["whether\\n *  that edition was published since and whether what was drawn may still be shown,", "whether that edition was published since, and\\n *  whether what was drawn, and each of the draft's words, may be shown now (rule: what a reader outside is shown),", "what the head's rule asks"]],''')
r("  CopyNotDrawn: [[\"an editor draws it first. */\", `an editor draws it first${T}. */`, \"facts\"]],",
  '''  CopyNotDrawn: [["an editor draws it first. */", "an editor draws it first. It tells which, as a fact: `why`, by the code\\n *  `Drawn` gives, or `undrawn`, `bar` or `stakes`. */", "facts"]],''')
r("While no keeper of copies\\n *  is registered (`registerCopyKeeper`), or it has no composer, so is","While `slice/review-copies` has no composer\\n *  (`registerDraftComposer`), so is")
r("  DraftWritten: [[",'''  DraftWords: [
    ["A comment not here does not travel. */", `A comment not here does not travel.
 *  - \\`offices\\` are telephone numbers and street addresses in the draft's words that are an office's, an organization's
 *    or a place's, and nobody's own or their home's, by the word of whoever writes this part; each as it is written
 *    there. A reader outside is shown these, and no other number or address (\\`WordsCovered\\` of \\`slice/review-copies\\`).
 *    No case states this part. */`, "a review copy is as complete as a publication, which may give an office's"],
    ["  readonly comments: readonly CommentId[] | null;\\n", "  readonly comments: readonly CommentId[] | null;\\n  readonly offices: readonly string[] | null;\\n", ""],
    ["export type DraftWords", "// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases\\n// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing\\nexport type DraftWords", ""],
  ],
  DraftWordsAsked: [["  readonly comments: readonly string[] | null;\\n", "  readonly comments: readonly string[] | null;\\n  readonly offices: readonly string[] | null;\\n", "the part `offices`"]],
  DraftWritten: [[''')
i=t.index("\\n *  - `mayShow` takes"); j=t.index(' */"',i)
t=t[:i]+"\\n *  - `mayShow` takes a project and cites of any kind but an exclusion, which this package judges, and answers for each\\n *    whether what it names, and what that rests on, may be shown now to a reader outside: a finding or a leg by all it\\n *    rests on, and the edition before unless it was deleted or is withheld whole. What was removed, destroyed or taken\\n *    out of use, limited to projects this one is not among, named by a court order, or is of a source who withdrew, may\\n *    not. So a sentence that may repeat it is covered. It asks no caller and waits for nothing. `false` where it cannot\\n *    tell, and so is a throw."+t[j:]
r('''"(`CiteUnknown` of `slice/case-drafts`)", "named by its package"]''','''"(`CiteUnknown` of `slice/case-drafts`)", "named by its package"],
    ["what is missing is undetermined, and", "what is missing is undetermined, a reader outside is shown\\n *  no sentence that cites anything but an exclusion, since nobody can tell whether it may be shown, and", "the safe side"]''')
open('build.mjs','w').write(t)
