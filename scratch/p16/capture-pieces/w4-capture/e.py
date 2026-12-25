def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/tables.ts',
('from_copy INTEGER, page_at','from_copy INTEGER, depth INTEGER, page_at'),
(' *  - `page_at` is which arrival',''' *  - `depth` is in how many archives, one in another, the file lies by the chain of its own receipt, `null` without one.
 *    That chain stays as it was built, whatever becomes of an archive.
 *  - `page_at` is which arrival'''))
sub('src/arrivals.ts',
('  readonly pageAt: Instant | null;','  readonly depth: number | null;\n  readonly pageAt: Instant | null;'),
('    pageAt: textOrNull(row.page_at),','    depth: row.depth === null ? null : Number(row.depth),\n    pageAt: textOrNull(row.page_at),'),
('    | "page_at"\n','    | "depth"\n    | "page_at"\n'),
('from_document, from_copy, page_at','from_document, from_copy, depth, page_at'),
('${of.from_copy}, ${of.page_at}','${of.from_copy}, ${of.depth}, ${of.page_at}'))
sub('src/citing.ts',('    from_copy: null,\n','    from_copy: null,\n    depth: null,\n'))
s=open('src/filing.ts').read()
i=s.index('/** How deep a document lies'); j=s.index('/** Whether what is said of the document it was cut or made from')
s=s[:i]+'''/** How deep a document lies within archives, by the receipt whose chain is least deep of those the call may see, as
 *  `kernel/provenance` chooses the one on which it builds; `null` where the call may see none. */
function depthOf(state: State, ctx: CallContext, document: string): number | null {
  const depths = arrivalRows(state, document).flatMap((one) =>
    one.depth !== null && isReceiptSeen(state, ctx, one) ? [one.depth] : [],
  );
  return depths.length === 0 ? null : Math.min(...depths);
}

'''+s[j:]
open('src/filing.ts','w').write(s)
sub('src/filing.ts',
('''  if (observed.route === "unpacked" && 1 + depthOf(state, observed.containerDocument) > CAPTURE_LIMITS.archiveDepth)
    return "container_too_deep";
''','''  if (from !== null && (came === "unpacked" || came === "redacted")) {
    // Its receipt rests on one of that document's own, and may tell nobody of one that is kept from them.
    const depth = depthOf(state, ctx, from);
    if (depth === null) return "document_unknown";
    if (came === "unpacked" && depth + 1 > CAPTURE_LIMITS.archiveDepth) return "container_too_deep";
  }
'''),
('    page_at: page?.at ?? null,','    depth: receipt === null ? null : came === "unpacked" && from !== null ? 1 + (depthOf(state, ctx, from) ?? 0) : 0,\n    page_at: page?.at ?? null,'),
('import { gradeHeld, isReceivedLetter,','import { gradeHeld, isReceiptSeen, isReceivedLetter,'))
sub('src/grade.ts',
(''' *  it is asked of no other, nor once the archive is held no more. */''',''' *  it is asked of no other. Once that one is gone it answers nobody from whom any project's material is kept, since what
 *  that was limited to can't be told then. */'''),
('  if ((ctx.sight.keptAway ?? []).length === 0 || documentRow(state, one.from) === null) return true;','  if ((ctx.sight.keptAway ?? []).length === 0) return true;'),
('''  if (Number(documentRow(state, document)?.part_unprotected) === 1) {
    const best = bestOf(state, null, document, within);
    if (best === null) return [];
    const { letter, by, lowered, unprotected } = best;
    return [{ letter, by, lowered, unprotected, asked: null }];
  }
  const inside = new Set([...within, document]);
  const all = arrivalRows(state, document)
    .filter(({ ownReceipt, came }) => ownReceipt || came === "cited")
    .flatMap((one) => waysOfArrival(state, one, inside));
''','''  const inside = new Set([...within, document]);
  const isOpen = Number(documentRow(state, document)?.part_unprotected) === 1;
  const each = arrivalRows(state, document)
    .filter(({ ownReceipt, came }) => ownReceipt || came === "cited")
    .flatMap((one) => waysOfArrival(state, one, inside))
    .map((way): Way => (isOpen ? { ...way, letter: "C", unprotected: true } : way));
  // An archive that holds another at many places gives its files one way in, and not one for each place.
  const all = [...new Map(each.toReversed().map((way) => [canonicalJson(way), way])).values()].toReversed();
'''),
('''  const strongest = strongestOf(graded);
  if (strongest === null) return null;
  const best: Graded =
    seen.length > 0 ? strongest : { ...strongest, letter: "C", by: null, lowered: false, archives: [] };
  if (Number(documentRow(state, document)?.part_unprotected) !== 1) return best;
  return { ...best, letter: "C", lowered: best.letter === "C" && best.lowered, unprotected: true };
''','''  // Where a part of its page came unprotected every way in earns C, and of these the first governs, as `waysOf` has it.
  const isOpen = Number(documentRow(state, document)?.part_unprotected) === 1;
  const strongest = strongestOf(isOpen ? graded.map((one) => ({ ...one, letter: "C", unprotected: true })) : graded);
  if (strongest === null || seen.length > 0) return strongest;
  return { ...strongest, letter: "C", by: null, lowered: false, archives: [] };
'''),
('import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";','import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";'))
