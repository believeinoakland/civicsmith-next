def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/tables.ts',
(''' a
 *  part, the audiences that this opened the detail to where the part was made (`stood`, as in `CONSENT`). */''' if False else '''and, for one from a
 *  part, the audiences that this opened the detail to where the part was made (`stood`, as in `CONSENT`). */''',
'''and, for one from a
 *  part, the audiences that this opened the detail to where the part was made, and when that was (`stood` and `judged`,
 *  as in `CONSENT`). */'''),
("public_at TEXT, public_document TEXT, stood TEXT)`","public_at TEXT, public_document TEXT, stood TEXT, judged TEXT)`"),
('''/** Each question made for a source to answer by their secret. */
export const ASKED = table("asked", "append-only",''','''/** Each question made for a source to answer by their secret. In a part `by_member` is told to nobody but whoever
 *  asked. */
export const ASKED = table("asked", "mutable",'''),
("entry TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL)`,\n]);\n\n/** Each consent and","entry TEXT, by_member TEXT, at TEXT NOT NULL)`,\n]);\n\n/** Each consent and"),
(''' *  part alone, what it opened where the part was made: a list of audiences and, for a claim, `"confirm"`. */''',
''' *  part alone, what it opened where the part was made, a list of audiences and, for a claim, `"confirm"`; and `judged`,
 *  when that was, by which a later part governs over an earlier one. */'''),
('export const CONSENT = table("consent", "append-only",','export const CONSENT = table("consent", "mutable",'),
("CREATE TABLE ${t} (consent TEXT NOT NULL UNIQUE, source","CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, consent TEXT NOT NULL UNIQUE, source"),
("opened TEXT, stood TEXT)`","opened TEXT, stood TEXT, judged TEXT)`"),
('''/** The documents of which it is still to be told''','''/** Since when each Civicsmith that has held this record has had it, one after another as the team's copy was put back:
 *  by that a part is known to have come along, still closed, with a later copy than its own. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const BEGUN = table("begun", "mutable", "exported", ["at"], (t) => [
  sql`CREATE TABLE ${t} (at TEXT PRIMARY KEY)`,
]);

/** The documents of which it is still to be told'''),
("  CUT,\n  TELLING,","  CUT,\n  BEGUN,\n  TELLING,"),
("paid marks, that a document was shown genuine and what each document was made from travel in every\n// copy;","paid marks, that a document was shown genuine, what each document was made from and since when it is held\n// here travel in every copy;"),
)
sub('src/readings.ts',
("import { GENUINE, MADE_FROM, PAID }","import { BEGUN, GENUINE, MADE_FROM, PAID }"),
("[GENUINE, PAID, MADE_FROM]","[GENUINE, PAID, MADE_FROM, BEGUN]"),
("a paid mark and what a document was made from say\n// nothing","a paid mark, what a document was made from and since when\n// a Civicsmith held the record say nothing"))
sub('src/history.ts',("WHERE source = ${source} ORDER BY recorded, write_order`","WHERE source = ${source} ORDER BY recorded, seq`"))
sub('src/doubts.ts',("opened IS NOT NULL ORDER BY write_order`","opened IS NOT NULL ORDER BY seq`"))
sub('src/consent.ts',
("ORDER BY recorded DESC, write_order DESC`","ORDER BY recorded DESC, seq DESC`"),
('''    add(tx, ASKED, {
      ask,
      source,
      asked_to: spelled(to),
      entry: entryIn(to),
      by_member: ctx.caller,
      at: state.instant(),
    }),''','''    runIn(
      tx,
      sql`INSERT INTO ${ASKED} (ask, source, asked_to, entry, by_member, at) VALUES (${ask}, ${source}, ${spelled(to)}, ${entryIn(to)}, ${ctx.caller}, ${state.instant()})`,
    ),'''),
('''    add(tx, CONSENT, {
      consent,
      source: given.source,
      given_of: spelled(given.of),
      entry: entryIn(given.of),
      gives: given.gives,
      given: given.given,
      given_ms: msOf(given.given),
      first: given.first ?? given.given,
      recorded: state.instant(),
      by_member: ctx.caller,
      by_secret: bit(given.evidence === null),
      opened: given.opened ?? null,
      stood: null,
    });''','''    runIn(
      tx,
      sql`INSERT INTO ${CONSENT} (consent, source, given_of, entry, gives, given, given_ms, first, recorded, by_member, by_secret, opened) VALUES (${consent}, ${given.source}, ${spelled(given.of)}, ${entryIn(given.of)}, ${given.gives}, ${given.given}, ${msOf(given.given)}, ${given.first ?? given.given}, ${state.instant()}, ${ctx.caller}, ${bit(given.evidence === null)}, ${given.opened ?? null})`,
    );'''),
("/** One spelling for one thing consented to. */\nfunction spelled","/** One spelling for one thing consented to. */\nexport function spelled"),
("import { add, idOf, runIn,","import { idOf, runIn,"),
)
sub('src/state.ts',
('import { PLACE } from "./tables.ts";','import { BEGUN, PLACE } from "./tables.ts";'),
('''  /** Has the alarm set for the work sources now owes. */''','''  /** Since when this Civicsmith has held the record, written once, as soon as sources does anything here: never at the
   *  start, since a copy is put back only where nothing that travels was written. */
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  begin(): void {
    if (this.place("begun") !== null) return;
    this.write(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${BEGUN} (at) VALUES (${this.instant()}) ON CONFLICT (at) DO NOTHING`);
      setPlace(tx, "begun", 1);
    });
  }

  /** Has the alarm set for the work sources now owes. */'''))
sub('src/start.ts',('''        if (nature !== "look") await state.arm();''','''        if (nature !== "look") {
          state.begin();
          await state.arm();
        }'''))
sub('src/consumers.ts',('''        const endedRows = isDue(state);
''','''        const endedRows = isDue(state);
        if (endedRows) state.begin();
'''))
# readings filter shared
sub('src/disclose.ts',
('''  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const isSeen = (entry: string | null): boolean => entry === null || view.entryOf(entry);
  const consents = new Map(
    state.rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source}`).map((row) => [String(row.consent), row]),
  );
  const seen = state
    .rows(sql`SELECT * FROM ${READING} WHERE source = ${source} ORDER BY at DESC, write_order DESC`)
    .filter((row) => {
      const entry = textOrNull(row.entry);
      if (entry !== null) return isSeen(entry) && (ctx.sight.administers || view.reads(entry));
      const consent = consents.get(String(row.consent));
      if (consent === undefined || !isSeen(textOrNull(consent.entry))) return false;
      return ctx.sight.administers || readsConsent(view, consent);
    })
    .map((row) => ({
      key: String(row.reading),
      item: {
        of:
          row.entry === null ? { consent: String(row.consent) as ConsentId } : { entry: String(row.entry) as EntryId },
        by: String(row.by_member) as Actor,
        at: String(row.at) as Instant,
      },
    }));
  return pageAfter(seen, after, limit);
}''','''  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const seen = readingsSeen(view, ctx, source).map((row) => ({
    key: String(row.reading),
    item: {
      of: row.entry === null ? { consent: String(row.consent) as ConsentId } : { entry: String(row.entry) as EntryId },
      by: String(row.by_member) as Actor,
      at: String(row.at) as Instant,
    },
  }));
  return pageAfter(seen, after, limit);
}

/** The readings of a source's details that the call is told of, newest first. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export function readingsSeen(view: View, ctx: CallContext, source: string): readonly Row[] {
  const { state } = view;
  const isSeen = (entry: string | null): boolean => entry === null || view.entryOf(entry);
  const consents = new Map(
    state.rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source}`).map((row) => [String(row.consent), row]),
  );
  return state
    .rows(sql`SELECT * FROM ${READING} WHERE source = ${source} ORDER BY at DESC, write_order DESC`)
    .filter((row) => {
      const entry = textOrNull(row.entry);
      if (entry !== null) return isSeen(entry) && (ctx.sight.administers || view.reads(entry));
      const consent = consents.get(String(row.consent));
      if (consent === undefined || !isSeen(textOrNull(consent.entry))) return false;
      return ctx.sight.administers || readsConsent(view, consent);
    });
}'''))
# expunge what only a closed part holds; cutAsHere
sub('src/removing.ts',('''    if (held.length === 0) return refuse("entry_unknown");''','''    // What isn't here and was never removed is in a part of a team's copy still closed, which then brings none of it.
    if (held.length === 0 && state.row(sql`SELECT 1 FROM ${REMOVED} WHERE entry = ${entry}`) !== null)
      return refuse("entry_unknown");'''))
sub('src/attribution.ts',("/** The details of a source that may be shown to an audience, as its","/** The details of a source that may be shown to an audience, as its"),("function shownOf(","export function shownOf("))
