exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('../contract.ts',[(''' *  or that were cut from one or are redacted copies of one, whoever holds these, projects and why, and limits them all, the caller then holding each; or refuses, limiting none: `PublicNotLimited`
 *  by the same judgment as at a filing; and `RestrictionCited` where the record holds an edge to one of them from
 *  outside those projects, the items naming what the caller may see. By the family's rule: all else that stands in the
 *  way is `intake/withholding`'s to have judged. */''',''' *  or that were cut from one or are redacted copies of one, whoever holds these, projects and why, and limits them all,
 *  the caller then holding each; or refuses, limiting none: `PublicNotLimited` by the same judgment as at a filing; and
 *  `RestrictionCited` where the record holds an edge to one of them from outside those projects, the items naming what
 *  the caller may see. By the family's rule: all else that stands in the way is `intake/withholding`'s to have
 *  judged. */''')])
sub('cutting.ts',[
('''import { normalizeAddress } from "@civicsmith/found-html-capture";
''','''import { normalizeAddress } from "@civicsmith/found-html-capture";
import { letFilesGo, nameFile } from "@civicsmith/intake-captured-files";
'''),
('import { canonicalJson, type Instant, type JsonValue }','import { canonicalJson, type Instant, type JsonValue, type Sha256Hex }'),
('import { Hold, putChanged, runIn, type State }','import { documentRow, Hold, notAway, putChanged, runIn, type State }'),
('''/** What is kept of a fetch: the route, the shorter address, the status and the instant. */
function transportCut(transport: C.Transport, kept: string): C.Transport {
  const { through, status, at } = transport;
''','''/** What is kept of a fetch: the route, the shorter address, the status and the instant. One of another address that led
 *  through the longer one keeps where it was served from, unless that was it. */
function transportCut(transport: C.Transport, kept: string, servedFrom = kept): C.Transport {
  const { through, status, at } = transport;
'''),
('    servedFrom: kept,\n','    servedFrom,\n'),
('''// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals''','''/** What of a row at another address keeps the longer one: from which a run made its own (`varied`); what its fetch led
 *  through or was served from (`led`); and any word sent or answered with it (`told`). */
type Mentions = { readonly varied: boolean; readonly led: boolean; readonly told: boolean };
function mentionsOf({ directedBy, transport }: ArrivalRow, normal: string): Mentions {
  const isIt = (text: string, base?: string): boolean => {
    const whole = URL.canParse(text, base) ? new URL(text, base).href : text;
    return normalizeAddress(whole) === normal;
  };
  const varied = directedBy !== null && "varied" in directedBy && isIt(directedBy.varied.from);
  if (transport === null) return { varied, led: false, told: false };
  const { servedFrom, redirects, through, sent, headers } = transport;
  const led = [servedFrom, ...redirects.flatMap(({ from, to }) => [from, to])].some((one) => isIt(one));
  const routed = Object.values(through).some((one) => typeof one === "string" && isIt(one));
  return { varied, led, told: routed || [...sent, ...headers].some(({ value }) => isIt(value, servedFrom)) };
}
/** Every row of an arrival at another address that keeps the longer one in what was observed of it. */
function mentioning(state: State, address: string): readonly { readonly row: Row; readonly by: Mentions }[] {
  const normal = normalizeAddress(address);
  // What was observed of a fetch names each host as an address is written once read.
  const host = URL.canParse(address) ? new URL(address).host : address;
  return state
    .rows(
      sql`SELECT * FROM ${ARRIVAL} WHERE address IS NOT NULL AND normal IS NOT ${normal} AND (instr(directed, '"varied"') > 0 OR instr(lower(transport), ${host}) > 0) ORDER BY n`,
    )
    .filter((row) => normalizeAddress(String(row.address)) !== normal)
    .map((row) => ({ row, by: mentionsOf(arrivalOf(row), normal) }))
    .filter(({ by }) => by.varied || by.led || by.told);
}

/** Has a document name its file anew with no name, which the first arrival of it gave: a name given again would change
 *  nothing. */
function unnameFile(state: State, tx: Transaction, first: ArrivalRow): void {
  const { fileHold } = state.given;
  const { document, mediaType, fetched } = first;
  const capture = documentRow(state, document)?.capture;
  if (capture === null || capture === undefined) return;
  letFilesGo(fileHold, tx, { document, as: "document" }, null);
  nameFile(fileHold, tx, String(capture) as Sha256Hex, { as: "document", document, name: null, mediaType, fetched });
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals'''),
('''  const state = Hold.of(hold);
  const tx = state.join(open);
  const marked''','''  const state = Hold.of(hold);
  notAway(ctx);
  const tx = state.join(open);
  const marked'''),
('''  const { own, cut } = keeping(state, address);
''','''  const { own, cut } = keeping(state, address);
  const elsewhere = isMoved ? mentioning(state, address) : [];
'''),
('''  const receipts: { readonly document: C.InformationId; readonly at: Instant }[] = [];
  let wholeElsewhere = false;
''','''  /** The receipts to cut, by the address each is kept under. */
  const receipts = new Map<string, { readonly document: C.InformationId; readonly at: Instant }[]>();
  const cutReceipt = (under: string, one: ArrivalRow): void => {
    if (one.receiptAt === null) return;
    receipts.set(under, [...(receipts.get(under) ?? []), { document: one.document, at: one.receiptAt }]);
  };
  const nameLeft = (one: ArrivalRow): string | null => {
    if (one.name === null || !isNameCut(one.name, address, kept)) return one.name;
    if (one.confirmed === "first") unnameFile(state, tx, one);
    return null;
  };
  let wholeElsewhere = false;
'''),
('''    if (one.ownReceipt && one.receiptAt !== null) receipts.push({ document: one.document, at: one.receiptAt });
''','''    if (one.ownReceipt) cutReceipt(kept, one);
'''),
('''        name: one.name !== null && isNameCut(one.name, address, kept) ? null : one.name,
''','''        name: nameLeft(one),
'''),
('''  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // The receipt of a file''','''  // An arrival at another address stays there, and what of its fetch holds the longer one goes, in its receipt too.
  for (const { row, by } of elsewhere) {
    const one = arrivalOf(row);
    if (!isReached(ctx.caller, one) && !isPaid(state, one)) {
      wholeElsewhere = true;
      continue;
    }
    const own = String(one.address);
    if (by.varied || by.led) {
      reached.add(one.arrival);
      if (one.ownReceipt) cutReceipt(own, one);
    }
    const { varied: _, ...directed } = { varied: null, ...one.directedBy };
    const { transport } = one;
    const from = transport !== null && normalizeAddress(transport.servedFrom) !== normalizeAddress(address);
    const over: Partial<ArrivalColumns> = {
      name: nameLeft(one),
      ...(by.varied ? { directed: canonicalJson(directed as JsonValue) } : {}),
      ...(transport !== null && (by.led || by.told)
        ? {
            transport: canonicalJson(
              transportCut(transport, own, from ? transport.servedFrom : own) as unknown as JsonValue,
            ),
          }
        : {}),
      said: "",
    };
    replace(tx, row, over, ctx.caller, answer);
    putChanged(tx, one.document);
  }
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // The receipt of a file'''),
('''    if (one.receiptAt !== null) receipts.push({ document: one.document, at: one.receiptAt });
    runIn(tx, sql`UPDATE ${ARRIVAL} SET root_address = ${kept} WHERE arrival = ${one.arrival}`);
  }
  const given = { arrivals: receipts, kept, hold: answer };
  must(cutReceiptAddress(state.given.provenance, tx, ctx, given), "the cut of a receipt's address");
''','''    cutReceipt(kept, one);
    runIn(tx, sql`UPDATE ${ARRIVAL} SET root_address = ${kept} WHERE arrival = ${one.arrival}`);
  }
  for (const { row } of elsewhere)
    if (reached.has(String(row.arrival)))
      for (const file of state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE root_arrival = ${row.arrival ?? null}`))
        cutReceipt(String(file.root_address), arrivalOf(file));
  for (const [under, arrivals] of receipts) {
    const given = { arrivals, kept: under, hold: answer };
    must(cutReceiptAddress(state.given.provenance, tx, ctx, given), "the cut of a receipt's address");
  }
'''),
])
