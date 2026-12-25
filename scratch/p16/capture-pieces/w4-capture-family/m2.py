def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('kernel/provenance/contract.ts',('import { isCutBack as isCutBackImpl } from "./src/address.ts";','import { isCutBack as isCutBackImpl, isSameAddress as isSameAddressImpl } from "./src/address.ts";'),
('export const isCutBack: (address: string, kept: string) => boolean = isCutBackImpl;\n','''export const isCutBack: (address: string, kept: string) => boolean = isCutBackImpl;

/** Takes a text and an address, and answers whether the text is that address and nothing more, in any of the spellings
 *  that `cutReceiptAddress` names. Every place that keeps what a member said and cuts a paid result's address holds to
 *  this one rule. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isSameAddress: (text: string, address: string) => boolean = isSameAddressImpl;
'''))
ed('intake/capture/src/cutting.ts',('import { cutReceiptAddress } from "@civicsmith/kernel-provenance";','import { cutReceiptAddress, isSameAddress } from "@civicsmith/kernel-provenance";'),
('''// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals''','''/** The redacted copies that a cut reaches, each by the row that says what was withheld in it: every one made from a
 *  document cut, or from such a copy; and where the longer address stands whole nowhere, any other one of whose reasons
 *  is that address. */
function copiesReached(
  state: State,
  cut: ReadonlySet<string>,
  isEverywhere: boolean,
  isIt: (words: string) => boolean,
): readonly Row[] {
  const rows = state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE copy_said IS NOT NULL ORDER BY n`);
  const from = new Set(cut);
  // A copy is filed after what it was made from.
  for (const row of rows) if (from.has(String(row.from_document))) from.add(String(row.document));
  return rows.filter(
    (row) =>
      from.has(String(row.from_document)) ||
      (isEverywhere && (arrivalOf(row).copy?.withheld.some(({ reason }) => isIt(reason)) ?? false)),
  );
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals'''),
('''  const reached = new Set<string>();
''','''  const reached = new Set<string>();
  /** Every document of which something was cut, that a copy made from it may tell. */
  const cutAnywhere = new Set<string>();
'''),
('''    reached.add(one.arrival);
    if (one.ownReceipt) cutReceipt(kept, one);
    if (isMoved)''','''    reached.add(one.arrival);
    cutAnywhere.add(one.document);
    if (one.ownReceipt) cutReceipt(kept, one);
    if (isMoved)'''),
('''    cutReceipt(kept, one);
    runIn(tx, sql`UPDATE''','''    cutReceipt(kept, one);
    cutAnywhere.add(one.document);
    putChanged(tx, one.document);
    runIn(tx, sql`UPDATE'''),
('''  for (const [under, arrivals] of receipts) {''','''  // What a copy says was withheld may be the longer address and nothing more, here and in its receipt.
  const isIt = (words: string): boolean => words !== kept && isSameAddress(words, address);
  for (const row of copiesReached(state, cutAnywhere, !wholeElsewhere, isIt)) {
    const one = arrivalOf(row);
    if (one.copy === null) continue;
    if (one.receiptAt !== null) cutReceipt(kept, one);
    const withheld = one.copy.withheld.map((each) => (isIt(each.reason) ? { ...each, reason: kept } : each));
    if (withheld.some((each, at) => each !== one.copy?.withheld[at])) {
      const copy = canonicalJson({ ...one.copy, withheld } as unknown as JsonValue);
      replace(tx, row, { copy_said: copy, said: "" }, ctx.caller, answer);
    }
    putChanged(tx, one.document);
  }
  for (const [under, arrivals] of receipts) {'''))
ed('intake/capture/contract.ts',(''' *  observed of its fetch, a name taken from the address, and its receipts and those of the files cut from it; answering
 *  what was cut.''',''' *  observed of its fetch, a name taken from the address, and its receipts and those of the files cut from it. In a
 *  redacted copy, whose removal may give the longer as its reason and nothing more (`isSameAddress` of
 *  `kernel/provenance`), the shorter takes its place, there and in the receipt: in each made from a document cut, and in
 *  any other where the longer stands whole nowhere. Answers what was cut.'''))
