import re
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
# V1
sub('intake/withholding/src/cutting.ts',[
('import { isCutBack, receiptsOf } from','import { isCutBack, isSameAddress, receiptsOf } from'),
('''/** Whether some words are an address that is cut back and nothing more, however it is spelled, over `http` or `https`,
 *  with its scheme or not. What follows `#` tells no two apart, save where that alone is cut. */
function isAddress({ address, kept }: AddressShortened): (words: string) => boolean {
  const form = (words: string) => {
    const bare = words.trim().replace(/^https?:\\/\\//i, "");
    return normalizeAddress(`https://${bare}`);
  };
  const fragment = (words: string) => /#.*$/s.exec(words.trim())?.[0] ?? "";
  const isFragmentCut = form(address) === form(kept);
  return (words) => form(words) === form(address) && (!isFragmentCut || fragment(words) === fragment(address));
}
''',''),
('  const isIt = isAddress(cut);\n','  const isIt = (words: string): boolean => words !== cut.kept && isSameAddress(words, cut.address);\n'),
])
sub('intake/review/src/fitting.ts',[
('''/** An address as it is told from another in words, with its scheme or not. */
const bare = (words: string): string => {
  const said = words.trim();
  return normalizeAddress(/^https?:\\/\\//i.test(said) ? said : `https://${said}`).replace(/^https?:\\/\\//, "");
};
''',''),
('''  const longer = bare(cut.address);
  const isIt = (words: unknown): boolean => bare(String(words)) === longer;
''','''  const isIt = (words: unknown): boolean => words !== cut.kept && isSameAddress(String(words), cut.address);
'''),
])
# V2
sub('intake/withholding/src/redacting.ts',[
('''    if (!filed.ok) {
      if (filed.code !== "held_openly")
        throw new TypeError(`withholding: an approved copy wasn't filed (${filed.code})`);
      return refuse(filed.code, itemsIn(filed));
    }
''','''    if (!filed.ok) {
      if (filed.code === "held_openly") return refuse(filed.code, itemsIn(filed));
      // Every arrival of the original is kept from the caller, so nothing of it can be stated to them.
      if (filed.code === "document_unknown") return refuse(filed.code);
      throw new TypeError(`withholding: an approved copy wasn't filed (${filed.code})`);
    }
'''),
])
sub('intake/withholding/src/giving-way.ts',[
('''      const copy = must(filed, ''','''      // Every arrival of the document is kept from the caller, so its copy can't state what it was made from.
      if (!filed.ok && filed.code === "document_unknown") return refuse(filed.code);
      const copy = must(filed, '''),
])
sub('intake/withholding/contract.ts',[
('''*  `intake/capture`). The same member may redact and approve. Admitted''','''*  `intake/capture`). It is refused with `document_unknown` to a caller who sees the original but from whom every
 *  arrival of it is kept, as those of a file cut from an archive that is kept from them, since the copy's receipt rests
 *  on one; whoever sees one may approve it. The same member may redact and approve. Admitted'''),
('''  | RedactionUnknown
  | RedactionApproved
  | CopyNotInUse
''','''  | RedactionUnknown
  | DocumentUnknown
  | RedactionApproved
  | CopyNotInUse
'''),
('''or refuses, as where the copy is over its kind's limit, and leaves both as they were. It answers''','''or refuses, as where the copy is over its kind's limit or every arrival of the document is kept from the
 *  caller (`document_unknown`, as `approveRedaction` has it), and leaves both as they were. It answers'''),
])
# V5
sub('slice/publication/contract.ts',[
('''The composition root fills the reader from
 *  `intake/withholding`, gives what this returns to its `registerRestingReader`, and names this package among
 *  `WithholdingStart.resting`.''','''The composition root fills the reader from
 *  `heldDocuments` of `intake/review`, gives what this returns to `registerRestingReader` of `intake/withholding`, and
 *  names this package among that one's `WithholdingStart.resting`.'''),
])
# V6
sub('app/plane/CLAUDE.md',[("its name among capture's `forgetters`","its name among withholding's `forgetters`")])
sub('intake/file-safety/contract.ts',[("(`intake/capture`'s\n// `rawFiles`)","(`rawFiles` of\n// `intake/captured-files`)")])
sub('../tools/template/README.md',[
("the one starter of `intake/capture`, `gathering`, `review` and `withholding`, on","the one starter of `intake/captured-files`, `capture`, `gathering`, `review` and `withholding`, on"),
("and takes the four handles. Its","and takes the four handles, and `keeping`, the captured files, which `intake/file-safety` is given. Its")])
sub('kernel/passages/contract.ts',[("that keeps each address's captures offers (`intake/capture`),","that compares each address's captures offers (`newerDocuments` of\n *  `intake/review`),")])
# V7
p='slice/content/test/workers/support.ts'
sub(p,[("  /** Brings a file in as a member, unscanned yet, answering its document. */\n",""),("  async function bring(\n","  /** Brings a file in as a member, unscanned yet, answering its document. */\n  async function bring(\n")])
# A1
sub('edge/words/src/words/items.ts',[("The same file was removed elsewhere in your team's record, and is still held here.","The same file was removed elsewhere in your team's record on {on}, and is still held here.")])
for q in "analysis calendar contracts entities judgments money norm-binding norms obligations organisations ties time".split():
    f=f'substrate/{q}/CLAUDE.md'; s=open(f).read(); L=s.split('\n'); n=0
    for i,l in enumerate(L):
        if 'imiting a document afterward' in l and '`intake/capture`' in l:
            print(q, [m.start() for m in re.finditer('`intake/capture`',l)], l[:230]); L[i]=l.replace('tells `intake/capture`','tells `intake/withholding`'); n+= L[i]!=l
    print(q,n, [l[:200] for l in L if '`intake/capture`' in l]); open(f,'w').write('\n'.join(L))
