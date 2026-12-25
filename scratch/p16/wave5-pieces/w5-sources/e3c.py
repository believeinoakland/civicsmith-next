def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/attribution.ts',
('''/** The details of a source that may be shown to an audience, as its''','''/** The kinds of detail that a hostile party ever claimed of a source: what is public of one of those isn't told again,
 *  since that would tell which claim is true. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const claimedOf = (state: SourcesState, source: string): ReadonlySet<string> =>
  new Set(
    state.rows(sql`SELECT kind, attribute FROM ${ENTRY} WHERE source = ${source} AND how = 'hostile'`).map(kindOf),
  );

/** Where a detail that counts as the source's is public already, or `null` where its citation opens it to nobody of an
 *  audience: one put back opens no more than it did where it came from. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export function publicWhere(
  state: SourcesState,
  row: Row,
  detail: Row | null,
  claimed: ReadonlySet<string>,
  audience: Audience,
): PublicAt | null {
  const where = jsonOrNull<PublicAt>(detail?.public_at);
  if (detail === null || where === null || row.confirms !== null || claimed.has(kindOf(row))) return null;
  const isOpened = opened(detail, { detail: { entry: String(row.entry) as EntryId }, audience });
  return isOpened && stillPublic(state, where) ? where : null;
}

/** The details of a source that may be shown to an audience, as its'''),
('''  const claimed = new Set(
    state.rows(sql`SELECT kind, attribute FROM ${ENTRY} WHERE source = ${source} AND how = 'hostile'`).map(kindOf),
  );
''','''  const claimed = claimedOf(state, source);
'''),
('''    const where = jsonOrNull<PublicAt>(detail?.public_at);
    if (detail === null || !opened(detail, { detail: { entry }, audience })) continue;
    if (where === null || row.confirms !== null || claimed.has(kindOf(row))) continue;
    if (stillPublic(state, where) && everyone(entry))
''','''    const where = publicWhere(state, row, detail, claimed, audience);
    if (where !== null && everyone(entry))
'''),
("export function shownOf(","function shownOf("),
)
sub('src/evidence.ts',
('''/** Evidence as it is kept: as''','''/** Evidence or a public citation as it is kept, with each text in it that is an address and nothing more as `cut` answers
 *  it, a sentence that holds one staying as it is. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const withAddresses = (kept: string, cut: (text: string) => string): string =>
  JSON.stringify(JSON.parse(kept), (_, part: unknown) => (typeof part === "string" ? cut(part) : part));

/** Evidence as it is kept: as'''),
("type EvidenceKept = EvidenceRead;","export type EvidenceKept = EvidenceRead;"))
sub('src/paid.ts',
('''    value === null ? null : JSON.stringify(JSON.parse(String(value)), (_, part: unknown) => (isIt(part) ? kept : part));''',
'''    value === null ? null : withAddresses(String(value), (text) => (isIt(text) ? kept : text));'''),
('import { accept, refuse } from "./outcome.ts";','import { withAddresses } from "./evidence.ts";\nimport { accept, refuse } from "./outcome.ts";'))
