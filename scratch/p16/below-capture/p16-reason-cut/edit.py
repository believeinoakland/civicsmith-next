import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)

sub('src/address.ts',[
("// Whether one address is another cut back: of the same host, its path where the other's begins, and nothing after it.\n",
"// Whether one address is another cut back: of the same host, its path where the other's begins, and nothing after it;\n// and whether a text is an address and nothing more, however it is spelled.\n"),
])
s=open('src/address.ts').read()
s+='''
/** Whether a text is the address given and nothing more: spaces around it, its scheme or the want of one, the letter
 *  case of its host, the order of its query and what follows a `#` are set aside, as none of them hides what was
 *  searched for. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function isSameAddress(text: string, address: string): boolean {
  if (text.trim() === address.trim()) return true;
  const [one, other] = [parsed(text), parsed(address)];
  if (one === null || other === null) return false;
  const query = ({ search }: ParsedAddress): string => search.slice(1).split("&").sort().join("&");
  return one.host === other.host && one.pathname === other.pathname && query(one) === query(other);
}
'''
open('src/address.ts','w').write(s)

sub('src/cut.ts',[
("""// An address cut back in the receipts of the arrivals that came at it, and of the files cut from them: each row is
// expunged and one with the shorter address takes its place at the same number, since a receipt is only ever added.
""",
"""// An address cut back in the receipts of the arrivals that came at it, of the files cut from them, and of the redacted
// copies given beside them that name it as a reason: each row is expunged and one with the shorter address takes its
// place at the same number, since a receipt is only ever added.
"""),
("  sql,\n  type Transaction,\n}","  sql,\n  type TableDeclaration,\n  type Transaction,\n}"),
('import { isCutBack } from "./address.ts";','import { isCutBack, isSameAddress } from "./address.ts";'),
('import { DIRECTIONS, RECEIPTS } from','import { DIRECTIONS, GIVERS, RECEIPTS } from'),
("function shortened(row: Row, address: string, kept: string): Row {\n  const { write_order: _, ...held } = row;\n",
 "function shortened(row: Row, address: string, kept: string): Row {\n"),
("""  return {
    ...held,
    source: source""","""  return {
    ...row,
    source: source"""),
("""// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3""","""/** What a redacted copy's hop gives as its evidence, as `buildChain` writes it. */
type CopyEvidence = { readonly kind: "redacted_copy"; readonly removed: Redacted["removed"] };

/** The row with the shorter address in place of each removal's reason that is one of the longer and nothing more; the
 *  row as it is where none is. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonsCut(row: Row, longer: readonly string[], kept: string): Row {
  const hops = hopsOf(row).map((hop) => {
    const shown = JSON.parse(hop.evidence) as CopyEvidence | { readonly kind: "" };
    if (shown.kind !== "redacted_copy") return hop;
    const removed = shown.removed.map((one) =>
      longer.some((address) => isSameAddress(one.reason, address)) ? { ...one, reason: kept } : one,
    );
    return { ...hop, evidence: json({ ...shown, removed }) };
  });
  return { ...row, hops: json(hops) };
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3"""),
])
s=open('src/cut.ts').read()
i=s.index("  for (const { document, at } of arrivals) {")
s=s[:i]+'''  // The number stays, and the store gives the new row an order of its own.
  const replace = (table: TableDeclaration, { write_order: _, ...row }: Row): void => {
    const removed = expunge(own, table, { seq: row.seq ?? null }, { ground: "confidential" }, ctx.caller, hold);
    must(removed, "the expunging of a row that kept a longer address");
    must(append(own, table, row), "a row with its address cut back");
  };
  const given = arrivals.flatMap(({ document, at }) =>
    runIn(own, sql`SELECT * FROM ${RECEIPTS} WHERE document = ${document} AND at = ${at} ORDER BY seq`),
  );
  const longer: string[] = [];
  for (const arrival of given) {
    const address = cameAt(arrival);
    if (address === null) continue;
    if (!isCutBack(address, kept)) throw new TypeError("provenance: the address kept is not the receipt's cut back");
    longer.push(address);
    if (arrival.fetch !== null) longer.push((JSON.parse(text(arrival, "fetch")) as FetchSeen).retrievedFrom);
    for (const row of [arrival, ...cutFrom(own, arrival)]) {
      const its = cameAt(row);
      // A file cut back further by itself already keeps no more than it was left.
      if (its === null || !isCutBack(its, kept)) continue;
      const seq = row.seq ?? null;
      const cut = shortened(row, its, kept);
      if (cut.hops !== row.hops || cut.fetch !== row.fetch || cut.authority !== row.authority) replace(RECEIPTS, cut);
      const [giver] = runIn(own, sql`SELECT * FROM ${GIVERS} WHERE seq = ${seq} AND name IS NOT NULL`);
      if (giver !== undefined && giver.name !== kept && isSameAddress(text(giver, "name"), its))
        replace(GIVERS, { ...giver, name: kept });
      // The found address differs from the one made of it by a date or a number alone, so either tells the other: it
      // goes from a receipt that keeps its own address too, whose found one was the longer.
      const [varied] = runIn(own, sql`SELECT * FROM ${DIRECTIONS} WHERE seq = ${seq} AND varied IS NOT NULL`);
      if (varied !== undefined) replace(DIRECTIONS, { ...varied, varied: null });
    }
  }
  // A redacted copy states its original by the bytes alone, so whose copy it is only the caller can tell.
  for (const copy of given.filter((row) => cameAt(row) === null)) {
    for (const row of [copy, ...cutFrom(own, copy)]) {
      const cut = reasonsCut(row, longer, kept);
      if (cut.hops !== row.hops) replace(RECEIPTS, cut);
    }
  }
  return accept(true);
}
'''
s=s.replace("  ReceivedSource,\n} from","  ReceivedSource,\n  Redacted,\n} from")
open('src/cut.ts','w').write(s)

sub('contract.ts',[
("""/** An address to cut back: the arrivals that came at it, each by its document and the instant of its receipt, the
 *  shorter address they are kept under from now on,""",
"""/** An address to cut back: the arrivals that came at it, and beside them those of the redacted copies in whose removals
 *  it may stand as a reason, each by its document and the instant of its receipt, the shorter address that is kept from
 *  now on,"""),
("""differ by a date or a number alone. All else a receipt states stays, its number too;""",
"""differ by a date or a number alone; and a giver stated as that address and nothing more is stated as the shorter. In
 *  the receipt of a redacted copy given beside them, and in each of a file cut from that copy, the shorter address takes
 *  the place of each removal's reason that is an address at which an arrival given came, or from which it was fetched,
 *  and nothing more, however it is spelled; a reason that holds more words stays, being its author's. A copy's receipt
 *  names its original by the bytes alone, which may have other homes, so a copy that isn't given keeps its reasons: the
 *  caller gives each copy of what it cuts. All else a receipt states stays, its number too;"""),
("""One given that has no receipt, or whose receipt states no address, is passed
 *  over,""","""One given that has no receipt, or whose receipt states neither an address nor such a reason, is passed
 *  over,"""),
])
sub('CLAUDE.md',[
("one that keeps its own address included; `Receipt.addressCut`","one that keeps its own address included; it takes the longer out of a giver, and out of the reason of a removal in a redacted copy given beside them, that is that address and nothing more; `Receipt.addressCut`"),
])
sub('test/workers/cut.cases.ts',[
("""// cut from them; every other receipt as it was; and what is refused.
""","""// cut from them, and in the reasons of the redacted copies given; every other receipt as it was; and what is refused.
"""),
("""  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "of two that came of one address""","""  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a removal's reason, and a giver, that is the address and nothing more is cut with it; more words stay, and so does a copy not given":
    async (s) => {
      const w = await world(s);
      const upload = (giver: string): Observation => ({
        route: "upload",
        locator: { locator: "address", address: PAID },
        source: { source: "stated", giver },
      });
      const original = capture(w, digest("result"), upload(` ${PAID}`));
      const sentence = `Found at ${PAID}, on my account.`;
      const other = capture(w, digest("another"), upload(sentence));
      const copyOf = (text: string) =>
        capture(w, digest(text), {
          route: "redacted",
          original: original.receipt.capture,
          originalDocument: original.document,
          made: "here",
          madeBy: w.ctx.ann.caller,
          madeAt: "2026-12-21T09:00:00Z" as Instant,
          removed: [PAID, "PAID.example.org/people/results?name=jane+doe#top", sentence].map((reason) => ({
            class: "other",
            reason,
          })),
        });
      const [copy, left] = [copyOf("copy"), copyOf("copy left")];
      const inCopy = capture(w, digest("in the copy"), unpackedFrom(w, digest("copy"), "a.pdf"));
      value(await cutting(w, [copy.receipt, original.receipt, other.receipt]));

      const reasons = (text: string) => {
        const evidence = reading(w, digest(text))[0]?.hops.at(-1)?.evidence ?? "{}";
        return JSON.parse(evidence).removed.map(({ reason }: { readonly reason: string }) => reason);
      };
      for (const text of ["copy", "in the copy"]) assert.deepEqual(reasons(text), [KEPT, KEPT, sentence], text);
      assert.equal(reading(w, inCopy.receipt.capture)[0]?.addressCut, false);
      assert.deepEqual(reading(w, digest("copy left")), [left.receipt]);
      assert.deepEqual(reading(w, digest("result"))[0]?.source, { source: "stated", giver: KEPT });
      assert.deepEqual(reading(w, digest("another"))[0]?.source, other.receipt.source);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "of two that came of one address"""),
])
