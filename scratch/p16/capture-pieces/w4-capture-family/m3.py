from ed import ed
G='packages/intake/gathering/'
ed(G+'src/pages.ts',(''' *  none served it; the place it''',''' *  none served it and `not_told` where the archive didn't say; the place it'''),
('  readonly archivedAt: Instant | null;\n  readonly place','  readonly archivedAt: Instant | "not_told" | null;\n  readonly place'))
ed(G+'src/requests.ts',('''/** A page as the browser showed it, with its files kept. */
export type Shown = Pick<Rendered, "servedFrom" | "hostAlone" | "otherOrigins" | "unprotected" | "made" | "at"> & {
''','''/** A page as the browser showed it, with its files kept; and of an archive's, when that archive took what was shown,
 *  which is another copy than the one first served where the page moved itself, `null` for a page its publisher served. */
export type Shown = Pick<
  Rendered,
  "servedFrom" | "hostAlone" | "otherOrigins" | "unprotected" | "archivedAt" | "made" | "at"
> & {
'''))
ed(G+'src/attempt.ts',('  const loads: Omit<LoadKept, "as">[] = [];\n','  const loads: Loaded[] = [];\n'),
('({ address, addressSha256, kind, outcome, bytes }: RenderLoad)','({ address, addressSha256, kind, outcome, bytes, archivedAt }: RenderLoad)'),
('loads.push({ address, addressSha256, kind, outcome, file: kept === null ? null : partOf(kept, null) });','loads.push({ address, addressSha256, kind, outcome, archivedAt, file: kept === null ? null : partOf(kept, null) });'),
('''  const read = decodeText(value.document,''','''  // What the browser shows of an archive is evidence only by the instant that the archive gives it.
  if (page.source.through.route === "archive" && value.archivedAt === null)
    return { came: { came: "nothing", said: nothing("application_shell") }, source };
  const read = decodeText(value.document,'''),
('''function shownAs(
  { servedFrom, hostAlone, otherOrigins, unprotected, made, at: shownAt, ended }: Rendered,''','''/** What the browser loaded, with when an archive took it, as fetch says it. */
type Loaded = Omit<LoadKept, "as"> & Pick<RenderLoad, "archivedAt">;
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
function shownAs(
  { servedFrom, hostAlone, otherOrigins, unprotected, archivedAt, made, at: shownAt, ended }: Rendered,'''),
('  loads: readonly Omit<LoadKept, "as">[],\n','  loads: readonly Loaded[],\n'),
('''  // What the browser loaded is told of by its address alone. An archive's page is built of that archive's copies, each
  // the nearest to the page's own instant, which is all that is known of when it took them.
  const loaded = loads.map((load) => {
    const servedBy = source.through.route === "archive" ? page.as.servedBy : hostOf(load.address);
    const as = { ...page.as, retrievedFrom: load.address, servedBy, servedAt: at, unprotected, transport: null };
    return { ...load, as };
''','''  // What the browser loaded is told of by its address alone. An archive's page is built of that archive's copies, each
  // taken at an instant of its own.
  const isArchived = source.through.route === "archive";
  const loaded = loads.map(({ archivedAt: taken, ...load }) => {
    const servedBy = isArchived ? page.as.servedBy : hostOf(load.address);
    const from = { retrievedFrom: load.address, servedBy, servedAt: at, archivedAt: isArchived ? (taken ?? "not_told") : null };
    return { ...load, as: { ...page.as, ...from, unprotected, transport: null } };
'''),
('return { servedFrom, hostAlone, otherOrigins, unprotected, made, at: shownAt, file, kept };','return { servedFrom, hostAlone, otherOrigins, unprotected, archivedAt, made, at: shownAt, file, kept };'))
ed(G+'src/filed.ts',('''/** What was observed of how a file came. */''','''/** Where a file came from, by the copy that was shown where that is another of the archive's than the one served. */
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
function sourceOf({ source, shown }: Extract<Came, { readonly came: "ready" }>["held"]): Source {
  const { through } = source;
  const archivedAt = shown?.archivedAt ?? null;
  if (through.route !== "archive" || archivedAt === null || Date.parse(archivedAt) === Date.parse(through.archivedAt))
    return source;
  // What the archive claims of the one says nothing of the other.
  return { ...source, through: { ...through, archivedAt, claimedDigest: null } };
}
/** What was observed of how a file came. */'''),
('  const source: Source = came.came === "ready" ? came.held.source : { through','  const source: Source = came.came === "ready" ? sourceOf(came.held) : { through'),
('fileWhole(state, call, r, came.held, first, then)','fileWhole(state, call, r, { ...came.held, source }, first, then)'))
C='packages/intake/capture/'
ed(C+'src/observed.ts',('''    if (observed.route === "with_page") return observed.archivedAt ?? observed.servedAt;
''','''    if (observed.route === "with_page") {
      const { archivedAt, servedAt } = observed;
      return archivedAt === "not_told" ? null : (archivedAt ?? servedAt);
    }
'''),(''' *''',' *') if False else ('  readonly servedAt: Instant | null;\n  readonly unprotected','  /** `null` too for an archive\'s copy of which the archive didn\'t say when it took it. */\n  readonly servedAt: Instant | null;\n  readonly unprotected'))
ed(C+'src/tables.ts',('`served_at` is when the source served it, or an archive took it.','`served_at` is when the source served it, or an archive took it: `null` where the\n *    archive didn\'t say, and where no source served it here.'))
ed(C+'src/arrivals.ts',('ORDER BY coalesce(served_at, at) DESC, n DESC','ORDER BY served_by IS \'archive\' AND served_at IS NULL, coalesce(served_at, at) DESC, n DESC'))
ed(C+'src/ways.ts',('''  const servedAt = (one: ArrivalRow) => one.servedAt ?? one.at;
''','''  const servedAt = (one: ArrivalRow) => one.servedAt ?? (one.servedBy === "archive" ? null : one.at);
'''),
('''          const [x, y] = [servedAt(a), servedAt(b)];
          return x === y''','''          const [x, y] = [servedAt(a) ?? "", servedAt(b) ?? ""];
          return x === y'''))
ed(C+'contract.ts',(''' *  in; and whether the publisher served it, an archive did, or a member says that it was published there; what directed
 *  the fetch, and whether it was signed in, each `null` where nothing was fetched. */''',''' *  in, `null` for an archive's copy of which the archive didn't say when it took it; and whether the publisher served
 *  it, an archive did, or a member says that it was published there; what directed the fetch, and whether it was signed
 *  in, each `null` where nothing was fetched. */'''),
('  readonly at: Instant;\n  readonly by: "publisher" | "archive" | "stated";','  readonly at: Instant | null;\n  readonly by: "publisher" | "archive" | "stated";'),
(''' *  the last served first. An address''',''' *  the last served first, and after them those of which nobody can say when. An address'''))
