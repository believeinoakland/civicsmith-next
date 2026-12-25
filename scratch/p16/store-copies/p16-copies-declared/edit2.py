def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/tables.ts',[
('''the link's opaque id, and the
 *  member who expunged it. The tombstone it stands for travels in no copy. Like one it outlives a purge, so that no
 *  part opened later brings the link back. */''','''the link's opaque id, the
 *  member who expunged it and when. The tombstone it stands for travels in no copy. Like one it outlives a purge, so
 *  that no part opened later brings the link back. */'''),
('(link TEXT PRIMARY KEY, author TEXT NOT NULL)','(link TEXT PRIMARY KEY, author TEXT NOT NULL, removed_at TEXT NOT NULL)'),
])
sub('src/locked.ts',[
('import { type Instant, parseId, parseInstant, sha256 }','import { type Instant, instantAt, parseId, parseInstant, sha256 }'),
('''/** That a link was expunged, and by whom. */
type Removed = { readonly link: string; readonly author: string };
''','''/** That a link was expunged, by whom and when. A link of that id made later isn't meant: a member made it in a copy put
 *  back, before anything there said that the one it replaced had been expunged. */
type Removed = { readonly link: string; readonly author: string; readonly removed_at: string };

/** An instant to the millisecond, as every link's is written, so that the two compare as text. */
const toMillisecond = (at: string): string => instantAt(Date.parse(at), "millisecond");
'''),
('sql`SELECT link, author FROM ${SOURCE_LINK_REMOVED}`)\n    .map((row) => ({ link: text(row.link), author: text(row.author) }))','sql`SELECT link, author, removed_at FROM ${SOURCE_LINK_REMOVED}`)\n    .map((row) => ({ link: text(row.link), author: text(row.author), removed_at: text(row.removed_at) }))'),
('key, by } of','key, by, at } of'),
('author: by });','author: by, removed_at: toMillisecond(at) });'),
('''  const own = new Set(
    removals(state)
      .filter(({ author }) => author === ctx.caller)
      .map(({ link }) => link),
  );''','''  // A link and those it replaced leave a tombstone each, of one instant.
  const own = new Map(
    removals(state)
      .filter(({ author }) => author === ctx.caller)
      .map((one) => [one.link, one]),
  );'''),
('...[...own].map((link) => ({ table: SOURCE_LINK_REMOVED.name, key: link, row: { link, author: ctx.caller } })),','...[...own.values()].map((row) => ({ table: SOURCE_LINK_REMOVED.name, key: row.link, row })),'),
('const isLinkId =','const isInstant = (value: unknown): boolean => {\n  const read = parseInstant(value);\n  return read.ok && toMillisecond(read.value) === value;\n};\n\nconst isLinkId ='),
('  parseInstant(row.made_at).ok\n','  isInstant(row.made_at)\n'),
('keysAre(row, ["link", "author"]) && isLinkId(row.link) && isActor(row.author) ?','keysAre(row, ["link", "author", "removed_at"]) &&\n  isLinkId(row.link) &&\n  isActor(row.author) &&\n  isInstant(row.removed_at) ?'),
('''  const gone = new Set([...removals(state), ...removed].map(({ link }) => link));
  const stays = ({ link }: HeldLink): boolean => !gone.has(link);
''','''  const gone = [...removals(state), ...removed];
  const stays = (one: HeldLink): boolean =>
    !gone.some(({ link, removed_at }) => link === one.link && one.made_at <= removed_at);
'''),
])
