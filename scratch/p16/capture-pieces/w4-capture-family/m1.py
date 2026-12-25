def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('capture/src/record.ts',('  type StateName,\n  type Writer,\n','  type StateName,\n  type Writer,\n  withdrawEdges,\n'),
('// canon:xaka4d — The references of every document are held as edges between documents\nexport const setDocumentEdge','''// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const withdrawLinks: typeof C.withdrawLinks = (hold, open, ctx, kind, to) => {
  const state = Hold.of(hold);
  const withdrawn = { kind, to, operation: state.linking };
  must(withdrawEdges(state.given.record, state.join(open), ctx, withdrawn), "the withdrawal of links to a document");
};

// canon:xaka4d — The references of every document are held as edges between documents
export const setDocumentEdge'''))
ed('capture/contract.ts',('import { moveDocument as moveDocumentImpl, setDocumentEdge as setDocumentEdgeImpl } from "./src/record.ts";','''import {
  moveDocument as moveDocumentImpl,
  setDocumentEdge as setDocumentEdgeImpl,
  withdrawLinks as withdrawLinksImpl,
} from "./src/record.ts";'''),
(''' *  with `null` as the system's own. One that stands so already changes nothing. */
''',''' *  with `null` as the system's own. One that stands so already changes nothing. The call sees the first. */
'''),
(''') => void = setDocumentEdgeImpl;
''',''') => void = setDocumentEdgeImpl;
/** Takes the hold, the open transaction, the call's context, a kind of edge and a document that the call sees, and
 *  withdraws, as the system's own act, each edge of that kind that the system wrote to it, whether or not the call sees
 *  the document it leads from; so that such a link, which is no citation, keeps nobody from limiting or retiring what it
 *  leads to. One that a member's own write made or altered stays. It tells nothing of what there was. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const withdrawLinks: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  edge: EdgeKind,
  to: Id<string>,
) => void = withdrawLinksImpl;
'''))
s=open('review/src/fitting.ts').read()
i=s.index('/** A page that the call doesn\'t see keeps'); j=s.index('/** What members and machines said')
s=s[:i]+'''/** Every link to a document about to be limited is withdrawn, from a page that the call doesn't see too, and those that
 *  may stand are written again from the pages that it does; the consumer writes the others, as the limited document falls
 *  due. */
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
export const fitLinks: typeof C.fitLinks = (handle, open, ctx, documents, within) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const { captureHold: hold, record, linksTo } = state.given;
  const fitted = new Set<string>(documents);
  const limits = (document: string) =>
    fitted.has(document) ? within : (factsOf(state, [document])[0]?.limitedTo ?? null);
  for (const document of fitted) {
    const of = document as Id<string>;
    // What leads to a document that was opened may name it to everybody.
    if (within !== null) {
      const pages = must(dependentsOf(record, ctx, of), "what leads to a document").filter(
        ({ edge }) => edge.kind === linksTo && edge.status !== "severed",
      );
      withdrawLinks(hold, tx, ctx, linksTo, of);
      for (const { from } of pages)
        if (mayName(limits(from), within)) setDocumentEdge(hold, tx, ctx, from, linksTo, of, true, null);
    }
    for (const { kind, status, target } of must(readBundle(record, ctx, of), "a document being limited or opened").edges)
      if (kind === linksTo && status !== "severed" && !mayName(within, limits(target)))
        setDocumentEdge(hold, tx, ctx, of, linksTo, target, false, null);
  }
};

'''+s[j:]
s=s.replace('import { type AddressShortened, setDocumentEdge }','import { type AddressShortened, setDocumentEdge, withdrawLinks }')
s=s.replace("DELETE FROM ${TO_JUDGE} WHERE of_what IN ('page', 'target') AND what","DELETE FROM ${TO_JUDGE} WHERE of_what = 'page' AND what")
open('review/src/fitting.ts','w').write(s)
s=open('review/src/releasing.ts').read()
i=s.index("    // A page's link to it is no citation"); j=s.index('    const moved = moveDocument(hold, tx, ctx, document, "retired"')
s=s[:i]+'''    // A page's link to it is no citation, and goes first; where something else cites it, this is undone with the rest.
    // canon:gse9ge — Retirement is refused while a live edge cites the item
    withdrawLinks(hold, tx, ctx, linksTo, document);
'''+s[j:]
s=s.replace('    judgeLater(state, tx, "target", document);\n','').replace('import { judgeLater } from "./judging.ts";\n','').replace('  setDocumentEdge,\n','')
s=s.replace('const { record, linksTo, captureHold: hold, capturing } = state.given;\n  const document = args.document as InformationId;\n  const done','const { linksTo, captureHold: hold, capturing } = state.given;\n  const document = args.document as InformationId;\n  const done')
open('review/src/releasing.ts','w').write(s)
s=open('review/src/judging.ts').read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r('''/** Has the links of a page, those that lead to an address, or the edges that name a document judged anew from the
 *  first. */
''','''/** Has the links of a page, or those that lead to an address, judged anew from the first. */
''')
r('of: "page" | "address" | "target", what','of: "page" | "address", what')
i=s.index('  /** Withdraws each edge to a document that may not stand, of the next'); j=s.index('  private name(page')
s=s[:i]+s[j:]
i=s.index('    if (of === "target") {'); j=s.index('    const rows =\n      of === "page"')
s=s[:i]+s[j:]
open('review/src/judging.ts','w').write(s)
ed('review/src/tables.ts',('''/** What is to be judged anew: the links of a page, those that lead to an address, or the edges that name a document
 *  (`target`), as `of_what` says and `what` names.''','''/** What is to be judged anew: the links of a page, or those that lead to an address, as `of_what` says and `what` names.'''))
ed('review/src/state.ts',('''// 6. What is to be judged anew (`judging.ts`), in `TO_JUDGE`: a page's links, those that lead to an address, or the
//    edges that name a document (`target`), once that was limited or retired by a call that may not see every page. A
//    row stands from when it falls due until its last is judged; a step judges some, and moves it on in the same
//    transaction.''','''// 6. What is to be judged anew (`judging.ts`), in `TO_JUDGE`: a page's links, or those that lead to an address. A row
//    stands from when it falls due until its last is judged; a step judges some, and moves it on in the same
//    transaction.'''))
