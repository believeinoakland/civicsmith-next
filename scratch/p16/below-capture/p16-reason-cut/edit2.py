import re
P='packages/kernel/provenance/'
def sub(f,pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
s=open(P+'src/address.ts').read()
i=s.index('/** Whether a text is the address given')
s=s[:i]+'''// The words an address holds, however its characters are encoded: `+` and `%20` are both a space. A `%` that is itself
// encoded stays so, and a byte beyond ASCII is left as the parser writes one.
const worded = (part: string): string =>
  part
    .replaceAll("+", " ")
    .replace(/%(?!25)[0-9a-f]{2}/gi, (one) => {
      const code = Number.parseInt(one.slice(1), 16);
      return code < 0x80 ? String.fromCharCode(code) : one.toUpperCase();
    });
const unslashed = (part: string): string => part.replace(/\\/+$/, "");
const queryOf = ({ search }: ParsedAddress): string =>
  JSON.stringify(
    search
      .slice(1)
      .split("&")
      .map((part) => unslashed(worded(part)))
      .filter((part) => part !== "")
      .sort(),
  );

/** Whether a text is the address given and nothing more. Set aside are what neither adds words nor hides those
 *  searched for: spaces around it, `http`, `https` or no scheme, the letter case of its host, how its characters are
 *  encoded, the order of its query and the query's empty parts, and a slash that closes its path or a part of its query.
 *  A login or a `#` part of the address may be wanting. A login of the text's own is more than the address, and so is a
 *  `#` part of its own that holds a space, or that differs where the address names its page by that part. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function isSameAddress(text: string, address: string): boolean {
  if (text.trim() === address.trim()) return true;
  const [one, other] = [parsed(text), parsed(address)];
  if (one === null || other === null) return false;
  const isWeb = ({ protocol }: ParsedAddress): boolean => /^https?:$/.test(protocol);
  const login = ({ username, password }: ParsedAddress): string => `${username}:${password}`;
  // Read from the text itself, since the parser encodes a space.
  const isAnchor = !/#.*\\s/s.test(text.trim()) && !/^#[/!]/.test(other.hash);
  return (
    (one.protocol === other.protocol || (isWeb(one) && isWeb(other))) &&
    one.host === other.host &&
    (login(one) === ":" || login(one) === login(other)) &&
    unslashed(worded(one.pathname)) === unslashed(worded(other.pathname)) &&
    queryOf(one) === queryOf(other) &&
    (one.hash === "" || worded(one.hash) === worded(other.hash) || isAnchor)
  );
}
'''
s=s.replace("type ParsedAddress = {\n","type ParsedAddress = {\n  readonly protocol: string;\n")
open(P+'src/address.ts','w').write(s)

sub(P+'src/cut.ts',[
('import { DIRECTIONS, GIVERS, RECEIPTS }','import { DETERMINATIONS, DIRECTIONS, GIVERS, RECEIPTS }'),
('copies given beside them that name it as a reason: each row','copies given beside them that name it as a reason, and in the determinations made of any of these: each row'),
('''/** The row with the shorter address in place of each removal's reason that is one of the longer and nothing more; the
 *  row as it is where none is. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonsCut(row: Row, longer: readonly string[], kept: string): Row {
''','''/** The row of a receipt with each removal's reason as `cut` gives it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonsCut(row: Row, cut: (words: string) => string): Row {
'''),
('''    const removed = shown.removed.map((one) =>
      longer.some((address) => isSameAddress(one.reason, address)) ? { ...one, reason: kept } : one,
    );
''','''    const removed = shown.removed.map((one) => ({ ...one, reason: cut(one.reason) }));
'''),
('''  return { ...row, hops: json(hops) };
}
''','''  return { ...row, hops: json(hops) };
}

/** The row of a member's determination with the issuer and each other origin as `cut` gives it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function determinationCut(row: Row, cut: (words: string) => string): Row {
  const origins = JSON.parse(text(row, "other_origins")) as readonly string[];
  return {
    ...row,
    issuer: row.issuer === null ? null : cut(text(row, "issuer")),
    other_origins: json([...new Set(origins.map(cut))]),
  };
}
'''),
('''  const longer: string[] = [];
''','''  const longer: string[] = [];
  const reached = new Map<string, Row>();
  const reach = (row: Row): Row => {
    reached.set(json([text(row, "document"), text(row, "capture")]), row);
    return row;
  };
'''),
('''    longer.push(address);
    if (arrival.fetch !== null) longer.push((JSON.parse(text(arrival, "fetch")) as FetchSeen).retrievedFrom);
    for (const row of [arrival, ...cutFrom(own, arrival)]) {
''','''    const fetched = arrival.fetch === null ? [] : [(JSON.parse(text(arrival, "fetch")) as FetchSeen).retrievedFrom];
    longer.push(...[address, ...fetched].filter((at) => at !== kept));
    for (const row of [arrival, ...cutFrom(own, arrival)].map(reach)) {
'''),
('''  // A redacted copy states its original''','''  const wordsCut = (words: string): string =>
    longer.some((address) => isSameAddress(words, address)) ? kept : words;
  // A redacted copy states its original'''),
('''    for (const row of [copy, ...cutFrom(own, copy)]) {
      const cut = reasonsCut(row, longer, kept);
      if (cut.hops !== row.hops) replace(RECEIPTS, cut);
    }
  }
''','''    for (const row of [copy, ...cutFrom(own, copy)].map(reach)) {
      const cut = reasonsCut(row, wordsCut);
      if (cut.hops !== row.hops) replace(RECEIPTS, cut);
    }
  }
  for (const { document, capture } of reached.values()) {
    const made = sql`SELECT * FROM ${DETERMINATIONS} WHERE capture = ${capture ?? null} AND document = ${document ?? null} ORDER BY seq`;
    for (const row of runIn(own, made)) {
      const cut = determinationCut(row, wordsCut);
      if (cut.issuer !== row.issuer || cut.other_origins !== row.other_origins) replace(DETERMINATIONS, cut);
    }
  }
'''),
])
sub(P+'contract.ts',[
(''' *  an address at which an arrival given came, or from which it was fetched, and nothing more, however it is spelled; a
 *  reason that holds more words stays, being its author's. A copy's''',''' *  an address at which an arrival given came, or from which it was fetched, and nothing more; and so in each member's
 *  determination of a document and capture whose receipt is reached here, for an issuer or another origin that is one.
 *  A text is the address and nothing more whatever spaces stand around it, over http, https or no scheme named, in
 *  whichever letter case its host is, encoding its characters are in or order its query has, with or without empty
 *  parts of the query and a slash that closes the path or a part of the query, without the address' own login or \`#\`
 *  part, and with a \`#\` part of its own that holds no space, unless the address names its page by one (\`#/\`, \`#!\`).
 *  Whatever holds more words stays, being its author's. A copy's'''),
(''' *  cuts. All else a receipt states''',''' *  cuts. A determination keeps its number too, so \`authoritiesDetermined\` doesn't tell it again. All else a receipt states'''),
(''' *  ground names each receipt by its number, beside''',''' *  ground names each receipt or determination by its number, beside'''),
('''whose receipt states neither an address nor such a reason, is
 *  passed over,''','''whose receipt and determinations state none of these, is
 *  passed over,'''),
])
sub(P+'CLAUDE.md',[('and so is the reason of a removal in the receipt of a redacted copy that the caller gives beside the arrivals.','and so are the issuer or another origin of a member\'s determination of what is reached, and the reason of a removal in the receipt of a redacted copy that the caller gives beside the arrivals.')])
sub(P+'test/workers/cut.cases.ts',[
('and in the reasons of the redacted copies given; every','in the reasons of the redacted copies given and in the determinations of these; every'),
('''      const [copy, left] = [copyOf("copy")''','''      const [copy, left] = [copyOf("copy")'''),
('''          removed: [PAID, "PAID.example.org/people/results?name=jane+doe#top", sentence].map((reason) => ({
            class: "other",
            reason,
          })),
''','''          removed: [...spelled, ...more].map((reason) => ({ class: "other", reason })),
'''),
('''      const copyOf = (text: string) =>
''','''      const spelled = [
        PAID,
        "PAID.example.org/people/results?name=jane+doe#top",
        `${KEPT}?name=jane doe`,
        `${KEPT}/?name=%6Aane%20doe&`,
        "http://paid.example.org/people/re%73ults?name=jane+doe/",
      ];
      const more = [
        sentence,
        `${PAID}#top shows the home of a minor`,
        PAID.replace("//", "//see my note@"),
        `${PAID}&page=2`,
      ];
      const copyOf = (text: string) =>
'''),
('assert.deepEqual(reasons(text), [KEPT, KEPT, sentence], text);','assert.deepEqual(reasons(text), [...spelled.map(() => KEPT), ...more], text);'),
('''  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "of two that came of one address in one millisecond''','''  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an issuer or another origin a member determined that is the address and nothing more is cut with it, and one of another home stays":
    async (s) => {
      const w = await world(s);
      const bytes = digest("result");
      const paid = capture(w, bytes, signedIn);
      const secret = capture(w, bytes, direct(PAID, "paid.example.org"), { restrictedTo: [ANNS] });
      const determine = async (document: string, outcome: DetermineAuthorityArgs["outcome"]) =>
        value(await call(w.intakeOps, w.ctx.ann, determineAuthority, { capture: bytes, document: id(document), outcome }));
      const more = `The county, at ${PAID}`;
      await determine(paid.document, { status: "undetermined", otherOrigins: [PAID, more] });
      await determine(paid.document, { status: "determined", issuer: PAID });
      await determine(secret.document, { status: "determined", issuer: PAID });
      const told = (document: string) =>
        authoritiesRecorded(w.provenance, { document: id(document), capture: bytes })
          .slice(1)
          .map((one) => (one.status === "determined" ? one.issuer : one.otherOrigins));
      value(await cutting(w, [paid.receipt]));
      assert.deepEqual(told(paid.document), [[KEPT, more], KEPT]);
      assert.deepEqual(told(secret.document), [PAID]);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "of two that came of one address in one millisecond'''),
('import type { CallContext } from "@civicsmith/kernel-ops";','import { type CallContext, call } from "@civicsmith/kernel-ops";'),
('''import {
  cutReceiptAddress,
''','''import {
  authoritiesRecorded,
  cutReceiptAddress,
  type DetermineAuthorityArgs,
  determineAuthority,
'''),
])
